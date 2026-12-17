# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "scipy", "trimesh", "scikit-image", "fast-simplification"]
# ///
"""Build and import the Male Fibrous Pericardium (FIT:fibrous-pericardium) into a
standalone binary chunk (public/models/pericardium-male.bin + .bin.gz).

Anatomical construction (landmark-derived envelope pending Milestone 10 anatomist review):
  - Source geometry: all 18 BodyParts3D male cardiac meshes in atlas.json (excluding
    cerebral ventricles and FIT:interventricular-septum) plus the proximal intrapericardial
    roots of the ascending aorta (FJ3413), pulmonary trunk (FJ2966), superior vena cava
    (FJ3645), and inferior vena cava (FJ3441) within the pericardial reflection zone.
  - Volumetric SDF + Gaussian smoothing + +2.2 mm outward offset produces a smooth,
    closed, manifold, outward-facing conical sac enclosing the heart and proximal vessel
    roots.
  - Gently flattened inferiorly where the fibrous pericardium fuses with the central
    tendon of the diaphragm (FJ3131).
  - Clamped inside the mediastinal boundaries defined by parietal pleura (ZA:pleura) and
    verified strictly inside male skin (FJ2810).

Run from the repository root:
    uv run scripts/import-male-pericardium.py

The script is idempotent: repeat runs replace any prior pericardium-male.bin chunk and
FIT:fibrous-pericardium entries in public/models/atlas.json.
"""

from __future__ import annotations

import gzip
import json
from pathlib import Path

import fast_simplification
import numpy as np
import trimesh
from scipy import ndimage as nd
from skimage.measure import marching_cubes

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "public" / "models"
ATLAS_PATH = MODELS_DIR / "atlas.json"

CHUNK_FILENAME = "pericardium-male.bin"
CHUNK_URL = f"/models/{CHUNK_FILENAME}"
CHUNK_GZ_URL = f"/models/{CHUNK_FILENAME}.gz"

PART_ID = "FIT:fibrous-pericardium"
PART_NAME = "Fibrous pericardium"
PART_SYSTEM = "connective"
FITTED_SOURCE = "Derived from BodyParts3D heart envelope (CC BY 4.0)"

# Cerebral ventricles are tagged system='cardiac' in BodyParts3D; exclude them.
CEREBRAL_VENTRICLE_IDS = {"FJ1730", "FJ1731", "FJ1752", "FJ1767", "FJ1814"}
EXCLUDED_CARDIAC_IDS = CEREBRAL_VENTRICLE_IDS | {"FIT:interventricular-septum"}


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
    band = (tmax_y >= 1180.0) & (tmin_y <= 1450.0)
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


def clip_mesh_y(
    pos_mm: np.ndarray, tri: np.ndarray, y_min: float | None = None, y_max: float | None = None
) -> tuple[np.ndarray, np.ndarray]:
    """Keep triangles whose vertices all fall within [y_min, y_max] (mm)."""
    yv = pos_mm[tri][:, :, 1]
    mask = np.ones(len(tri), dtype=bool)
    if y_min is not None:
        mask &= np.all(yv >= y_min, axis=1)
    if y_max is not None:
        mask &= np.all(yv <= y_max, axis=1)
    sub_tri = tri[mask]
    if len(sub_tri) == 0:
        return np.zeros((0, 3), dtype=np.float64), np.zeros((0, 3), dtype=np.uint32)
    used, inv = np.unique(sub_tri, return_inverse=True)
    return pos_mm[used], inv.reshape(-1, 3).astype(np.uint32)


def voxelize_union(
    meshes_mm: list[tuple[np.ndarray, np.ndarray]], step_mm: float = 1.5
) -> tuple[np.ndarray, np.ndarray]:
    """Rasterize union of triangle surfaces onto a padded voxel grid and flood-fill interior."""
    all_v = np.vstack([v for v, _ in meshes_mm if len(v) > 0])
    pad = 8.0 * step_mm
    lo = all_v.min(axis=0) - pad
    hi = all_v.max(axis=0) + pad
    dim = np.ceil((hi - lo) / step_mm).astype(int) + 1
    surf = np.zeros(tuple(dim), dtype=bool)

    for pos, tri in meshes_mm:
        if len(tri) == 0:
            continue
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


def smooth_max(a: np.ndarray, b: np.ndarray, k: float) -> np.ndarray:
    """C1 smooth maximum of two signed distance fields (CSG intersection / subtraction)."""
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0.0, 1.0)
    return a * (1.0 - h) + b * h + k * h * (1.0 - h)


