# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy","scipy","trimesh","scikit-image"]
# ///
"""Reconstruct schematic nerve courses around the male atlas obstacles.
No input nerve atlas, donor nerve trace or teaching guide is used for the paths.
"""

import gzip
import json
import runpy
from pathlib import Path

import numpy as np
import trimesh
from scipy.optimize import minimize
from scipy.spatial import cKDTree
from scipy.spatial.distance import cdist

geo = runpy.run_path(str(Path(__file__).with_name("build-male-geometry.py")))
Grid = geo["Grid"]
mesh = geo["mesh"]
parts = geo["parts"]


def obstacles(lo, hi, step, plan_phrenic=False):
    grid = Grid(lo, hi, step)
    lungs = []
    for k, p in parts.items():
        a, b = np.array(p["bounds"]) * 1000
        if (b < lo).any() or (a > hi).any():
            continue
        # The registered donors overlap the native heart. Only during the
        # preliminary phrenic fit, leave the three adjustable layers mobile.
        # All layers return for continuous clearance tests on the final fit.
        if plan_phrenic and k.startswith(
            ("FIT:lung-", "FIT:visceral-pleura", "ZA:pleura")
        ):
            continue
        if k.startswith("FIT:lung-"):
            lungs.append(mesh(k))
        elif k == "FJ2810":
            grid.add(mesh(k), fill=False)
        else:
            grid.add(mesh(k))
    # Segment shells share boundaries. Scan the complete union in one pass.
    if lungs:
        grid.add(
            trimesh.util.concatenate(
                [mesh(k) for k in parts if k.startswith("FIT:lung-")]
            )
        )
    return grid.finish()


la = [
    [15.4, 1372, -2.2],
    [21, 1371, -4],
    [25, 1369, -9],
    [26, 1366, -15],
    [26, 1366, -18],
    [19, 1365, -20],
    [13, 1372, -23],
    [11, 1381, -22],
]
ra = [
    [-15.6, 1430, -4.8],
    [-16, 1428, 4],
    [-19, 1423, 9],
    [-21, 1416, 8],
    [-20, 1410, 4],
    [-17, 1409, 0],
    [-14, 1413, -4],
    [-12, 1420, -7],
    [-12, 1431, -10],
]


def join(g, pts, ends, clearances, margin, snap=3, penalty=0.07):
    paths = []
    for i, j, c in zip(ends, ends[1:], clearances):
        path = geo["route"](
            g, geo["sample_path"](pts[i : j + 1]), c, margin, penalty, snap
        )
        if paths:
            path = path[np.linalg.norm(path - paths[-1][-1], axis=1) > 0.05]
        paths.append(path)
    return np.vstack(paths)


def recurrent(neck, side):
    if side == "l":
        # Descend from the left vagus, hook beneath the arch on the
        # posterior side of the ligament and ascend beside the trachea.
        arch = obstacles([4, 1343, -37], [46, 1404, 17], 0.2)
        p = join(arch, la, [0, 4, 7], [0.65, 0.4], 6)
        pts = [
            p[-1],
            [11, 1390, -18],
            [11, 1410, -14],
            [11, 1430, -12],
            [11, 1450, -9],
            [12, 1471, -6],
        ]
        end = [11.3, 1469.5, -3.4]
    else:
        right = obstacles([-34, 1400, -19], [-5, 1445, 19], 0.16)
        p = join(right, ra, [0, 2, 5, 8], [0.76, 0.76, 0.72], 6)
        pts = [p[-1], [-13, 1442, -9], [-12, 1455, -8], [-12, 1471, -6]]
        end = [-12.6, 1469.5, -3.4]
    q = join(neck, pts, [0, len(pts) - 1], [0.95], 8)
    path = np.vstack([p, q])
    path = path[path[:, 1] < 1455]
    last = join(
        neck, [path[-1], [12 if side == "l" else -13, 1464, -6], end], [0, 2], [0.85], 6
    )
    return geo["smooth_path"](np.vstack([path, last[1:]]), 1.1, 0.4)


