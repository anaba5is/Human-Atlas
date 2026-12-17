#!/usr/bin/env python3
"""Build paired axial abdominal CT slices and BP3D registration metadata.

Downloads (if needed) TotalSegmentator CT Lite male case s1045 (Images/s1045.nii.gz,
CC BY 4.0, no_pathology) via HTTP byte-range fetch from the pinned Hugging Face archive,
masks out the scanner table and lateral arms, windows 28 evenly spaced axial slices from
L5 to L1 in both soft-tissue (WL=40, WW=400) and bone/vascular (WL=300, WW=1500) windows,
and writes compact WebP slices plus public/ct/abdomen-axial.json registered to Male BodyParts3D.

Usage:
  uv run --with numpy --with pillow python3 scripts/build-abdomen-ct.py [--input path/to/s1045.nii.gz]
"""

from __future__ import annotations

import argparse
from collections import deque
import gzip
import hashlib
import json
from pathlib import Path
import struct
import subprocess
import zlib

import numpy as np
from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
ATLAS_PATH = REPO_ROOT / "public" / "models" / "atlas.json"
OUT_DIR = REPO_ROOT / "public" / "ct"

HF_REVISION = "6f14b84ecf8ad7592fd7ad06c57c26d34ee61067"
CT_ARCHIVE_URL = (
    f"https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite/"
    f"resolve/{HF_REVISION}/Images.zip"
)
CT_ARCHIVE_SIZE = 22596940315
CT_MEMBER = "Images/s1045.nii.gz"
CT_SHA256 = "f9727bc02cc7e9925cb75c369fa23f783659ad691051ee8148e95ea647707b6a"

# Isotropic 5:4 crop in radiological (flipped Y, flipped X) 1.5 mm voxel space (250x200 px)
# Original radiological slice is 205 rows x 299 cols; rows >= 205 are padded with air (-1024 HU)
CROP_X0, CROP_X1 = 19, 269  # width = 250 px
CROP_Y0, CROP_Y1 = 30, 230  # height = 200 px
OUT_W, OUT_H = 320, 256

# Axial slice range spanning L5-S1 junction (z=125) to upper L1 / T12-L1 junction (z=253)
Z_START = 125
Z_END = 253
NUM_SLICES = 28

# Corresponding BP3D Male Y range in meters (meets thorax-axial.json yMin = 1.135 m)
BP3D_Y_MIN = 0.965
BP3D_Y_MAX = 1.135

VERTEBRA_NAMES = [
    ("L1", "first lumbar vertebra"),
    ("L2", "second lumbar vertebra"),
    ("L3", "third lumbar vertebra"),
    ("L4", "fourth lumbar vertebra"),
    ("L5", "fifth lumbar vertebra"),
]


def _curl_range(url: str, start: int, end: int, max_size: int = 80_000_000) -> bytes:
    cmd = [
        "curl",
        "-fsSL",
        "--retry",
        "2",
        "--max-filesize",
        str(max_size),
        "--range",
        f"{start}-{end}",
        url,
    ]
    return subprocess.check_output(cmd)


