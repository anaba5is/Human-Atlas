# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "scipy", "trimesh"]
# ///
"""Fit bilateral Z-Anatomy knee structures to local BodyParts3D bone surfaces.
Run after import-zanatomy-knee-source.py with uv run scripts/import-zanatomy-joints.py /tmp/knees.npz.
"""

from pathlib import Path
import sys
import runpy
import gzip
import json
import numpy as np
import trimesh
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation
from scipy.optimize import least_squares

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "public/models"
atlas = json.loads((BASE / "atlas.json").read_text())
src = np.load(sys.argv[1])
helpers = runpy.run_path(str(ROOT / "scripts/refit-male-lungs.py"))
bones = {"l": (3259, 3282, 3260, 3275), "r": (3365, 3387, 3366, 3381)}
names = {
    "acl": "anterior cruciate ligament of knee",
    "pcl": "posterior cruciate ligament of knee",
    "lcl": "fibular collateral ligament",
    "deep-mcl": "deep part of tibial collateral ligament",
    "superficial-mcl": "superficial part of tibial collateral ligament",
    "medial-meniscus": "medial meniscus",
    "lateral-meniscus": "lateral meniscus",
}


def load_mesh(number):
    p = next(p for p in atlas["parts"] if p["id"] == f"FJ{number}")
    buf = (BASE / Path(atlas["chunks"][p["chunk"]]["url"]).name).read_bytes()
    v = (
        np.frombuffer(buf, "<f4", 3 * p["vertexCount"], p["positions"])
        .reshape(-1, 3)
        .astype(float)
        * 1000
    )
    t = np.frombuffer(buf, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3)
    return v, t


def source(key):
    # Blender Z-up to atlas Y-up, in millimeters.
    return src[key].astype(float)[:, [0, 2, 1]] * [1000, 1000, -1000]


def fit(side):
    reference = [load_mesh(n) for n in bones[side]]
    donor = [source(k + side) for k in ("femur", "tibia", "fibula", "patella")]

    def region(i, v):
        if i == 0:
            return v[v[:, 1] < v[:, 1].min() + 65]
        if i in (1, 2):
            return v[v[:, 1] > v[:, 1].max() - 65]
        return v

    samples = [region(i, x) for i, x in enumerate(donor)]
    targets = [region(i, x) for i, (x, _) in enumerate(reference)]
    center = lambda x: (x.min(0) + x.max(0)) / 2
    a = np.stack(list(map(center, samples)))
    b = np.stack(list(map(center, targets)))
    trees = [cKDTree(x) for x in targets]

    def transform(p, v):
        return (
            (v - a.mean(0)) @ Rotation.from_rotvec(p[:3]).as_matrix().T * p[3]
            + b.mean(0)
            + p[4:]
        )

    def residual(p):
        r = [(transform(p, a) - b).ravel() * 12]
        for v, tree in zip(samples, trees):
            r.append(tree.query(transform(p, v))[0] * (100 / len(v)) ** 0.5)
        return np.concatenate(r)

    params = least_squares(residual, [0, 0, 0, 1, 0, 0, 0], loss="linear").x
    gaps = np.linalg.norm(transform(params, a) - b, axis=1)
    print(side, "scale", params[3], "landmark errors (mm)", gaps.round(2))
    assert max(gaps) < 5 and 0.9 < params[3] < 1.1
    return lambda v: transform(params, v), reference


from scipy.spatial.distance import cdist
from scipy.optimize import minimize


def surface_field(v, t):
    m = trimesh.Trimesh(v, t)
    assert m.is_volume
    tri = m.triangles
    normals = m.face_normals
    # Dense reference samples only index the candidate faces.
    q, ids = trimesh.sample.sample_surface(m, 100000, seed=3)
    tree = cKDTree(q)

    def distance(x):
        _, i = tree.query(x)
        face = ids[i]
        z = trimesh.triangles.closest_point(tri[face], x)
        vector = x - z
        sign = np.where(np.einsum("ij,ij->i", vector, normals[face]) < 0, -1.0, 1.0)
        length = sign * np.linalg.norm(vector, axis=1)
        return length, vector / np.where(abs(length) > 1e-9, length, 1)[:, None]

    return distance


