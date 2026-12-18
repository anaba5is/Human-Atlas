# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "scipy", "trimesh", "networkx"]
# ///
"""Build illustrative thoracic nerve routes, never subject-specific nerve meshes.

From repo root: uv run scripts/import-male-nerve-gaps.py [output directory].
Coordinates in mm, patient left +X, superior +Y and anterior +Z. Waypoints
are hand-authored from BodyParts3D landmark coordinates and cited anatomical
relationships. Recurrent routes deform the SPARC 426 v7 M000 virtual model
(Lin et al., CC BY 4.0) with estimated junctions on fitted Z-Anatomy vagus
trunks. Widths are illustrative. See public/ATTRIBUTION.md.
BodyParts3D, © The Database Center for Life Science, CC BY 4.0.
"""

import gzip
import json
import sys
from pathlib import Path

import numpy as np
import trimesh
from scipy.interpolate import PchipInterpolator

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/male-nerve-gaps")
out.mkdir(exist_ok=True, parents=True)
models = root / "public/models"
atlas = json.loads((models / "atlas.json").read_text())
native = {p["id"]: p for p in atlas["parts"]}
blob = bytearray()
parts, concepts, notes = [], [], {}
sources = {
    "phrenic": (
        "StatPearls · Anatomy, Thorax, Phrenic Nerves",
        "https://www.ncbi.nlm.nih.gov/books/NBK513325/",
    ),
    "recurrent-laryngeal": (
        "StatPearls · Anatomy, Head and Neck, Larynx",
        "https://www.ncbi.nlm.nih.gov/books/NBK538202/",
    ),
    "splanchnic": (
        "StatPearls · Anatomy, Abdomen and Pelvis, Splanchnic Nerves",
        "https://www.ncbi.nlm.nih.gov/books/NBK560504/",
    ),
    "cardiac-plexus": (
        "Elsevier Complete Anatomy · Cardiac Plexus",
        "https://www.elsevier.com/resources/anatomy/nervous-system/peripheral-nervous-system/cardiac-plexus/21638",
    ),
}


def points(number):
    p = native[number if isinstance(number, str) else f"FJ{number}"]
    file = Path(atlas["chunks"][p["chunk"]]["url"]).name
    return (
        np.frombuffer(
            (models / file).read_bytes(), "<f4", 3 * p["vertexCount"], p["positions"]
        )
        .reshape(-1, 3)
        .astype(float)
        * 1000
    )


def fit_recurrent(side):
    # Non-rigid teaching fit. The virtual branch and the displayed vagus come
    # from different models. These control correspondences are estimates.
    left = side == "Left"
    sign = 1 if left else -1
    sample = json.loads((root / "app/sparc.json").read_text())["M000"][side.lower()]
    source = np.array([sample["points"][str(i)] for i in sample["recurrent"]["branch"]])
    source = source[:, [0, 2, 1]] * [1, 1, -1]
    distance = np.r_[0, np.cumsum(np.linalg.norm(np.diff(source, axis=0), axis=1))]
    curve = PchipInterpolator(distance / distance[-1], source)
    vagus = points("ZA:vagus-" + side[0].lower())
    band = vagus[np.abs(vagus[:, 1] - (1403 if left else 1430)) < 2]
    assert len(band), "Missing vagus junction landmark"
    start = band.mean(axis=0)
    cricoid = points(2769)
    end = [sign * 10.5, cricoid[:, 1].mean(), cricoid[:, 2].min() - 2.5]
    if left:
        arch = points(3411)
        floor = arch[abs(arch[:, 2]) < 3, 1].min()
        controls = [
            (0, start),
            (0.065, [30, 1398, 3]),
            (0.13, [37, 1383, 3]),
            (0.18, [36, 1376, -4]),
            (0.21, [30, 1372.7, -7]),
            (0.226, [27, 1371.6, -7]),
            (0.252, [22, floor - 3.5, -7]),
            (0.29, [13, 1368, -12]),
            (0.35, [11, 1370, -21]),
            (0.4, [10.5, 1375, -26]),
            (0.46, [10.5, 1382, -26]),
            (0.56, [12, 1395, -20]),
            (0.73, [12, 1424, -11]),
            (0.89, [12, 1456, -9]),
            (1, end),
        ]
    else:
        artery = points(3579)
        floor = artery[abs(artery[:, 0] + 20) < 3, 1].min()
        controls = [
            (0, start),
            (0.08, [-19, 1434, 5]),
            (0.16, [-23, 1431, 15]),
            (0.26, [-22, 1416, 16]),
            (0.34, [-20, floor - 5, 7]),
            (0.4, [-18, floor - 6, 1]),
            (0.46, [-14, floor - 4, -7]),
            (0.52, [-13, 1416, -13]),
            (0.62, [-12, 1424, -11]),
            (0.86, [-12, 1456, -9]),
            (1, end),
        ]
    # Warp by interpolating landmark displacements along source arc length.
    u, targets = zip(*controls)
    displacement = PchipInterpolator(u, np.array(targets) - curve(u))
    t = np.linspace(0, 1, 140)
    return curve(t) + displacement(t)


