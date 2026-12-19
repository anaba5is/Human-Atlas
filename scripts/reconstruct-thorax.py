# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy","scipy","trimesh"]
# ///
"""Reconstruct three non-specimen surfaces from male BodyParts3D landmarks.
All coordinates below are mm. X is patient left, Y superior, Z anterior.
Widths and attachment sites are modelling choices, not measurements.
See docs/male-guides.md for sources and limitations.
"""

from pathlib import Path
import json, gzip
import numpy as np
import trimesh
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d

root = Path(__file__).resolve().parents[1]
base = root / "public/models"
atlas = json.loads((base / "atlas.json").read_text())
records = {p["id"]: p for p in atlas["parts"]}


def mesh(key):
    p = records["FJ" + str(key)]
    buf = (base / Path(atlas["chunks"][p["chunk"]]["url"]).name).read_bytes()
    v = np.frombuffer(buf, "<f4", p["vertexCount"] * 3, p["positions"]).reshape(-1, 3)
    f = np.frombuffer(buf, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3)
    return trimesh.Trimesh(v.astype(float) * 1000, f, process=False)


def raycaster(tri):
    # Project onto the first two axes; interpolate the third exactly.
    low, high = tri.min(1), tri.max(1)

    def cast(x, y):
        t = tri[
            (low[:, 0] <= x) & (high[:, 0] >= x) & (low[:, 1] <= y) & (high[:, 1] >= y)
        ]
        a, b, c = t.transpose(1, 0, 2)
        u = b - a
        v = c - a
        dx = x - a[:, 0]
        dy = y - a[:, 1]
        det = u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]
        det[abs(det) < 1e-12] = np.nan
        s = (dx * v[:, 1] - dy * v[:, 0]) / det
        r = (dy * u[:, 0] - dx * u[:, 1]) / det
        return (a[:, 2] + s * u[:, 2] + r * v[:, 2])[(s >= 0) & (r >= 0) & (s + r <= 1)]

    return cast


def surface(rings):
    n = len(rings[0])
    v = np.vstack(rings)
    faces = []
    for i in range(len(v) - n):
        j = i + 1 if (i + 1) % n else i + 1 - n
        faces.extend([[i, j, i + n], [j, j + n, i + n]])
    k = len(v) - n
    for j in range(1, n - 1):
        faces.extend([[0, j + 1, j], [k, k + j, k + j + 1]])
    m = trimesh.Trimesh(v, faces, process=False)
    m.fix_normals()
    return m


def ligament():
    # Seat each perimeter point on its respective vessel, retaining the
    # non-planar boundary. Do not bridge a gap if vessel order is reversed.
    arch, pa = [raycaster(mesh(k).triangles[:, :, [0, 2, 1]]) for k in [3411, 2924]]
    angles = np.arange(32) * np.pi / 16
    x = 29.5 + 1.45 * np.cos(angles)
    z = -15 + 1.18 * np.sin(angles)
    top = np.array([min(arch(i, j)) for i, j in zip(x, z)])
    bottom = np.array([max(pa(i, j)) for i, j in zip(x, z)])
    assert np.all((top - bottom > 3) & (top - bottom < 11))
    rings = []
    for t in np.linspace(0, 1, 18):
        radius = 1 - 0.24 * np.sin(np.pi * t)
        rings.append(
            np.c_[
                29.5 + radius * (x - 29.5),
                bottom + (top - bottom) * t,
                -15 + radius * (z + 15),
            ]
        )
    return surface(rings)


def sweep(path, radii, initial=None):
    n = 12
    theta = np.arange(n) * 2 * np.pi / n
    normal = np.array([1.0, 0.0, 0.0]) if initial is None else initial.copy()
    rings = []
    for center, tangent, radius in zip(
        path, np.gradient(path, axis=0), radii, strict=True
    ):
        tangent /= np.linalg.norm(tangent)
        normal -= np.dot(normal, tangent) * tangent
        normal /= np.linalg.norm(normal)
        rings.append(
            center
            + radius
            * (
                np.outer(np.cos(theta), normal)
                + np.outer(np.sin(theta), np.cross(tangent, normal))
            )
        )
    return rings, normal