def sample_shell_sdf(
    shell_mm: tuple[np.ndarray, np.ndarray],
    grid_lo: np.ndarray,
    grid_dim: np.ndarray,
    grid_step: float,
    shell_step: float = 2.5,
) -> np.ndarray:
    """Compute signed distance (negative inside, positive outside) of a closed shell
    sampled onto the target voxel grid."""
    filled, s_lo = voxelize_union([shell_mm], step_mm=shell_step)
    filled = nd.binary_fill_holes(filled)
    s_sdf = (nd.distance_transform_edt(~filled) - nd.distance_transform_edt(filled)) * shell_step
    s_sdf = nd.gaussian_filter(s_sdf, sigma=0.8)

    # Map target grid coordinates into shell grid index space
    xs = (grid_lo[0] + np.arange(grid_dim[0]) * grid_step - s_lo[0]) / shell_step
    ys = (grid_lo[1] + np.arange(grid_dim[1]) * grid_step - s_lo[1]) / shell_step
    zs = (grid_lo[2] + np.arange(grid_dim[2]) * grid_step - s_lo[2]) / shell_step
    gx, gy, gz = np.meshgrid(xs, ys, zs, indexing="ij")
    coords = np.array([gx.ravel(), gy.ravel(), gz.ravel()])
    sampled = nd.map_coordinates(s_sdf, coords, order=1, mode="constant", cval=50.0)
    return sampled.reshape(tuple(grid_dim))


def build_fibrous_pericardium(
    heart_meshes_mm: list[tuple[np.ndarray, np.ndarray]],
    vessel_meshes_mm: list[tuple[np.ndarray, np.ndarray]],
    diaphragm_mm: np.ndarray,
    pleura_shells_mm: list[tuple[np.ndarray, np.ndarray]],
    skin_inside,
    offset_mm: float = 2.2,
    target_tris: int = 5000,
) -> tuple[np.ndarray, np.ndarray, dict]:
    """Construct a smooth, watertight, manifold fibrous pericardium sac via volumetric SDF."""
    source_meshes_mm = heart_meshes_mm + vessel_meshes_mm
    step_mm = 1.5
    filled, lo = voxelize_union(source_meshes_mm, step_mm=step_mm)

    # Close sulci and vessel-root crevices so the fibrous pericardium forms a continuous sac
    # enclosing the heart and proximal great vessel roots.
    filled = nd.binary_closing(filled, iterations=3)
    filled = nd.binary_fill_holes(filled)

    dist_out = nd.distance_transform_edt(~filled) * step_mm
    dist_in = nd.distance_transform_edt(filled) * step_mm
    sdf = dist_out - dist_in

    # Smooth the SDF and shift by +offset_mm so level=0 is the outer pericardial sac
    sdf_sac = nd.gaussian_filter(sdf, sigma=2.2) - offset_mm

    # Gently flatten the inferior base in SDF space where the fibrous pericardium fuses with
    # the central tendon of the diaphragm (FJ3131).
    heart_all_mm = np.vstack([v for v, _ in heart_meshes_mm if len(v) > 0])
    heart_y_min = float(heart_all_mm[:, 1].min())
    hx_lo, hx_hi = float(heart_all_mm[:, 0].min()), float(heart_all_mm[:, 0].max())
    hz_lo, hz_hi = float(heart_all_mm[:, 2].min()), float(heart_all_mm[:, 2].max())
    diaph_under = diaphragm_mm[
        (diaphragm_mm[:, 0] >= hx_lo)
        & (diaphragm_mm[:, 0] <= hx_hi)
        & (diaphragm_mm[:, 2] >= hz_lo)
        & (diaphragm_mm[:, 2] <= hz_hi)
    ]
    diaph_floor_y = min(heart_y_min - 0.5, float(np.percentile(diaph_under[:, 1], 88)))
    diaph_floor_y = max(diaph_floor_y, heart_y_min - 2.0)

    dim = np.array(sdf_sac.shape, dtype=int)
    y_coords = lo[1] + np.arange(dim[1]) * step_mm
    d_floor = (diaph_floor_y - y_coords)[None, :, None]
    sdf_sac = smooth_max(sdf_sac, np.broadcast_to(d_floor, sdf_sac.shape), k=7.0)

    # Strictly clamp inside the mediastinal boundaries defined by parietal pleura (ZA:pleura)
    # by smoothly subtracting both parietal pleural cavities in SDF space.
    for pl_shell in pleura_shells_mm:
        pl_sdf = sample_shell_sdf(pl_shell, lo, dim, step_mm, shell_step=2.5)
        sdf_sac = smooth_max(sdf_sac, 1.2 - pl_sdf, k=3.5)

    verts, faces, _, _ = marching_cubes(
        sdf_sac, level=0.0, spacing=(step_mm, step_mm, step_mm)
    )
    verts = verts + lo

    # Keep only the single largest watertight component
    mesh = trimesh.Trimesh(vertices=verts, faces=faces, process=True)
    comps = mesh.split(only_watertight=True)
    if comps:
        mesh = max(comps, key=lambda c: len(c.faces))
    verts = np.asarray(mesh.vertices, dtype=np.float64)
    faces = np.asarray(mesh.faces, dtype=np.int32)

    # Decimate cleanly to ~5,000 triangles with 0 topology defects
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
        v_dec = taubin_smooth(v_dec, f_dec, iters=3, lam=0.32, mu=-0.33)
        st = audit_mesh_stats(v_dec / 1000.0, f_dec)
        if (
            st["closed"]
            and st["flip"] == 0
            and st["degen"] == 0
            and st["components"] == 1
            and 4000 <= st["tris"] <= 6000
        ):
            best_v, best_f = v_dec, f_dec
            break
    if best_v is None:
        raise RuntimeError("Failed to decimate clean manifold fibrous pericardium mesh")

    V = best_v
    F = best_f

    # Ensure outward-facing winding
    st = audit_mesh_stats(V / 1000.0, F)
    if st["volume_ml"] < 0:
        F = F[:, [0, 2, 1]].copy()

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

    # Measure final pleura clearance
    final_in_pleura = sum(
        int(np.sum(generalized_winding_number(V, pl_pos_mm, pl_tri) > 0.5))
        for pl_pos_mm, pl_tri in pleura_shells_mm
    )

    metrics = {
        "diaphragm_floor_y_mm": float(diaph_floor_y),
        "final_in_pleura": int(final_in_pleura),
    }
    return V / 1000.0, F, metrics