def tube(anchors, radius):
    v = np.array(anchors, dtype=float)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(v, axis=0), axis=1))]
    path = PchipInterpolator(d, v)(np.linspace(0, d[-1], max(20, int(d[-1] / 1.5))))
    n = 10
    angles = np.arange(n) * 2 * np.pi / n
    rings = []
    normal = np.array([1.0, 0.0, 0.0])
    for center, tangent in zip(path, np.gradient(path, axis=0), strict=True):
        tangent /= np.linalg.norm(tangent)
        normal -= tangent * np.dot(tangent, normal)
        normal /= np.linalg.norm(normal)
        rings.append(
            center
            + radius
            * (
                np.outer(np.cos(angles), normal)
                + np.outer(np.sin(angles), np.cross(tangent, normal))
            )
        )
    triangles = []
    for i in range(len(path) - 1):
        for j in range(n):
            a = i * n + j
            b = i * n + (j + 1) % n
            triangles += [[a, b, b + n], [a, b + n, a + n]]
    offset = (len(path) - 1) * n
    for j in range(1, n - 1):
        triangles += [[0, j + 1, j], [offset, offset + j, offset + j + 1]]
    return trimesh.Trimesh(np.vstack(rings), triangles, process=False)


def put(buf):
    blob.extend(bytes(-len(blob) % 4))
    offset = len(blob)
    blob.extend(buf.tobytes())
    return offset


def add(key, name, mesh, group, summary):
    mesh.fix_normals()
    assert mesh.is_volume and mesh.euler_number == 2
    p = (mesh.vertices / 1000).astype("<f4")
    assert np.isfinite(p).all()
    if key.endswith(("-l", "-r")):
        assert np.all(p[:, 0] * (1 if key.endswith("-l") else -1) > 0), key
    idx = mesh.faces.astype("<u4")
    q = np.round(p.astype(float) * 1e5)
    assert len(np.unique(q, axis=0)) == len(p)
    normals = np.rint(mesh.vertex_normals * 32767).astype("<i2")
    pid = "GUIDE:" + key
    parts.append(
        dict(
            id=pid,
            name=name,
            system="nervous",
            conceptId=pid,
            chunk=-1,
            positions=put(p),
            normals=put(normals),
            indices=put(idx),
            vertexCount=len(p),
            indexCount=idx.size,
            bounds=[p.min(0).tolist(), p.max(0).tolist()],
            fittedSource="Illustrative",
        )
    )
    concepts.append(dict(id=pid, name=name, elements=[pid]))
    source, url = sources[group]
    notes[pid] = dict(summary=summary, source=source, url=url)