def phrenic(neck, side):
    # Anterior scalene, subclavian crossing, lung root and diaphragm.
    if side == "l":
        g = obstacles([3, 1205, -30], [98, 1440, 85], 0.5, True)
        pts = [
            [35, 1425, 11],
            [25, 1409, 12],
            [26, 1392, 14],
            [32, 1377, 18],
            [45, 1360, 20],
            [56, 1340, 24],
            [66, 1320, 30],
            [77, 1300, 32],
            [80, 1290, 37],
            [80, 1280, 49],
            [76, 1270, 56],
            [69, 1260, 57],
            [64, 1252, 54],
        ]
        upper = [[29, 1480, -9], [33, 1460, -5], [37, 1440, -2], pts[0]]
        q = join(g, pts, [0, 4, 7, 9, len(pts) - 1], [1.05, 1.1, 1.05, 1.0], 12)
    else:
        g = obstacles([-59, 1210, -30], [-2, 1440, 75], 0.5, True)
        pts = [
            [-36, 1426, 8],
            [-29, 1410, 13],
            [-29, 1392, 16],
            [-31, 1375, 16],
            [-33, 1360, 17],
            [-34, 1340, 19],
            [-38, 1320, 20],
            [-38, 1300, 20],
            [-35, 1280, 19],
            [-33, 1269, 18],
        ]
        upper = [[-30, 1480, -9], [-34, 1460, -5], [-36, 1440, -2], pts[0]]
        q = join(g, pts, [0, 4, 7, len(pts) - 1], [1.2, 1.3, 1.15], 9)
    p = join(neck, upper, [0, 3], [0.9], 10, 5)
    return geo["smooth_path"](np.vstack([p, q]), 2, 0.4)