def download_s1045(dest: Path) -> None:
    """Fetch only Images/s1045.nii.gz from the pinned TotalSegmentator CT Lite ZIP."""
    tail_bytes = 262144
    tail_start = CT_ARCHIVE_SIZE - tail_bytes
    tail = _curl_range(CT_ARCHIVE_URL, tail_start, CT_ARCHIVE_SIZE - 1, max_size=5_000_000)

    eocd_pos = tail.rfind(b"PK\x05\x06")
    if eocd_pos < 0:
        raise RuntimeError("ZIP end-of-central-directory not found")

    loc_pos = eocd_pos - 20
    if loc_pos >= 0 and tail[loc_pos : loc_pos + 4] == b"PK\x06\x07":
        _, z64_eocd_offset, _ = struct.unpack_from("<IQI", tail, loc_pos + 4)
        z64_pos = z64_eocd_offset - tail_start
        cd_size, cd_offset = struct.unpack_from("<QQ", tail, z64_pos + 40)
    else:
        cd_size, cd_offset = struct.unpack_from("<II", tail, eocd_pos + 12)

    if cd_offset >= tail_start:
        cd_buf = tail[cd_offset - tail_start :]
    else:
        cd_buf = _curl_range(CT_ARCHIVE_URL, cd_offset, CT_ARCHIVE_SIZE - 1, max_size=10_000_000)

    pos = 0
    found = None
    while pos < cd_size:
        if cd_buf[pos : pos + 4] != b"PK\x01\x02":
            break
        (
            comp_type,
            _,
            _,
            crc,
            comp_size,
            uncomp_size,
            fname_len,
            extra_len,
            comment_len,
            _,
            _,
            _,
            local_hdr_offset,
        ) = struct.unpack_from("<HHHIIIHHHHHII", cd_buf, pos + 10)
        fname = cd_buf[pos + 46 : pos + 46 + fname_len].decode("utf-8")
        extra = cd_buf[pos + 46 + fname_len : pos + 46 + fname_len + extra_len]
        if fname == CT_MEMBER:
            ep = 0
            while ep + 4 <= len(extra):
                hid, hlen = struct.unpack_from("<HH", extra, ep)
                edata = extra[ep + 4 : ep + 4 + hlen]
                if hid == 0x0001:
                    idx = 0
                    if uncomp_size == 0xFFFFFFFF:
                        (uncomp_size,) = struct.unpack_from("<Q", edata, idx)
                        idx += 8
                    if comp_size == 0xFFFFFFFF:
                        (comp_size,) = struct.unpack_from("<Q", edata, idx)
                        idx += 8
                    if local_hdr_offset == 0xFFFFFFFF:
                        (local_hdr_offset,) = struct.unpack_from("<Q", edata, idx)
                        idx += 8
                ep += 4 + hlen
            found = (comp_type, crc, comp_size, uncomp_size, local_hdr_offset)
            break
        pos += 46 + fname_len + extra_len + comment_len

    if found is None:
        raise RuntimeError(f"{CT_MEMBER} not found in archive")

    comp_type, crc, comp_size, uncomp_size, local_hdr_offset = found
    block = _curl_range(CT_ARCHIVE_URL, local_hdr_offset, local_hdr_offset + comp_size + 512)
    if block[:4] != b"PK\x03\x04":
        raise RuntimeError("Unexpected ZIP local file header")
    lf_name_len, lf_extra_len = struct.unpack_from("<HH", block, 26)
    data_off = 30 + lf_name_len + lf_extra_len
    raw = block[data_off : data_off + comp_size]
    if comp_type == 8:
        raw = zlib.decompress(raw, -15)
    elif comp_type != 0:
        raise RuntimeError(f"Unsupported ZIP compression method {comp_type}")
    if zlib.crc32(raw) != crc or len(raw) != uncomp_size:
        raise RuntimeError("ZIP CRC or length mismatch")

    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(raw)


def load_nifti(path: Path) -> tuple[dict, np.ndarray]:
    """Read a gzip-compressed NIfTI-1 3D volume as (Z, Y, X) in Hounsfield Units."""
    with gzip.open(path, "rb") as f:
        raw = f.read()

    dims = struct.unpack_from("<8h", raw, 40)
    datatype = struct.unpack_from("<h", raw, 70)[0]
    pixdim = struct.unpack_from("<8f", raw, 76)
    vox_offset, scl_slope, scl_inter = struct.unpack_from("<fff", raw, 108)

    dt_map = {
        2: "<u1",
        4: "<i2",
        8: "<i4",
        16: "<f4",
        64: "<f8",
        256: "<i1",
        512: "<u2",
    }
    nx, ny, nz = int(dims[1]), int(dims[2]), int(dims[3])
    vol = np.frombuffer(raw, dtype=dt_map[datatype], offset=int(vox_offset)).reshape((nz, ny, nx))
    if scl_slope not in (0.0, 1.0) or scl_inter != 0.0:
        vol = vol.astype(np.float32) * (scl_slope or 1.0) + scl_inter
    header = {
        "dims": (nx, ny, nz),
        "pixdim": (float(pixdim[1]), float(pixdim[2]), float(pixdim[3])),
    }
    return header, vol