diaphragm = points(3131)
for sign, side, letter in [(1, "Left", "l"), (-1, "Right", "r")]:
    scalene = points(1570 if sign == 1 else 1592)
    neck = []
    for y in [1485, 1460, 1440]:
        band = scalene[abs(scalene[:, 1] - y) < 6]
        neck.append([band[:, 0].mean(), y, band[:, 2].max() + 1.8])
    if sign == 1:
        dst = [65, 1250, 32]
        chest = [
            [41, 1430, 0.5],
            [41, 1425, 4],
            [39, 1420, 6],
            [39, 1399, 13],
            [40, 1370, 30],
            [54, 1340, 48],
            [72, 1305, 52],
            [79, 1280, 40],
        ]
    else:
        dst = [-31, 1267, 27]
        chest = [
            [-41, 1430, 5],
            [-41, 1425, 5],
            [-39, 1420, 6],
            [-34, 1398, 14],
            [-30, 1360, 23],
            [-39, 1323, 34],
            [-38, 1288, 34],
        ]
    endpoint = diaphragm[np.linalg.norm(diaphragm - dst, axis=1).argmin()]
    add(
        "phrenic-" + letter,
        side + " phrenic nerve",
        tube(neck + chest + [endpoint], 0.94),
        "phrenic",
        "Follow this illustrative route from the anterior scalene past the front of the lung root to the diaphragm. Cervical rootlets and terminal branches are omitted.",
    )
    vessel = "aortic arch" if sign == 1 else "right subclavian artery"
    add(
        "recurrent-laryngeal-" + letter,
        side + " recurrent laryngeal nerve",
        tube(fit_recurrent(side), 0.72),
        "recurrent-laryngeal",
        "Trace the turn under the "
        + vessel
        + " and ascent beside the trachea. This is a deformed SPARC M000 virtual path. The junction, loop and endpoint are estimated. Donor traces remain separate.",
    )
    for label, levels, coords in [
        (
            "Greater",
            "T5–T9",
            [
                [31, 1345, -50],
                [28, 1313, -45],
                [26, 1279, -40],
                [25, 1248, -33],
                [24, 1220, -23],
                [22, 1190, -11],
                [21, 1172, 4],
                [20, 1161, 13],
            ],
        ),
        (
            "Lesser",
            "T10–T11",
            [
                [32, 1214, -37],
                [31, 1189, -26],
                [28, 1167, -13],
                [26, 1149, -2],
                [23, 1134, 8],
            ],
        ),
        (
            "Least",
            "T12",
            [[34, 1160, -28], [32, 1148, -17], [30, 1136, -9], [29, 1126, 1]],
        ),
    ]:
        path = [[sign * x, y, z] for x, y, z in coords]
        add(
            "splanchnic-" + label.lower() + "-" + letter,
            side + " " + label.lower() + " thoracic splanchnic nerve",
            tube(path, 0.84),
            "splanchnic",
            "Illustrative descent from the thoracic sympathetic trunk ("
            + levels
            + ") toward the upper abdomen. Root contributions vary. Individual rootlets and abdominal ganglia are omitted.",
        )

# Small, deliberately smooth markers communicate regions rather than inventing fascicles.
for division, center, radii, summary in [
    (
        "Superficial",
        [13, 1361, 41],
        [5, 3, 2],
        "Approximate autonomic network region below the aortic arch near the pulmonary trunk.",
    ),
    (
        "Deep",
        [3, 1373, -2],
        [5, 2, 2],
        "Approximate autonomic network region behind the arch and in front of the tracheal bifurcation.",
    ),
]:
    mesh = trimesh.creation.icosphere(subdivisions=2)
    mesh.vertices = mesh.vertices * radii + center
    add(
        "cardiac-plexus-" + division.lower(),
        division + " cardiac plexus region",
        mesh,
        "cardiac-plexus",
        summary
        + " Marker only. Its boundary, size and nerve branching are not modeled.",
    )

for key, name in [
    ("phrenic", "Phrenic nerves"),
    ("recurrent-laryngeal", "Recurrent laryngeal nerves"),
    ("splanchnic", "Thoracic splanchnic nerves"),
    ("cardiac-plexus", "Cardiac plexus"),
]:
    ids = [p["id"] for p in parts if p["id"].startswith("GUIDE:" + key + "-")]
    concepts.append(dict(id="GUIDE:" + key, name=name, elements=ids))
    notes["GUIDE:" + key] = dict(
        summary="Illustrative regions only. Inspect each marker separately."
        if key == "cardiac-plexus"
        else "Illustrative pathways only. Select a side to trace its landmarks.",
        source=sources[key][0],
        url=sources[key][1],
    )
name = "male-guide-nerves.bin"
packed = gzip.compress(bytes(blob), mtime=0)
(out / name).write_bytes(blob)
(out / (name + ".gz")).write_bytes(packed)
chunk = dict(
    url="/models/" + name,
    bytes=len(blob),
    gzip="/models/" + name + ".gz",
    gzipBytes=len(packed),
)
(out / "metadata.json").write_text(
    json.dumps(
        dict(
            parts=parts,
            concepts=concepts,
            chunk=chunk,
            triangles=sum(p["indexCount"] // 3 for p in parts),
        ),
        indent=2,
    )
)
(out / "notes.json").write_text(json.dumps(notes, indent=2))
print(len(parts), len(blob), len(packed))