def adjust(k, x, fields):
    v = x.copy()
    # Preserve donor continuity by fitting a common, spatially smooth displacement.
    y = x[:, 1]
    ends = [y > np.percentile(y, 95), y < np.percentile(y, 5)]
    anchors = {} if "meniscus" in k else {0: ends[0], 2 if k == "lcl" else 1: ends[1]}
    for width in [15, 10, 7, 5, 4, 3, 2.5]:
        controls, _ = helpers["cluster_anchors"](v, v, width * 0.8)

        def kernel(q):
            return np.exp(-cdist(q, controls, "sqeuclidean") / (2 * width**2))

        K = kernel(v)
        R = kernel(controls) + np.eye(len(controls)) * 0.05
        constraints = [field(v) for field in fields]

        def cost(z):
            coeff = z.reshape(-1, 3)
            u = K @ coeff
            grad = R @ coeff * 0.12
            val = (grad * coeff).sum()
            for i, (d, n) in enumerate(constraints):
                gap = d + (u * n).sum(1)
                err = np.minimum(gap - (0.80 if k == "superficial-mcl" else 0.45), 0)
                val += err @ err
                grad += K.T @ (n * err[:, None])
                if i in anchors:
                    idx = np.flatnonzero(anchors[i])
                    j = idx[np.argmin(d[idx])]
                    correction = max(0, gap[j] - 0.6)
                    val += 10 * correction**2
                    grad += 10 * correction * K[j, :, None] * n[j]
            return val * 0.5, grad.ravel()

        res = minimize(
            cost,
            np.zeros(controls.size),
            method="L-BFGS-B",
            jac=True,
            options={"maxiter": 80},
        )
        u = K @ res.x.reshape(-1, 3)
        v += u * min(1, 3 / np.max(np.linalg.norm(u, axis=1), initial=0.001))
    return v


skin = helpers["build_skin_checker"](*load_mesh(2810), y_range=(300, 550))
fitted = {}
for side in bones:
    warp, ref = fit(side)
    fields = [surface_field(*pair) for pair in ref[:3]]
    for k, name in names.items():
        x = warp(source(k + side))
        orig = x.copy()
        obstacles = list(fields)
        if k == "pcl":
            obstacles.append(surface_field(*fitted["acl-" + side]))
        x = adjust(k, x, obstacles)
        if k == "superficial-mcl":
            medial = -1 if side == "l" else 1
            x[:, 0] += medial * (1.1 + 2.6 * np.exp(-(((x[:, 1] - 412) / 8) ** 2)))
        t = src[k + side + "-faces"]
        m = trimesh.Trimesh(x, t, process=False)
        overlaps = [
            (helpers["generalized_winding_number"](x, v, f) > 0.5).sum().item()
            for v, f in ref
        ]
        n = trimesh.Trimesh(orig, t, process=False).face_normals
        print(
            np.round([field(x)[0].min() for field in fields], 2),
            "shift",
            np.linalg.norm(orig - x, axis=1).max().round(1),
            "flips",
            sum((n * m.face_normals).sum(1) < 0),
        )
        print(
            side,
            k,
            len(x),
            m.is_volume,
            "outside",
            int((~skin(x)).sum()),
            "in bones",
            overlaps,
        )
        assert m.is_volume
        assert m.body_count == (2 if k == "deep-mcl" else 1)
        assert skin(x).all() and not any(overlaps)
        assert ((n * m.face_normals).sum(1) > 0).all()
        assert np.linalg.norm(orig - x, axis=1).max() < 10.5
        fitted[k + "-" + side] = (x, t)


def pack():
    prefix = "ZA:knee-"
    filename = "zanatomy-joints-male.bin"
    url = "/models/" + filename
    manifest = dict(parts=[], concepts=[])
    buf = bytearray()

    def write(array):
        buf.extend(bytes(-len(buf) % 4))
        offset = len(buf)
        buf.extend(array.tobytes())
        return offset

    for s, side in [("l", "Left"), ("r", "Right")]:

        def concept(key, title, items):
            manifest["concepts"].append(
                dict(
                    id=prefix + key + "-" + s,
                    name=side + " " + title,
                    elements=[prefix + k + "-" + s for k in items],
                )
            )

        for k, title in names.items():
            x, t = fitted[k + "-" + s]
            v = (x / 1000).astype("<f4")
            normals = helpers["compute_vertex_normals"](v.astype(float), t)
            part_id = prefix + k + "-" + s
            manifest["parts"].append(
                dict(
                    id=part_id,
                    name=side + " " + title,
                    system="connective",
                    fittedSource="Z-Anatomy",
                    conceptId=part_id,
                    positions=write(v),
                    normals=write(np.rint(normals.clip(-1, 1) * 32767).astype("<i2")),
                    indices=write(t.astype("<u4")),
                    vertexCount=len(v),
                    indexCount=t.size,
                    bounds=[v.min(0).tolist(), v.max(0).tolist()],
                )
            )
            concept(k, title, [k])
        concept("mcl", "tibial collateral ligament", ["deep-mcl", "superficial-mcl"])
        concept("menisci", "knee menisci", ["medial-meniscus", "lateral-meniscus"])
        concept(
            "ligaments",
            "knee ligaments",
            ["acl", "pcl", "lcl", "deep-mcl", "superficial-mcl"],
        )
        concept("joint", "knee ligaments and menisci", list(names))
    packed = gzip.compress(bytes(buf), mtime=0)
    manifest["chunk"] = dict(
        url=url, gzip=url + ".gz", bytes=len(buf), gzipBytes=len(packed)
    )
    (BASE / filename).write_bytes(buf)
    (BASE / (filename + ".gz")).write_bytes(packed)
    (ROOT / "app/male-joints.json").write_text(json.dumps(manifest, indent=2) + "\n")


pack()
