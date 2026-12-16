# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.4.6","scipy==1.17.1","trimesh==5.2.5","nibabel==5.5.0","scikit-image==0.26.0","fast-simplification==0.2.0","networkx==3.6.1"]
# ///
"""Rebuild the fitted surface chunks. Run from the repository root (see docs/organ-sources.md)."""

import gzip
import hashlib
import json
import struct
import sys
from pathlib import Path

import nibabel as nib
import numpy as np
import trimesh
from scipy import ndimage as nd
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

base = Path("public/models")


class Model:
    def __init__(self, name):
        self.path = base / name
        self.atlas = a = json.loads(self.path.read_text())
        self.parts = {p["id"]: p for p in a["parts"] if not p["id"].startswith("FIT:")}
        self.groups = {c["id"]: c["elements"] for c in a["concepts"]}
        self.buffers = {}
        self.extra = []

    def mesh(self, key):
        p = self.parts[key]
        i = p["chunk"]
        if i not in self.buffers:
            self.buffers[i] = (
                base / Path(self.atlas["chunks"][i]["url"]).name
            ).read_bytes()
        data = self.buffers[i]
        pos = np.frombuffer(data, "<f4", 3 * p["vertexCount"], p["positions"]).reshape(
            -1, 3
        )
        tri = np.frombuffer(data, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3)
        return pos.astype(float) * 1000, tri

    def points(self, *keys):
        return np.vstack(
            [
                self.mesh(i)[0]
                for k in keys
                for i in self.groups.get(k, [k])
                if i in self.parts and i not in ("FJ2041", "FJ2044")
            ]
        )


male = Model("atlas.json")
female = Model("atlas-female.json")


def lungs(path):
    raw = Path(path).read_bytes()
    assert (
        hashlib.sha256(raw).hexdigest()
        == "bba95516fa993ac45c3b1c53f32b58d97232ffd78ae56397e5a2589c6ce4903d"
    )
    size = struct.unpack_from("<I", raw, 12)[0]
    doc = json.loads(raw[20 : 20 + size])
    assert all(
        not {"translation", "rotation", "scale", "matrix"}.intersection(n)
        for n in doc["nodes"]
    )

    def read(i):
        a = doc["accessors"][i]
        b = doc["bufferViews"][a["bufferView"]]
        start = 28 + size + b.get("byteOffset", 0) + a.get("byteOffset", 0)
        count = a["count"] * (3 if a["type"] == "VEC3" else 1)
        assert b.get("byteStride", 12) == 12
        return np.frombuffer(
            raw,
            {5126: "<f4", 5123: "<u2", 5125: "<u4"}[a["componentType"]],
            count,
            start,
        ).reshape(-1, 3)

    result = []
    for node in sorted(
        (n for n in doc["nodes"] if n.get("mesh", 99) < 27), key=lambda n: n["mesh"]
    ):
        primitive = doc["meshes"][node["mesh"]]["primitives"][0]
        pos = read(primitive["attributes"]["POSITION"]).astype(float) * 1000
        result.append((node["name"], pos, read(primitive["indices"])))
    return result


def limits(p):
    return np.array([p.min(0), p.max(0)])


class CT:
    def __init__(self, path, checksum):
        assert hashlib.sha256(Path(path).read_bytes()).hexdigest() == checksum
        ct = nib.as_closest_canonical(nib.load(str(path)))
        self.data = np.asarray(ct.dataobj)
        self.box = nd.find_objects(self.data)
        self.scale = np.array(ct.header.get_zooms())
        assert np.allclose(self.scale, 1.5)
        self.cache = {}

    def extract(self, key):
        if key in self.cache:
            return self.cache[key]
        box = self.box[key - 1]
        mask, _count = nd.label(self.data[box] == key)
        counts = np.bincount(mask.ravel())[1:]
        keep = (
            np.argsort(-counts)[: (2 if key == 17 and counts.max() < 2000 else 1)] + 1
        )
        clean = np.isin(mask, keep)
        origin = np.array([s.start for s in box]) - 3

        # Voxel axes R,A,S to atlas left, superior, anterior. Relative coordinates only.
        def coords(v):
            return ((v + origin) * self.scale)[:, [0, 2, 1]] * [-1, 1, 1]

        result = np.pad(clean, 3), coords
        self.cache[key] = result
        return result

    def cloud(self, key):
        mask, convert = self.extract(key)
        return convert(np.argwhere(mask))

    def surface(self, key, budget):
        mask, convert = self.extract(key)
        field = nd.gaussian_filter(mask.astype("f"), 0.85)
        vertices, faces, _, _ = marching_cubes(field, 0.45, allow_degenerate=False)
        mesh = trimesh.Trimesh(convert(vertices), faces)
        mesh.fix_normals(multibody=True)
        if len(mesh.faces) > budget:
            mesh = mesh.simplify_quadric_decimation(face_count=budget)
        return np.array(mesh.vertices), np.array(mesh.faces)