def lymph():
    # The space between esophagus and vertebrae narrows considerably near
    # the crossing. Use the actual opposing surfaces rather than a fixed Z.
    bones = [
        mesh(k[2:]).triangles
        for k, p in records.items()
        if k.startswith("FJ")
        and ("thoracic vertebra" in p["name"].lower() or k in ("FJ3157", "FJ3172"))
    ]
    spine = raycaster(np.concatenate(bones))
    eso = raycaster(mesh(2563).triangles)
    ij, sc = mesh(3485).vertices, mesh(3486).vertices
    dist, idx = cKDTree(ij).query(sc)
    j = dist.argmin()
    assert dist[j] < 1
    end = (ij[idx[j]] + sc[j]) / 2
    # Approach the posterior wall of the confluence, not its lumen.
    end = end + np.array([0.44, 1.52, 0])
    end[2] = min(
        min(raycaster(mesh(k).triangles)(*end[:2])) for k in [3485, 3486, 3482]
    )
    # Posterior mediastinum, then cervical arch to the venous angle.
    knots = np.array(
        [
            [-3.95, 1147, 7.6],
            [-3.8, 1153, 6.3],
            [-3.3, 1163, 2.4],
            [-2, 1190, -4],
            [-1, 1220, -15],
            [-0.8, 1250, -23],
            [-0.65, 1280, -29],
            [-3.4, 1314, -33.5],
            [5, 1335, -34.95],
            [5.5, 1350, -34.5],
            [6.8, 1367, -32],
            [7.15, 1383, -27.45],
            [8.3, 1394, -24.3],
            [9.0, 1400, -22.3],
            [10.8, 1410, -17.2],
            [13, 1420, -14.3],
            [16, 1440, -9],
            [23, 1454, -6],
            [31, 1445, -3],
            [34, 1436, 5],
            [32, 1427, 6],
            [28, 1422, 9],
            end,
        ]
    )
    d = np.r_[0, np.linalg.norm(np.diff(knots, axis=0), axis=1).cumsum()]
    path = PchipInterpolator(d, knots)(np.linspace(0, d[-1], 360))
    for p in path:
        x, y, z = p
        if y > 1370:
            continue
        back = max(spine(x, y), default=-100)
        front = min(eso(x, y), default=100)
        if 1275 < y < 1365 and front < 10 and back > -60:
            p[2] = (front + back) / 2
        else:
            p[2] = max(z, back + 2.1)
    path[:, 2] = gaussian_filter1d(path[:, 2], 1.5)
    path[0] = knots[0]
    path[-1] = end
    y = path[:, 1]
    path[:, 2] -= 0.86 * np.exp(-(((y - 1282) / 3.6) ** 2))
    # Clear the three posterior intercostal crossings and the T7 disc.
    for height, delta, scale in [(1239, 1.8, 4), (1338, 0.7, 2.8), (1286, 0.25, 2.1)]:
        path[:, 2] += delta * np.exp(-(((y - height) / scale) ** 2))
    width = np.interp(
        path[:, 1],
        [1130, 1200, 1275, 1320, 1355, 1380, 1430],
        [0.9, 0.81, 0.72, 0.61, 0.71, 0.84, 0.82],
    )
    width -= 0.26 * np.exp(-(((y - 1282) / 5) ** 2)) + 0.17 * np.exp(
        -(((y - 1383) / 4) ** 2)
    )
    duct, _ = sweep(path, width)
    # Taper an elongated sac into the same outlet ring. The two caps share
    # a boundary so each structure remains independently pickable.
    c = np.array(
        [
            [-3.1, 1129, 10.85],
            [-3.3, 1133, 9.6],
            [-3.65, 1138, 8.55],
            [-3.9, 1143, 8.05],
            path[0],
        ]
    )
    heights = np.linspace(1129, 1147, 32)
    sacpath = PchipInterpolator(c[:, 1], c)(heights)
    radii = PchipInterpolator(c[:, 1], [0.52, 1.36, 1.55, 1.3, width[0]])(heights)
    sac, _ = sweep(sacpath, radii)
    sac[-1] = duct[0]
    return surface(duct), surface(sac)


blob = bytearray()


def store(values):
    blob.extend(bytes(-len(blob) % 4))
    offset = len(blob)
    blob.extend(values.tobytes())
    return offset


parts = []


def add(key, name, system, m):
    assert m.is_volume and m.euler_number == 2 and m.area_faces.min() > 1e-6
    xyz = (m.vertices / 1000).astype("<f4")
    assert len(np.unique(np.round(xyz.astype(float) * 1e5), axis=0)) == len(xyz)
    pid = "FIT:" + key
    parts.append(
        dict(
            id=pid,
            name=name,
            system=system,
            conceptId=pid,
            fittedSource="Thoracic reconstruction",
            positions=store(xyz),
            normals=store(np.rint(m.vertex_normals * 32767).astype("<i2")),
            indices=store(m.faces.astype("<u4")),
            vertexCount=len(xyz),
            indexCount=m.faces.size,
            bounds=[xyz.min(0).tolist(), xyz.max(0).tolist()],
        )
    )


duct, sac = lymph()
add("thoracic-duct", "Thoracic duct", "lymphatic", duct)
add("cisterna-chyli", "Cisterna chyli", "lymphatic", sac)
add("ligamentum-arteriosum", "Ligamentum arteriosum", "connective", ligament())
file = "male-thorax-fit.bin"
packed = gzip.compress(bytes(blob), mtime=0)
(base / file).write_bytes(blob)
(base / (file + ".gz")).write_bytes(packed)
chunk = dict(
    url="/models/" + file,
    gzip="/models/" + file + ".gz",
    bytes=len(blob),
    gzipBytes=len(packed),
)
(root / "app/thorax-fit.json").write_text(
    json.dumps(dict(parts=parts, chunk=chunk), indent=2) + "\n"
)
