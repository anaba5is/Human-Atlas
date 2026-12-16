# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "scipy"]
# ///
"""Refit the male HuBMAP lung meshes (FIT:lung-00..26) to the BodyParts3D
segmental bronchial trees using a smooth diffeomorphic deformation per lung.

Run from the repository root:
    uv run scripts/refit-male-lungs.py
"""

from __future__ import annotations

import gzip
import json
import re
from pathlib import Path

import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "public" / "models"


def key_of(name: str) -> str | None:
    """Match the exact segmental bronchial tree -> segment key mapping in audit-anatomy.mjs."""
    m = re.match(r"^(left|right) (.+?) segmental bronchial tree$", name, re.I)
    if m:
        return f"{m.group(1)} {m.group(2)}".lower()
    m = re.match(r"^(superior|inferior) lingular bronchial tree$", name, re.I)
    if m:
        return f"left lingula {m.group(1).lower()}"
    m = re.match(r"^(lateral|medial) segmental bronchial tree$", name, re.I)
    if m:
        return f"right {m.group(1).lower()}"
    return None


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
    safe = np.where(norms > 1e-12, norms, 1.0)
    return vn / safe


def generalized_winding_number(
    pts: np.ndarray, pos: np.ndarray, tri: np.ndarray, use_bbox: bool = True
) -> np.ndarray:
    """Vectorized van Oosterom-Strackee generalized winding number for points against one mesh."""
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

    chunk = 256
    w_all = np.zeros(len(q), dtype=np.float64)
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


def voxel_interior_grid(
    meshes: list[tuple[np.ndarray, np.ndarray]], step: float = 2.5
) -> tuple[np.ndarray, np.ndarray, float]:
    """Rasterize union surface and flood-fill interior. Returns (filled_bool_grid, lo_mm, litres)."""
    all_v = np.vstack([v for v, _ in meshes])
    lo = all_v.min(axis=0) - 2.0 * step
    hi = all_v.max(axis=0) + 2.0 * step
    dim = np.ceil((hi - lo) / step).astype(int) + 1
    surface = np.zeros(tuple(dim), dtype=bool)

    for pos, tri in meshes:
        va = pos[tri[:, 0]]
        vb = pos[tri[:, 1]]
        vc = pos[tri[:, 2]]
        e1 = np.linalg.norm(vb - va, axis=1)
        e2 = np.linalg.norm(vc - va, axis=1)
        e3 = np.linalg.norm(vc - vb, axis=1)
        max_edge = np.maximum(np.maximum(e1, e2), e3)
        steps_arr = np.maximum(1, np.ceil(max_edge / (step * 0.5)).astype(int))
        max_s = int(steps_arr.max())
        for s in range(1, max_s + 1):
            m = steps_arr == s
            if not np.any(m):
                continue
            ta, tb, tc = va[m], vb[m], vc[m]
            bary = []
            for u in range(s + 1):
                for v in range(s + 1 - u):
                    bary.append((1.0 - (u + v) / s, u / s, v / s))
            bary = np.array(bary, dtype=np.float64)
            samp = (
                bary[None, :, 0:1] * ta[:, None, :]
                + bary[None, :, 1:2] * tb[:, None, :]
                + bary[None, :, 2:3] * tc[:, None, :]
            ).reshape(-1, 3)
            ijk = np.floor((samp - lo) / step).astype(int)
            valid = np.all((ijk >= 0) & (ijk < dim), axis=1)
            ijk = ijk[valid]
            surface[ijk[:, 0], ijk[:, 1], ijk[:, 2]] = True

    filled = nd.binary_fill_holes(surface)
    litres = float(filled.sum()) * (step**3) / 1e6
    return filled, lo, litres


