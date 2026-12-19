# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy","trimesh","networkx","scipy"]
# ///
"""Build an isolated comparison layer from DBCLS BodyParts3D 4.3, CC BY-SA 2.1 JP."""

import gzip, hashlib, json, sys
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlretrieve
import numpy as np
import trimesh

base = "https://media.githubusercontent.com/media/olivercase/body_parts_3d_api/fd527e6f4daf732fd814314d9257df5877b844bc/"
files = [
    "meshes/FJ2539_BP22407_FMA68418_Right main bronchus proper.obj",
    "meshes/FJ2541_BP21463_FMA7394_Trachea.obj",
    "meshes/FJ2563_BP22674_FMA7131_Esophagus.obj",
    "meshes/FJ2769_BP22903_FMA9615_Cricoid cartilage.obj",
    "meshes/FJ2924_BP23660_FMA8614_Trunk of left pulmonary artery.obj",
    "meshes/FJ3131_BP23131_FMA13295_Diaphragm.obj",
    "meshes/FJ3411_BP23913_FMA3768_Arch of aorta.obj",
    "meshes/FJ3579_BP23187_FMA69318_Trunk of right subclavian artery.obj",
    "meshes/FJ3923_BP29761_FMA80695_Trunk of left recurrent laryngeal nerve.obj",
    "meshes/FJ4021_BP29389_FMA80694_Trunk of right recurrent laryngeal nerve.obj",
    "meshes/FJ4157_BP29423_FMA65387_Trunk of left phrenic nerve.obj",
    "meshes/FJ4156_BP29455_FMA6201_Pericardial branch of phrenic nerve.obj",
    "meshes/FJ4226_BP29455_FMA6201_Pericardial branch of phrenic nerve.obj",
    "meshes/FJ4279_BP29423_FMA65387_Trunk of left phrenic nerve.obj",
    "meshes/FJ4291_BP29635_FMA75533_Set of phrenico-abdominal branches of phrenic nerve.obj",
]
cache = Path(sys.argv[1])
cache.mkdir(exist_ok=True, parents=True)
models = Path("public/models")
atlas = json.loads((models / "atlas.json").read_text())
reference = {p["id"]: p for p in atlas["parts"]}
hashes = {
    "FJ3923": "d7a4d859120d395bc487b1ceb87f46d4e5157926802371da94ec9e2edc5a8164",
    "FJ4021": "788f9eee2f853038749d9de7f7158d31666ccdc292143ba661afad7047de5fac",
    "FJ4157": "8f0b011b7675e9484f6779d05368853541cd498971e31ff0e024d8bdc8971fa7",
    "FJ4156": "b52a9b3469141b1fae1905f8d98551baa859ff2d97ee4153821970dc39449258",
    "FJ4226": "d3f8a433870376379548dbe56681a08da7878626188da6f51e5fe241842c67b9",
    "FJ4279": "9d9fb727aa8a3bd4d8596f2cdda44a6bf1e8ef941f288d3ade9542203d99d846",
    "FJ4291": "20c14106def611e9545307c64a636fdbbfa2f7f354463eca4b8f1c1b6a7c4d4a",
}
names = {
    "FJ3923": "Left recurrent laryngeal nerve",
    "FJ4021": "Right recurrent laryngeal nerve",
    "FJ4157": "Left phrenic nerve",
    "FJ4156": "Right pericardial branch of phrenic nerve",
    "FJ4226": "Left pericardial branch of phrenic nerve",
    "FJ4279": "Left phrenico-abdominal branches (inferred)",
    "FJ4291": "Right phrenico-abdominal branches",
}
branch_notes = {
    "FJ4156": "The right trunk is absent from this source view.",
    "FJ4226": "Compare its origin with the course of the left trunk.",
    "FJ4279": "The catalog calls this a trunk, but the original filename and shape indicate distal branches. They sit above this diaphragm.",
    "FJ4291": "The right trunk is unavailable. This isolated set does not show its full route.",
}
data = bytearray()
parts, concepts, notes = [], [], {}


