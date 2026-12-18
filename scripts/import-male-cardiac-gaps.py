# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy==2.4.6","scipy==1.17.1","trimesh==5.2.5"]
# ///
"""Illustrative locators only. No claimed segmentation or measured size.
Run from repository root with optional staging directory as first argument.
Coordinates use millimeters in the shipped BodyParts3D frame (+X left,
+Y superior, +Z anterior). No Z-Anatomy landmarks or meshes are used.
"""

import gzip
import json
import sys
from pathlib import Path

import numpy as np
import trimesh
from scipy.spatial import cKDTree

out = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/male-cardiac")
out.mkdir(exist_ok=True, parents=True)
base = Path("public/models")
atlas = json.loads((base / "atlas.json").read_text())
parts = {p["id"]: p for p in atlas["parts"]}


def points(key):
    p = parts["FJ" + str(key)]
    data = (base / Path(atlas["chunks"][p["chunk"]]["url"]).name).read_bytes()
    return (
        np.frombuffer(data, "<f4", 3 * p["vertexCount"], p["positions"])
        .reshape(-1, 3)
        .astype(float)
        * 1000
    )


def near(key, seed):
    v = points(key)
    return v[np.linalg.norm(v - seed, axis=1).argmin()]


def marker(center, radii):
    m = trimesh.creation.icosphere(subdivisions=2)
    m.apply_scale(radii)
    m.apply_translation(center)
    return m


entries = []
notes = {}
blob = bytearray()


def put(v):
    blob.extend(bytes((-len(blob)) % 4))
    start = len(blob)
    blob.extend(v.tobytes())
    return start


def add(slug, name, mesh, summary, source, url, system="connective"):
    assert mesh.is_volume and mesh.is_watertight and mesh.is_winding_consistent
    assert np.min(mesh.area_faces) > 1e-5
    key = "GUIDE:" + slug
    v = (mesh.vertices / 1000).astype("<f4")
    assert np.unique(np.round(v * 1e5), axis=0).shape == v.shape
    f = mesh.faces.astype("<u4")
    n = np.rint(mesh.vertex_normals * 32767).astype("<i2")
    entry = {
        "id": key,
        "name": name,
        "system": system,
        "conceptId": key,
        "chunk": -1,
        "positions": put(v),
        "normals": put(n),
        "indices": put(f),
        "vertexCount": len(v),
        "indexCount": f.size,
        "bounds": [v.min(0).tolist(), v.max(0).tolist()],
        "fittedSource": "Illustrative",
    }
    entries.append(entry)
    notes[key] = {"summary": summary, "source": source, "url": url}
    print(key, mesh.bounds.round(1).tolist())


# Surface endpoint seeds select the opposing arch and proximal LPA walls
# near the left subclavian origin. The radius is a display convention.
arch = near(3411, [27, 1364, -19])
pa = near(2924, [27, 1364, -19])
assert arch[0] > 0 and pa[0] > 0 and arch[1] > pa[1]
assert 3 < np.linalg.norm(arch - pa) < 15 and arch[2] < points(3479)[:, 2].min()
add(
    "ligamentum-arteriosum",
    "Ligamentum arteriosum",
    trimesh.creation.cylinder(radius=1.6, segment=[arch, pa], sections=20),
    "Illustrative cord between the underside of the aortic arch and the proximal left pulmonary artery. It represents the remnant of the fetal ductus arteriosus. The attachments are estimated.",
    "Kenhub, Ductus arteriosus and ligamentum arteriosum",
    "https://www.kenhub.com/en/library/anatomy/ductus-arteriosus",
)

