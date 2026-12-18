# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.4.6","scipy==1.17.1","trimesh==5.2.5"]
# ///
"""Build schematic guides only, in the native BP3D male coordinate system.

Usage: uv run scripts/import-male-lymph-gaps.py /tmp/male-lymph
Adapted from BodyParts3D, © The Database Center for Life Science (CC BY 4.0).
No segmentation of these structures exists in the reference. The control
points below are traced from BP3D mesh cross-sections in mm (+X patient left,
+Y superior, +Z anterior), informed by the readings in notes.json.
"""

import gzip
import json
import sys
from pathlib import Path

import numpy as np
import trimesh
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree

out = Path(sys.argv[1])
out.mkdir(exist_ok=True, parents=True)
base = Path(__file__).resolve().parents[1] / "public/models"
atlas = json.loads((base / "atlas.json").read_text())
lookup = {p["id"]: p for p in atlas["parts"]}
buffers = {}


def mesh(key):
    p = lookup[key]
    i = p["chunk"]
    if i not in buffers:
        buffers[i] = (base / Path(atlas["chunks"][i]["url"]).name).read_bytes()
    return np.frombuffer(
        buffers[i], "<f4", 3 * p["vertexCount"], p["positions"]
    ).reshape(-1, 3).astype(float) * 1000, np.frombuffer(
        buffers[i], "<u4", p["indexCount"], p["indices"]
    ).reshape(-1, 3)


parts, concepts, notes, blob = [], [], {}, bytearray()


def store(values):
    blob.extend(bytes(-len(blob) % 4))
    i = len(blob)
    blob.extend(values.tobytes())
    return i


def add(suffix, name, system, m, summary, source, url):
    m.fix_normals()
    assert m.is_volume and m.is_winding_consistent and m.euler_number == 2
    key = "GUIDE:" + suffix
    v = (m.vertices / 1000).astype("<f4")
    idx = m.faces.astype("<u4")
    normals = np.rint(np.clip(m.vertex_normals, -1, 1) * 32767).astype("<i2")
    assert np.unique(np.round(v.astype(float) * 1e5), axis=0).shape == v.shape
    parts.append(
        {
            "id": key,
            "name": name,
            "conceptId": key,
            "system": system,
            "fittedSource": "Illustrative",
            "chunk": -1,
            "positions": store(v),
            "normals": store(normals),
            "indices": store(idx),
            "vertexCount": len(v),
            "indexCount": idx.size,
            "bounds": [v.min(0).tolist(), v.max(0).tolist()],
        }
    )
    concepts.append({"id": key, "name": name, "elements": [key]})
    notes[key] = {"summary": summary, "source": source, "url": url}
    print(key, len(idx), parts[-1]["bounds"])


def tube(points, radius):
    pts = np.array(points)
    path = CubicSpline(
        np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))], pts
    )
    t = np.linspace(0, path.x[-1], 190)
    axis = np.array([1.0, 0.0, 0.0])
    rings = []
    n = 12
    for center, d in zip(path(t), path(t, 1)):
        d /= np.linalg.norm(d)
        axis = axis - axis.dot(d) * d
        axis /= np.linalg.norm(axis)
        b = np.cross(d, axis)
        rings.extend(
            center + radius * (np.cos(a) * axis + np.sin(a) * b)
            for a in np.arange(n) * 2 * np.pi / n
        )
    faces = []
    for i in range(len(rings) - n):
        j = i + 1 if i % n < n - 1 else i - n + 1
        faces.extend([[i, j, i + n], [j, j + n, i + n]])
    end = len(rings) - n
    for i in range(1, n - 1):
        faces.extend([[0, i + 1, i], [end, end + i, end + i + 1]])
    return trimesh.Trimesh(rings, faces)