def cases(f, m):
    return (
        CT(f, "450ea4f3aae5bc9e51d0c069007aa8e11aa277d3b8789ede65e2bb491c10eb16"),
        CT(m, "867153ba59e280c8d6f47cf5a21f488a65da53e0a12f43977b91a402396ba74d"),
    )


def solids(model, *names):
    # Build one obstacle per named organ. Individual HRA submeshes are open
    # along their shared borders, so fill the enclosing surface as a unit.
    out = []
    for name in names:
        vertices, faces, offset = [], [], 0
        for key in model.groups.get(name, [name]):
            if key in model.parts:
                v, f = model.mesh(key)
                vertices.append(v)
                faces.append(f + offset)
                offset += len(v)
        if vertices:
            out.append((np.vstack(vertices), np.vstack(faces)))
    return out


class Space:
    """Local approximate clearance grid in mm. Used only to fit the supplemental geometry."""

    def __init__(self, lo, hi, step, surfaces):
        self.step = step
        self.lo = np.array(lo)
        grid = np.zeros(np.ceil((np.array(hi) - self.lo) / step).astype(int), bool)
        for v, f in surfaces:
            if (v.min(0) > hi).any() or (v.max(0) < lo).any():
                continue
            shell = trimesh.Trimesh(v - self.lo, f, process=False).voxelized(step)
            start = np.rint(shell.translation / step).astype(int)
            # Close small seams introduced by the viewer's simplification.
            padded = np.pad(shell.matrix, 3)
            m = nd.binary_erosion(
                nd.binary_fill_holes(nd.binary_dilation(padded, iterations=2)),
                iterations=2,
            )
            m = m[3:-3, 3:-3, 3:-3]
            a, b = np.maximum(start, 0), np.minimum(start + m.shape, grid.shape)
            if (a < b).all():
                grid[tuple(map(slice, a, b))] |= m[
                    tuple(map(slice, a - start, b - start))
                ]
        self.field = (
            nd.distance_transform_edt(~grid) - nd.distance_transform_edt(grid)
        ) * step
        self.field = nd.gaussian_filter(self.field, 1.2)
        self.grad = np.gradient(self.field, step)

    def sample(self, array, p):
        return nd.map_coordinates(
            array, ((p - self.lo) / self.step).T, order=1, mode="nearest"
        )

    def fit(self, pts, radius, rounds=5):
        p = pts.copy()
        # Smooth nearby displacement vectors together, even across segment boundaries.
        for _ in range(rounds):
            d = self.sample(self.field, p)
            direction = np.stack([self.sample(g, p) for g in self.grad], 1)
            direction /= np.maximum(
                np.linalg.norm(direction, axis=1, keepdims=True), 0.35
            )
            force = direction * np.minimum(0, d[:, None] - 0.45).clip(-radius * 0.7, 0)
            _, index = np.unique(
                np.round(p / (radius * 0.45)), axis=0, return_index=True
            )
            samples = p[index]
            dist, ids = cKDTree(samples).query(p, k=min(40, len(index)))
            w = np.exp(-((dist / (radius * 0.75)) ** 2))
            smooth = (force[index[ids]] * w[:, :, None]).sum(1) / w.sum(1)[:, None]
            p -= 0.88 * smooth + 0.12 * force
        gap = self.sample(self.field, p)
        print(
            "Clearance proxy (mm)",
            len(p),
            "vertices, min",
            round(gap.min(), 2),
            "below -3 mm",
            sum(gap < -3),
            "max adjustment",
            round(np.linalg.norm(p - pts, axis=1).max(), 1),
        )
        return p


def add(model, slug, label, system, mesh, source):
    vertices, faces = mesh
    assert len(faces) and np.isfinite(vertices).all()
    m = trimesh.Trimesh(vertices, faces, process=False)
    assert source != "CT" or m.volume > 0
    print(slug, len(vertices), limits(vertices).round().astype(int).tolist())
    model.extra.append((slug, label, system, m, source))


