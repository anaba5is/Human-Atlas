# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1"]
# ///
"""Optional offline regeneration of the display registration.

Run with `uv run scripts/fit-female.py` from the repository, then check
with `node scripts/validate-female-fit.mjs`. This is an approximate teaching
visualization; skin containment cannot establish anatomical accuracy.
All fitting calculations use millimeters. No source mesh is overwritten.
"""

import argparse
import json
from itertools import pairwise
from pathlib import Path

import numpy as np
from scipy.ndimage import distance_transform_edt, map_coordinates
from scipy.optimize import least_squares
from scipy.spatial import ConvexHull, cKDTree
from scipy.spatial.transform import Rotation as R

root = Path(__file__).resolve().parents[1]
base = root / "public/models"
meta = json.loads((base / "atlas-female.json").read_text())
cached = {}
parts = {p["id"]: p for p in meta["parts"]}
G = {c["id"]: c["elements"] for c in meta["concepts"]}


def get(p):
    q = parts[p]
    k = q["chunk"]
    if k not in cached:
        cached[k] = (base / Path(meta["chunks"][k]["url"]).name).read_bytes()
    return cached[k]


def pts(p):
    return (
        np.frombuffer(get(p), "<f4", parts[p]["vertexCount"] * 3, parts[p]["positions"])
        .reshape(-1, 3)
        .astype(float)
        * 1000
    )


def faces(p):
    return np.frombuffer(
        get(p), "<u4", parts[p]["indexCount"], parts[p]["indices"]
    ).reshape(-1, 3)


def group(ids):
    return np.vstack([pts(p) for p in ids])


def bname(p):
    return parts[p]["name"]


S = pts("HRAF0003")
F = faces("HRAF0003")


def grid(lo, hi, step, *, cells=False):
    """Rasterize signed distance to the native skin. A +Z ray at each grid
    column enters/leaves the surface at successive triangle intersections.
    Return trilinearly interpolated distances in mm, or voxel units for the
    cranial objective. The sub-voxel offset avoids exact edge-on samples."""

    lo = np.array(lo, dtype=float) + [0.0152, 0.0531, 0.0294]
    shape = np.ceil((np.array(hi) - lo) / step).astype(int)
    tri = (S[F] - lo) / step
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
    outer = (distance_transform_edt(1 - inside) - 0.5).astype("f4")
    outer[inside != 0] = -distance_transform_edt(inside)[inside != 0] + 0.5
    if not cells:
        outer *= step

    def values(P):
        return map_coordinates(outer, ((P - lo) / step).T, order=1, mode="nearest")

    return values


def normalize(v):
    return v / np.linalg.norm(v)


def rot(a, b):
    a = normalize(a)
    b = normalize(b)
    c = np.cross(a, b)
    return (
        R.from_rotvec(normalize(c) * np.arccos(np.clip(a @ b, -1, 1))).as_matrix()
        if np.linalg.norm(c) > 1e-8
        else np.eye(3)
    )


def sim(a, b, c, d):
    a, b, c, d = map(np.asarray, (a, b, c, d))
    r = rot(b - a, d - c) * (np.linalg.norm(d - c) / np.linalg.norm(b - a))
    return np.column_stack([r, c - r @ a])


def apply(m, p):
    return p @ m[:, :3].T + m[:, 3]


def contact(a, b, eps=2):
    """Midpoint of the closest opposing patches, using a 2 mm tolerance."""
    a, b = group(a), group(b)
    d, I = cKDTree(b).query(a)
    k = d < d.min() + eps
    return (a[k] + b[I[k]]).mean(0) / 2


poses = {}


def put(ids, matrix):
    for pid in ids:
        poses[pid] = matrix


def export(path):
    # A single affine matrix per supplemental part. Translation is written in
    # meters, the units of the shipped atlas. Bounds use that same rounded matrix.
    out = {}
    for pid, m in poses.items():
        transform = m.copy()
        transform[:, 3] /= 1000
        transform = np.round(transform, 10)
        v = apply(transform, pts(pid) / 1000)
        out[pid] = {
            "matrix": transform.ravel().tolist(),
            "bounds": np.array([v.min(0), v.max(0)]).round(8).tolist(),
        }
    Path(path).write_text(json.dumps(out, sort_keys=True, separators=(",", ":")) + "\n")