def fit(p, side, keys, r=1.05):
    # Work on the ipsilateral sheet with a shared field for adjacent pieces.
    direction = 1 if side == "l" else -1
    v = np.vstack([mesh(k).vertices for k in keys])
    f = np.vstack(
        [
            mesh(k).faces + i
            for k, i in zip(
                keys, np.cumsum([0] + [len(mesh(k).vertices) for k in keys])
            )
        ]
    )
    group = f[(v[f, 0] * direction > 0).all(1)]
    offset = cKDTree(p).query(v)[0]
    # Place independent support on the nearer side of the donor envelope.
    use = (offset < 21) & (v[:, 0] * direction > 0)
    controls = v[use][np.unique(np.round(v[use] / 8), axis=0, return_index=True)[1]]
    sigma = [12, 10, 10]
    field = np.exp(-cdist(v / sigma, controls / sigma, "sqeuclidean") / 2)
    field[v[:, 0] * direction < 0] = 0
    bones = [
        mesh(k)
        for k, h in parts.items()
        if h["system"] == "skeletal"
        and h["bounds"][1][1] > 1.16
        and h["bounds"][0][1] < 1.5
    ]
    b = trimesh.util.concatenate(bones)
    q = trimesh.sample.sample_surface(b, 250000, seed=8)[0]
    dr = cKDTree(q).query(v)[0]
    if keys[0] == "ZA:pleura":
        field *= np.clip((dr - 4) / 9, 0, 1)[:, None]
    else:
        field *= np.clip((dr - 2) / 8, 0, 1)[:, None]
    if keys[0] != "ZA:pleura":
        trees = np.vstack(
            [
                mesh(k).vertices
                for k, h in parts.items()
                if "bronchial tree" in h["name"].lower()
            ]
        )
        d = cKDTree(trees).query(v)[0]
        field *= np.clip((d - 2) / 8, 0.12, 1)[:, None]
    positions = v[group]
    # Sample a disk around the route in the sagittal projection. Constrain
    # the true triangle plane there, including faces spanning the path.
    lo = positions.min(1)
    hi = positions.max(1)
    t = group[
        ((hi[:, 1:] >= p.min(0)[1:] - r) & (lo[:, 1:] <= p.max(0)[1:] + r)).all(1)
    ]
    anchors = []
    for a in np.linspace(-r, r, 11):
        margin = np.sqrt(max(0, r * r - a * a))
        q = p.copy()
        q[:, 2] += a
        q[:, 0] += direction * margin
        anchors.append(q)
    q = np.vstack(anchors)
    A = []
    rhs = []
    for tri in t:
        xyz = v[tri]
        a, b, c = xyz[:, 1:]
        mat = np.stack([b - a, c - a], 1)
        if abs(np.linalg.det(mat)) < 1e-8:
            continue
        idx = np.where(
            ((q[:, 1:] >= xyz[:, 1:].min(0)) & (q[:, 1:] <= xyz[:, 1:].max(0))).all(1)
        )[0]
        if not len(idx):
            continue
        uv = (q[idx, 1:] - a) @ np.linalg.inv(mat).T
        bary = np.c_[1 - uv.sum(1), uv]
        ok = (bary >= 0).all(1)
        bary = bary[ok]
        delta = (q[idx[ok], 0] - bary @ xyz[:, 0]) * direction + 0.4
        ok = delta > 0
        if ok.any():
            A.append(bary[ok] @ field[tri])
            rhs.append(delta[ok])
    A = np.vstack(A)
    rhs = np.concatenate(rhs)

    def objective(x):
        miss = np.minimum(A @ x - rhs, 0)
        return (0.5 * (x @ x + 100 * (miss @ miss)), x + 100 * A.T @ miss)

    res = minimize(
        objective,
        np.zeros(len(controls)),
        jac=True,
        method="L-BFGS-B",
        bounds=[(0, 20)] * len(controls),
        options={"maxiter": 300},
    )
    dx = field @ res.x
    if keys[0] != "ZA:pleura":
        # Far from the nerve, preserve the original airway registration.
        # Use one sagittal-distance field for the entire ipsilateral lung so
        # the shared boundaries and visceral layer move together.
        distance = cKDTree(p[:, 1:]).query(v[:, 1:])[0]
        weight = np.clip((26 - distance) / 18, 0, 1)
        dx *= weight**2 * (3 - 2 * weight)
    # Correct narrow triangles by projecting onto the half space of
    # positive signed area relative to each donor face.
    _, inv = np.unique(np.round(v, 4), axis=0, return_inverse=True)
    inv = inv.ravel()
    normals0 = np.cross(
        v[group[:, 1]] - v[group[:, 0]], v[group[:, 2]] - v[group[:, 0]]
    )
    unit = np.array([direction, 0, 0])
    a, b, c = v[group].transpose(1, 0, 2)
    nb = (np.cross(unit, c - a) * normals0).sum(1)
    nc = (np.cross(b - a, unit) * normals0).sum(1)
    gradient = np.c_[-nb - nc, nb, nc]
    area = (normals0 * normals0).sum(1)
    correction = np.zeros(inv.max() + 1)
    for _ in range(16):
        now = dx + correction[inv]
        residual = -0.60 * area - (gradient * now[group]).sum(1)
        bad = np.where(residual > 1e-10)[0]
        if not len(bad):
            break
        for i in bad:
            correction[inv[group[i]]] += (
                gradient[i] * residual[i] / (gradient[i] @ gradient[i])
            )
    print("correction", abs(correction).max(), flush=True)
    dx += correction[inv]
    dx *= np.clip((dx - 0.1) / 0.35, 0, 1)
    out = v.copy()
    out[:, 0] += direction * dx

    def normals(x):
        a, b, c = x[group].transpose(1, 0, 2)
        return np.cross(b - a, c - a)

    n0, n1 = normals(v), normals(out)
    cos = (n0 * n1).sum(1) / (np.linalg.norm(n0, axis=1) * np.linalg.norm(n1, axis=1))
    print(
        side,
        keys[0],
        len(rhs),
        "move",
        round(dx.max(), 1),
        "bad",
        sum(cos < 0),
        "min",
        cos.min().round(2),
        "constraint error",
        (rhs - A @ res.x).max().round(2),
        flush=True,
    )
    assert cos.min() > 0.20 and dx.max() < 18
    ranges = np.cumsum([len(mesh(k).vertices) for k in keys])
    return {
        k: trimesh.Trimesh(x, mesh(k).faces, process=False)
        for k, x in zip(keys, np.split(out, ranges[:-1]))
    }


def refit(paths):
    extra = {}
    for side in "lr":
        p = paths["phrenic-" + side]
        keys = [
            k
            for k, h in parts.items()
            if k.startswith("FIT:lung-")
            and h["name"].lower().startswith("left" if side == "l" else "right")
        ]
        extra.update(fit(p, side, keys + ["FIT:visceral-pleura-" + side]))
        shell = fit(p, side, ["ZA:pleura"])["ZA:pleura"]
        if "ZA:pleura" in extra:
            use = mesh("ZA:pleura").vertices[:, 0] < 0
            extra["ZA:pleura"].vertices[use] = shell.vertices[use]
        else:
            extra["ZA:pleura"] = shell
    return extra