def window_hu(sl: np.ndarray, wl: float, ww: float) -> np.ndarray:
    """Apply Hounsfield Unit windowing and return uint8 array."""
    lo = wl - ww / 2.0
    norm = np.clip((sl.astype(np.float32) - lo) / ww, 0.0, 1.0)
    return (norm * 255.0 + 0.5).astype(np.uint8)


def extract_torso_mask(sl: np.ndarray) -> np.ndarray:
    """Keep only the abdominal torso connected component, removing detached arms and scanner table."""
    h, w = sl.shape
    fg = sl > -220

    # Seed from central posterior-mid abdomen where vertebral body / psoas always sit
    seed_band = fg[int(h * 0.55) : int(h * 0.85), int(w * 0.40) : int(w * 0.60)]
    sy_arr, sx_arr = np.where(seed_band)
    if len(sy_arr) == 0:
        return np.ones_like(fg, dtype=bool)

    sy = int(sy_arr[len(sy_arr) // 2]) + int(h * 0.55)
    sx = int(sx_arr[len(sx_arr) // 2]) + int(w * 0.40)

    visited = np.zeros_like(fg, dtype=bool)
    visited[sy, sx] = True
    q: deque[tuple[int, int]] = deque([(sy, sx)])
    while q:
        r, c = q.popleft()
        if r > 0 and fg[r - 1, c] and not visited[r - 1, c]:
            visited[r - 1, c] = True
            q.append((r - 1, c))
        if r + 1 < h and fg[r + 1, c] and not visited[r + 1, c]:
            visited[r + 1, c] = True
            q.append((r + 1, c))
        if c > 0 and fg[r, c - 1] and not visited[r, c - 1]:
            visited[r, c - 1] = True
            q.append((r, c - 1))
        if c + 1 < w and fg[r, c + 1] and not visited[r, c + 1]:
            visited[r, c + 1] = True
            q.append((r, c + 1))

    # Dilate by 2 px so the outer skin edge stays smooth without clipping subcutaneous contour
    dilated = visited.copy()
    for _ in range(2):
        nxt = dilated.copy()
        nxt[1:, :] |= dilated[:-1, :]
        nxt[:-1, :] |= dilated[1:, :]
        nxt[:, 1:] |= dilated[:, :-1]
        nxt[:, :-1] |= dilated[:, 1:]
        dilated = nxt
    return dilated


def crop_radiological(sl: np.ndarray) -> np.ndarray:
    """Flip RAS slice to radiological (Anterior top, Patient Right left), mask torso, and crop."""
    rad = sl[::-1, ::-1].copy()
    mask = extract_torso_mask(rad)
    rad[~mask] = -1024

    h, w = rad.shape
    pad_bottom = max(0, CROP_Y1 - h)
    if pad_bottom > 0:
        rad = np.pad(rad, ((0, pad_bottom), (0, 0)), mode="constant", constant_values=-1024)
    return rad[CROP_Y0:CROP_Y1, CROP_X0:CROP_X1]


def compute_registration(vol: np.ndarray, pixdim: tuple[float, float, float], atlas: dict) -> dict:
    """Compute linear registration between Male BP3D (x, z) and cropped CT UV space."""
    parts = atlas["parts"]

    # BP3D Male bilateral hip bones (iliac wings) for lateral X scale and center
    hips = [p for p in parts if "hip bone" in p["name"].lower()]
    bp_x0 = min(p["bounds"][0][0] for p in hips)
    bp_x1 = max(p["bounds"][1][0] for p in hips)
    bp_cx = 0.5 * (bp_x0 + bp_x1)
    bp_pelvis_w = bp_x1 - bp_x0

    # BP3D Male lumbar vertebrae L1-L5 for AP (Z) anchor and vertebral levels
    lumbar_parts = [
        p
        for p in parts
        if any(kw in p["name"].lower() for _, kw in VERTEBRA_NAMES)
    ]
    bp_z_post = float(np.median([p["bounds"][0][2] for p in lumbar_parts]))
    bp_z_ant = float(np.median([p["bounds"][1][2] for p in lumbar_parts]))
    bp_cz = 0.5 * (bp_z_post + bp_z_ant)

    # Measure CT iliac wing width across z=128..162 (L5-L4 iliac wings, radiological space)
    x_spans = []
    for zi in range(128, 163):
        rad = vol[zi, ::-1, ::-1]
        bone = rad > 250
        _, bx = np.where(bone[85:200, 40:255])
        if len(bx):
            x_spans.append((float(bx.min() + 40), float(bx.max() + 40)))
    ct_x0 = float(np.median([a for a, _ in x_spans]))
    ct_x1 = float(np.median([b for _, b in x_spans]))
    ct_pelvis_w = ct_x1 - ct_x0

    # Measure lumbar vertebra center (X and AP) across z=140..245 (L5 through L1)
    vx_mids, vy_ants, vy_posts = [], [], []
    for zi in range(140, 246, 3):
        rad = vol[zi, ::-1, ::-1]
        bone = rad > 250
        vy, vx = np.where(bone[115:200, 110:175])
        if len(vy):
            vx_mids.append(float(vx.mean() + 110))
            vy_ants.append(float(np.percentile(vy, 2) + 115))
            vy_posts.append(float(np.percentile(vy, 98) + 115))

    ct_cx = float(np.median(vx_mids))
    ct_y_ant = float(np.median(vy_ants))
    ct_y_post = float(np.median(vy_posts))
    ct_cy = 0.5 * (ct_y_ant + ct_y_post)

    # Scale: lateral from iliac wing span, AP from native isotropic voxel spacing (1000 / pixdim_y)
    # blended with vertebral depth ratio to stay faithful to BP3D abdominal proportions
    px_per_m_x = ct_pelvis_w / bp_pelvis_w
    native_px_per_m = 1000.0 / pixdim[1]
    vert_px_per_m = (ct_y_post - ct_y_ant) / (bp_z_ant - bp_z_post)
    px_per_m_z = 0.5 * (native_px_per_m + vert_px_per_m)

    # u = (x - xMin) / (xMax - xMin) in [0, 1] (Patient Right at u=0, Patient Left at u=1)
    # v = (zMax - z) / (zMax - zMin) in [0, 1] (Anterior at v=0, Posterior at v=1)
    x_min = bp_cx + (CROP_X0 - ct_cx) / px_per_m_x
    x_max = bp_cx + (CROP_X1 - ct_cx) / px_per_m_x
    z_max = bp_cz - (CROP_Y0 - ct_cy) / px_per_m_z
    z_min = bp_cz - (CROP_Y1 - ct_cy) / px_per_m_z

    levels = []
    for code, kw in VERTEBRA_NAMES:
        matches = [p for p in parts if kw in p["name"].lower()]
        if not matches:
            continue
        ymin = min(p["bounds"][0][1] for p in matches)
        ymax = max(p["bounds"][1][1] for p in matches)
        levels.append(
            {
                "level": code,
                "yMin": round(ymin, 4),
                "yMax": round(ymax, 4),
                "yCenter": round(0.5 * (ymin + ymax), 4),
            }
        )

    return {
        "xMin": round(x_min, 5),
        "xMax": round(x_max, 5),
        "zMin": round(z_min, 5),
        "zMax": round(z_max, 5),
        "yMin": BP3D_Y_MIN,
        "yMax": BP3D_Y_MAX,
        "levels": levels,
    }


def nearest_level(y: float, levels: list[dict]) -> str:
    """Return the lumbar vertebral level code closest to BP3D height y."""
    best = min(levels, key=lambda lv: abs(lv["yCenter"] - y))
    return best["level"]


def main() -> None:
    parser = argparse.ArgumentParser(description="Build paired axial abdomen CT slices.")
    parser.add_argument(
        "--input",
        type=Path,
        default=None,
        help="Path to local s1045.nii.gz (downloads from TotalSegmentator CT Lite if omitted)",
    )
    args = parser.parse_args()

    nifti_path = args.input
    if nifti_path is None:
        cache_path = REPO_ROOT / ".cache" / "s1045.nii.gz"
        if not cache_path.exists():
            print(f"Downloading {CT_MEMBER} from {CT_ARCHIVE_URL}...")
            download_s1045(cache_path)
        nifti_path = cache_path

    digest = hashlib.sha256(nifti_path.read_bytes()).hexdigest()
    if digest != CT_SHA256:
        raise ValueError(f"Unexpected SHA256 for {nifti_path}: {digest} != {CT_SHA256}")

    hdr, vol = load_nifti(nifti_path)
    atlas = json.loads(ATLAS_PATH.read_text())
    reg = compute_registration(vol, hdr["pixdim"], atlas)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for old in OUT_DIR.glob("abd-*.webp"):
        old.unlink()

    z_indices = np.linspace(Z_START, Z_END, NUM_SLICES)
    y_values = np.linspace(BP3D_Y_MIN, BP3D_Y_MAX, NUM_SLICES)

    slices_meta = []
    total_bytes = 0
    for idx, (zf, yv) in enumerate(zip(z_indices, y_values)):
        zi = int(round(float(zf)))
        cropped = crop_radiological(vol[zi])

        soft_arr = window_hu(cropped, wl=40.0, ww=400.0)
        bone_arr = window_hu(cropped, wl=300.0, ww=1500.0)

        soft_name = f"abd-soft-{idx:02d}.webp"
        bone_name = f"abd-bone-{idx:02d}.webp"

        for arr, name in ((soft_arr, soft_name), (bone_arr, bone_name)):
            img = Image.fromarray(arr, mode="L").resize((OUT_W, OUT_H), Image.Resampling.LANCZOS)
            out_path = OUT_DIR / name
            img.save(out_path, format="WEBP", quality=80, method=6)
            total_bytes += out_path.stat().st_size

        slices_meta.append(
            {
                "index": idx,
                "z": zi,
                "y": round(float(yv), 4),
                "heightMm": round(float(yv) * 1000.0),
                "level": nearest_level(float(yv), reg["levels"]),
                "soft": f"./ct/{soft_name}",
                "bone": f"./ct/{bone_name}",
            }
        )

    manifest = {
        "version": 1,
        "region": "abdomen",
        "sex": "male",
        "orientation": "radiological",
        "width": OUT_W,
        "height": OUT_H,
        "yMin": reg["yMin"],
        "yMax": reg["yMax"],
        "xMin": reg["xMin"],
        "xMax": reg["xMax"],
        "zMin": reg["zMin"],
        "zMax": reg["zMax"],
        "windows": {
            "soft": {"label": "Soft tissue", "wl": 40, "ww": 400},
            "bone": {"label": "Bone", "wl": 300, "ww": 1500},
        },
        "levels": reg["levels"],
        "slices": slices_meta,
        "source": "TotalSegmentator CT Lite male case s1045 (Wasserthal et al., University Hospital Basel; packaged by YongchengYAO)",
        "license": "Creative Commons Attribution 4.0 International (CC BY 4.0)",
        "url": CT_ARCHIVE_URL,
        "member": CT_MEMBER,
        "sha256": CT_SHA256,
    }

    manifest_path = OUT_DIR / "abdomen-axial.json"
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    print(
        f"Wrote {NUM_SLICES} dual-window abdomen CT slices ({total_bytes / 1024:.1f} KB total) "
        f"and {manifest_path}"
    )
    print(
        f"Registration: X=[{reg['xMin']}, {reg['xMax']}]m, "
        f"Z=[{reg['zMin']}, {reg['zMax']}]m, Y=[{reg['yMin']}, {reg['yMax']}]m"
    )


if __name__ == "__main__":
    main()