text = "Lymphatic Anatomy and Physiology"
link = "https://pmc.ncbi.nlm.nih.gov/articles/PMC7394563/"
# Left jugular/subclavian junction from opposing surface samples.
ij = mesh("FJ3485")[0]
sc = mesh("FJ3486")[0]
dist, idx = cKDTree(ij).query(sc)
j = dist.argmin()
assert dist[j] < 1
junction = (ij[idx[j]] + sc[j]) / 2
assert junction[0] > 0
# L1 to T12, between FJ1931/FJ1932 and FJ3416, posterior to FJ2563.
# Cross near FJ3169 (T5), turn behind the arch, loop down near FJ3172 (C7).
waypoints = [
    [-5, 1130, 14],
    [-4, 1160, 4],
    [-4, 1190, -5],
    [-3, 1220, -15],
    [-3, 1250, -23],
    [-3, 1280, -29],
    [-3, 1310, -33.5],
    [-1, 1335, -34.95],
    [4, 1350, -34.5],
    [8, 1367, -32],
    [10, 1383, -27],
    [12, 1400, -21],
    [14, 1420, -15],
    [16, 1440, -9],
    [23, 1454, -6],
    [35, 1450, -3],
    [37, 1436, 5],
    [32, 1427, 13],
    junction,
]
add(
    "thoracic-duct",
    "Thoracic duct",
    "lymphatic",
    tube(waypoints, 0.85),
    "Trace this illustrative route from the cisterna chyli through the aortic hiatus, behind the esophagus, across the midline near T5 and into the left venous angle. The exact route and terminal branches vary.",
    text,
    link,
)
c = trimesh.creation.icosphere(subdivisions=3)
c.vertices = c.vertices * [3.25, 10.0, 3.2] + [-5, 1120, 14]
assert mesh("FJ3157")[0][:, 1].min() < 1120 < mesh("FJ3157")[0][:, 1].max()
add(
    "cisterna-chyli",
    "Cisterna chyli",
    "lymphatic",
    c,
    "An illustrative lymphatic reservoir just right of the abdominal aorta near L1. Its shape varies and some people have a network of channels instead of a distinct sac.",
    text,
    link,
)


def depth(key, x, y):
    """Most anterior surface at each XY coordinate (inner surface for skin)."""
    v, f = mesh(key)
    tri = v[f]
    tri = tri[
        (tri[:, :, 2].max(1) > 0)
        & (tri[:, :, 0].min(1) <= x.max())
        & (tri[:, :, 0].max(1) >= x.min())
        & (tri[:, :, 1].min(1) <= y.max())
        & (tri[:, :, 1].max(1) >= y.min())
    ]
    a, b, c = tri.transpose(1, 0, 2)
    u = b - a
    w = c - a
    det = u[:, 0] * w[:, 1] - w[:, 0] * u[:, 1]
    det[abs(det) < 1e-12] = np.nan
    dx = x[:, None] - a[:, 0]
    dy = y[:, None] - a[:, 1]
    r = (dx * w[:, 1] - dy * w[:, 0]) / det
    s = (dy * u[:, 0] - dx * u[:, 1]) / det
    z = a[:, 2] + r * u[:, 2] + s * w[:, 2]
    z[~((r >= 0) & (s >= 0) & (r + s <= 1) & (z > 0))] = np.nan
    return (np.nanmin if key == "FJ2810" else np.nanmax)(z, axis=1)


for side, sgn, rib4, rib5 in [
    ("left", 1, "FJ3231", "FJ3232"),
    ("right", -1, "FJ3340", "FJ3342"),
]:
    # Surface-location marker, not an estimate of volume or gland architecture.
    marker = trimesh.creation.icosphere(subdivisions=3)
    x = 85 * sgn + marker.vertices[:, 0] * 6
    y = 1283 + marker.vertices[:, 1] * 6
    for rib, sign in [(rib4, 1), (rib5, -1)]:
        v = mesh(rib)[0]
        local = v[(abs(v[:, 0] - 85 * sgn) < 6) & (v[:, 2] > 0)]
        assert np.min(sign * (local[:, 1] - 1283)) > 5
    muscle = depth("FJ1464" + ("M" if sgn == 1 else ""), x, y)
    skin = depth("FJ2810", x, y)
    assert np.all(skin > muscle)
    z = muscle + (skin - muscle) * (0.5 + 0.28 * marker.vertices[:, 2])
    marker.vertices = np.c_[x, y, z]
    add(
        "mammary-" + side,
        side.title() + " mammary gland location",
        "connective",
        marker,
        "Schematic subareolar location in the fourth intercostal space over pectoralis major. This marker shows neither measured gland volume nor ducts. Nipple position varies.",
        "Configuration and localization of the nipple-areola complex in men",
        "https://pubmed.ncbi.nlm.nih.gov/11743381/",
    )
concepts.append(
    {
        "id": "GUIDE:mammary",
        "name": "Mammary gland locations",
        "elements": ["GUIDE:mammary-left", "GUIDE:mammary-right"],
    }
)
notes["GUIDE:mammary"] = notes["GUIDE:mammary-left"]
name = "male-guide-lymph.bin"
packed = gzip.compress(bytes(blob), mtime=0)
(out / name).write_bytes(blob)
(out / (name + ".gz")).write_bytes(packed)
chunk = {
    "url": "/models/" + name,
    "bytes": len(blob),
    "gzip": "/models/" + name + ".gz",
    "gzipBytes": len(packed),
}
(out / "metadata.json").write_text(
    json.dumps(
        {
            "parts": parts,
            "concepts": concepts,
            "chunk": chunk,
            "triangles": sum(p["indexCount"] // 3 for p in parts),
        },
        indent=2,
    )
)
(out / "notes.json").write_text(json.dumps(notes, indent=2))