def query_voxel_grid(filled: np.ndarray, lo: np.ndarray, step: float, pts: np.ndarray) -> np.ndarray:
    dim = np.array(filled.shape)
    q_ijk = np.floor((pts - lo) / step).astype(int)
    in_bounds = np.all((q_ijk >= 0) & (q_ijk < dim), axis=1)
    inside = np.zeros(len(pts), dtype=bool)
    vb_ijk = q_ijk[in_bounds]
    inside[in_bounds] = filled[vb_ijk[:, 0], vb_ijk[:, 1], vb_ijk[:, 2]]
    return inside


def build_skin_checker(skin_pos: np.ndarray, skin_tri: np.ndarray):
    """Exact +z ray-crossing skin containment check matching validate-female-fit.mjs."""
    a = skin_pos[skin_tri[:, 0]]
    b = skin_pos[skin_tri[:, 1]]
    c = skin_pos[skin_tri[:, 2]]
    ux = b[:, 0] - a[:, 0]
    uy = b[:, 1] - a[:, 1]
    vx = c[:, 0] - a[:, 0]
    vy = c[:, 1] - a[:, 1]
    det = ux * vy - uy * vx
    valid_t = np.abs(det) > 1e-12
    a, b, c = a[valid_t], b[valid_t], c[valid_t]
    ux, uy, vx, vy, det = ux[valid_t], uy[valid_t], vx[valid_t], vy[valid_t], det[valid_t]
    tmin_x = np.minimum(np.minimum(a[:, 0], b[:, 0]), c[:, 0])
    tmax_x = np.maximum(np.maximum(a[:, 0], b[:, 0]), c[:, 0])
    tmin_y = np.minimum(np.minimum(a[:, 1], b[:, 1]), c[:, 1])
    tmax_y = np.maximum(np.maximum(a[:, 1], b[:, 1]), c[:, 1])
    band = (tmax_y >= 1120.0) & (tmin_y <= 1520.0)
    a, b, c = a[band], b[band], c[band]
    ux, uy, vx, vy, det = ux[band], uy[band], vx[band], vy[band], det[band]
    tmin_x, tmax_x = tmin_x[band], tmax_x[band]
    tmin_y, tmax_y = tmin_y[band], tmax_y[band]

    def is_inside(pts: np.ndarray) -> np.ndarray:
        inside = np.zeros(len(pts), dtype=bool)
        for i, p in enumerate(pts):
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
    lam: float = 0.35,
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
        scale = np.minimum(1.0, max_step / np.maximum(norms, 1e-12))
        out *= scale
    return out


def cluster_anchors(
    anchors: np.ndarray, disps: np.ndarray, cell_mm: float
) -> tuple[np.ndarray, np.ndarray]:
    """Aggregate nearby control points on a spatial grid by averaging positions and displacements."""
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


def build_welded_laplacian(V0: np.ndarray, meshes_tri: list[tuple[int, np.ndarray]]):
    """Build welded vertex adjacency across all meshes of one lung for displacement smoothing."""
    keys = np.round(V0 * 10.0).astype(int)  # 0.1 mm weld
    _, inv = np.unique(keys, axis=0, return_inverse=True)
    n_w = int(inv.max()) + 1

    edges_u = []
    edges_v = []
    for offset, tri in meshes_tri:
        wt = inv[tri + offset]
        for a, b in ((0, 1), (1, 2), (2, 0)):
            edges_u.append(wt[:, a])
            edges_v.append(wt[:, b])
            edges_u.append(wt[:, b])
            edges_v.append(wt[:, a])
    u = np.concatenate(edges_u)
    v = np.concatenate(edges_v)
    valid = u != v
    u, v = u[valid], v[valid]
    deg = np.bincount(u, minlength=n_w).astype(np.float64)
    deg = np.maximum(deg, 1.0)[:, None]

    # Map from welded vertices back to original vertices
    counts_w = np.bincount(inv, minlength=n_w).astype(np.float64)[:, None]

    def smooth_displacement(V: np.ndarray, iters: int = 3, alpha: float = 0.4) -> np.ndarray:
        D = V - V0
        Dw = np.zeros((n_w, 3), dtype=np.float64)
        np.add.at(Dw, inv, D)
        Dw /= counts_w
        for _ in range(iters):
            acc = np.zeros_like(Dw)
            np.add.at(acc, u, Dw[v])
            avg = acc / deg
            Dw = (1.0 - alpha) * Dw + alpha * avg
        return V0 + Dw[inv]

    return smooth_displacement


