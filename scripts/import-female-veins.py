# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.4.6","scipy==1.17.1","nibabel==5.5.0","scikit-image==0.26.0","fast-simplification==0.2.0","trimesh==5.2.5","networkx==3.6.1"]
# ///
"""Generate supplementary female brachiocephalic veins from CT Lite s1159.

Run from repository root with the verified s1159 label file and an output
directory. Use --apply to update the viewer manifest and buffers.
"""

import gzip
import json
import runpy
import sys
from pathlib import Path

import numpy as np
import trimesh
from scipy.spatial import cKDTree

here = Path(__file__).resolve().parent
ops = runpy.run_path(str(here / "build-organ-overlays.py"))
bones = runpy.run_path(str(here / "import-female-bonehub-skeleton.py"))
ct = ops["CT"](
    sys.argv[1], "450ea4f3aae5bc9e51d0c069007aa8e11aa277d3b8789ede65e2bb491c10eb16"
)
out = Path(sys.argv[2])
model = ops["female"]
svc = model.points("HRAF0714")
skin = bones["build_skin_sdf"](
    *model.mesh("HRAF0003"), [-90, 1270, -135], [90, 1440, 0], 1.5
)
bounds = ([-70, 1290, -108], [70, 1410, -12])
obstacles = ops["solids"](
    model,
    "HRA:manubrium",
    "HRA:trachea",
    "HRA:lungs",
    "HRAF0729",
    "HRAF0733",
    "HRAF0734",
    "HRAF0735",
    "HRAF0736",
    "HRAF0737",
    "HRAF0738",
    "BH:CLAVICLE_LEFT",
    "BH:CLAVICLE_RIGHT",
)
space = ops["Space"](*bounds, 1.2, obstacles)
parts = []
concepts = []
blob = bytearray()


def put(values):
    blob.extend(bytes(-len(blob) % 4))
    start = len(blob)
    blob.extend(values.tobytes())
    return start


# Anchors in millimeters in atlas axes (left, superior, anterior).
# CT contacts for labels 59/60 with label 62 map onto the anterior and
# superior aspects of HRAF0714 respectively. Distal ends are constrained
# by the medial clavicles. Keep the original CT contours and obliquity.
for label, side, from_svc, to_svc, scale, shear in [
    (
        59,
        "Left",
        [-250.38, 464.80, 300.61],
        [-22, 1333, -57],
        [1.22, 0.83, 0.74],
        [0.11, 0.23],
    ),
    (
        60,
        "Right",
        [-255.45, 472.84, 291.57],
        [-29, 1336, -62],
        [1.0, 1.0, 0.85],
        [0.09, 0.34],
    ),
]:
    v, f = ct.surface(label, 1800)
    d = v - from_svc
    v = d * scale + to_svc
    v[:, 0] += d[:, 1] * shear[0]
    v[:, 2] += d[:, 1] * shear[1]
    v = space.fit(v, 4, 9)
    dist = cKDTree(svc).query(v)[0]
    print(
        side,
        "bounds",
        np.round([v.min(0), v.max(0)], 1).tolist(),
        "skin max",
        skin(v).max(),
        "SVC gap",
        dist.min(),
        "within 3mm",
        (dist < 3).sum(),
    )
    assert skin(v).max() < 0 and dist.min() < 3
    v, f, stats = bones["clean_and_orient_mesh"](v / 1000, f)
    mesh = trimesh.Trimesh(v, f, process=False)
    print(stats)
    assert mesh.is_volume and not any(stats[k] for k in ["bnd", "nm", "flip", "deg"])
    key = "FIT:brachiocephalic-vein-" + side.lower()
    name = side + " brachiocephalic vein"
    parts.append(
        {
            "id": key,
            "name": name,
            "system": "venous",
            "conceptId": key,
            "chunk": -1,
            "positions": put(v),
            "normals": put(bones["compute_normals_i16"](v, f)),
            "indices": put(f),
            "vertexCount": len(v),
            "indexCount": f.size,
            "bounds": [v.min(0).tolist(), v.max(0).tolist()],
            "fittedSource": "CT",
        }
    )
    concepts.append({"id": key, "name": name, "elements": [key]})
concepts.append(
    {
        "id": "FIT:brachiocephalic-veins",
        "name": "Brachiocephalic veins",
        "elements": [p["id"] for p in parts],
    }
)
out.mkdir(parents=True, exist_ok=True)
name = "brachiocephalic-female.bin"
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

if "--apply" in sys.argv:
    atlas = model.atlas
    entries = [i for i, c in enumerate(atlas["chunks"]) if c["url"] == chunk["url"]]
    slot = entries[0] if entries else len(atlas["chunks"])
    atlas["chunks"][slot : slot + 1] = [chunk]
    for part in parts:
        part["chunk"] = slot
    for field, items in [("parts", parts), ("concepts", concepts)]:
        keys = {p["id"] for p in items}
        atlas[field] = [p for p in atlas[field] if p["id"] not in keys] + items
    atlas["triangles"] = sum(p["indexCount"] // 3 for p in atlas["parts"])
    (model.path.parent / name).write_bytes(blob)
    (model.path.parent / (name + ".gz")).write_bytes(packed)
    model.path.write_text(json.dumps(atlas, ensure_ascii=False, separators=(",", ":")))