def fit_lungs(path):
    data = lungs(path)
    ribs = [
        k
        for k, p in male.parts.items()
        if p["system"] == "skeletal"
        and (" rib" in p["name"].lower() or "costal cartilage" in p["name"].lower())
    ]
    gap = Space(
        [-150, 1150, -120],
        [150, 1480, 130],
        2,
        solids(male, *ribs, "FMA7485", "FMA7088", "FMA13295", "FMA9607", "FMA7197"),
    )
    for start, end, key in [(0, 13, "FMA7310"), (13, 27, "FMA7309")]:
        vertices = np.vstack([p for _, p, _ in data[start:end]])
        a, b = limits(vertices)
        c, d = limits(male.points(key))
        # Cover the native airway/vascular tree, allowing a peripheral tissue margin.
        p = (vertices - a) / (b - a) * (d - c + [18, 23, 22]) + c - [9, 12, 11]
        p = gap.fit(p, 10, 8)
        for i in range(start, end):
            name, v, f = data[i]
            label = (
                name.removeprefix("VH_M_")
                .replace("posetrior", "posterior")
                .replace("_", " ")
            )
            if label.startswith("hilum"):
                label = ("Left" if i < 13 else "Right") + " " + label[:-2]
            add(
                male,
                f"lung-{i:02}",
                label[0].upper() + label[1:],
                "respiratory",
                (p[: len(v)], f),
                "HRA",
            )
            p = p[len(v) :]


def fit_thyroid(model, case):
    v, f = case.surface(17, 3000)
    raw = case.cloud(16)
    trachea = model.points("FMA7394" if model == male else "HRA:trachea")

    # Local neck alignment around the upper airway and cricoid ring.
    def axis(cloud, offsets):
        top = cloud[:, 1].max()
        heights = np.arange(-54, 1, 6)
        centers = np.array(
            [limits(cloud[np.abs(cloud[:, 1] - top - h) < 4]).mean(0) for h in heights]
        )
        return np.stack([np.interp(offsets, heights, centers[:, k]) for k in [0, 2]], 1)

    offsets = v[:, 1] - raw[:, 1].max()
    shift = axis(trachea, offsets - 9) - axis(raw, offsets)
    v[:, 1] = trachea[:, 1].max() + offsets - 9
    v[:, [0, 2]] += shift
    cartilage = (
        ["FJ2769", "FJ2808", "FMA7394"]
        if model == male
        else ["HRAF0769", "HRAF0770", "HRA:trachea"]
    )
    space = Space(v.min(0) - 15, v.max(0) + 15, 0.9, solids(model, *cartilage))
    v = space.fit(v, 4)
    add(
        model,
        "thyroid-" + model.atlas["sex"],
        "Thyroid gland",
        "endocrine",
        (v, f),
        "CT",
    )


def fit_abdomen(ct):
    # Landmarks in millimeters. Map distal esophagus, fundus, gastric body and
    # outlet to the HRA impressions, adjacent spleen and duodenal ampulla.
    v, f = ct.surface(6, 7200)
    source = [
        [-242, 220, 321],
        [-175, 235, 322],
        [-155, 270, 319],
        [-153, 300, 271],
        [-164, 335, 262],
        [-190, 321, 274],
        [-154, 304, 237],
        [-129, 307, 276],
    ]
    target = [
        [-10, 1047, -11],
        [45, 1061, -14],
        [69, 1091, -39],
        [69, 1130, -76],
        [66, 1171, -99],
        [32, 1138, -84],
        [70, 1139, -106],
        [103, 1132, -78],
    ]
    mapped = RBFInterpolator(source, target, smoothing=100)(v)
    neighbors = solids(
        female,
        "HRA:liver",
        "HRA:spleen",
        "HRA:heart",
        "HRA:lungs",
        "HRA:pancreas",
        "HRA:left_kidney",
        "HRA:colon",
        "HRA:small_intestine",
    )
    stomachSpace = Space([-60, 990, -170], [165, 1240, 80], 1.65, neighbors)
    mapped = stomachSpace.fit(mapped, 8, 10)
    add(female, "stomach", "Stomach", "digestive", (mapped, f), "CT")

    # Use the centerline to place the esophagus behind the original trachea.
    v, f = ct.surface(15, 4400)
    points = ct.cloud(15)
    heights = np.arange(332, 556, 6)
    path = np.array([points[abs(points[:, 1] - y) < 4].mean(0) for y in heights])
    new = np.array(
        [
            [30, 1139, -84],
            [21, 1167, -89],
            [10, 1204, -108],
            [6, 1252, -119],
            [4, 1290, -112],
            [5, 1325, -106],
            [3, 1355, -88],
            [1, 1383, -67],
            [-2, 1402, -54],
        ]
    )
    h = np.linspace(heights[0], heights[-1], len(new))
    y = v[:, 1].copy()
    for axis in [0, 2]:
        v[:, axis] -= np.interp(y, heights, path[:, axis])
        v[:, axis] += np.interp(y, h, new[:, axis])
    v[:, 1] = (
        np.interp(y, h, new[:, 1]) + np.minimum(0, y - h[0]) + np.maximum(0, y - h[-1])
    )
    space = Space(
        [-52, 1090, -165],
        [85, 1440, -10],
        1.5,
        solids(
            female,
            "HRA:tracheobronchial_tree",
            "HRA:aorta",
            "HRA:heart",
            "HRA:liver",
            "HRA:lungs",
        ),
    )
    v = space.fit(v, 6, 8)
    add(female, "esophagus", "Esophagus", "digestive", (v, f), "CT")

    # Register each adrenal independently to its corresponding kidney.
    for key, side, center in [
        (8, "Right", [-34, 1090, -111]),
        (9, "Left", [50, 1096, -108]),
    ]:
        v, f = ct.surface(key, 1850)
        v += center - limits(v).mean(0)
        local = solids(
            female,
            "HRA:liver",
            "HRA:kidney",
            "HRA:pancreas",
            "HRA:spleen",
            "HRA:descending_aorta",
        )
        space = Space(v.min(0) - 16, v.max(0) + 16, 1.25, local)
        v = space.fit(v, 5, 6)
        add(
            female,
            "adrenal-" + side.lower(),
            side + " adrenal gland",
            "endocrine",
            (v, f),
            "CT",
        )

    # The BodyParts3D diaphragm is a separate teaching overlay. The lower
    # crura, domes and anterior edge have distinct thoracoabdominal landmarks.
    v, f = male.mesh("FJ3131")
    v[:, 0] *= 1.05
    v[:, 2] = (v[:, 2] - 10) * 0.91 - 83
    v[:, 1] -= 48 + 11 * np.tanh(v[:, 0] / 45)
    space = Space(
        [-155, 985, -200],
        [155, 1260, 45],
        2,
        solids(
            female,
            "HRA:lungs",
            "HRA:heart",
            "HRA:liver",
            "HRA:spleen",
            "HRA:kidney",
            "HRA:pancreas",
        ),
    )
    v = space.fit(v, 9, 10)
    add(female, "diaphragm", "Diaphragm", "muscular", (v, f), "BodyParts3D")