def append(values):
    data.extend(bytes(-len(data) % 4))
    offset = len(data)
    data.extend(values.tobytes())
    return offset


for path in files:
    key = Path(path).stem.split("_")[0]
    f = cache / (key + ".obj")
    if not f.exists():
        urlretrieve(base + quote(path), f)
    mesh = trimesh.load(f, force="mesh", process=False)
    # DBCLS millimetres, Z up, to the atlas frame in metres.
    mesh.vertices = (mesh.vertices[:, [0, 2, 1]] * [1, 1, -1] + [0, 78.11, -100]) / 1000
    if key not in names:
        error = np.max(np.abs(mesh.bounds - reference[key]["bounds"])) * 1000
        assert error < 0.21, (key, error)
        continue
    assert hashlib.sha256(f.read_bytes()).hexdigest() == hashes[key]
    mesh.merge_vertices(merge_norm=True, merge_tex=True)
    mesh.update_faces(mesh.nondegenerate_faces() & mesh.unique_faces())
    mesh.remove_unreferenced_vertices()
    # Discard the detached contralateral fragment in FJ3923.
    mesh = max(
        mesh.split(only_watertight=False, repair=False), key=lambda c: len(c.faces)
    )
    mesh.fix_normals()
    assert mesh.is_volume and mesh.euler_number == 2
    assert np.all(
        mesh.vertices[:, 0] * (-1 if key in ("FJ4021", "FJ4156", "FJ4291") else 1) > 0
    )
    xyz = mesh.vertices.astype("<f4")
    pid = "GUIDE:bp43-" + key
    name = names[key] + " (BodyParts3D 4.3)"
    parts.append(
        dict(
            id=pid,
            name=name,
            conceptId=pid,
            system="nervous",
            chunk=0,
            positions=append(xyz),
            normals=append(np.rint(mesh.vertex_normals * 32767).astype("<i2")),
            indices=append(mesh.faces.astype("<u4")),
            vertexCount=len(xyz),
            indexCount=mesh.faces.size,
            bounds=[xyz.min(0).tolist(), xyz.max(0).tolist()],
            fittedSource="BodyParts3D 4.3",
        )
    )
    concepts.append(dict(id=pid, name=name, elements=[pid]))
    notes[pid] = dict(
        summary=key
        + " · "
        + names[key]
        + ". "
        + branch_notes.get(
            key,
            "Only the left trunk is available. The right branches are separate, and the left abdominal branches sit above the modeled diaphragm."
            if key == "FJ4157"
            else "The original vessel relationship may be distorted.",
        ),
        source="DBCLS · BodyParts3D 4.3 · CC BY-SA 2.1 JP",
        url="https://github.com/olivercase/body_parts_3d_api/tree/fd527e6f4daf732fd814314d9257df5877b844bc",
    )
concepts.append(
    dict(
        id="GUIDE:bp43-recurrent",
        name="BodyParts3D 4.3 recurrent laryngeal nerves",
        elements=[p["id"] for p in parts[:2]],
    )
)
concepts.append(
    dict(
        id="GUIDE:bp43-phrenic",
        name="BodyParts3D 4.3 phrenic trunk and branches",
        elements=[p["id"] for p in parts[2:]],
    )
)
file = "bp43-comparison.bin"
packed = gzip.compress(bytes(data), mtime=0)
(models / file).write_bytes(data)
(models / (file + ".gz")).write_bytes(packed)
chunk = dict(
    url="/models/" + file,
    bytes=len(data),
    gzip="/models/" + file + ".gz",
    gzipBytes=len(packed),
)
Path("app/bp43.json").write_text(
    json.dumps(dict(parts=parts, concepts=concepts, notes=notes, chunk=chunk), indent=2)
    + "\n"
)