# Space indicators mark local windows, not the complete serosal reflections.
p_src = "StatPearls, Anatomy, Thorax, Pericardium"
p_url = "https://www.ncbi.nlm.nih.gov/books/NBK482256/"
la = points(2438)
svc = points(3645)
ao = points(3413)
pulmonary = points(2966)
transverse = [
    (ao[:, 0].mean() + pulmonary[:, 0].mean()) / 2,
    la[la[:, 0] < 22, 1].max() + 3.5,
    ao[ao[:, 1] > 1340, 2].min() - 3,
]
assert transverse[0] > svc[:, 0].max() and transverse[2] < pulmonary[:, 2].min()
add(
    "transverse-pericardial-sinus",
    "Transverse pericardial sinus",
    marker(transverse, [10, 1.7, 1.7]),
    "The marker indicates part of the passage behind the ascending aorta and pulmonary trunk, above the left atrium. The passage is open at both ends. Its boundaries are not segmented.",
    p_src,
    p_url,
)
left = points(2955)[:, 0].min()
right = points(3040)[:, 0].max()
oblique = [(left + right) / 2, la[:, 1].mean(), la[:, 2].min() - 3.0]
assert right + 10 < oblique[0] < left - 10 and oblique[1] > points(3441)[:, 1].max()
add(
    "oblique-pericardial-sinus",
    "Oblique pericardial sinus",
    marker(oblique, [10, 13, 1.7]),
    "This marker sits behind the left atrium between the pulmonary veins. The oblique sinus is a blind recess that opens inferiorly. The marker shows its location, not its extent.",
    p_src,
    p_url,
)

# Nodes are teaching points. Size and shape deliberately emphasize visibility.
ra = points(2439)
mouth = ra[(cKDTree(svc).query(ra)[0] < 2) & (ra[:, 0] < -19)]
sa = mouth[np.argmax(mouth[:, 2] - mouth[:, 0])]
assert sa[0] < 0 and sa[1] > 1350
add(
    "sinoatrial-node",
    "Sinoatrial node",
    marker(sa, [2.8, 4.8, 2.6]),
    "The sinoatrial node usually starts the heartbeat. This enlarged marker indicates the junction of the superior vena cava and right atrium. It does not trace the actual nodal tissue.",
    "National Library of Medicine, Sinoatrial Node",
    "https://www.ncbi.nlm.nih.gov/mesh?term=Sinoatrial+Node",
    "cardiac",
)
# The tendon of Todaro is not independently segmented. Restrict to the
# septal right atrium near the coronary sinus and septal tricuspid leaflet.
wall = points(2424)
dist = sum(cKDTree(points(i)).query(wall)[0] for i in (2436, 2655, 2425))
av = wall[np.argmin(dist)]
assert av[1] < sa[1] and abs(av[0]) < 10 and dist.min() < 25
add(
    "atrioventricular-node",
    "Atrioventricular node",
    marker(av, [2.8, 2.8, 2.8]),
    "The AV node slows conduction before ventricular activation. This enlarged marker estimates its position in the triangle of Koch using the septal tricuspid leaflet and coronary sinus. The tendon of Todaro is not separately modeled.",
    "StatPearls, Atrioventricular Node",
    "https://www.ncbi.nlm.nih.gov/books/NBK557664/",
    "cardiac",
)

concepts = [{"id": p["id"], "name": p["name"], "elements": [p["id"]]} for p in entries]
concepts.append(
    {
        "id": "GUIDE:cardiac-conduction-nodes",
        "name": "Cardiac conduction nodes",
        "elements": [p["id"] for p in entries[-2:]],
    }
)
name = "male-guide-cardiac.bin"
zipped = gzip.compress(bytes(blob), mtime=0)
(out / name).write_bytes(blob)
(out / (name + ".gz")).write_bytes(zipped)
chunk = {
    "url": "/models/" + name,
    "bytes": len(blob),
    "gzip": "/models/" + name + ".gz",
    "gzipBytes": len(zipped),
}
(out / "metadata.json").write_text(
    json.dumps(
        {
            "parts": entries,
            "concepts": concepts,
            "chunk": chunk,
            "triangles": sum(p["indexCount"] // 3 for p in entries),
        },
        indent=2,
    )
)
(out / "notes.json").write_text(json.dumps(notes, indent=2))