def emit(model):
    a = model.atlas
    # Idempotent regeneration. Original part buffers and source IDs stay intact.
    a["parts"] = list(model.parts.values())
    a["concepts"] = [c for c in a["concepts"] if not c["id"].startswith("FIT:")]
    a["chunks"] = [c for c in a["chunks"] if "/organs-" not in c["url"]]
    blob = bytearray()

    def put(values):
        blob.extend(bytes((-len(blob)) % 4))
        offset = len(blob)
        blob.extend(values.tobytes())
        return offset

    for slug, name, system, mesh, source in model.extra:
        key = "FIT:" + slug
        p = (mesh.vertices / 1000).astype("<f4")
        face = mesh.faces.astype("<u4")
        normal = np.round(np.clip(mesh.vertex_normals, -1, 1) * 32767).astype("<i2")
        a["parts"].append(
            {
                "id": key,
                "name": name,
                "system": system,
                "conceptId": key,
                "chunk": len(a["chunks"]),
                "positions": put(p),
                "normals": put(normal),
                "indices": put(face),
                "vertexCount": len(p),
                "indexCount": face.size,
                "bounds": limits(p).tolist(),
                "fittedSource": source,
            }
        )
        a["concepts"].append({"id": key, "name": name, "elements": [key]})
    if model == male:
        a["concepts"].append(
            {
                "id": "FIT:lungs",
                "name": "Lungs",
                "elements": [f"FIT:lung-{i:02}" for i in range(27)],
            }
        )
    if model == female:
        a["concepts"].append(
            {
                "id": "FIT:adrenals",
                "name": "Adrenal glands",
                "elements": ["FIT:adrenal-left", "FIT:adrenal-right"],
            }
        )
    name = "organs-" + a["sex"] + ".bin"
    packed = gzip.compress(bytes(blob), compresslevel=9, mtime=0)
    (base / name).write_bytes(blob)
    (base / (name + ".gz")).write_bytes(packed)
    a["chunks"].append(
        {
            "url": "/models/" + name,
            "bytes": len(blob),
            "gzip": "/models/" + name + ".gz",
            "gzipBytes": len(packed),
        }
    )
    a["triangles"] = sum(p["indexCount"] // 3 for p in a["parts"])
    print(name, len(a["parts"]), len(a["concepts"]), a["triangles"], len(packed))
    model.path.write_text(json.dumps(a, ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    lungs_path, female_path, male_path = sys.argv[1:]
    F, M = cases(female_path, male_path)
    fit_lungs(lungs_path)
    fit_thyroid(male, M)
    fit_thyroid(female, F)
    fit_abdomen(F)
    emit(male)
    emit(female)