def refine(
    ids, field, m0, anchor, goal, margin=3, ar=1, sc=0.06, tr=3, maxiter=50, samples=450
):
    """Fit a similarity with soft constraints on surface clearance, joint
    positions and deviation from the seed transform. ar weights the landmark
    residuals; sc and tr set the size and translation prior widths."""
    P = group(ids)
    # Sample the largest skin residuals alongside a uniform subset of vertices.
    if len(P) > samples:
        ext = np.argsort(field(apply(m0, P)))[-samples // 4 :]
        P = P[np.unique(np.r_[np.linspace(0, len(P) - 1, samples).astype(int), ext])]
    A = np.asarray(anchor).reshape(-1, 3)
    G = np.asarray(goal).reshape(-1, 3)
    B = apply(m0, A)[0]
    r = m0[:, :3]

    def mat(x):
        k = R.from_rotvec(x[:3] * 0.15).as_matrix() * np.exp(x[3] * sc)
        return np.column_stack([k @ r, k @ (m0[:, 3] - B) + B + x[4:] * tr])

    def f(x):
        m = mat(x)
        geom = np.maximum(field(apply(m, P)) + margin, 0)
        return np.r_[
            geom * (30 / len(P)) ** 0.5, ((apply(m, A) - G) * np.asarray(ar)).ravel(), x
        ]

    res = least_squares(f, np.zeros(7), max_nfev=maxiter, ftol=1e-5)
    return mat(res.x)


def digits(dig, field, m, root, tip, palm):
    # Distinct joints articulate around preserved articular contacts.
    chain = sorted(
        dig,
        key=lambda p: (
            0
            if "first metacarpal" in bname(p)
            else 1
            if "Proximal" in bname(p)
            else 2
            if "Middle" in bname(p)
            else 3
        ),
    )
    joints = (
        [contact(palm, dig)]
        + [contact([u], [v]) for u, v in pairwise(chain)]
        + [pts(chain[-1]).mean(0)]
    )
    base = m[:, :3] / np.cbrt(np.linalg.det(m[:, :3]))
    P = [pts(i) for i in chain]

    def build(x):
        joint = root
        out = []
        centers = []
        for i in range(3):
            r = R.from_rotvec(x[4 * i : 4 * i + 3] * 0.22).as_matrix() @ base
            a = r * (1.14 * np.exp(x[i * 4 + 3] * 0.1))
            offset = joint - a @ joints[i]
            mat = np.column_stack([a, offset])
            out.append(mat)
            joint = a @ joints[i + 1] + offset
            centers.extend((joint - apply(m, joints[i + 1])).tolist())
        return out, centers, joint

    def f(x):
        mats, centers, joint = build(x)
        pos = np.vstack([apply(a, p) for a, p in zip(mats, P)])
        collision = np.maximum(field(pos) + 1.7, 0)
        return np.r_[
            collision * 2.05, (joint - tip) * 0.45, np.array(centers) * 0.10, x
        ]

    start = np.zeros(12)
    for i in range(3):
        start[i * 4 + 3] = np.log(np.cbrt(np.linalg.det(m[:, :3])) / 1.14) * 10
    r = least_squares(f, start, max_nfev=40, ftol=1e-5)
    mats, _, _ = build(r.x)
    for p, fitted in zip(chain, mats):
        put([p], fitted)


def arms(side):
    """The clavicle meets the manubrium. Articulate the upper arm about its
    shoulder, the forearm about the elbow, then the hand about the wrist.
    Mirrored target points come from sampled HRA skin sections. Each side is
    independently optimized against its own surface and source landmarks."""
    mul = np.array([side, 1, 1])
    sign = "left" if side > 0 else "right"
    ids = [id for id in G["BORROWED:arm"] if sign in bname(id).lower()]
    collar = [id for id in ids if "clavicle" in bname(id)]
    scap = [id for id in ids if "scapula" in bname(id)]
    hum = [id for id in ids if "humerus" in bname(id)]
    fore = [id for id in ids if "radius" in bname(id) or "ulna" in bname(id)]
    hand = [id for id in ids if id not in collar + scap + hum + fore]
    palm = [
        id
        for id in hand
        if "phalanx" not in bname(id) and "first metacarpal" not in bname(id)
    ]
    shoulder = contact(scap, hum)
    elbow = 0.55 * contact(hum, fore[1:]) + 0.45 * contact(hum, fore[:1])
    wrist = 0.55 * contact(fore[1:], palm) + 0.45 * contact(fore[:1], palm)
    # clavicle medial end at superolateral corner of native sternal manubrium
    P = group(collar)
    met = P[P[:, 0] * side < (P[:, 0] * side).min() + 7].mean(0)
    lat = contact(collar, scap)
    medtarget = np.array([30, 1338, -30]) * mul + [0 if side == 1 else -6, 0, 0]
    shift = np.array([10, 8, 0]) * mul
    put(scap, np.column_stack([np.eye(3), shift]))
    put(collar, sim(met, lat, medtarget, lat + shift))
    ax0, ax1 = sorted([100 * side, 460 * side])
    armfield = grid([ax0, 840, -190], [ax1, 1430, 70], 2.5)
    hx0, hx1 = sorted([308 * side, 510 * side])
    handfield = grid([hx0, 705, -115], [hx1, 975, 45], 1.15)
    # HRA landmark targets in mm, measured from horizontal cross sections.
    H = shoulder + shift
    E = np.array([243, 1097, -88]) * mul
    W = np.array([357, 898, -50]) * mul
    m1 = sim(shoulder, elbow, H, E)
    m1 = refine(
        hum,
        armfield,
        m1,
        [shoulder, elbow],
        [H, E],
        margin=6,
        ar=np.array([[3], [0.85]]),
    )
    E = apply(m1, elbow)
    put(hum, m1)
    m2 = sim(elbow, wrist, E, W)
    m2 = refine(
        fore, armfield, m2, [elbow, wrist], [E, W], margin=6, ar=np.array([[3], [0.85]])
    )
    W = apply(m2, wrist)
    put(fore, m2)

    # anchor the palm at the radius and ulna. Metacarpal head near the
    # distal palm. Preserve carpal/metacarpal alignment using one similarity.
    mc = contact(
        palm,
        [
            i
            for i in hand
            if "Proximal phalanx" in bname(i) and "middle finger" in bname(i)
        ],
    )
    MC = np.array([413, 824, -34]) * mul
    m3 = sim(wrist, mc, W, MC)
    m3 = refine(
        palm,
        lambda P: handfield(P) * 4,
        m3,
        [wrist, mc],
        [W, MC],
        margin=8,
        ar=np.array([[1.8], [0.45]]),
        sc=0.2,
        samples=3500,
    )
    put(palm, m3)
    for p in palm:
        if "pisiform" in bname(p):
            m4 = refine(
                [p],
                lambda P: handfield(P) * 3,
                m3,
                [pts(p).mean(0)],
                [apply(m3, pts(p).mean(0))],
                margin=4,
                ar=1.4,
                sc=0.012,
                tr=2,
            )
            put([p], m4)

    for finger, target in [
        ("thumb", [451, 867, 9]),
        ("index", [469, 788, -9]),
        ("middle finger", [445, 757, -5]),
        ("ring finger", [416, 744, -13]),
        ("little finger", [385, 766, -19]),
    ]:
        dig = [
            id
            for id in hand
            if finger in bname(id)
            or (finger == "thumb" and "first metacarpal" in bname(id))
        ]
        proximal = contact(palm, dig)
        distal = group([q for q in dig if "Distal phalanx" in bname(q)]).mean(0)
        root = apply(m3, proximal)
        tip = np.array(target) * mul
        m0 = sim(proximal, distal, root, tip)
        m = refine(
            dig,
            handfield,
            m0,
            [proximal, distal],
            [root, tip],
            margin=1.6,
            ar=np.array([[1.9], [0.48]]),
            sc=0.09,
        )
        digits(dig, handfield, m, root, tip, palm)


def transform(seed, pivot, param, rot, scale, trs, shear=False):
    # Common reference orientation; scales and gentle skew affect the assembly as one.
    k = R.from_rotvec(param[:3] * rot).as_matrix() @ np.diag(np.exp(param[3:6] * scale))
    if shear:
        k += (
            np.array(
                [
                    [0, param[9], param[10]],
                    [param[9], 0, param[11]],
                    [param[10], param[11], 0],
                ]
            )
            * 0.02
        )
    return np.column_stack(
        [k @ seed[:, :3], pivot + param[6:9] * trs + k @ (seed[:, 3] - pivot)]
    )


def fit_head_feet_and_muscles():
    # Each foot and the skull are transformed as units to preserve joint topology.
    # The complete rib set is already within the skin and is left unchanged.
    head = grid([-110, 1410, -210], [110, 1680, 95], 1.30, cells=True)
    footgrid = grid([-240, -20, -190], [240, 150, 130], 1.8)
    leg = grid([-255, 25, -249], [255, 1140, 130], 3.2)
    eye = np.eye(3, 4)
    skull = G["BORROWED:skull"]
    kp = group(skull)
    brain = group(G["HRA:brain"])
    # Sampled directional supports keep the native brain within the head
    # silhouette as the borrowed skull is fitted to the scalp.
    dirs = np.random.default_rng(67).normal(size=(750, 3))
    dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
    dirs = np.r_[dirs, np.eye(3), -np.eye(3)]
    support = (brain[ConvexHull(brain).vertices] @ dirs.T).max(0)
    hull = kp[ConvexHull(kp).vertices]
    p = kp[np.unique(np.r_[np.arange(0, len(kp), 8), np.argsort(head(kp))[-6100:]])]

    def mh(x):
        return transform(eye, [0, 1570, -65], x, 0.055, 0.04, 5, True)

    def headcost(x):
        m = mh(x)
        return np.r_[
            np.maximum(0, head(apply(m, p)) + 0.95) ** 1.3 * 0.53,
            np.maximum(0, support + 1.15 - (apply(m, hull) @ dirs.T).max(0)) * 1.8,
            x,
        ]

    x = least_squares(headcost, np.zeros(12), max_nfev=45, ftol=2e-5).x
    m = mh(x)

    put(skull, m)
    for side in ["left", "right"]:
        tib = ["HRAF0954" if side == "left" else "HRAF0927"]
        tal = ["BM0141" if side == "left" else "BM0179"]
        anchor = contact(tib, tal)
        foot = G["BORROWED:foot-" + side]
        p = group(foot)

        def mf(x, anchor=anchor):
            return transform(eye, anchor, x, 0.09, [0.10, 0.04, 0.04], 1)

        def footcost(x, p=p, anchor=anchor, mf=mf):
            m = mf(x)
            return np.r_[
                np.maximum(0, footgrid(apply(m, p)) + 1.53) ** 1.5 * 0.95,
                (apply(m, anchor) - anchor) * 3,
                x * 1.6,
            ]

        x = least_squares(footcost, np.zeros(9), max_nfev=45, ftol=2e-5).x
        m = mf(x)

        put(foot, m)
    # Keep the end regions of donor muscles near their original attachment
    # zones, leaving every well-contained muscle untouched.
    for pid in G["VHF:all"]:
        p = pts(pid)
        before = leg(p)
        if before.max() < -0.30:
            continue
        anchors = np.array(
            [
                p.mean(0),
                p[p[:, 1] > p[:, 1].max() - 12].mean(0),
                p[p[:, 1] < p[:, 1].min() + 12].mean(0),
            ]
        )
        pivot = anchors[0]

        def ml(x, pivot=pivot):
            return transform(eye, pivot, x, 0.042, [0.04, 0.012, 0.04], 5)

        def legcost(x, p=p, anchors=anchors, ml=ml):
            m = ml(x)
            return np.r_[
                np.maximum(0, leg(apply(m, p)) + 1.18) * 0.56,
                (
                    (apply(m, anchors) - anchors) * np.array([[0.08], [0.17], [0.15]])
                ).ravel(),
                x * 0.82,
            ]

        x = least_squares(legcost, np.zeros(9), max_nfev=45, ftol=1e-5).x
        m = ml(x)
        put([pid], m)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=root / "app/female-fit.json")
    options = parser.parse_args()
    arms(1)
    arms(-1)
    fit_head_feet_and_muscles()
    export(options.output)
    print(f"Wrote {len(poses)} supplemental transforms to {options.output}")