def refit_one_lung(
    side: str,
    lung_meshes: list[tuple[dict, np.ndarray, np.ndarray]],
    trees: dict[str, np.ndarray],
    skin_inside,
) -> list[np.ndarray]:
    """Smoothly deform all meshes of one lung (shared continuous 3D field) to enclose its trees."""
    offsets = []
    cur = 0
    for _, pos, _ in lung_meshes:
        offsets.append((cur, cur + len(pos)))
        cur += len(pos)
    V0 = np.vstack([pos for _, pos, _ in lung_meshes]).astype(np.float64)
    V = V0.copy()

    smooth_disp = build_welded_laplacian(
        V0, [(offsets[i][0], lung_meshes[i][2]) for i in range(len(lung_meshes))]
    )

    seg_indices: dict[str, int] = {}
    for idx, (part, _, _) in enumerate(lung_meshes):
        lname = part["name"].lower()
        if lname.endswith(" bronchopulmonary segment"):
            seg_indices[lname.removesuffix(" bronchopulmonary segment")] = idx

    seg_keys = sorted(seg_indices.keys())

    def build_sample(stride: int):
        pts_list, lbl_list = [], []
        for k_idx, k in enumerate(seg_keys):
            pts = trees[k][::stride]
            pts_list.append(pts)
            lbl_list.append(np.full(len(pts), k_idx, dtype=int))
        return np.vstack(pts_list), np.concatenate(lbl_list)

    opt_pts, opt_lbl = build_sample(4)
    eval_pts, eval_lbl = build_sample(2)

    def current_meshes():
        return [(V[s:e], lung_meshes[i][2]) for i, (s, e) in enumerate(offsets)]

    def segment_interior_centroids(step_voxel: float = 6.5) -> np.ndarray:
        """Compute true volumetric interior centroid of each segment via voxel winding numbers."""
        filled, lo, _ = voxel_interior_grid(current_meshes(), step=step_voxel)
        ijk = np.argwhere(filled)
        vox_pts = lo + (ijk + 0.5) * step_voxel
        W = np.zeros((len(vox_pts), len(seg_keys)), dtype=np.float64)
        for k_idx, k in enumerate(seg_keys):
            m_idx = seg_indices[k]
            s, e = offsets[m_idx]
            W[:, k_idx] = generalized_winding_number(vox_pts, V[s:e], lung_meshes[m_idx][2])
        best = np.argmax(W, axis=1)
        best_w = W[np.arange(len(vox_pts)), best]
        ctrs = np.zeros((len(seg_keys), 3), dtype=np.float64)
        for k_idx, k in enumerate(seg_keys):
            m = (best == k_idx) & (best_w > 0.1)
            if np.any(m):
                ctrs[k_idx] = vox_pts[m].mean(axis=0)
            else:
                s, e = offsets[seg_indices[k]]
                ctrs[k_idx] = V[s:e].mean(axis=0)
        return ctrs

    def eval_fit(pts: np.ndarray, lbl: np.ndarray, step_voxel: float = 2.5):
        meshes = current_meshes()
        filled, lo, litres = voxel_interior_grid(meshes, step=step_voxel)
        in_lung = query_voxel_grid(filled, lo, step_voxel, pts)
        W = np.zeros((len(pts), len(seg_keys)), dtype=np.float64)
        for k_idx, k in enumerate(seg_keys):
            m_idx = seg_indices[k]
            s, e = offsets[m_idx]
            W[:, k_idx] = generalized_winding_number(pts, V[s:e], lung_meshes[m_idx][2])
        best_seg = np.argmax(W, axis=1)
        best_w = W[np.arange(len(pts)), best_seg]
        in_own = in_lung & (best_w > 0.05) & (best_seg == lbl)
        return in_lung, in_own, W, best_seg, litres

    # Phase 1: Gentle compositional Gaussian RBF alignment of true interior segment centroids -> tree centroids
    tree_ctrs = np.array([trees[k].mean(axis=0) for k in seg_keys], dtype=np.float64)
    for _ in range(4):
        seg_ctrs = segment_interior_centroids(step_voxel=7.0)
        disp = (tree_ctrs - seg_ctrs) * 0.30
        u = rbf_gaussian_field(V, seg_ctrs, disp, sigma=55.0, lam=0.45, max_step=6.0)
        V = V + u

    # Phase 2: Smooth winding-number-gradient + outer-envelope diffeomorphic refinement
    # Keep sigma >= 18 mm and smooth the displacement field D = V - V0 to preserve HuBMAP pleural curvature!
    schedule = [
        (36.0, 4.5, 13.0, 0.50, 3.0, 7, False),
        (28.0, 3.5, 11.0, 0.45, 2.5, 8, False),
        (22.0, 2.8, 9.5, 0.40, 2.5, 8, False),
        (18.0, 2.2, 8.5, 0.40, 2.0, 8, True),
    ]
    h_grad = 2.5  # mm finite-difference step for winding number gradient

    for sigma, max_step, cell_mm, lam, vstep, iters, use_full in schedule:
        pts = eval_pts if use_full else opt_pts
        lbl = eval_lbl if use_full else opt_lbl
        for _ in range(iters):
            in_lung, in_own, W, best_seg, _ = eval_fit(pts, lbl, step_voxel=vstep)
            if in_lung.mean() >= 0.994 and in_own.mean() >= 0.955:
                break

            seg_ctrs = segment_interior_centroids(step_voxel=7.0)
            lung_kd = cKDTree(V)

            own_w = W[np.arange(len(pts)), lbl]
            W_comp = W.copy()
            W_comp[np.arange(len(pts)), lbl] = -1e9
            other_seg = np.argmax(W_comp, axis=1)
            max_other_w = W_comp[np.arange(len(pts)), other_seg]

            anchors_list = []
            disps_list = []

            # 1) Points OUTSIDE the lung: push nearest lung surface outward past q with 5.5 mm margin
            out_idx = np.where(~in_lung)[0]
            if len(out_idx) > 0:
                q_out = pts[out_idx]
                _, i_near = lung_kd.query(q_out)
                p_near = V[i_near]
                vec = q_out - p_near
                dist = np.linalg.norm(vec, axis=1, keepdims=True)
                safe_d = np.maximum(dist, 1e-4)
                pull = vec + (5.5 / safe_d) * vec
                anchors_list.append(p_near)
                disps_list.append(pull)

            # 2) Points INSIDE lung but claimed by WRONG segment (or low margin)
            wrong_idx = np.where(in_lung & ((~in_own) | (own_w < max_other_w + 0.08)))[0]
            if len(wrong_idx) > 0:
                q_w = pts[wrong_idx]
                own_k = lbl[wrong_idx]
                oth_k = other_seg[wrong_idx]

                grad = np.zeros((len(wrong_idx), 3), dtype=np.float64)
                for axis in range(3):
                    shift = np.zeros(3, dtype=np.float64)
                    shift[axis] = h_grad
                    q_plus = q_w + shift
                    q_minus = q_w - shift
                    dw_plus = np.zeros(len(wrong_idx), dtype=np.float64)
                    dw_minus = np.zeros(len(wrong_idx), dtype=np.float64)
                    for k_idx in range(len(seg_keys)):
                        m_own = own_k == k_idx
                        m_oth = oth_k == k_idx
                        if not (np.any(m_own) or np.any(m_oth)):
                            continue
                        m_idx = seg_indices[seg_keys[k_idx]]
                        s, e = offsets[m_idx]
                        pos_s, tri_s = V[s:e], lung_meshes[m_idx][2]
                        if np.any(m_own):
                            dw_plus[m_own] += generalized_winding_number(
                                q_plus[m_own], pos_s, tri_s, use_bbox=False
                            )
                            dw_minus[m_own] += generalized_winding_number(
                                q_minus[m_own], pos_s, tri_s, use_bbox=False
                            )
                        if np.any(m_oth):
                            dw_plus[m_oth] -= generalized_winding_number(
                                q_plus[m_oth], pos_s, tri_s, use_bbox=False
                            )
                            dw_minus[m_oth] -= generalized_winding_number(
                                q_minus[m_oth], pos_s, tri_s, use_bbox=False
                            )
                    grad[:, axis] = (dw_plus - dw_minus) / (2.0 * h_grad)

                g_norm = np.linalg.norm(grad, axis=1, keepdims=True)
                fallback = q_w - seg_ctrs[own_k]
                fb_norm = np.linalg.norm(fallback, axis=1, keepdims=True)
                fb_dir = fallback / np.maximum(fb_norm, 1e-4)

                use_grad = g_norm[:, 0] > 0.008
                direction = np.where(use_grad[:, None], -grad / np.maximum(g_norm, 1e-12), fb_dir)
                step_mag = np.where(~in_own[wrong_idx], max_step * 1.3, max_step * 0.5)[:, None]
                disp_w = direction * step_mag
                anchors_list.append(q_w)
                disps_list.append(disp_w)

            if not anchors_list:
                break

            all_a = np.vstack(anchors_list)
            all_d = np.vstack(disps_list)
            ca, cd = cluster_anchors(all_a, all_d, cell_mm=cell_mm)
            d_norms = np.linalg.norm(cd, axis=1, keepdims=True)
            cd *= np.minimum(1.0, (max_step * 1.5) / np.maximum(d_norms, 1e-12))

            u = rbf_gaussian_field(V, ca, cd, sigma=sigma, lam=lam, max_step=max_step)
            V = V + u

            # Smooth the displacement field D = V - V0 along the welded mesh graph to prevent creases/dimples
            V = smooth_disp(V, iters=3, alpha=0.35)

            # Soft midline barrier
            if side == "left":
                bad_x = V[:, 0] < 2.0
                if np.any(bad_x):
                    V[bad_x, 0] = 2.0 + 0.5 * (V[bad_x, 0] - 2.0)
            else:
                bad_x = V[:, 0] > -2.0
                if np.any(bad_x):
                    V[bad_x, 0] = -2.0 + 0.5 * (V[bad_x, 0] + 2.0)

    # Final gentle displacement smoothing & hard midline separation
    V = smooth_disp(V, iters=4, alpha=0.35)
    if side == "left":
        V[:, 0] = np.maximum(V[:, 0], 1.5)
    else:
        V[:, 0] = np.minimum(V[:, 0], -1.5)

    # Skin containment projection (guarantee 0 vertices outside skin)
    lung_center = V.mean(axis=0)
    for _ in range(15):
        inside_skin = skin_inside(V)
        if np.all(inside_skin):
            break
        bad = np.where(~inside_skin)[0]
        anchors = V[bad]
        to_ctr = lung_center[None, :] - anchors
        norms = np.linalg.norm(to_ctr, axis=1, keepdims=True)
        disps = (to_ctr / np.maximum(norms, 1e-12)) * 4.0
        ca, cd = cluster_anchors(anchors, disps, cell_mm=8.0)
        u = rbf_gaussian_field(V, ca, cd, sigma=18.0, lam=0.25, max_step=3.0)
        V = V + u

    in_lung, in_own, _, _, litres = eval_fit(eval_pts, eval_lbl, step_voxel=2.0)
    print(
        f"[{side:5s}] vol={litres:.2f} L | inside lung: {in_lung.mean()*100:5.1f}%, "
        f"inside named segment: {in_own.mean()*100:5.1f}%, "
        f"outside skin: {int((~skin_inside(V)).sum())}"
    )
    for k_idx, k in enumerate(seg_keys):
        m = eval_lbl == k_idx
        print(f"    {k:25s}: lung={in_lung[m].mean()*100:5.1f}%  own={in_own[m].mean()*100:5.1f}%")

    return [V[s:e] for s, e in offsets]