def overlay(extra, ids, file):
    # Supplemental binary data stays separated by donor license. All IDs,
    # counts and source topology remain stable. Untouched buffers stay on disk.
    buf = bytearray()

    def store(arr):
        buf.extend(bytes(-len(buf) % 4))
        start = len(buf)
        buf.extend(arr.tobytes())
        return start

    updates = []
    for k in ids:
        m = extra[k]
        v = (m.vertices / 1000).astype("<f4")
        f = m.faces.astype("<u4")
        assert np.array_equal(f, mesh(k).faces)
        if np.array_equal(v, (mesh(k).vertices / 1000).astype("<f4")):
            continue
        n = trimesh.Trimesh(v, f, process=False).vertex_normals
        updates.append(
            {
                "id": k,
                "positions": store(v),
                "normals": store(np.rint(n.clip(-1, 1) * 32767).astype("<i2")),
                "indices": store(f),
                "bounds": [v.min(0).tolist(), v.max(0).tolist()],
                "vertexCount": len(v),
                "indexCount": f.size,
            }
        )
    packed = gzip.compress(bytes(buf), mtime=0)
    (geo["models"] / file).write_bytes(buf)
    (geo["models"] / (file + ".gz")).write_bytes(packed)
    return {
        "parts": updates,
        "chunk": {
            "url": "/models/" + file,
            "gzip": "/models/" + file + ".gz",
            "bytes": len(buf),
            "gzipBytes": len(packed),
        },
    }


def package(paths):
    extra = refit(paths)
    # Approach the ipsilateral diaphragm without crossing the muscle.
    # The small tangential offsets are calibrated to clear the pleural rim.
    for side, offset in [("l", [-0.5, 0, -1]), ("r", [1.5, 0, 0])]:
        p = paths["phrenic-" + side]
        target = p[-1] + offset
        nearest, dist, _ = trimesh.proximity.closest_point_naive(
            mesh(3131), target[None, :]
        )
        end = nearest[0] + (target - nearest[0]) * (0.68 / dist[0])
        t = np.linalg.norm(p - p[-1], axis=1)
        paths["phrenic-" + side] = p + np.exp(-0.5 * (t / 5) ** 2)[:, None] * (
            end - p[-1]
        )
    layers = [
        overlay(
            extra, [k for k in extra if k.startswith("FIT:")], "male-phrenic-hra.bin"
        ),
        overlay(extra, ["ZA:pleura"], "male-phrenic-za.bin"),
    ]
    entries = []
    groups = []
    for key, label in [
        ("recurrent-laryngeal", "recurrent laryngeal"),
        ("phrenic", "phrenic"),
    ]:
        ids = []
        for s, side in [("l", "Left"), ("r", "Right")]:
            p = paths[key + "-" + s]
            if key == "phrenic":
                radius = 0.56
            else:
                radius = (
                    0.46 if s == "r" else np.interp(p[:, 1], [1368, 1375], [0.35, 0.46])
                )
            item = "FIT:" + key + "-" + s
            entries.append(
                (
                    item,
                    side + " " + label + " nerve (estimated course)",
                    "nervous",
                    geo["tube"](p, radius),
                )
            )
            ids.append(item)
        groups.append(
            ("FIT:" + key, label.capitalize() + " nerves (estimated courses)", ids)
        )
    geo["publish"](
        entries,
        groups,
        "male-thorax-nerves.bin",
        "male-thorax-nerves.json",
        "Thoracic reconstruction",
    )
    path = geo["root"] / "app/male-thorax-nerves.json"
    manifest = json.loads(path.read_text())
    manifest["layers"] = layers
    path.write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    neck = obstacles([-65, 1345, -52], [65, 1506, 48], 0.45)
    paths = {}
    for s in "lr":
        paths["recurrent-laryngeal-" + s] = recurrent(neck, s)
        paths["phrenic-" + s] = phrenic(neck, s)
    package(paths)
