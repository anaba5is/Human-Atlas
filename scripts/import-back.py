# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.4.6","scipy==1.17.1","nibabel==5.5.0","scikit-image==0.26.0","fast-simplification==0.2.0","trimesh==5.2.5","networkx==3.6.1"]
# ///
"""Register the two CT Lite deep back groups to HRA. Run after organ and bone imports."""

import gzip
import json
import runpy
import sys
from pathlib import Path

import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d

here = Path(__file__).resolve().parent
bones = runpy.run_path(str(here / "import-female-bonehub-skeleton.py"))
organs = runpy.run_path(str(here / "build-organ-overlays.py"))
ct = organs["CT"](
    sys.argv[1], "450ea4f3aae5bc9e51d0c069007aa8e11aa277d3b8789ede65e2bb491c10eb16"
)
model = organs["female"]
a = model.atlas
# The target has six lumbar labels. Use sacrum and L1 as anchors around
# that interval rather than asserting level equivalence for L2 through L6.
landmarks = {25: "sacrum", 31: "lumbar_vertebra_1"}
landmarks.update({44 - i: f"thoracic_vertebra_{i}" for i in range(1, 13)})
landmarks.update({51 - i: f"cervical_vertebra_{i}" for i in range(5, 8)})
mid = lambda v: (v.max(0) + v.min(0)) / 2
src = np.array([mid(ct.cloud(i)) for i in landmarks])
dst = np.array([mid(model.points("HRA:" + n)) for n in landmarks.values()])
order = src[:, 1].argsort()
src, dst = src[order], dst[order]
assert np.all(np.diff(dst[:, 1]) > 0)
height = PchipInterpolator(src[:, 1], dst[:, 1])
skin = bones["build_skin_sdf"](
    *model.mesh("HRAF0003"), [-150, 750, -290], [150, 1510, 100], 2
)
obstacles = [
    k
    for k, p in model.parts.items()
    if p["system"] == "skeletal"
    and (
        "vertebra" in p["name"].lower()
        or k.startswith("BH:RIB_")
        or p["name"] == "Sacrum"
    )
]
space = organs["Space"](
    [-110, 840, -250], [110, 1450, -50], 2, organs["solids"](model, *obstacles)
)
name = "deep-back-female.bin"
prefix = "FIT:deep-back-"
a["parts"] = [p for p in a["parts"] if not p["id"].startswith(prefix)]
a["concepts"] = [p for p in a["concepts"] if not p["id"].startswith(prefix)]
if a["chunks"][-1]["url"].endswith(name):
    a["chunks"].pop()
assert not any(c["url"].endswith(name) for c in a["chunks"])
blob = bytearray()


def put(arr):
    blob.extend(bytes((-len(blob)) % 4))
    start = len(blob)
    blob.extend(arr.tobytes())
    return start


for label, side, sign in [(86, "Left", 1), (87, "Right", -1)]:
    v, f = ct.surface(label, 14000)
    y = v[:, 1].copy()
    v[:, 1] = height(y)
    for axis in (0, 2):
        v[:, axis] = (
            np.interp(y, src[:, 1], dst[:, axis])
            + (v[:, axis] - np.interp(y, src[:, 1], src[:, axis])) * 0.93
        )
    assert sign * v[:, 0].mean() > 10
    v = space.fit(v, 6, 10)
    # Translate the posterior envelope forward smoothly where the pose differs.
    for _ in range(10):
        err = skin(v) + 2
        if err.max() <= 0:
            break
        bins = np.rint(v[:, 1]).astype(int)
        delta = np.zeros(1550)
        np.maximum.at(delta, bins, err)
        v[:, 2] += gaussian_filter1d(delta, 6)[bins]
    print(side, v.min(0), v.max(0), skin(v).max())
    assert skin(v).max() < 0
    v, f, stats = bones["clean_and_orient_mesh"](v / 1000, f)
    print(stats)
    assert stats["vol"] > 0 and not any(stats[k] for k in ["bnd", "nm", "flip", "deg"])
    key = prefix + side.lower()
    title = side + " deep back muscles"
    a["parts"].append(
        {
            "id": key,
            "name": title,
            "conceptId": key,
            "system": "muscular",
            "chunk": len(a["chunks"]),
            "positions": put(v),
            "normals": put(bones["compute_normals_i16"](v, f)),
            "indices": put(f),
            "vertexCount": len(v),
            "indexCount": f.size,
            "bounds": [v.min(0).tolist(), v.max(0).tolist()],
            "fittedSource": "CT",
        }
    )
    a["concepts"].append({"id": key, "name": title, "elements": [key]})
a["concepts"].append(
    {
        "id": prefix + "pair",
        "name": "Deep back muscles",
        "elements": [prefix + "left", prefix + "right"],
    }
)
packed = gzip.compress(bytes(blob), mtime=0)
a["chunks"].append(
    {
        "url": "/models/" + name,
        "bytes": len(blob),
        "gzip": "/models/" + name + ".gz",
        "gzipBytes": len(packed),
    }
)
a["triangles"] = sum(p["indexCount"] // 3 for p in a["parts"])
(model.path.parent / name).write_bytes(blob)
(model.path.parent / (name + ".gz")).write_bytes(packed)
model.path.write_text(json.dumps(a, ensure_ascii=False, separators=(",", ":")))