def main():
    atlas_path = MODELS_DIR / "atlas.json"
    atlas = json.loads(atlas_path.read_text())

    chunk_bytes = [
        bytearray((MODELS_DIR / Path(c["url"]).name).read_bytes()) for c in atlas["chunks"]
    ]

    def read_mesh(p: dict) -> tuple[np.ndarray, np.ndarray]:
        b = chunk_bytes[p["chunk"]]
        pos = (
            np.frombuffer(b, "<f4", 3 * p["vertexCount"], p["positions"])
            .reshape(-1, 3)
            .astype(float)
            * 1000.0
        )
        tri = np.frombuffer(b, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3).copy()
        return pos, tri

    tree_groups: dict[str, list[np.ndarray]] = {}
    for p in atlas["parts"]:
        k = key_of(p["name"])
        if k is not None:
            tree_groups.setdefault(k, []).append(read_mesh(p)[0])
    trees = {k: np.vstack(v) for k, v in tree_groups.items()}

    skin_part = next(p for p in atlas["parts"] if p["id"] == "FJ2810")
    skin_pos, skin_tri = read_mesh(skin_part)
    skin_inside = build_skin_checker(skin_pos, skin_tri)

    lung_parts = sorted(
        [p for p in atlas["parts"] if p["id"].startswith("FIT:lung-")],
        key=lambda p: int(p["id"].split("-")[1]),
    )
    left_meshes = [(p, *read_mesh(p)) for p in lung_parts[:13]]
    right_meshes = [(p, *read_mesh(p)) for p in lung_parts[13:]]

    new_left = refit_one_lung("left", left_meshes, trees, skin_inside)
    new_right = refit_one_lung("right", right_meshes, trees, skin_inside)

    organ_chunk_idx = lung_parts[0]["chunk"]
    organ_buf = chunk_bytes[organ_chunk_idx]

    for (part, _, tri), new_pos_mm in list(zip(left_meshes, new_left)) + list(
        zip(right_meshes, new_right)
    ):
        pos_m = (new_pos_mm / 1000.0).astype("<f4")
        vn = compute_vertex_normals(pos_m.astype(np.float64), tri)
        norm_i16 = np.round(np.clip(vn, -1.0, 1.0) * 32767.0).astype("<i2")

        p_bytes = pos_m.tobytes()
        n_bytes = norm_i16.tobytes()
        p_off = part["positions"]
        n_off = part["normals"]
        assert len(p_bytes) == part["vertexCount"] * 3 * 4
        assert len(n_bytes) == part["vertexCount"] * 3 * 2
        organ_buf[p_off : p_off + len(p_bytes)] = p_bytes
        organ_buf[n_off : n_off + len(n_bytes)] = n_bytes
        part["bounds"] = [pos_m.min(axis=0).tolist(), pos_m.max(axis=0).tolist()]

    organ_name = Path(atlas["chunks"][organ_chunk_idx]["url"]).name
    organ_path = MODELS_DIR / organ_name
    organ_gz_path = MODELS_DIR / (organ_name + ".gz")
    raw_bytes = bytes(organ_buf)
    packed = gzip.compress(raw_bytes, compresslevel=9, mtime=0)
    organ_path.write_bytes(raw_bytes)
    organ_gz_path.write_bytes(packed)
    atlas["chunks"][organ_chunk_idx]["bytes"] = len(raw_bytes)
    atlas["chunks"][organ_chunk_idx]["gzipBytes"] = len(packed)

    atlas_path.write_text(json.dumps(atlas, ensure_ascii=False, separators=(",", ":")))
    print(
        f"Wrote {organ_path.name} ({len(raw_bytes)} B), {organ_gz_path.name} ({len(packed)} B), and updated atlas.json."
    )


if __name__ == "__main__":
    main()
