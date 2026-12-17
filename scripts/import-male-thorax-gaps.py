# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "scipy", "trimesh", "scikit-image", "fast-simplification"]
# ///
"""Import Male Thoracic Gaps (CC BY 4.0) into a standalone binary chunk:
  1. Visceral pleura (FIT:visceral-pleura-l, FIT:visceral-pleura-r, concept FIT:visceral-pleura)
     derived as smooth watertight +0.35 mm outer envelopes of the refitted Male HuBMAP lungs
     (FIT:lung-00..26, CC BY 4.0), clamped inside parietal pleura (ZA:pleura) where enclosed
     and strictly inside male skin (FJ2810).
  2. Interventricular septum (FIT:interventricular-septum) from HuBMAP 3D Reference Organ for
     Heart, Male v1.3 (3d-vh-m-heart.glb, CC BY 4.0), registered onto the BodyParts3D male heart
     via 8-landmark Umeyama + balanced trimmed similarity ICP and smoothly bounded inside the
     BP3D ventricular myocardium.

Run from the repository root:
    uv run scripts/import-male-thorax-gaps.py

The script is idempotent: repeat runs remove any prior thorax-supplement-male.bin chunk and
FIT:visceral-pleura* / FIT:interventricular-septum* / FIT:conduction-* entries before writing.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import struct
import urllib.request
from pathlib import Path

import fast_simplification
import numpy as np
import trimesh
from scipy import ndimage as nd
from scipy.spatial import ConvexHull, cKDTree
from skimage.measure import marching_cubes

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "public" / "models"
ATLAS_PATH = MODELS_DIR / "atlas.json"

CHUNK_FILENAME = "thorax-supplement-male.bin"
CHUNK_URL = f"/models/{CHUNK_FILENAME}"
CHUNK_GZ_URL = f"/models/{CHUNK_FILENAME}.gz"

HEART_GLB_URL = (
    "https://cdn.humanatlas.io/digital-objects/ref-organ/heart-male/v1.3/assets/3d-vh-m-heart.glb"
)
HEART_GLB_SHA256 = "689df039c8bc264ea06a44cd926762976f0666c0ff2dc532d046409b185e6b0c"
DEFAULT_HEART_GLB = Path("/tmp/hubmap-heart-male/3d-vh-m-heart.glb")

OWNED_PREFIXES = (
    "FIT:visceral-pleura",
    "FIT:interventricular-septum",
    "FIT:conduction-",
)


def compute_vertex_normals(pos: np.ndarray, tri: np.ndarray) -> np.ndarray:
    """Compute smooth area-weighted unit vertex normals."""
    v0 = pos[tri[:, 0]]
    v1 = pos[tri[:, 1]]
    v2 = pos[tri[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    vn = np.zeros_like(pos, dtype=np.float64)
    np.add.at(vn, tri[:, 0], fn)
    np.add.at(vn, tri[:, 1], fn)
    np.add.at(vn, tri[:, 2], fn)
    norms = np.linalg.norm(vn, axis=1, keepdims=True)
    return vn / np.where(norms > 1e-12, norms, 1.0)


def audit_mesh_stats(pos: np.ndarray, tri: np.ndarray) -> dict:
    """Exact topology check matching scripts/audit-anatomy.mjs (0.01 mm weld in meters)."""
    weld = 1e5
    q = np.round(pos * weld).astype(np.int64)
    weld_map: dict[tuple[int, int, int], int] = {}
    remap = np.empty(len(pos), dtype=np.int64)
    for i, row in enumerate(q):
        key = (int(row[0]), int(row[1]), int(row[2]))
        w = weld_map.get(key)
        if w is None:
            w = len(weld_map)
            weld_map[key] = w
        remap[i] = w
    n = len(weld_map)
    parent = list(range(n))

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    edges: dict[int, list[int]] = {}
    degen = 0
    volume = 0.0
    for t in tri:
        a, b, c = int(remap[t[0]]), int(remap[t[1]]), int(remap[t[2]])
        pa, pb, pc = pos[t[0]], pos[t[1]], pos[t[2]]
        cr = np.cross(pb - pa, pc - pa)
        twice = float(np.linalg.norm(cr))
        if a == b or b == c or a == c or twice < 1e-12:
            degen += 1
            continue
        volume += float(np.dot(pa, cr)) / 6.0
        for p, qv in ((a, b), (b, c), (c, a)):
            key = p * n + qv if p < qv else qv * n + p
            d = 1 if p < qv else -1
            e = edges.get(key)
            if e is None:
                edges[key] = [1, d]
            else:
                e[0] += 1
                e[1] += d
        ra, rb, rc = find(a), find(b), find(c)
        parent[rb] = ra
        parent[find(rc)] = ra

    bnd = sum(1 for cnt, _ in edges.values() if cnt == 1)
    nm = sum(1 for cnt, _ in edges.values() if cnt > 2)
    flip = sum(1 for cnt, d in edges.values() if cnt == 2 and d != 0)
    comp_sizes: dict[int, int] = {}
    for t in tri:
        r = find(int(remap[t[0]]))
        comp_sizes[r] = comp_sizes.get(r, 0) + 1
    closed = bnd == 0 and nm == 0
    return {
        "verts": int(len(pos)),
        "tris": int(len(tri)),
        "components": len(comp_sizes),
        "bnd": bnd,
        "nm": nm,
        "flip": flip,
        "degen": degen,
        "closed": closed,
        "inverted": closed and volume < 0.0,
        "volume_ml": volume * 1e6,
    }


def generalized_winding_number(
    pts: np.ndarray, pos: np.ndarray, tri: np.ndarray, use_bbox: bool = True
) -> np.ndarray:
    """Vectorized van Oosterom-Strackee generalized winding number."""
    out = np.zeros(len(pts), dtype=np.float64)
    if use_bbox:
        lo = pos.min(axis=0)
        hi = pos.max(axis=0)
        mask = np.all((pts >= lo) & (pts <= hi), axis=1)
        if not np.any(mask):
            return out
        q = pts[mask]
    else:
        mask = slice(None)
        q = pts

    a = pos[tri[:, 0]]
    b = pos[tri[:, 1]]
    c = pos[tri[:, 2]]
    w_all = np.zeros(len(q), dtype=np.float64)
    chunk = 256
    for start in range(0, len(q), chunk):
        end = min(start + chunk, len(q))
        p = q[start:end, None, :]
        va = a[None, :, :] - p
        vb = b[None, :, :] - p
        vc = c[None, :, :] - p
        la = np.linalg.norm(va, axis=2)
        lb = np.linalg.norm(vb, axis=2)
        lc = np.linalg.norm(vc, axis=2)
        det = np.einsum("ijk,ijk->ij", va, np.cross(vb, vc))
        div = (
            la * lb * lc
            + np.einsum("ijk,ijk->ij", va, vb) * lc
            + np.einsum("ijk,ijk->ij", vb, vc) * la
            + np.einsum("ijk,ijk->ij", vc, va) * lb
        )
        w_all[start:end] = (2.0 * np.arctan2(det, div)).sum(axis=1) / (4.0 * np.pi)
    out[mask] = w_all
    return out


def build_skin_checker(skin_pos_mm: np.ndarray, skin_tri: np.ndarray):
    """Exact +Z ray-crossing containment check for double-walled male skin (FJ2810)."""
    a = skin_pos_mm[skin_tri[:, 0]]
    b = skin_pos_mm[skin_tri[:, 1]]
    c = skin_pos_mm[skin_tri[:, 2]]
    ux = b[:, 0] - a[:, 0]
    uy = b[:, 1] - a[:, 1]
    vx = c[:, 0] - a[:, 0]
    vy = c[:, 1] - a[:, 1]
    det = ux * vy - uy * vx
    valid = np.abs(det) > 1e-12
    a, b, c = a[valid], b[valid], c[valid]
    ux, uy, vx, vy, det = ux[valid], uy[valid], vx[valid], vy[valid], det[valid]
    tmin_x = np.minimum(np.minimum(a[:, 0], b[:, 0]), c[:, 0])
    tmax_x = np.maximum(np.maximum(a[:, 0], b[:, 0]), c[:, 0])
    tmin_y = np.minimum(np.minimum(a[:, 1], b[:, 1]), c[:, 1])
    tmax_y = np.maximum(np.maximum(a[:, 1], b[:, 1]), c[:, 1])
    band = (tmax_y >= 1120.0) & (tmin_y <= 1520.0)
    a, b, c = a[band], b[band], c[band]
    ux, uy, vx, vy, det = ux[band], uy[band], vx[band], vy[band], det[band]
    tmin_x, tmax_x = tmin_x[band], tmax_x[band]
    tmin_y, tmax_y = tmin_y[band], tmax_y[band]

    def is_inside(pts_mm: np.ndarray) -> np.ndarray:
        inside = np.zeros(len(pts_mm), dtype=bool)
        for i, p in enumerate(pts_mm):
            x = p[0] + 1.7e-7
            y = p[1] + 1.1e-7
            cand = (x >= tmin_x) & (x <= tmax_x) & (y >= tmin_y) & (y <= tmax_y)
            if not np.any(cand):
                continue
            dx = x - a[cand, 0]
            dy = y - a[cand, 1]
            u = (dx * vy[cand] - dy * vx[cand]) / det[cand]
            v = (dy * ux[cand] - dx * uy[cand]) / det[cand]
            hit = (u >= 0) & (u <= 1) & (v >= 0) & (u + v <= 1)
            if not np.any(hit):
                continue
            z_hit = (
                a[cand, 2][hit]
                + (b[cand, 2][hit] - a[cand, 2][hit]) * u[hit]
                + (c[cand, 2][hit] - a[cand, 2][hit]) * v[hit]
            )
            front = int(np.sum(z_hit > p[2]))
            behind = int(np.sum(z_hit <= p[2]))
            inside[i] = front >= 2 and behind >= 2
        return inside

    return is_inside


def rbf_gaussian_field(
    query: np.ndarray,
    anchors: np.ndarray,
    disps: np.ndarray,
    sigma: float,
    lam: float = 0.3,
    max_step: float | None = None,
) -> np.ndarray:
    """Solve regularized Gaussian RBF system (K + lam I) w = disps and evaluate at query."""
    if len(anchors) == 0:
        return np.zeros_like(query)
    inv_2s2 = 1.0 / (2.0 * sigma * sigma)
    d2_aa = np.sum((anchors[:, None, :] - anchors[None, :, :]) ** 2, axis=2)
    K = np.exp(-d2_aa * inv_2s2)
    K[np.diag_indices_from(K)] += lam
    weights = np.linalg.solve(K, disps)

    out = np.zeros_like(query, dtype=np.float64)
    chunk = 512
    for start in range(0, len(query), chunk):
        end = min(start + chunk, len(query))
        d2 = np.sum((query[start:end, None, :] - anchors[None, :, :]) ** 2, axis=2)
        out[start:end] = np.exp(-d2 * inv_2s2) @ weights

    if max_step is not None:
        norms = np.linalg.norm(out, axis=1, keepdims=True)
        out *= np.minimum(1.0, max_step / np.maximum(norms, 1e-12))
    return out


def cluster_anchors(
    anchors: np.ndarray, disps: np.ndarray, cell_mm: float
) -> tuple[np.ndarray, np.ndarray]:
    """Aggregate nearby RBF anchors onto a spatial grid."""
    if len(anchors) == 0:
        return anchors, disps
    keys = np.round(anchors / cell_mm).astype(int)
    _, inv = np.unique(keys, axis=0, return_inverse=True)
    n = int(inv.max()) + 1
    c_pos = np.zeros((n, 3), dtype=np.float64)
    c_dsp = np.zeros((n, 3), dtype=np.float64)
    counts = np.bincount(inv).astype(np.float64)[:, None]
    np.add.at(c_pos, inv, anchors)
    np.add.at(c_dsp, inv, disps)
    return c_pos / counts, c_dsp / counts


def taubin_smooth(
    pos: np.ndarray, tri: np.ndarray, iters: int = 4, lam: float = 0.35, mu: float = -0.36
) -> np.ndarray:
    """Volume-preserving Taubin smoothing on a closed triangle mesh."""
    n = len(pos)
    u = np.concatenate([tri[:, 0], tri[:, 1], tri[:, 2], tri[:, 1], tri[:, 2], tri[:, 0]])
    v = np.concatenate([tri[:, 1], tri[:, 2], tri[:, 0], tri[:, 0], tri[:, 1], tri[:, 2]])
    deg = np.bincount(u, minlength=n).astype(np.float64)
    deg = np.maximum(deg, 1.0)[:, None]
    V = pos.copy()
    for _ in range(iters):
        for w in (lam, mu):
            acc = np.zeros_like(V)
            np.add.at(acc, u, V[v])
            avg = acc / deg
            V = V + w * (avg - V)
    return V


def voxelize_union(
    meshes_mm: list[tuple[np.ndarray, np.ndarray]], step_mm: float = 1.5
) -> tuple[np.ndarray, np.ndarray]:
    """Rasterize union of triangle surfaces onto a padded voxel grid and flood-fill interior."""
    all_v = np.vstack([v for v, _ in meshes_mm])
    pad = 6.0 * step_mm
    lo = all_v.min(axis=0) - pad
    hi = all_v.max(axis=0) + pad
    dim = np.ceil((hi - lo) / step_mm).astype(int) + 1
    surf = np.zeros(tuple(dim), dtype=bool)

    for pos, tri in meshes_mm:
        va = pos[tri[:, 0]]
        vb = pos[tri[:, 1]]
        vc = pos[tri[:, 2]]
        e1 = np.linalg.norm(vb - va, axis=1)
        e2 = np.linalg.norm(vc - va, axis=1)
        e3 = np.linalg.norm(vc - vb, axis=1)
        max_e = np.maximum(np.maximum(e1, e2), e3)
        steps_arr = np.maximum(1, np.ceil(max_e / (step_mm * 0.45)).astype(int))
        for s in range(1, int(steps_arr.max()) + 1):
            m = steps_arr == s
            if not np.any(m):
                continue
            ta, tb, tc = va[m], vb[m], vc[m]
            bary = np.array(
                [(1.0 - (u + v) / s, u / s, v / s) for u in range(s + 1) for v in range(s + 1 - u)],
                dtype=np.float64,
            )
            samp = (
                bary[None, :, 0:1] * ta[:, None, :]
                + bary[None, :, 1:2] * tb[:, None, :]
                + bary[None, :, 2:3] * tc[:, None, :]
            ).reshape(-1, 3)
            ijk = np.floor((samp - lo) / step_mm).astype(int)
            ok = np.all((ijk >= 0) & (ijk < dim), axis=1)
            ijk = ijk[ok]
            surf[ijk[:, 0], ijk[:, 1], ijk[:, 2]] = True

    filled = nd.binary_fill_holes(surf)
    return filled, lo


def build_visceral_pleura_side(
    side: str,
    lung_meshes_mm: list[tuple[np.ndarray, np.ndarray]],
    parietal_shell_mm: tuple[np.ndarray, np.ndarray],
    skin_inside,
    target_tris: int = 6000,
    offset_mm: float = 0.35,
) -> tuple[np.ndarray, np.ndarray]:
    """Construct a smooth, watertight, manifold visceral pleura envelope for one lung."""
    step_mm = 2.0
    filled, lo = voxelize_union(lung_meshes_mm, step_mm=step_mm)
    # Close any 1-voxel hilum crevices so the isosurface is strictly manifold genus-0
    filled = nd.binary_closing(filled, iterations=1)
    filled = nd.binary_fill_holes(filled)

    dist_out = nd.distance_transform_edt(~filled) * step_mm
    dist_in = nd.distance_transform_edt(filled) * step_mm
    sdf = dist_out - dist_in
    sdf_smooth = nd.gaussian_filter(sdf, sigma=1.1)

    verts, faces, _, _ = marching_cubes(sdf_smooth, level=offset_mm, spacing=(step_mm, step_mm, step_mm))
    verts = verts + lo

    # Keep only the single largest watertight component
    mesh = trimesh.Trimesh(vertices=verts, faces=faces, process=True)
    comps = mesh.split(only_watertight=True)
    if comps:
        mesh = max(comps, key=lambda c: len(c.faces))
    verts = np.asarray(mesh.vertices, dtype=np.float64)
    faces = np.asarray(mesh.faces, dtype=np.int32)

    # Decimate with progressive aggressiveness to hit ~target_tris with 0 topology defects
    best_v, best_f = None, None
    for agg in (7, 6, 5, 4):
        v_dec, f_dec = fast_simplification.simplify(
            verts.astype(np.float32),
            faces.astype(np.int32),
            target_count=target_tris,
            agg=agg,
        )
        v_dec = v_dec.astype(np.float64)
        f_dec = f_dec.astype(np.uint32)
        v_dec = taubin_smooth(v_dec, f_dec, iters=3, lam=0.35, mu=-0.36)
        st = audit_mesh_stats(v_dec / 1000.0, f_dec)
        if (
            st["closed"]
            and st["flip"] == 0
            and st["degen"] == 0
            and st["components"] == 1
            and st["tris"] <= target_tris + 500
        ):
            best_v, best_f = v_dec, f_dec
            break
    if best_v is None:
        raise RuntimeError(f"Failed to decimate clean manifold visceral pleura ({side})")

    V = best_v
    F = best_f

    # Ensure outward-facing winding
    st = audit_mesh_stats(V / 1000.0, F)
    if st["volume_ml"] < 0:
        F = F[:, [0, 2, 1]].copy()

    # Clamp inside parietal pleura (ZA:pleura) where the underlying lung itself is enclosed,
    # keeping a clean thin pleural space without slicing posterior lung parenchyma that natively
    # extends behind Z-Anatomy parietal pleura.
    pl_pos_mm, pl_tri = parietal_shell_mm
    lung_all_mm = np.vstack([v for v, _ in lung_meshes_mm])
    lung_kd = cKDTree(lung_all_mm)
    _, near_lung_idx = lung_kd.query(V)
    near_lung_pts = lung_all_mm[near_lung_idx]

    lung_in_pl = generalized_winding_number(near_lung_pts, pl_pos_mm, pl_tri) > 0.5
    visc_in_pl = generalized_winding_number(V, pl_pos_mm, pl_tri) > 0.5
    crossed_pl = lung_in_pl & (~visc_in_pl)
    if np.any(crossed_pl):
        # Pull crossed vertices smoothly back toward the enclosed lung surface (0.15 mm outward)
        vec = V[crossed_pl] - near_lung_pts[crossed_pl]
        norm = np.linalg.norm(vec, axis=1, keepdims=True)
        V[crossed_pl] = near_lung_pts[crossed_pl] + vec * np.minimum(1.0, 0.15 / np.maximum(norm, 1e-6))
        V = taubin_smooth(V, F, iters=2, lam=0.25, mu=-0.26)

    # Midline separation matching male lungs
    if side == "left":
        V[:, 0] = np.maximum(V[:, 0], 1.5)
    else:
        V[:, 0] = np.minimum(V[:, 0], -1.5)

    # Guarantee 0 vertices outside male skin (FJ2810)
    center = V.mean(axis=0)
    for _ in range(15):
        in_skin = skin_inside(V)
        if np.all(in_skin):
            break
        bad = np.where(~in_skin)[0]
        anchors = V[bad]
        to_ctr = center[None, :] - anchors
        norms = np.linalg.norm(to_ctr, axis=1, keepdims=True)
        disps = (to_ctr / np.maximum(norms, 1e-12)) * 2.5
        ca, cd = cluster_anchors(anchors, disps, cell_mm=6.0)
        V = V + rbf_gaussian_field(V, ca, cd, sigma=14.0, lam=0.25, max_step=2.0)

    # Final winding check
    st = audit_mesh_stats(V / 1000.0, F)
    if st["volume_ml"] < 0:
        F = F[:, [0, 2, 1]].copy()

    return V / 1000.0, F


def load_hubmap_heart_glb(path: Path) -> dict[str, tuple[np.ndarray, np.ndarray]]:
    """Download if absent, verify SHA-256, and extract all named meshes from 3d-vh-m-heart.glb."""
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        print(f"Downloading {HEART_GLB_URL} -> {path}")
        urllib.request.urlretrieve(HEART_GLB_URL, path)
    raw = path.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    if digest != HEART_GLB_SHA256:
        raise RuntimeError(
            f"SHA-256 mismatch for {path}: got {digest}, expected {HEART_GLB_SHA256}"
        )

    size = struct.unpack_from("<I", raw, 12)[0]
    doc = json.loads(raw[20 : 20 + size])

    def read_acc(i: int) -> np.ndarray:
        a = doc["accessors"][i]
        b = doc["bufferViews"][a["bufferView"]]
        start = 28 + size + b.get("byteOffset", 0) + a.get("byteOffset", 0)
        count = a["count"] * (3 if a["type"] == "VEC3" else 1)
        dt = {5126: "<f4", 5123: "<u2", 5125: "<u4"}[a["componentType"]]
        return np.frombuffer(raw, dt, count, start).reshape(-1, 3)

    meshes: dict[str, tuple[np.ndarray, np.ndarray]] = {}
    for node in doc["nodes"]:
        if "mesh" not in node:
            continue
        prim = doc["meshes"][node["mesh"]]["primitives"][0]
        pos = read_acc(prim["attributes"]["POSITION"]).astype(np.float64)
        tri = read_acc(prim["indices"]).astype(np.uint32)
        meshes[node["name"]] = (pos, tri)
    return meshes


def fit_umeyama(
    src: np.ndarray, dst: np.ndarray, allow_scale: bool = True
) -> tuple[float, np.ndarray, np.ndarray]:
    """Return (scale, R, t) minimizing sum || s * R @ src_i + t - dst_i ||^2 with det(R)=+1."""
    mu_s = src.mean(axis=0)
    mu_d = dst.mean(axis=0)
    X = src - mu_s
    Y = dst - mu_d
    cov = (Y.T @ X) / len(src)
    U, S, Vt = np.linalg.svd(cov)
    D = np.eye(3)
    if np.linalg.det(U) * np.linalg.det(Vt) < 0:
        D[2, 2] = -1.0
    R = U @ D @ Vt
    if allow_scale:
        var_s = np.sum(X**2) / len(src)
        scale = float(np.trace(np.diag(S) @ D) / var_s)
    else:
        scale = 1.0
    t = mu_d - scale * (R @ mu_s)
    return scale, R, t


def subsample_deterministic(pts: np.ndarray, n: int) -> np.ndarray:
    if len(pts) <= n:
        return pts
    idx = np.linspace(0, len(pts) - 1, n).astype(int)
    return pts[idx]


def build_interventricular_septum(
    glb_meshes: dict[str, tuple[np.ndarray, np.ndarray]],
    read_bp_m,
    skin_inside,
) -> tuple[np.ndarray, np.ndarray, dict]:
    """Register HuBMAP heart-male v1.3 onto BP3D heart and fit interventricular septum."""
    landmark_pairs = [
        ("VH_M_left_cardiac_atrium", ["FJ2438"]),
        ("VH_M_right_cardiac_atrium", ["FJ2439"]),
        ("VH_M_heart_left_ventricle", ["FJ2422"]),
        ("VH_M_heart_right_ventricle", ["FJ2423"]),
        ("VH_M_mitral_valve", ["FJ2420", "FJ2432"]),
        ("VH_M_tricuspid_valve", ["FJ2421", "FJ2433", "FJ2436"]),
        ("VH_M_aortic_valve", ["FJ2426", "FJ2431", "FJ2435"]),
        ("VH_M_pulmonary_valve", ["FJ2417", "FJ2427", "FJ2434"]),
    ]

    src_lm = np.array([glb_meshes[g][0].mean(axis=0) for g, _ in landmark_pairs], dtype=np.float64)
    dst_lm = np.array(
        [np.vstack([read_bp_m(pid)[0] for pid in bpids]).mean(axis=0) for _, bpids in landmark_pairs],
        dtype=np.float64,
    )
    s, R, t = fit_umeyama(src_lm, dst_lm, allow_scale=True)
    lm_init_err = np.linalg.norm((s * (src_lm @ R.T) + t) - dst_lm, axis=1) * 1000.0
    lm_init_rms = float(np.sqrt(np.mean(lm_init_err**2)))

    lv_pos, lv_tri = read_bp_m("FJ2422")
    rv_pos, rv_tri = read_bp_m("FJ2423")
    wall_pos, wall_tri = read_bp_m("FJ2428")
    la_pos, _ = read_bp_m("FJ2438")
    ra_pos, _ = read_bp_m("FJ2439")

    icp_pairs = [
        (
            subsample_deterministic(
                np.vstack(
                    [
                        glb_meshes["VH_M_heart_left_ventricle"][0],
                        glb_meshes["VH_M_heart_right_ventricle"][0],
                    ]
                ),
                1200,
            ),
            wall_pos,
        ),
        (subsample_deterministic(glb_meshes["VH_M_left_cardiac_atrium"][0], 400), la_pos),
        (subsample_deterministic(glb_meshes["VH_M_right_cardiac_atrium"][0], 400), ra_pos),
        (
            subsample_deterministic(glb_meshes["VH_M_mitral_valve"][0], 400),
            np.vstack([read_bp_m("FJ2420")[0], read_bp_m("FJ2432")[0]]),
        ),
        (
            subsample_deterministic(glb_meshes["VH_M_tricuspid_valve"][0], 400),
            np.vstack([read_bp_m("FJ2421")[0], read_bp_m("FJ2433")[0], read_bp_m("FJ2436")[0]]),
        ),
        (
            subsample_deterministic(glb_meshes["VH_M_aortic_valve"][0], 400),
            np.vstack([read_bp_m("FJ2426")[0], read_bp_m("FJ2431")[0], read_bp_m("FJ2435")[0]]),
        ),
        (
            subsample_deterministic(glb_meshes["VH_M_pulmonary_valve"][0], 400),
            np.vstack([read_bp_m("FJ2417")[0], read_bp_m("FJ2427")[0], read_bp_m("FJ2434")[0]]),
        ),
    ]
    trees = [cKDTree(dst_pts) for _, dst_pts in icp_pairs]

    for _ in range(40):
        X_all, Y_all = [], []
        for (X, dst_pts), tree in zip(icp_pairs, trees):
            Xt = s * (X @ R.T) + t
            dists, idx = tree.query(Xt)
            keep = dists <= np.quantile(dists, 0.85)
            X_all.append(X[keep])
            Y_all.append(dst_pts[idx[keep]])
        s, R, t = fit_umeyama(np.vstack(X_all), np.vstack(Y_all), allow_scale=True)

    surf_dists_mm = (
        np.concatenate([tree.query(s * (X @ R.T) + t)[0] for (X, _), tree in zip(icp_pairs, trees)])
        * 1000.0
    )
    surf_rms_mm = float(np.sqrt(np.mean(surf_dists_mm**2)))
    surf_med_mm = float(np.median(surf_dists_mm))

    sep_pos, sep_tri = glb_meshes["VH_M_interventricular_septum"]
    sep_fit_mm = (s * (sep_pos @ R.T) + t) * 1000.0

    # Smoothly bound any marginal vertices protruding outside the BP3D heart convex hull
    heart_pts_mm = (
        np.vstack(
            [
                read_bp_m(pid)[0]
                for pid in ("FJ2428", "FJ2438", "FJ2439", "FJ2422", "FJ2423", "FJ3413", "FJ2966")
            ]
        )
        * 1000.0
    )
    hull = ConvexHull(heart_pts_mm)
    eq = hull.equations  # (M, 4): n . p + d <= 0 is inside (n is unit outward normal)

    def hull_signed_dist(pts_mm: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        vals = pts_mm @ eq[:, :3].T + eq[:, 3]
        worst_idx = np.argmax(vals, axis=1)
        worst_val = vals[np.arange(len(pts_mm)), worst_idx]
        return worst_val, eq[worst_idx, :3]

    d_before, _ = hull_signed_dist(sep_fit_mm)
    outside_before = int(np.sum(d_before > 0.0))

    margin_mm = 1.0
    for _ in range(10):
        d_val, normals = hull_signed_dist(sep_fit_mm)
        out = np.where(d_val > -margin_mm)[0]
        if len(out) == 0:
            break
        anchors = sep_fit_mm[out]
        push = (d_val[out] + margin_mm)[:, None]
        disps = -normals[out] * np.minimum(push * 1.15, 3.0)
        ca, cd = cluster_anchors(anchors, disps, cell_mm=4.0)
        sep_fit_mm = sep_fit_mm + rbf_gaussian_field(
            sep_fit_mm, ca, cd, sigma=14.0, lam=0.25, max_step=2.5
        )

    d_after, _ = hull_signed_dist(sep_fit_mm)
    outside_after = int(np.sum(d_after > 0.0))

    # Verify skin containment
    outside_skin = int(np.sum(~skin_inside(sep_fit_mm)))

    pos_m = sep_fit_mm / 1000.0
    tri_u32 = sep_tri.astype(np.uint32).copy()
    st = audit_mesh_stats(pos_m, tri_u32)
    if st["closed"] and st["volume_ml"] < 0:
        tri_u32 = tri_u32[:, [0, 2, 1]].copy()

    metrics = {
        "scale": s,
        "landmark_init_rms_mm": lm_init_rms,
        "surface_icp_rms_mm": surf_rms_mm,
        "surface_icp_median_mm": surf_med_mm,
        "outside_heart_before": outside_before,
        "outside_heart_after": outside_after,
        "outside_skin": outside_skin,
    }
    return pos_m, tri_u32, metrics


def pack_part(
    buf: bytearray,
    part_id: str,
    display_name: str,
    system: str,
    pos_m: np.ndarray,
    tri_u32: np.ndarray,
    fitted_source: str = "HRA",
) -> dict:
    """Quantize normals, pack into binary buffer with 4-byte alignment, and return atlas part dict."""
    pos_f32 = pos_m.astype("<f4")
    pos64 = pos_f32.astype(np.float64)
    vn = compute_vertex_normals(pos64, tri_u32)
    norm_i16 = np.round(np.clip(vn, -1.0, 1.0) * 32767.0).astype("<i2")
    tri_out = tri_u32.astype("<u4")

    while len(buf) % 4 != 0:
        buf.append(0)
    pos_off = len(buf)
    buf.extend(pos_f32.tobytes())

    norm_off = len(buf)
    buf.extend(norm_i16.tobytes())

    while len(buf) % 4 != 0:
        buf.append(0)
    idx_off = len(buf)
    buf.extend(tri_out.tobytes())

    bounds = [pos_f32.min(axis=0).tolist(), pos_f32.max(axis=0).tolist()]
    return {
        "id": part_id,
        "name": display_name,
        "system": system,
        "conceptId": part_id,
        "chunk": -1,
        "positions": pos_off,
        "normals": norm_off,
        "indices": idx_off,
        "vertexCount": int(len(pos_f32)),
        "indexCount": int(tri_out.size),
        "bounds": bounds,
        "fittedSource": fitted_source,
    }


def main():
    parser = argparse.ArgumentParser(description="Import Male Thoracic Gaps (CC BY 4.0).")
    parser.add_argument("--heart-glb", type=Path, default=DEFAULT_HEART_GLB)
    args = parser.parse_args()

    atlas = json.loads(ATLAS_PATH.read_text())
    chunk_bufs = [(MODELS_DIR / Path(c["url"]).name).read_bytes() for c in atlas["chunks"]]

    def read_bp_m(pid: str) -> tuple[np.ndarray, np.ndarray]:
        p = next(x for x in atlas["parts"] if x["id"] == pid)
        b = chunk_bufs[p["chunk"]]
        pos = (
            np.frombuffer(b, "<f4", 3 * p["vertexCount"], p["positions"])
            .reshape(-1, 3)
            .astype(np.float64)
        )
        tri = np.frombuffer(b, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3).copy()
        return pos, tri

    # Skin containment checker (FJ2810)
    skin_pos_m, skin_tri = read_bp_m("FJ2810")
    skin_inside = build_skin_checker(skin_pos_m * 1000.0, skin_tri)

    # Parietal pleura outermost left & right shells (ZA:pleura)
    pl_pos_m, pl_tri = read_bp_m("ZA:pleura")
    pl_mesh = trimesh.Trimesh(vertices=pl_pos_m * 1000.0, faces=pl_tri, process=True)
    pl_comps = pl_mesh.split(only_watertight=True)
    pl_left = max([c for c in pl_comps if c.vertices[:, 0].mean() > 0], key=lambda c: abs(c.volume))
    pl_right = max([c for c in pl_comps if c.vertices[:, 0].mean() < 0], key=lambda c: abs(c.volume))

    # 1. Build visceral pleura from refitted Male HuBMAP lungs (FIT:lung-00..26)
    lung_parts = sorted(
        [p for p in atlas["parts"] if p["id"].startswith("FIT:lung-")],
        key=lambda p: int(p["id"].split("-")[1]),
    )
    left_lungs_mm = [(read_bp_m(p["id"])[0] * 1000.0, read_bp_m(p["id"])[1]) for p in lung_parts[:13]]
    right_lungs_mm = [(read_bp_m(p["id"])[0] * 1000.0, read_bp_m(p["id"])[1]) for p in lung_parts[13:]]

    print("=== Building Visceral Pleura (derived from Male HuBMAP lungs, CC BY 4.0) ===")
    vp_l_pos, vp_l_tri = build_visceral_pleura_side(
        "left",
        left_lungs_mm,
        (np.asarray(pl_left.vertices, dtype=np.float64), np.asarray(pl_left.faces, dtype=np.uint32)),
        skin_inside,
        target_tris=6000,
        offset_mm=0.35,
    )
    vp_r_pos, vp_r_tri = build_visceral_pleura_side(
        "right",
        right_lungs_mm,
        (np.asarray(pl_right.vertices, dtype=np.float64), np.asarray(pl_right.faces, dtype=np.uint32)),
        skin_inside,
        target_tris=6000,
        offset_mm=0.35,
    )

    # 2. Build interventricular septum from HuBMAP heart-male v1.3 (CC BY 4.0)
    print("\n=== Building Interventricular Septum (HuBMAP heart-male v1.3, CC BY 4.0) ===")
    glb_meshes = load_hubmap_heart_glb(args.heart_glb)
    print(f"Loaded {len(glb_meshes)} meshes from {args.heart_glb.name} (SHA-256 verified)")
    sep_pos, sep_tri, sep_metrics = build_interventricular_septum(glb_meshes, read_bp_m, skin_inside)
    print(
        f"  Heart alignment: scale={sep_metrics['scale']:.4f}, "
        f"init landmark RMS={sep_metrics['landmark_init_rms_mm']:.2f} mm, "
        f"ICP surface RMS={sep_metrics['surface_icp_rms_mm']:.2f} mm "
        f"(median {sep_metrics['surface_icp_median_mm']:.2f} mm)"
    )
    print(
        f"  Septum heart containment: outside before={sep_metrics['outside_heart_before']}, "
        f"outside after={sep_metrics['outside_heart_after']}, "
        f"outside skin={sep_metrics['outside_skin']}"
    )

    # 3. Verify topology & skin containment on every exported mesh and pack buffer
    exported = [
        ("FIT:visceral-pleura-l", "Left visceral pleura", "connective", vp_l_pos, vp_l_tri),
        ("FIT:visceral-pleura-r", "Right visceral pleura", "connective", vp_r_pos, vp_r_tri),
        ("FIT:interventricular-septum", "Interventricular septum", "cardiac", sep_pos, sep_tri),
    ]

    buf = bytearray()
    new_parts = []
    new_concepts = []
    total_tris = 0

    print("\n=== Final Mesh Topology & Containment Audit ===")
    for pid, name, system, pos_m, tri_u32 in exported:
        pos_f32 = pos_m.astype("<f4")
        stats = audit_mesh_stats(pos_f32.astype(np.float64), tri_u32)
        out_skin = int(np.sum(~skin_inside(pos_f32.astype(np.float64) * 1000.0)))
        print(
            f"  {pid:28s} V={stats['verts']:5d} T={stats['tris']:5d} comp={stats['components']} "
            f"bnd={stats['bnd']} nm={stats['nm']} flip={stats['flip']} degen={stats['degen']} "
            f"closed={stats['closed']} inv={stats['inverted']} vol={stats['volume_ml']:7.1f} mL "
            f"outSkin={out_skin}"
        )
        assert stats["closed"], f"{pid} is not closed: {stats}"
        assert stats["bnd"] == 0, f"{pid} has boundary edges: {stats}"
        assert stats["nm"] == 0, f"{pid} has non-manifold edges: {stats}"
        assert stats["flip"] == 0, f"{pid} has flipped winding: {stats}"
        assert stats["degen"] == 0, f"{pid} has degenerate triangles: {stats}"
        assert not stats["inverted"], f"{pid} has inverted normals: {stats}"
        assert stats["components"] == 1, f"{pid} has multiple components: {stats}"
        assert out_skin == 0, f"{pid} has {out_skin} vertices outside male skin (FJ2810)"

        part = pack_part(buf, pid, name, system, pos_m, tri_u32, fitted_source="HRA")
        new_parts.append(part)
        new_concepts.append({"id": pid, "name": name, "elements": [pid]})
        total_tris += int(stats["tris"])

    new_concepts.append(
        {
            "id": "FIT:visceral-pleura",
            "name": "Visceral pleura",
            "elements": ["FIT:visceral-pleura-l", "FIT:visceral-pleura-r"],
        }
    )

    # 4. Write standalone CC BY 4.0 binary chunk
    raw_bytes = bytes(buf)
    gz_bytes = gzip.compress(raw_bytes, compresslevel=9, mtime=0)
    (MODELS_DIR / CHUNK_FILENAME).write_bytes(raw_bytes)
    (MODELS_DIR / (CHUNK_FILENAME + ".gz")).write_bytes(gz_bytes)
    print(
        f"\nWrote {CHUNK_FILENAME}: {len(raw_bytes):,} B raw, {len(gz_bytes):,} B gzipped "
        f"({len(gz_bytes) / 1024:.1f} KB), {total_tris:,} total triangles"
    )

    # 5. Idempotently update public/models/atlas.json
    def is_owned(item_id: str) -> bool:
        return any(item_id.startswith(pref) for pref in OWNED_PREFIXES)

    prev_tris = sum(p["indexCount"] // 3 for p in atlas["parts"] if is_owned(p["id"]))
    atlas["parts"] = [p for p in atlas["parts"] if not is_owned(p["id"])]
    atlas["concepts"] = [c for c in atlas["concepts"] if not is_owned(c["id"])]

    chunk_entry = {
        "url": CHUNK_URL,
        "bytes": len(raw_bytes),
        "gzip": CHUNK_GZ_URL,
        "gzipBytes": len(gz_bytes),
    }
    chunk_idx = next((i for i, c in enumerate(atlas["chunks"]) if c["url"] == CHUNK_URL), None)
    if chunk_idx is None:
        chunk_idx = len(atlas["chunks"])
        atlas["chunks"].append(chunk_entry)
    else:
        atlas["chunks"][chunk_idx] = chunk_entry

    for p in new_parts:
        p["chunk"] = chunk_idx

    atlas["parts"].extend(new_parts)
    atlas["concepts"].extend(new_concepts)
    atlas["triangles"] = int(atlas["triangles"]) - prev_tris + total_tris

    ATLAS_PATH.write_text(json.dumps(atlas, ensure_ascii=False, separators=(",", ":")))
    print(
        f"Updated {ATLAS_PATH.name}: {len(atlas['parts'])} parts, "
        f"{len(atlas['concepts'])} concepts, {atlas['triangles']:,} triangles"
    )


if __name__ == "__main__":
    main()
