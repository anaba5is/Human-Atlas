# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.4.6", "scipy==1.17.1", "nibabel==5.5.0", "scikit-image==0.26.0"]
# ///
"""Register BoneHub Visible Human Female CT bones and s1159 female costal
cartilages onto the native HRA Female reference body (Milestone 9A).

Replaces the 180 cross-sex borrowed male BodyParts3D bones (BM* / BORROWED:*)
in public/models/atlas-female.json with 106 same-specimen Visible Human Female
CT bones from BoneHub Educational Atlas (CC BY 4.0) plus bilateral female
costal cartilages from TotalSegmentator CT Lite case s1159 (CC BY 4.0).

Run from the repository root:
  PYTHONPATH=/tmp/atlas-gut-scout/libs python3 scripts/import-female-bonehub-skeleton.py
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
from pathlib import Path

import nibabel as nib
import numpy as np
from scipy import ndimage as nd
from scipy.ndimage import distance_transform_edt, map_coordinates
from scipy.optimize import least_squares
from scipy.spatial import ConvexHull, cKDTree
from scipy.spatial.transform import Rotation as R
from skimage.measure import marching_cubes

ROOT = Path(__file__).resolve().parents[1]
MODELS = ROOT / "public/models"
WELD = 1e5  # 0.01 mm quantization, matching scripts/audit-anatomy.mjs
S1159_SHA256 = "450ea4f3aae5bc9e51d0c069007aa8e11aa277d3b8789ede65e2bb491c10eb16"


class AtlasReader:
    def __init__(self, json_path: Path):
        self.path = json_path
        self.data = json.loads(json_path.read_text())
        self.parts = {p["id"]: p for p in self.data["parts"]}
        self.concepts = {c["id"]: c["elements"] for c in self.data["concepts"]}
        self._bufs: dict[int, bytes] = {}

    def _buf(self, chunk_idx: int) -> bytes:
        if chunk_idx not in self._bufs:
            fname = Path(self.data["chunks"][chunk_idx]["url"]).name
            self._bufs[chunk_idx] = (MODELS / fname).read_bytes()
        return self._bufs[chunk_idx]

    def mesh_mm(self, pid: str) -> tuple[np.ndarray, np.ndarray]:
        p = self.parts[pid]
        b = self._buf(p["chunk"])
        pos = (
            np.frombuffer(b, "<f4", p["vertexCount"] * 3, p["positions"])
            .reshape(-1, 3)
            .astype(np.float64)
            * 1000.0
        )
        tri = np.frombuffer(b, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3).copy()
        return pos, tri

    def pts_mm(self, pid: str) -> np.ndarray:
        return self.mesh_mm(pid)[0]

    def group_mm(self, ids: list[str]) -> np.ndarray:
        return np.vstack([self.pts_mm(i) for i in ids])


def normalize(v: np.ndarray) -> np.ndarray:
    n = np.linalg.norm(v)
    return v / n if n > 1e-12 else v


def rot_between(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    a = normalize(a)
    b = normalize(b)
    c = np.cross(a, b)
    cn = np.linalg.norm(c)
    if cn < 1e-8:
        if np.dot(a, b) < 0:
            # 180-degree rotation around an orthogonal axis
            perp = np.array([1.0, 0.0, 0.0]) if abs(a[0]) < 0.9 else np.array([0.0, 1.0, 0.0])
            axis = normalize(np.cross(a, perp))
            return R.from_rotvec(axis * np.pi).as_matrix()
        return np.eye(3)
    return R.from_rotvec(normalize(c) * np.arccos(np.clip(np.dot(a, b), -1.0, 1.0))).as_matrix()


def sim_2pt(a: np.ndarray, b: np.ndarray, c: np.ndarray, d: np.ndarray) -> np.ndarray:
    a, b, c, d = map(lambda x: np.asarray(x, dtype=np.float64), (a, b, c, d))
    scale = np.linalg.norm(d - c) / max(np.linalg.norm(b - a), 1e-9)
    r = rot_between(b - a, d - c) * scale
    return np.column_stack([r, c - r @ a])


def procrustes_similarity(src: np.ndarray, dst: np.ndarray, allow_scale: bool = True) -> np.ndarray:
    """Umeyama similarity transform mapping src (N,3) -> dst (N,3)."""
    src = np.asarray(src, dtype=np.float64)
    dst = np.asarray(dst, dtype=np.float64)
    mu_s = src.mean(0)
    mu_d = dst.mean(0)
    cs = src - mu_s
    cd = dst - mu_d
    cov = (cd.T @ cs) / len(src)
    U, S, Vt = np.linalg.svd(cov)
    D = np.eye(3)
    if np.linalg.det(U) * np.linalg.det(Vt) < 0:
        D[2, 2] = -1.0
    rot = U @ D @ Vt
    if allow_scale:
        var_s = np.sum(cs ** 2) / len(src)
        scale = float(np.sum(S * np.diag(D)) / max(var_s, 1e-12))
    else:
        scale = 1.0
    A = rot * scale
    t = mu_d - A @ mu_s
    return np.column_stack([A, t])


def apply_mat(m: np.ndarray, p: np.ndarray) -> np.ndarray:
    return p @ m[:, :3].T + m[:, 3]


def compose_mat(m2: np.ndarray, m1: np.ndarray) -> np.ndarray:
    """Return m2(m1(x))."""
    return np.column_stack([m2[:, :3] @ m1[:, :3], m2[:, :3] @ m1[:, 3] + m2[:, 3]])


def contact_pts(a: np.ndarray, b: np.ndarray, eps: float = 2.0) -> np.ndarray:
    d, I = cKDTree(b).query(a)
    k = d < d.min() + eps
    return (a[k] + b[I[k]]).mean(0) / 2.0


def build_skin_sdf(skin_v: np.ndarray, skin_f: np.ndarray, lo, hi, step: float, cells: bool = False):
    """Exact +Z ray-parity signed distance field to the native HRA Female skin."""
    lo = np.array(lo, dtype=np.float64) + [0.0152, 0.0531, 0.0294]
    shape = np.ceil((np.array(hi, dtype=np.float64) - lo) / step).astype(int)
    tri = (skin_v[skin_f] - lo) / step
    L = np.ceil(tri[:, :, :2].min(1)).astype(int).clip(min=0)
    H = np.floor(tri[:, :, :2].max(1)).astype(int).clip(max=shape[:2] - 1)
    dims = np.maximum(0, H + 1 - L)
    area = dims[:, 0] * dims[:, 1]
    ti = np.repeat(np.arange(len(tri)), area)
    num = np.arange(len(ti)) - np.repeat(np.cumsum(area) - area, area)
    I = L[ti, 0] + num // dims[ti, 1]
    J = L[ti, 1] + num % dims[ti, 1]
    a, b, c = tri[ti].transpose(1, 2, 0)
    u = b - a
    v = c - a
    x, y = I - a[0], J - a[1]
    det = u[0] * v[1] - u[1] * v[0]
    det[abs(det) < 1e-12] = 1e-12
    r = (x * v[1] - y * v[0]) / det
    t = (y * u[0] - x * u[1]) / det
    z = np.ceil(a[2] + r * u[2] + t * v[2]).astype(int)
    valid = (r >= 0) & (t >= 0) & (r + t <= 1) & (z < shape[2])
    inside = np.zeros(shape, np.uint8)
    np.bitwise_xor.at(inside, (I[valid], J[valid], np.maximum(0, z[valid])), 1)
    np.bitwise_xor.accumulate(inside, axis=2, out=inside)
    outer = (distance_transform_edt(1 - inside) - 0.5).astype(np.float32)
    outer[inside != 0] = -distance_transform_edt(inside)[inside != 0] + 0.5
    if not cells:
        outer *= step

    def query(P: np.ndarray) -> np.ndarray:
        return map_coordinates(outer, ((P - lo) / step).T, order=1, mode="nearest")

    return query


def transform_affine(seed, pivot, param, rot, scale, trs, shear=False):
    k = R.from_rotvec(param[:3] * rot).as_matrix() @ np.diag(np.exp(param[3:6] * scale))
    if shear:
        k = k + (
            np.array(
                [
                    [0.0, param[9], param[10]],
                    [param[9], 0.0, param[11]],
                    [param[10], param[11], 0.0],
                ]
            )
            * 0.02
        )
    return np.column_stack(
        [k @ seed[:, :3], pivot + param[6:9] * trs + k @ (seed[:, 3] - pivot)]
    )


def refine_similarity(
    P: np.ndarray,
    field,
    m0: np.ndarray,
    anchor: np.ndarray,
    goal: np.ndarray,
    margin: float = 3.0,
    ar=1.0,
    sc: float = 0.06,
    tr: float = 3.0,
    maxiter: int = 80,
    samples: int = 1200,
    geom_weight: float = 1.0,
) -> np.ndarray:
    if len(P) > samples:
        ext = np.argsort(field(apply_mat(m0, P)))[-samples // 2 :]
        P = P[np.unique(np.r_[np.linspace(0, len(P) - 1, samples).astype(int), ext])]
    A = np.asarray(anchor, dtype=np.float64).reshape(-1, 3)
    G = np.asarray(goal, dtype=np.float64).reshape(-1, 3)
    B = apply_mat(m0, A)[0]
    r0 = m0[:, :3]

    def mat(x):
        k = R.from_rotvec(x[:3] * 0.18).as_matrix() * np.exp(x[3] * sc)
        return np.column_stack([k @ r0, k @ (m0[:, 3] - B) + B + x[4:] * tr])

    def f(x):
        m = mat(x)
        geom = np.maximum(field(apply_mat(m, P)) + margin, 0.0)
        return np.r_[
            geom * geom_weight * (30.0 / len(P)) ** 0.5,
            ((apply_mat(m, A) - G) * np.asarray(ar)).ravel(),
            x,
        ]

    res = least_squares(f, np.zeros(7), max_nfev=maxiter, ftol=1e-5)
    return mat(res.x)


def clean_and_orient_mesh(v_m: np.ndarray, f: np.ndarray) -> tuple[np.ndarray, np.ndarray, dict]:
    """Remove triangles that are degenerate at audit-anatomy.mjs's 0.01 mm weld
    tolerance, orient closed shells outward, and compute smooth vertex normals."""
    v = np.asarray(v_m, dtype=np.float32)
    f = np.asarray(f, dtype=np.uint32).reshape(-1, 3)

    q = np.round(v.astype(np.float64) * WELD).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True)

    pa = v[f[:, 0]].astype(np.float64)
    pb = v[f[:, 1]].astype(np.float64)
    pc = v[f[:, 2]].astype(np.float64)
    cr = np.cross(pb - pa, pc - pa)
    twice = np.linalg.norm(cr, axis=1)

    wa, wb, wc = inv[f[:, 0]], inv[f[:, 1]], inv[f[:, 2]]
    keep = (wa != wb) & (wb != wc) & (wa != wc) & (twice >= 1e-12)
    f = f[keep]
    cr = cr[keep]
    pa = pa[keep]

    # Compact unused vertices
    used, remap = np.unique(f.ravel(), return_inverse=True)
    v = v[used]
    f = remap.reshape(-1, 3).astype(np.uint32)

    # Check signed volume and flip if inverted
    vol = float(np.sum(np.einsum("ij,ij->i", pa, cr)) / 6.0)
    if vol < 0:
        f = f[:, [0, 2, 1]].copy()
        vol = -vol

    # Recompute exact audit stats on final float32 vertices
    q2 = np.round(v.astype(np.float64) * WELD).astype(np.int64)
    _, inv2 = np.unique(q2, axis=0, return_inverse=True)
    edges: dict[tuple[int, int], list[int]] = {}
    deg = 0
    for tri in f:
        a, b1, c = int(inv2[tri[0]]), int(inv2[tri[1]]), int(inv2[tri[2]])
        u = v[tri[1]].astype(np.float64) - v[tri[0]].astype(np.float64)
        w = v[tri[2]].astype(np.float64) - v[tri[0]].astype(np.float64)
        if a == b1 or b1 == c or a == c or float(np.linalg.norm(np.cross(u, w))) < 1e-12:
            deg += 1
            continue
        for p1, p2 in ((a, b1), (b1, c), (c, a)):
            k = (p1, p2) if p1 < p2 else (p2, p1)
            d = 1 if p1 < p2 else -1
            if k in edges:
                edges[k][0] += 1
                edges[k][1] += d
            else:
                edges[k] = [1, d]

    stats = {
        "bnd": sum(1 for c, _ in edges.values() if c == 1),
        "nm": sum(1 for c, _ in edges.values() if c > 2),
        "flip": sum(1 for c, d in edges.values() if c == 2 and d != 0),
        "deg": deg,
        "vol": vol,
    }
    return v, f, stats


def compute_normals_i16(v: np.ndarray, f: np.ndarray) -> np.ndarray:
    vf = v.astype(np.float64)
    fn = np.cross(vf[f[:, 1]] - vf[f[:, 0]], vf[f[:, 2]] - vf[f[:, 0]])
    vn = np.zeros_like(vf)
    np.add.at(vn, f[:, 0], fn)
    np.add.at(vn, f[:, 1], fn)
    np.add.at(vn, f[:, 2], fn)
    lens = np.linalg.norm(vn, axis=1, keepdims=True)
    vn = np.divide(vn, np.maximum(lens, 1e-12))
    return np.round(np.clip(vn, -1.0, 1.0) * 32767.0).astype("<i2")


def extract_s1159_costal_cartilages(
    ct_path: Path,
    hra: AtlasReader,
    bh_reg_ribs: dict[str, np.ndarray],
    skin_v: np.ndarray,
    skin_f: np.ndarray,
) -> list[tuple[str, str, np.ndarray, np.ndarray]]:
    """Extract female costal cartilages (label 117) from TotalSegmentator CT Lite
    case s1159 (CC BY 4.0) and register between HRA Female sternum and registered
    BoneHub ribs 1-7."""
    raw_bytes = ct_path.read_bytes()
    assert hashlib.sha256(raw_bytes).hexdigest() == S1159_SHA256, "s1159 checksum mismatch"
    ct = nib.as_closest_canonical(nib.load(str(ct_path)))
    data = np.asarray(ct.dataobj)
    scale = np.array(ct.header.get_zooms(), dtype=np.float64)
    assert np.allclose(scale, 1.5)

    def to_atlas_mm(ijk: np.ndarray) -> np.ndarray:
        return (ijk * scale)[:, [0, 2, 1]] * np.array([-1.0, 1.0, 1.0])

    # Landmark alignment from s1159 sternum (116) + anterior ribs 1-7 (left 92-98, right 104-110)
    # to HRA Female sternum + anterior ends of registered BoneHub ribs 1-7.
    stern_pts = to_atlas_mm(np.argwhere(data == 116))
    hra_stern = hra.group_mm(["HRAF0823", "HRAF0824"])

    src_lm = [
        stern_pts.mean(0),
        stern_pts[stern_pts[:, 1] > np.percentile(stern_pts[:, 1], 85)].mean(0),
        stern_pts[stern_pts[:, 1] < np.percentile(stern_pts[:, 1], 15)].mean(0),
    ]
    dst_lm = [
        hra_stern.mean(0),
        hra_stern[hra_stern[:, 1] > np.percentile(hra_stern[:, 1], 85)].mean(0),
        hra_stern[hra_stern[:, 1] < np.percentile(hra_stern[:, 1], 15)].mean(0),
    ]
    for idx_off, side_name in [(92, "LEFT"), (104, "RIGHT")]:
        for rib_n in range(1, 8):
            lbl = idx_off + (rib_n - 1)
            pts_ct = to_atlas_mm(np.argwhere(data == lbl))
            if len(pts_ct) < 10:
                continue
            pts_bh = bh_reg_ribs[f"BH:RIB_{rib_n}_{side_name}"]
            # Anterior-most 15% of each rib (where costal cartilage attaches)
            ant_ct = pts_ct[pts_ct[:, 2] > np.percentile(pts_ct[:, 2], 85)].mean(0)
            ant_bh = pts_bh[pts_bh[:, 2] > np.percentile(pts_bh[:, 2], 85)].mean(0)
            src_lm.append(ant_ct)
            dst_lm.append(ant_bh)

    m_cc = procrustes_similarity(np.array(src_lm), np.array(dst_lm), allow_scale=True)

    # Extract label 117 mask, split into Left and Right relative to s1159 sternum midline X
    cc_mask = data == 117
    cc_ijk = np.argwhere(cc_mask)
    cc_mm = to_atlas_mm(cc_ijk)
    mid_x = float(stern_pts[:, 0].mean())

    # Build thoracic skin SDF to guarantee zero protrusion
    thorax_sdf = build_skin_sdf(skin_v, skin_f, [-210, 1020, -220], [210, 1460, 110], 2.5)

    out_meshes: list[tuple[str, str, np.ndarray, np.ndarray]] = []
    for side, cond in [("LEFT", cc_mm[:, 0] >= mid_x), ("RIGHT", cc_mm[:, 0] < mid_x)]:
        sub_ijk = cc_ijk[cond]
        lo = sub_ijk.min(0) - 4
        hi = sub_ijk.max(0) + 5
        vol = np.zeros(hi - lo, dtype=np.float32)
        rel = sub_ijk - lo
        vol[rel[:, 0], rel[:, 1], rel[:, 2]] = 1.0
        # Keep connected components >= 15 voxels to avoid tiny noise specks
        lab, nlab = nd.label(vol > 0.5)
        counts = np.bincount(lab.ravel())
        keep_ids = np.where(counts[1:] >= 15)[0] + 1
        vol = np.isin(lab, keep_ids).astype(np.float32)
        # Smooth slightly for clean organic cartilage surface; pick an isovalue with 0 non-manifold edges
        field = nd.gaussian_filter(vol, 1.05)
        verts_ijk, faces = None, None
        for lvl in (0.45, 0.48, 0.42, 0.50, 0.40):
            v_cand, f_cand, _, _ = marching_cubes(field, lvl, allow_degenerate=False)
            vm_cand = apply_mat(m_cc, to_atlas_mm(v_cand + lo))
            _, _, st = clean_and_orient_mesh(vm_cand / 1000.0, f_cand)
            verts_ijk, faces = v_cand, f_cand
            if st["bnd"] == 0 and st["nm"] == 0 and st["flip"] == 0:
                break
        verts_mm = apply_mat(m_cc, to_atlas_mm(verts_ijk + lo))

        # Check skin containment and refine gently if needed
        if thorax_sdf(verts_mm).max() > -1.0:
            m_ref = refine_similarity(
                verts_mm,
                thorax_sdf,
                np.eye(3, 4),
                verts_mm.mean(0),
                verts_mm.mean(0),
                margin=2.5,
                ar=0.3,
                sc=0.04,
                tr=3.0,
            )
            verts_mm = apply_mat(m_ref, verts_mm)

        pid = f"BH:COSTAL_CARTILAGES_{side}"
        name = f"{'Left' if side == 'LEFT' else 'Right'} costal cartilages"
        out_meshes.append((pid, name, verts_mm / 1000.0, faces))
    return out_meshes


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--ct-mask",
        type=Path,
        default=Path("/tmp/atlas-gut-scout/s1159.nii.gz"),
        help="Path to TotalSegmentator CT Lite female case s1159 NIfTI mask",
    )
    args = parser.parse_args()

    bh = AtlasReader(MODELS / "bonehub.json")
    hra = AtlasReader(MODELS / "atlas-female.json")

    skin_v, skin_f = hra.mesh_mm("HRAF0003")
    brain_pts = hra.group_mm(hra.concepts["HRA:brain"])

    # Map of part ID -> (name, registered vertices in mm, faces)
    registered: dict[str, tuple[str, np.ndarray, np.ndarray]] = {}

    # ------------------------------------------------------------------
    # 1. Thoracic anchor (T1-T12 + Sternum) -> 24 Ribs
    # ------------------------------------------------------------------
    hra_t_map = {}
    for p in hra.data["parts"]:
        if p["system"] == "skeletal" and p["name"].startswith("Thoracic vertebra "):
            n = int(p["name"].split()[-1])
            hra_t_map[n] = p["id"]

    bh_t_pts = np.array([bh.pts_mm(f"BH:VERTEBRA_T{n}").mean(0) for n in range(1, 13)])
    hra_t_pts = np.array([hra.pts_mm(hra_t_map[n]).mean(0) for n in range(1, 13)])

    bh_st = bh.pts_mm("BH:STERNUM")
    hra_st = hra.group_mm(["HRAF0823", "HRAF0824"])
    src_th = np.vstack([
        bh_t_pts,
        bh_st.mean(0),
        bh_st[bh_st[:, 1] > np.percentile(bh_st[:, 1], 85)].mean(0),
        bh_st[bh_st[:, 1] < np.percentile(bh_st[:, 1], 15)].mean(0),
    ])
    dst_th = np.vstack([
        hra_t_pts,
        hra_st.mean(0),
        hra_st[hra_st[:, 1] > np.percentile(hra_st[:, 1], 85)].mean(0),
        hra_st[hra_st[:, 1] < np.percentile(hra_st[:, 1], 15)].mean(0),
    ])
    m_thorax = procrustes_similarity(src_th, dst_th, allow_scale=True)

    rib_ids = bh.concepts["BH:RIBS"]
    rib_pts_seed = apply_mat(m_thorax, bh.group_mm(rib_ids))
    thorax_sdf = build_skin_sdf(skin_v, skin_f, [-210, 1020, -230], [210, 1460, 110], 2.5)
    max_rib_out = float(thorax_sdf(rib_pts_seed).max())
    if max_rib_out > -1.0:
        m_rib_corr = refine_similarity(
            rib_pts_seed,
            thorax_sdf,
            np.eye(3, 4),
            dst_th,
            dst_th,
            margin=2.5,
            ar=0.6,
            sc=0.04,
            tr=3.0,
            samples=1500,
        )
        m_ribs = compose_mat(m_rib_corr, m_thorax)
    else:
        m_ribs = m_thorax

    bh_reg_ribs: dict[str, np.ndarray] = {}
    for pid in rib_ids:
        v, f = bh.mesh_mm(pid)
        vr = apply_mat(m_ribs, v)
        bh_reg_ribs[pid] = vr
        registered[pid] = (bh.parts[pid]["name"], vr, f)
    print(f"[Ribs] 24 BoneHub ribs registered; max skin SDF = {thorax_sdf(np.vstack(list(bh_reg_ribs.values()))).max():.2f} mm")

    # ------------------------------------------------------------------
    # 1b. Female Costal Cartilages from s1159 label 107 (CC BY 4.0)
    # ------------------------------------------------------------------
    cc_meshes = extract_s1159_costal_cartilages(args.ct_mask, hra, bh_reg_ribs, skin_v, skin_f)
    cc_ids = []
    for pid, name, vm, f in cc_meshes:
        cc_ids.append(pid)
        registered[pid] = (name, vm * 1000.0, f)
    print(f"[Costal Cartilages] {len(cc_ids)} meshes extracted from s1159 label 117")

    # ------------------------------------------------------------------
    # 2. Skull (Cranium + Maxilla, Mandible)
    # ------------------------------------------------------------------
    hra_c_map = {}
    for p in hra.data["parts"]:
        if p["system"] == "skeletal" and p["name"].startswith("Cervical vertebra "):
            n = int(p["name"].split()[-1])
            hra_c_map[n] = p["id"]
    bh_c_pts = np.array([bh.pts_mm(f"BH:VERTEBRA_C{n}").mean(0) for n in range(1, 8)])
    hra_c_pts = np.array([hra.pts_mm(hra_c_map[n]).mean(0) for n in range(1, 8)])
    m_skull_seed = procrustes_similarity(bh_c_pts, hra_c_pts, allow_scale=True)

    skull_ids = bh.concepts["BH:SKULL"]
    kp_raw = bh.group_mm(skull_ids)
    kp_seed = apply_mat(m_skull_seed, kp_raw)

    head_sdf = build_skin_sdf(skin_v, skin_f, [-115, 1400, -215], [115, 1685, 100], 1.30, cells=True)
    dirs = np.random.default_rng(67).normal(size=(750, 3))
    dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
    dirs = np.r_[dirs, np.eye(3), -np.eye(3)]
    brain_support = (brain_pts[ConvexHull(brain_pts).vertices] @ dirs.T).max(0)
    skull_hull = kp_seed[ConvexHull(kp_seed).vertices]
    p_sample = kp_seed[
        np.unique(np.r_[np.arange(0, len(kp_seed), 6), np.argsort(head_sdf(kp_seed))[-6500:]])
    ]
    pivot = np.array([0.0, 1565.0, -65.0])
    eye34 = np.eye(3, 4)

    def mh(x):
        return transform_affine(eye34, pivot, x, 0.06, 0.05, 6.0, shear=True)

    def head_cost(x):
        m = mh(x)
        return np.r_[
            np.maximum(0.0, head_sdf(apply_mat(m, p_sample)) + 2.6) ** 1.35 * 1.8,
            np.maximum(0.0, brain_support + 1.0 - (apply_mat(m, skull_hull) @ dirs.T).max(0)) * 1.8,
            x * 0.5,
        ]

    res_h = least_squares(head_cost, np.zeros(12), max_nfev=110, ftol=2e-5)
    m_skull = compose_mat(mh(res_h.x), m_skull_seed)
    for pid in skull_ids:
        v, f = bh.mesh_mm(pid)
        vr = apply_mat(m_skull, v)
        registered[pid] = (bh.parts[pid]["name"], vr, f)
    print(f"[Skull] 2 BoneHub meshes registered; max head SDF (cells) = {head_sdf(apply_mat(m_skull, kp_raw)).max():.2f}")

    # ------------------------------------------------------------------
    # 3. Upper Limbs (Left & Right, 23 bones each)
    # ------------------------------------------------------------------
    manub_pts = hra.pts_mm("HRAF0824")
    arm_left_ids = bh.concepts["BH:UPPER_LIMB_LEFT"]
    arm_right_ids = bh.concepts["BH:UPPER_LIMB_RIGHT"]

    for side_sign, side_str, arm_ids in [
        (1, "LEFT", arm_left_ids),
        (-1, "RIGHT", arm_right_ids),
    ]:
        mul = np.array([float(side_sign), 1.0, 1.0])
        clav_id = f"BH:CLAVICLE_{side_str}"
        scap_id = f"BH:SCAPULA_{side_str}"
        hum_id = f"BH:HUMERUS_{side_str}"
        rad_id = f"BH:RADIUS_{side_str}"
        uln_id = f"BH:ULNA_{side_str}"

        hand_ids = [i for i in arm_ids if i not in (clav_id, scap_id, hum_id, rad_id, uln_id)]
        palm_ids = [
            i for i in hand_ids
            if "PHALANGE" not in i and "METACARPAL_1" not in i
        ]

        # Seed clavicle & scapula in HRA thorax frame
        clav_th = apply_mat(m_thorax, bh.pts_mm(clav_id))
        scap_th = apply_mat(m_thorax, bh.pts_mm(scap_id))
        hum_th = apply_mat(m_thorax, bh.pts_mm(hum_id))

        # Native BoneHub joint contacts (in raw BH space)
        clav_raw = bh.pts_mm(clav_id)
        scap_raw = bh.pts_mm(scap_id)
        hum_raw = bh.pts_mm(hum_id)
        rad_raw = bh.pts_mm(rad_id)
        uln_raw = bh.pts_mm(uln_id)
        palm_raw = bh.group_mm(palm_ids)

        shoulder_bh = contact_pts(scap_raw, hum_raw)
        if side_str == "LEFT":
            elbow_bh = 0.55 * contact_pts(hum_raw, uln_raw) + 0.45 * contact_pts(hum_raw, rad_raw)
        else:
            # Right ulna olecranon is clipped in VHF CT FOV; use distal humerus trochlea/capitulum
            dist_h = hum_raw[hum_raw[:, 1] < hum_raw[:, 1].min() + 18.0]
            elbow_bh = dist_h.mean(0)
        wrist_bh = 0.55 * contact_pts(uln_raw, palm_raw) + 0.45 * contact_pts(rad_raw, palm_raw)

        # Scapula: place via thoracic transform + gentle shift inside upper back skin
        ax0, ax1 = sorted([100.0 * side_sign, 470.0 * side_sign])
        armfield = build_skin_sdf(skin_v, skin_f, [ax0, 835, -195], [ax1, 1445, 75], 2.5)
        hx0, hx1 = sorted([300.0 * side_sign, 515.0 * side_sign])
        handfield = build_skin_sdf(skin_v, skin_f, [hx0, 700, -120], [hx1, 980, 50], 1.15)

        # Refine scapula into standing HRA back/shoulder skin (supine CT presses scapula posteriorly)
        scap_sdf = build_skin_sdf(
            skin_v, skin_f,
            [min(0.0, 280.0 * side_sign) - 25, 1120, -235],
            [max(0.0, 280.0 * side_sign) + 25, 1455, 85],
            2.2,
        )
        m_scap = refine_similarity(
            scap_raw,
            scap_sdf,
            m_thorax.copy(),
            [shoulder_bh, contact_pts(clav_raw, scap_raw)],
            [apply_mat(m_thorax, shoulder_bh), apply_mat(m_thorax, contact_pts(clav_raw, scap_raw))],
            margin=4.0,
            ar=0.12,
            sc=0.04,
            tr=15.0,
            maxiter=100,
            samples=2500,
            geom_weight=4.5,
        )

        # Clavicle: medial end meets superolateral corner of HRA manubrium (HRAF0824 < 2 mm!),
        # lateral end meets acromion on registered scapula.
        clav_med_bh = clav_raw[clav_raw[:, 0] * side_sign < (clav_raw[:, 0] * side_sign).min() + 7.0].mean(0)
        clav_lat_bh = contact_pts(clav_raw, scap_raw)
        # Find exact superolateral manubrium corner (clavicular notch) on HRA Female
        score = manub_pts[:, 0] * side_sign + manub_pts[:, 1]
        manub_side = manub_pts[np.argsort(score)[-20:]]
        med_target = manub_side.mean(0) + np.array([2.0 * side_sign, 1.5, 0.0])
        lat_target = apply_mat(m_scap, clav_lat_bh)
        m_clav = sim_2pt(clav_med_bh, clav_lat_bh, med_target, lat_target)
        # Refine clavicle inside skin while tightly locking sternoclavicular & AC joints
        m_clav = refine_similarity(
            clav_raw,
            scap_sdf,
            m_clav,
            [clav_med_bh, clav_lat_bh],
            [med_target, lat_target],
            margin=3.5,
            ar=np.array([[3.5], [2.5]]),
            sc=0.05,
            tr=4.0,
            maxiter=100,
            samples=1500,
            geom_weight=5.0,
        )
        # Snap clavicle translation by up to 1.5 mm if manubrium gap > 1.5 mm
        c_pts = apply_mat(m_clav, clav_raw)
        d_sc, i_sc = cKDTree(manub_pts).query(c_pts)
        if d_sc.min() > 1.5:
            k_min = int(np.argmin(d_sc))
            delta = (manub_pts[i_sc[k_min]] - c_pts[k_min]) * ((d_sc[k_min] - 1.0) / d_sc[k_min])
            m_clav = m_clav.copy()
            m_clav[:, 3] += delta

        # Humerus: articulate from glenohumeral joint H toward HRA elbow E
        H = apply_mat(m_scap, shoulder_bh)
        E_target = np.array([243.0, 1097.0, -88.0]) * mul
        W_target = np.array([357.0, 898.0, -50.0]) * mul

        m_hum = sim_2pt(shoulder_bh, elbow_bh, H, E_target)
        m_hum = refine_similarity(
            hum_raw,
            armfield,
            m_hum,
            [shoulder_bh, elbow_bh],
            [H, E_target],
            margin=6.0,
            ar=np.array([[3.5], [0.7]]),
            sc=0.07,
            tr=5.0,
            maxiter=100,
            samples=2500,
            geom_weight=5.0,
        )
        E_actual = apply_mat(m_hum, elbow_bh)

        # Forearm (radius + ulna together): articulate about elbow E_actual toward wrist W_target
        fore_raw = np.vstack([rad_raw, uln_raw])
        m_fore = sim_2pt(elbow_bh, wrist_bh, E_actual, W_target)
        m_fore = refine_similarity(
            fore_raw,
            armfield,
            m_fore,
            [elbow_bh, wrist_bh],
            [E_actual, W_target],
            margin=6.0,
            ar=np.array([[3.5], [0.7]]),
            sc=0.07,
            tr=5.0,
            maxiter=100,
            samples=2500,
            geom_weight=5.0,
        )
        W_actual = apply_mat(m_fore, wrist_bh)

        # Palm (8 carpals + metacarpals 2-5): anchor at wrist W_actual
        mc3_ph = bh.pts_mm(f"BH:PHALANGE_HAND_3_{side_str}")
        mc_bh = contact_pts(palm_raw, mc3_ph)
        MC_target = np.array([413.0, 824.0, -34.0]) * mul
        m_palm = sim_2pt(wrist_bh, mc_bh, W_actual, MC_target)
        m_palm = refine_similarity(
            palm_raw,
            lambda P: handfield(P) * 5.0,
            m_palm,
            [wrist_bh, mc_bh],
            [W_actual, MC_target],
            margin=7.0,
            ar=np.array([[2.5], [0.4]]),
            sc=0.20,
            tr=4.0,
            maxiter=100,
            samples=4000,
            geom_weight=2.0,
        )

        # Store clavicle, scapula, humerus, forearm, palm
        for pid, mat in [
            (clav_id, m_clav),
            (scap_id, m_scap),
            (hum_id, m_hum),
            (rad_id, m_fore),
            (uln_id, m_fore),
        ]:
            v, f = bh.mesh_mm(pid)
            registered[pid] = (bh.parts[pid]["name"], apply_mat(mat, v), f)

        for pid in palm_ids:
            v, f = bh.mesh_mm(pid)
            mat = m_palm
            if "PISIFORM" in pid:
                mat = refine_similarity(
                    v,
                    lambda P: handfield(P) * 3.0,
                    m_palm,
                    [v.mean(0)],
                    [apply_mat(m_palm, v.mean(0))],
                    margin=3.5,
                    ar=1.4,
                    sc=0.02,
                    tr=2.0,
                )
            registered[pid] = (bh.parts[pid]["name"], apply_mat(mat, v), f)

        # Digits 1..5 (thumb includes METACARPAL_1 + PHALANGE_HAND_1)
        digit_specs = [
            (1, [f"BH:METACARPAL_1_{side_str}", f"BH:PHALANGE_HAND_1_{side_str}"], [451.0, 867.0, 9.0]),
            (2, [f"BH:PHALANGE_HAND_2_{side_str}"], [469.0, 788.0, -9.0]),
            (3, [f"BH:PHALANGE_HAND_3_{side_str}"], [445.0, 757.0, -5.0]),
            (4, [f"BH:PHALANGE_HAND_4_{side_str}"], [416.0, 744.0, -13.0]),
            (5, [f"BH:PHALANGE_HAND_5_{side_str}"], [385.0, 766.0, -19.0]),
        ]
        for dig_num, dig_ids, tip_xyz in digit_specs:
            dig_raw = bh.group_mm(dig_ids)
            prox_bh = contact_pts(palm_raw, dig_raw)
            ph_raw = bh.pts_mm(dig_ids[-1])
            # Distal tip is farthest point of the phalangeal chain from prox_bh
            dists = np.linalg.norm(ph_raw - prox_bh, axis=1)
            dist_bh = ph_raw[dists > np.percentile(dists, 92)].mean(0)
            root_w = apply_mat(m_palm, prox_bh)
            tip_w = np.array(tip_xyz) * mul
            m_dig = sim_2pt(prox_bh, dist_bh, root_w, tip_w)
            m_dig = refine_similarity(
                dig_raw,
                lambda P: handfield(P) * 3.5,
                m_dig,
                [prox_bh, dist_bh],
                [root_w, tip_w],
                margin=2.2,
                ar=np.array([[2.5], [0.4]]),
                sc=0.12,
                tr=2.5,
                maxiter=80,
                samples=1200,
            )
            if dig_num == 1:
                # Articulate thumb phalanges separately from metacarpal 1 if needed for tight containment
                mc1_v, mc1_f = bh.mesh_mm(dig_ids[0])
                ph1_v, ph1_f = bh.mesh_mm(dig_ids[1])
                mcp_bh = contact_pts(mc1_v, ph1_v)
                m_mc1 = refine_similarity(
                    mc1_v,
                    lambda P: handfield(P) * 3.5,
                    m_dig,
                    [prox_bh, mcp_bh],
                    [root_w, apply_mat(m_dig, mcp_bh)],
                    margin=2.2,
                    ar=np.array([[2.5], [1.5]]),
                    sc=0.08,
                    tr=2.0,
                )
                mcp_w = apply_mat(m_mc1, mcp_bh)
                m_ph1 = refine_similarity(
                    ph1_v,
                    lambda P: handfield(P) * 3.5,
                    m_dig,
                    [mcp_bh, dist_bh],
                    [mcp_w, tip_w],
                    margin=2.2,
                    ar=np.array([[2.5], [0.4]]),
                    sc=0.10,
                    tr=2.0,
                )
                registered[dig_ids[0]] = (bh.parts[dig_ids[0]]["name"], apply_mat(m_mc1, mc1_v), mc1_f)
                registered[dig_ids[1]] = (bh.parts[dig_ids[1]]["name"], apply_mat(m_ph1, ph1_v), ph1_f)
            else:
                v, f = bh.mesh_mm(dig_ids[0])
                # Allow gentle affine fit about the MCP root so supine-curled grouped
                # phalanges stay strictly inside the standing HRA Female finger skin.
                v_seed = apply_mat(m_dig, v)
                def m_fing(x, rw=root_w):
                    return transform_affine(eye34, rw, x, 0.35, np.array([0.22, 0.22, 0.22]), 5.0, shear=True)
                def fing_cost(x, pts_s=v_seed, rw=root_w):
                    m = m_fing(x)
                    d_skin = np.maximum(0.0, handfield(apply_mat(m, pts_s)) + 2.5)
                    return np.r_[
                        d_skin * 8.0 * (30.0 / len(pts_s)) ** 0.5,
                        (apply_mat(m, rw) - rw) * 2.0,
                        x * 0.35,
                    ]
                rf = least_squares(fing_cost, np.zeros(12), max_nfev=140, ftol=1e-5)
                m_final = compose_mat(m_fing(rf.x), m_dig)
                registered[dig_ids[0]] = (bh.parts[dig_ids[0]]["name"], apply_mat(m_final, v), f)

        print(f"[Arm {side_str}] 23 BoneHub bones registered")

    # ------------------------------------------------------------------
    # 4. Feet (Left & Right, 17 bones each)
    # ------------------------------------------------------------------
    footgrid = build_skin_sdf(skin_v, skin_f, [-245, -25, -195], [245, 155, 135], 1.8)
    foot_left_ids = bh.concepts["BH:FOOT_LEFT"]
    foot_right_ids = bh.concepts["BH:FOOT_RIGHT"]

    for side_str, hra_tib_id, hra_fib_id, foot_ids in [
        ("LEFT", "HRAF0954", "HRAF0955", foot_left_ids),
        ("RIGHT", "HRAF0927", "HRAF0928", foot_right_ids),
    ]:
        bh_tib = bh.pts_mm(f"BH:TIBIA_{side_str}")
        bh_fib = bh.pts_mm(f"BH:FIBULA_{side_str}")
        hra_tib = hra.pts_mm(hra_tib_id)
        hra_fib = hra.pts_mm(hra_fib_id)

        def leg_landmarks(tib, fib):
            # Proximal, mid, distal tibia + distal fibula (lateral malleolus)
            y_lo, y_hi = tib[:, 1].min(), tib[:, 1].max()
            return np.array([
                tib[tib[:, 1] > y_hi - 35.0].mean(0),
                tib.mean(0),
                tib[tib[:, 1] < y_lo + 30.0].mean(0),
                fib[fib[:, 1] < fib[:, 1].min() + 30.0].mean(0),
                fib[fib[:, 1] > fib[:, 1].max() - 35.0].mean(0),
            ])

        m_foot_seed = procrustes_similarity(
            leg_landmarks(bh_tib, bh_fib),
            leg_landmarks(hra_tib, hra_fib),
            allow_scale=True,
        )

        tal_raw = bh.pts_mm(f"BH:TALUS_{side_str}")
        tal_seed = apply_mat(m_foot_seed, tal_raw)
        # Snap seed talus to distal tibia contact if offset > 2 mm
        d_ank, i_ank = cKDTree(hra_tib).query(tal_seed)
        k_ank = int(np.argmin(d_ank))
        if d_ank[k_ank] > 1.8:
            delta = (hra_tib[i_ank[k_ank]] - tal_seed[k_ank]) * ((d_ank[k_ank] - 1.2) / d_ank[k_ank])
            m_foot_seed[:, 3] += delta
            tal_seed = apply_mat(m_foot_seed, tal_raw)

        anchor = contact_pts(hra_tib, tal_seed)
        foot_seed = apply_mat(m_foot_seed, bh.group_mm(foot_ids))

        def mf(x, anchor=anchor):
            return transform_affine(eye34, anchor, x, 0.10, np.array([0.10, 0.05, 0.05]), 1.5)

        def foot_cost(x, p=foot_seed, anchor=anchor, mf=mf):
            m = mf(x)
            return np.r_[
                np.maximum(0.0, footgrid(apply_mat(m, p)) + 1.8) ** 1.5 * 1.1,
                (apply_mat(m, anchor) - anchor) * 3.5,
                x * 1.4,
            ]

        res_f = least_squares(foot_cost, np.zeros(9), max_nfev=60, ftol=2e-5)
        m_foot = compose_mat(mf(res_f.x), m_foot_seed)

        for pid in foot_ids:
            v, f = bh.mesh_mm(pid)
            registered[pid] = (bh.parts[pid]["name"], apply_mat(m_foot, v), f)
        print(f"[Foot {side_str}] 17 BoneHub bones registered; max foot SDF = {footgrid(apply_mat(m_foot, bh.group_mm(foot_ids))).max():.2f} mm")

    # ------------------------------------------------------------------
    # 5. Clean topology, pack binary chunk, and update atlas-female.json
    # ------------------------------------------------------------------
    ordered_ids = (
        skull_ids
        + rib_ids
        + cc_ids
        + arm_left_ids
        + arm_right_ids
        + foot_left_ids
        + foot_right_ids
    )
    assert len(ordered_ids) == 108 and len(set(ordered_ids)) == 108

    blob = bytearray()

    def put_bytes(arr: np.ndarray) -> int:
        blob.extend(bytes((-len(blob)) % 4))
        off = len(blob)
        blob.extend(arr.tobytes())
        return off

    atlas = hra.data
    # Find chunk index currently holding borrowed (female-12.bin) or previous female-bonehub-registered.bin
    chunk_idx = None
    for i, c in enumerate(atlas["chunks"]):
        if c["url"].endswith("/female-12.bin") or c["url"].endswith("/female-bonehub-registered.bin"):
            chunk_idx = i
            break
    assert chunk_idx is not None, "Could not find chunk 12 (female-12.bin) in atlas-female.json"

    # Remove old BM*/borrowed parts and any previous BH:* parts
    kept_parts = [
        p for p in atlas["parts"]
        if p["system"] != "borrowed" and not p["id"].startswith("BM") and not p["id"].startswith("BH:")
    ]
    new_parts = []
    tot_bnd = tot_nm = tot_flip = tot_deg = 0
    for pid in ordered_ids:
        name, v_mm, f_raw = registered[pid]
        v_m, f_clean, st = clean_and_orient_mesh(v_mm / 1000.0, f_raw)
        tot_bnd += st["bnd"]
        tot_nm += st["nm"]
        tot_flip += st["flip"]
        tot_deg += st["deg"]
        if st["bnd"] or st["nm"] or st["flip"] or st["deg"]:
            print(f"  WARN topology {pid}: {st}")
        normals = compute_normals_i16(v_m, f_clean)
        lo = v_m.min(0).astype(float).round(8).tolist()
        hi = v_m.max(0).astype(float).round(8).tolist()
        new_parts.append(
            {
                "id": pid,
                "name": name,
                "conceptId": pid,
                "system": "skeletal",
                "chunk": chunk_idx,
                "positions": put_bytes(v_m.astype("<f4")),
                "normals": put_bytes(normals),
                "indices": put_bytes(f_clean.astype("<u4")),
                "vertexCount": int(len(v_m)),
                "indexCount": int(f_clean.size),
                "bounds": [lo, hi],
            }
        )

    print(
        f"[Topology] {len(new_parts)} exported meshes: "
        f"open_edges={tot_bnd}, non_manifold={tot_nm}, inconsistent={tot_flip}, degenerate={tot_deg}"
    )

    bin_name = "female-bonehub-registered.bin"
    packed = gzip.compress(bytes(blob), compresslevel=9, mtime=0)
    (MODELS / bin_name).write_bytes(blob)
    (MODELS / (bin_name + ".gz")).write_bytes(packed)

    atlas["chunks"][chunk_idx] = {
        "url": "/models/" + bin_name,
        "bytes": len(blob),
        "gzip": "/models/" + bin_name + ".gz",
        "gzipBytes": len(packed),
    }

    atlas["parts"] = kept_parts + new_parts

    # Update concepts: remove BORROWED:* and previous BH:* concepts
    kept_concepts = [
        c for c in atlas["concepts"]
        if not c["id"].startswith("BORROWED:") and not c["id"].startswith("BH:")
    ]
    new_concepts = [{"id": p["id"], "name": p["name"], "elements": [p["id"]]} for p in new_parts]
    new_concepts.extend(
        [
            {"id": "BH:skull", "name": "Skull", "elements": list(skull_ids)},
            {"id": "BH:ribs", "name": "Ribs", "elements": list(rib_ids)},
            {"id": "BH:costal-cartilages", "name": "Costal cartilages", "elements": list(cc_ids)},
            {"id": "BH:rib-cage", "name": "Rib cage", "elements": list(rib_ids) + list(cc_ids)},
            {"id": "BH:arm-left", "name": "Left upper limb", "elements": list(arm_left_ids)},
            {"id": "BH:arm-right", "name": "Right upper limb", "elements": list(arm_right_ids)},
            {"id": "BH:arm", "name": "Upper limbs", "elements": list(arm_left_ids) + list(arm_right_ids)},
            {"id": "BH:foot-left", "name": "Left foot", "elements": list(foot_left_ids)},
            {"id": "BH:foot-right", "name": "Right foot", "elements": list(foot_right_ids)},
            {"id": "BH:all", "name": "Visible Human Female CT skeleton", "elements": list(ordered_ids)},
        ]
    )
    atlas["concepts"] = kept_concepts + new_concepts
    atlas.pop("borrowed", None)
    atlas["triangles"] = sum(p["indexCount"] // 3 for p in atlas["parts"])

    (MODELS / "atlas-female.json").write_text(
        json.dumps(atlas, ensure_ascii=False, separators=(",", ":"))
    )
    print(
        f"[Done] Wrote {bin_name} ({len(blob):,} B, gz {len(packed):,} B) | "
        f"atlas-female.json: {len(atlas['parts'])} parts, {len(atlas['concepts'])} concepts, "
        f"{atlas['triangles']:,} triangles"
    )


if __name__ == "__main__":
    main()
