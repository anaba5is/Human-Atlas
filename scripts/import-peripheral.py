# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "trimesh", "networkx", "scipy"]
# ///
"""Register DBCLS BodyParts3D 4.3 nerves (CC BY-SA 2.1 Japan) in the male reference."""

import gzip, hashlib, json, sys
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlretrieve
import numpy as np
import trimesh

base = "https://media.githubusercontent.com/media/olivercase/body_parts_3d_api/fd527e6f4daf732fd814314d9257df5877b844bc/"
cache = Path(sys.argv[1])
cache.mkdir(exist_ok=True, parents=True)
models = Path("public/models")
manifest = models / "atlas.json"
atlas = json.loads(manifest.read_text())
reference = {p["id"]: p for p in atlas["parts"]}
name = "bp43-peripheral.bin"
url = "/models/" + name
index = next(
    (i for i, c in enumerate(atlas["chunks"]) if c["url"] == url), len(atlas["chunks"])
)
previous = sum(
    p["indexCount"] // 3 for p in atlas["parts"] if p["id"].startswith("BP43:")
)
for field in ["parts", "concepts"]:
    atlas[field] = [p for p in atlas[field] if not p["id"].startswith("BP43:")]
data = bytearray()


def put(arr):
    data.extend(bytes(-len(data) % 4))
    offset = len(data)
    data.extend(arr.tobytes())
    return offset


for path, digest in json.loads(
    Path(__file__).with_name("bp43-peripheral.json").read_text()
).items():
    key = Path(path).stem.split("_")[0]
    f = cache / (key + ".obj")
    if not f.exists():
        urlretrieve(base + quote(path), f)
    assert hashlib.sha256(f.read_bytes()).hexdigest() == digest, key
    m = trimesh.load(f, force="mesh", process=False)
    m.vertices = (m.vertices[:, [0, 2, 1]] * [1, 1, -1] + [0, 78.11, -100]) / 1000
    if key in reference:
        error = np.max(np.abs(m.bounds - reference[key]["bounds"])) * 1000
        assert error < 0.25, (key, error)
        continue
    label = Path(path).stem.split("_", 3)[3]
    assert "# English name : " + label in f.read_text(), key
    m.merge_vertices(merge_norm=True, merge_tex=True)
    m.update_faces(m.nondegenerate_faces() & m.unique_faces())
    m.remove_unreferenced_vertices()
    m.fix_normals()
    assert m.is_volume and m.body_count == 1, key
    pos = m.vertices.astype("<f4")
    assert len(np.unique(np.round(pos.astype(float) * 1e5), axis=0)) == len(pos), key
    sign = -1 if "right" in label.lower() else 1
    assert np.all(pos[:, 0] * sign > 0), key
    pid = "BP43:" + key
    part = dict(
        id=pid,
        name=label,
        conceptId=pid,
        system="nervous",
        chunk=index,
        positions=put(pos),
        normals=put(np.rint(m.vertex_normals * 32767).astype("<i2")),
        indices=put(m.faces.astype("<u4")),
        vertexCount=len(pos),
        indexCount=m.faces.size,
        bounds=[pos.min(0).tolist(), pos.max(0).tolist()],
        fittedSource="BodyParts3D 4.3",
    )
    atlas["parts"].append(part)
    atlas["concepts"].append(dict(id=pid, name=label, elements=[pid]))
packed = gzip.compress(bytes(data), mtime=0)
(models / name).write_bytes(data)
(models / (name + ".gz")).write_bytes(packed)
atlas["chunks"][index : index + 1] = [
    dict(url=url, bytes=len(data), gzip=url + ".gz", gzipBytes=len(packed))
]
atlas["triangles"] = sum(p["indexCount"] // 3 for p in atlas["parts"])
atlas["sourceTriangles"] += (
    sum(p["indexCount"] // 3 for p in atlas["parts"] if p["id"].startswith("BP43:"))
    - previous
)
manifest.write_text(json.dumps(atlas, separators=(",", ":"), ensure_ascii=False))
print(len(atlas["parts"]), len(atlas["concepts"]), atlas["triangles"], len(packed))
