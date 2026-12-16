#!/usr/bin/env python3
"""Build paired axial thoracic CT slices and BP3D registration metadata.

Downloads (if needed) the 3D Slicer SampleData CTChest volume (CT-chest.nrrd),
windows 32 evenly spaced axial slices from T12 to T1 in both soft-tissue
(WL=40, WW=400) and lung (WL=-600, WW=1500) windows, and writes compact WebP
slices plus public/ct/thorax-axial.json registered to Male BodyParts3D.

Usage:
  uv run --with numpy --with pillow python3 scripts/build-thorax-ct.py [--input path/to/CT-chest.nrrd]
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
ATLAS_PATH = REPO_ROOT / "public" / "models" / "atlas.json"
OUT_DIR = REPO_ROOT / "public" / "ct"

CT_SHA256 = "4507b664690840abb6cb9af2d919377ffc4ef75b167cb6fd0f747befdb12e38e"
CT_URL = f"https://github.com/Slicer/SlicerTestingData/releases/download/SHA256/{CT_SHA256}"

# Crop in original 512x512 LPS axial space (5:4 aspect, isotropic pixels, excludes CT table)
CROP_X0, CROP_X1 = 16, 496  # width = 480 px
CROP_Y0, CROP_Y1 = 48, 432  # height = 384 px
TABLE_MASK_Y = 428  # rows >= 428 are scanner table / air below patient
OUT_W, OUT_H = 320, 256

# Axial slice range spanning lower thorax (T12) to thoracic inlet (T1)
Z_START = 22
Z_END = 138
NUM_SLICES = 32

# Corresponding BP3D Male Y range in meters (bottom of T12 to top of T1)
BP3D_Y_MIN = 1.135
BP3D_Y_MAX = 1.455

VERTEBRA_NAMES = [
    ("T1", "first thoracic vertebra"),
    ("T2", "second thoracic vertebra"),
    ("T3", "third thoracic vertebra"),
    ("T4", "fourth thoracic vertebra"),
    ("T5", "fifth thoracic vertebra"),
    ("T6", "sixth thoracic vertebra"),
    ("T7", "seventh thoracic vertebra"),
    ("T8", "eighth thoracic vertebra"),
    ("T9", "ninth thoracic vertebra"),
    ("T10", "tenth thoracic vertebra"),
    ("T11", "eleventh thoracic vertebra"),
    ("T12", "twelfth thoracic vertebra"),
]


def load_nrrd(path: Path) -> tuple[dict[str, str], np.ndarray]:
    """Read a 3D gzip-compressed little-endian int32 NRRD volume."""
    header: dict[str, str] = {}
    with path.open("rb") as f:
        while True:
            line = f.readline()
            if line in (b"\n", b"\r\n", b""):
                break
            text = line.decode("latin1").strip()
            if not text or text.startswith("#") or ":" not in text:
                continue
            k, v = text.split(":", 1)
            header[k.strip().lower()] = v.strip()
        payload = f.read()

    if header.get("encoding", "").lower() == "gzip":
        raw = gzip.decompress(payload)
    else:
        raw = payload

    sizes = [int(s) for s in header["sizes"].split()]
    # NRRD sizes are (X, Y, Z) in Fortran order -> (Z, Y, X) in C order
    dtype = "<i4" if header.get("type") in ("int", "int32", "signed int") else "<i2"
    vol = np.frombuffer(raw, dtype=dtype).reshape((sizes[2], sizes[1], sizes[0]))
    return header, vol


def window_hu(sl: np.ndarray, wl: float, ww: float) -> np.ndarray:
    """Apply Hounsfield Unit windowing and return uint8 array."""
    lo = wl - ww / 2.0
    norm = np.clip((sl.astype(np.float32) - lo) / ww, 0.0, 1.0)
    return (norm * 255.0 + 0.5).astype(np.uint8)


def compute_registration(vol: np.ndarray, atlas: dict) -> dict:
    """Compute linear registration between Male BP3D (x, z) and cropped CT UV space."""
    parts = atlas["parts"]

    # BP3D mid-thorax bony ribcage (ribs 4-8), sternum anterior, T6-T8 posterior
    ribs = [
        p
        for p in parts
        if any(
            k in p["name"].lower()
            for k in ("fourth rib", "fifth rib", "sixth rib", "seventh rib", "eighth rib")
        )
        and "cartilage" not in p["name"].lower()
    ]
    bp_x0 = min(p["bounds"][0][0] for p in ribs)
    bp_x1 = max(p["bounds"][1][0] for p in ribs)
    bp_cx = 0.5 * (bp_x0 + bp_x1)
    bp_rib_w = bp_x1 - bp_x0

    sternum = [p for p in parts if "body of sternum" in p["name"].lower()]
    verts = [
        p
        for p in parts
        if any(
            k in p["name"].lower()
            for k in (
                "sixth thoracic vertebra",
                "seventh thoracic vertebra",
                "eighth thoracic vertebra",
            )
        )
    ]
    bp_z_ant = max(p["bounds"][1][2] for p in sternum)
    bp_z_post = min(p["bounds"][0][2] for p in verts)
    bp_cz = 0.5 * (bp_z_ant + bp_z_post)
    bp_rib_d = bp_z_ant - bp_z_post

    # Measure CT mid-thorax ribcage bounds across z=56..72 (below scapulae, through mid-heart)
    mid_slices = vol[56:73, :TABLE_MASK_Y, :]
    bone_mask = mid_slices > 250
    xs_list, y_ant_list, y_post_list, cx_list = [], [], [], []
    for sl_mask in bone_mask:
        by, bx = np.where(sl_mask)
        if len(bx) == 0:
            continue
        xs_list.append((float(bx.min()), float(bx.max())))
        # Anterior sternum in central band
        sy, _ = np.where(sl_mask[60:200, 210:302])
        if len(sy):
            y_ant_list.append(float(sy.min() + 60))
        # Posterior vertebra in central band
        vy, vx = np.where(sl_mask[280:415, 200:312])
        if len(vy):
            y_post_list.append(float(vy.max() + 280))
            cx_list.append(float(vx.mean() + 200))

    ct_x0 = float(np.median([a for a, _ in xs_list]))
    ct_x1 = float(np.median([b for _, b in xs_list]))
    ct_cx = float(np.median(cx_list)) if cx_list else 0.5 * (ct_x0 + ct_x1)
    ct_rib_w = ct_x1 - ct_x0

    ct_y_ant = float(np.median(y_ant_list))
    ct_y_post = float(np.median(y_post_list))
    ct_cy = 0.5 * (ct_y_ant + ct_y_post)
    ct_rib_d = ct_y_post - ct_y_ant

    # Map cropped image edges [CROP_X0, CROP_X1] and [CROP_Y0, CROP_Y1] back to BP3D (x, z)
    # u = (x - xMin) / (xMax - xMin) in [0, 1] (Patient Right at u=0, Patient Left at u=1)
    # v = (zMax - z) / (zMax - zMin) in [0, 1] (Anterior at v=0, Posterior at v=1)
    px_per_m_x = ct_rib_w / bp_rib_w
    px_per_m_z = ct_rib_d / bp_rib_d

    x_min = bp_cx + (CROP_X0 - ct_cx) / px_per_m_x
    x_max = bp_cx + (CROP_X1 - ct_cx) / px_per_m_x
    z_max = bp_cz - (CROP_Y0 - ct_cy) / px_per_m_z  # top of image (Anterior, +Z)
    z_min = bp_cz - (CROP_Y1 - ct_cy) / px_per_m_z  # bottom of image (Posterior, -Z)

    # Extract vertebral level Y centers from BP3D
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
    """Return the thoracic vertebral level code closest to BP3D height y."""
    best = min(levels, key=lambda lv: abs(lv["yCenter"] - y))
    return best["level"]


def main() -> None:
    parser = argparse.ArgumentParser(description="Build paired axial thorax CT slices.")
    parser.add_argument(
        "--input",
        type=Path,
        default=None,
        help="Path to local CT-chest.nrrd (downloads from 3D Slicer SlicerTestingData if omitted)",
    )
    args = parser.parse_args()

    nrrd_path = args.input
    if nrrd_path is None:
        cache_path = REPO_ROOT / ".cache" / "CT-chest.nrrd"
        if not cache_path.exists():
            cache_path.parent.mkdir(parents=True, exist_ok=True)
            print(f"Downloading CT-chest.nrrd from {CT_URL}...")
            urllib.request.urlretrieve(CT_URL, cache_path)
        nrrd_path = cache_path

    # Verify SHA256
    digest = hashlib.sha256(nrrd_path.read_bytes()).hexdigest()
    if digest != CT_SHA256:
        raise ValueError(f"Unexpected SHA256 for {nrrd_path}: {digest} != {CT_SHA256}")

    _, vol = load_nrrd(nrrd_path)
    atlas = json.loads(ATLAS_PATH.read_text())
    reg = compute_registration(vol, atlas)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # Remove any stale slice files
    for old in OUT_DIR.glob("*.webp"):
        old.unlink()

    z_indices = np.linspace(Z_START, Z_END, NUM_SLICES)
    y_values = np.linspace(BP3D_Y_MIN, BP3D_Y_MAX, NUM_SLICES)

    slices_meta = []
    total_bytes = 0
    for idx, (zf, yv) in enumerate(zip(z_indices, y_values)):
        zi = int(round(float(zf)))
        sl = vol[zi].copy()
        sl[TABLE_MASK_Y:, :] = -1024
        cropped = sl[CROP_Y0:CROP_Y1, CROP_X0:CROP_X1]

        soft_arr = window_hu(cropped, wl=40.0, ww=400.0)
        lung_arr = window_hu(cropped, wl=-600.0, ww=1500.0)

        soft_name = f"soft-{idx:02d}.webp"
        lung_name = f"lung-{idx:02d}.webp"

        for arr, name in ((soft_arr, soft_name), (lung_arr, lung_name)):
            img = Image.fromarray(arr, mode="L").resize((OUT_W, OUT_H), Image.Resampling.LANCZOS)
            out_path = OUT_DIR / name
            img.save(out_path, format="WEBP", quality=82, method=6)
            total_bytes += out_path.stat().st_size

        slices_meta.append(
            {
                "index": idx,
                "z": zi,
                "y": round(float(yv), 4),
                "heightMm": round(float(yv) * 1000.0),
                "level": nearest_level(float(yv), reg["levels"]),
                "soft": f"./ct/{soft_name}",
                "lung": f"./ct/{lung_name}",
            }
        )

    manifest = {
        "version": 1,
        "region": "thorax",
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
            "lung": {"label": "Lung", "wl": -600, "ww": 1500},
        },
        "levels": reg["levels"],
        "slices": slices_meta,
        "source": "3D Slicer SampleData CTChest (CT-chest.nrrd)",
        "license": "3D Slicer BSD-style open-source sample dataset (unrestricted educational and visualization use)",
        "url": CT_URL,
        "sha256": CT_SHA256,
    }

    manifest_path = OUT_DIR / "thorax-axial.json"
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    print(
        f"Wrote {NUM_SLICES} dual-window CT slices ({total_bytes / 1024:.1f} KB total) "
        f"and {manifest_path}"
    )
    print(
        f"Registration: X=[{reg['xMin']}, {reg['xMax']}]m, "
        f"Z=[{reg['zMin']}, {reg['zMax']}]m, Y=[{reg['yMin']}, {reg['yMax']}]m"
    )


if __name__ == "__main__":
    main()