def pack_part(
    buf: bytearray,
    part_id: str,
    display_name: str,
    system: str,
    pos_m: np.ndarray,
    tri_u32: np.ndarray,
    fitted_source: str,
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

    # Diaphragm (FJ3131)
    diaph_pos_m, _ = read_bp_m("FJ3131")
    diaphragm_mm = diaph_pos_m * 1000.0

    # Parietal pleura left & right shells (ZA:pleura)
    pl_pos_m, pl_tri = read_bp_m("ZA:pleura")
    pl_mesh = trimesh.Trimesh(vertices=pl_pos_m * 1000.0, faces=pl_tri, process=True)
    pl_comps = pl_mesh.split(only_watertight=True)
    pl_left = max([c for c in pl_comps if c.vertices[:, 0].mean() > 0], key=lambda c: abs(c.volume))
    pl_right = max([c for c in pl_comps if c.vertices[:, 0].mean() < 0], key=lambda c: abs(c.volume))
    pleura_shells_mm = [
        (np.asarray(pl_left.vertices, dtype=np.float64), np.asarray(pl_left.faces, dtype=np.uint32)),
        (np.asarray(pl_right.vertices, dtype=np.float64), np.asarray(pl_right.faces, dtype=np.uint32)),
    ]

    # Source meshes: all Male BP3D cardiac parts (excluding cerebral ventricles & septum)
    heart_ids = [
        p["id"]
        for p in atlas["parts"]
        if p["system"] == "cardiac" and p["id"] not in EXCLUDED_CARDIAC_IDS
    ]
    heart_meshes_mm: list[tuple[np.ndarray, np.ndarray]] = []
    for pid in heart_ids:
        pos_m, tri = read_bp_m(pid)
        heart_meshes_mm.append((pos_m * 1000.0, tri))

    # Proximal great vessel roots within the pericardial reflection zone:
    #   FJ3413 Ascending aorta: intrapericardial up to ~1358 mm
    #   FJ2966 Pulmonary trunk: intrapericardial up to ~1362 mm
    #   FJ3645 Superior vena cava: proximal root up to ~1366 mm
    #   FJ3441 Inferior vena cava: short intrathoracic root above ~1248 mm
    vessel_clips = [
        ("FJ3413", None, 1358.0),
        ("FJ2966", None, 1362.0),
        ("FJ3645", None, 1366.0),
        ("FJ3441", 1248.0, None),
    ]
    vessel_meshes_mm: list[tuple[np.ndarray, np.ndarray]] = []
    for pid, y_lo, y_hi in vessel_clips:
        pos_m, tri = read_bp_m(pid)
        clipped = clip_mesh_y(pos_m * 1000.0, tri, y_min=y_lo, y_max=y_hi)
        if len(clipped[1]) > 0:
            vessel_meshes_mm.append(clipped)

    print(
        f"=== Building Fibrous Pericardium from {len(heart_ids)} cardiac meshes + "
        f"{len(vessel_meshes_mm)} proximal great vessel roots ==="
    )
    pos_m, tri_u32, metrics = build_fibrous_pericardium(
        heart_meshes_mm=heart_meshes_mm,
        vessel_meshes_mm=vessel_meshes_mm,
        diaphragm_mm=diaphragm_mm,
        pleura_shells_mm=pleura_shells_mm,
        skin_inside=skin_inside,
        offset_mm=2.2,
        target_tris=5000,
    )

    pos_f32 = pos_m.astype("<f4")
    stats = audit_mesh_stats(pos_f32.astype(np.float64), tri_u32)
    out_skin = int(np.sum(~skin_inside(pos_f32.astype(np.float64) * 1000.0)))

    print("\n=== Final Mesh Topology & Containment Audit ===")
    print(
        f"  {PART_ID:28s} V={stats['verts']:5d} T={stats['tris']:5d} comp={stats['components']} "
        f"bnd={stats['bnd']} nm={stats['nm']} flip={stats['flip']} degen={stats['degen']} "
        f"closed={stats['closed']} inv={stats['inverted']} vol={stats['volume_ml']:7.1f} mL "
        f"outSkin={out_skin} inPleura={metrics['final_in_pleura']}"
    )
    print(
        f"  Diaphragm fusion floor y={metrics['diaphragm_floor_y_mm']:.1f} mm, "
        f"bounds mm={pos_f32.min(axis=0).round(4) * 1000.0} .. {pos_f32.max(axis=0).round(4) * 1000.0}"
    )

    assert stats["closed"], f"{PART_ID} is not closed: {stats}"
    assert stats["bnd"] == 0, f"{PART_ID} has boundary edges: {stats}"
    assert stats["nm"] == 0, f"{PART_ID} has non-manifold edges: {stats}"
    assert stats["flip"] == 0, f"{PART_ID} has flipped winding: {stats}"
    assert stats["degen"] == 0, f"{PART_ID} has degenerate triangles: {stats}"
    assert not stats["inverted"], f"{PART_ID} has inverted normals: {stats}"
    assert stats["components"] == 1, f"{PART_ID} has multiple components: {stats}"
    assert out_skin == 0, f"{PART_ID} has {out_skin} vertices outside male skin (FJ2810)"
    assert 4000 <= stats["tris"] <= 6000, f"{PART_ID} triangle count out of target range: {stats['tris']}"

    # Pack standalone binary chunk
    buf = bytearray()
    part = pack_part(buf, PART_ID, PART_NAME, PART_SYSTEM, pos_m, tri_u32, FITTED_SOURCE)
    concept = {"id": PART_ID, "name": PART_NAME, "elements": [PART_ID]}
    total_tris = int(stats["tris"])

    raw_bytes = bytes(buf)
    gz_bytes = gzip.compress(raw_bytes, compresslevel=9, mtime=0)
    assert len(gz_bytes) < 80 * 1024, f"Gzipped chunk exceeds 80 KB: {len(gz_bytes)} B"

    (MODELS_DIR / CHUNK_FILENAME).write_bytes(raw_bytes)
    (MODELS_DIR / (CHUNK_FILENAME + ".gz")).write_bytes(gz_bytes)
    print(
        f"\nWrote {CHUNK_FILENAME}: {len(raw_bytes):,} B raw, {len(gz_bytes):,} B gzipped "
        f"({len(gz_bytes) / 1024:.1f} KB), {total_tris:,} triangles"
    )

    # Idempotently update public/models/atlas.json
    prev_tris = sum(p["indexCount"] // 3 for p in atlas["parts"] if p["id"] == PART_ID)
    atlas["parts"] = [p for p in atlas["parts"] if p["id"] != PART_ID]
    atlas["concepts"] = [c for c in atlas["concepts"] if c["id"] != PART_ID]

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

    part["chunk"] = chunk_idx
    atlas["parts"].append(part)
    atlas["concepts"].append(concept)
    atlas["triangles"] = int(atlas["triangles"]) - prev_tris + total_tris

    ATLAS_PATH.write_text(json.dumps(atlas, ensure_ascii=False, separators=(",", ":")))
    print(
        f"Updated {ATLAS_PATH.name}: {len(atlas['parts'])} parts, "
        f"{len(atlas['concepts'])} concepts, {atlas['triangles']:,} triangles"
    )


if __name__ == "__main__":
    main()
