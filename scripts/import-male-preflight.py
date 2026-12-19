"""Non-writing registration probes for two unresolved donor fits.

blender -b --factory-startup --disable-autoexec Startup.blend --python-exit-code 1 --python scripts/import-male-preflight.py
This deliberately exports no atlas geometry. A candidate pose is a geometric
stress test, not anatomical evidence for a placement or a donor sex.
"""

import json
from pathlib import Path

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree

models = Path(__file__).resolve().parents[1] / "public/models"
atlas = json.loads((models / "atlas.json").read_text())


def mesh(number):
    p = next(part for part in atlas["parts"] if part["id"] == f"FJ{number}")
    raw = (models / Path(atlas["chunks"][p["chunk"]]["url"]).name).read_bytes()
    v = (
        np.frombuffer(raw, "<f4", 3 * p["vertexCount"], p["positions"])
        .reshape(-1, 3)
        .astype(float)
        * 1000
    )
    f = np.frombuffer(raw, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3)
    return v, BVHTree.FromPolygons(v.tolist(), f.tolist(), all_triangles=True)


def donor(name):
    obj = bpy.data.objects[name].evaluated_get(bpy.context.evaluated_depsgraph_get())
    m = obj.to_mesh()
    data = np.array([obj.matrix_world @ p.co for p in m.vertices])
    obj.to_mesh_clear()
    return data[:, [0, 2, 1]] * [1000, 1000, -1000]


def hits(tree, p):
    q = p.tolist()
    out = []
    for _ in range(64):
        point = tree.ray_cast(q, (1, 0, 0))[0]
        if point is None:
            return out
        out.append(point.x)
        q = [point.x + 0.0001, point.y, point.z]
    raise ValueError("Repeated surface intersection")


def inside(tree, points):
    return sum(len(hits(tree, p)) % 2 for p in points)


def ears():
    skull = {
        "Frontal bone": 3200,
        "Occipital bone": 3309,
        "Sphenoid bone": 3394,
        "Temporal bone.l": 3281,
        "Temporal bone.r": 3386,
        "Parietal bone.l": 3274,
        "Parietal bone.r": 3380,
    }

    def center(v):
        return (v.min(0) + v.max(0)) / 2

    src = np.stack([center(donor(k)) for k in skull])
    dst = np.stack([center(mesh(n)[0]) for n in skull.values()])
    scale = np.sum((src - src.mean(0)) * (dst - dst.mean(0))) / np.sum(
        (src - src.mean(0)) ** 2
    )
    for side in "lr":
        temporal = mesh(skull["Temporal bone." + side])[1]
        for name in [
            "Malleus",
            "Incus",
            "Stapes",
            "Cochlea",
            "Vestibule",
            "Tympanic membrane",
        ]:
            v = (donor(name + "." + side) - src.mean(0)) * scale + dst.mean(0)
            print(
                side,
                name,
                inside(temporal, v),
                "of",
                len(v),
                "vertices within temporal bone",
            )


def sinus_node():
    samples = np.loadtxt(
        models / "san/originalSAN.vtk", skiprows=10, dtype=int
    ).reshape(60, 128, 128)
    points = np.argwhere(samples == 2)[:, ::-1] * [0.25, 0.25, 0.5]
    assert len(points) == 4233
    _, _, axes = np.linalg.svd(points - points.mean(0), full_matrices=False)
    principal = (points - points.mean(0)) @ axes.T
    print("SAN principal-axis spans in mm", np.ptp(principal, axis=0))
    wall = mesh(2439)[1]
    cavity = mesh(2424)[1]
    # Place the long axis inferiorly, tangent to the lateral atrial wall.
    # Sample near the SVC inflow, fitting the thin axis halfway into the
    # wall. Test both proper rotations about the long axis without scaling.
    y = mesh(3645)[0][:, 1].min() + principal[:, 0].min() - principal[:, 0]
    depths = []
    for sign in [-1, 1]:
        z = 12 + sign * principal[:, 1]
        plane = np.c_[np.full_like(y, -80), y, z]
        cuts = [hits(wall, p) for p in plane]
        assert all(len(c) >= 2 for c in cuts)
        depths.extend(c[1] - c[0] for c in cuts)
        x = (
            np.array([(c[0] + c[1]) / 2 for c in cuts])
            - sign * np.linalg.det(axes) * principal[:, 2]
        )
        v = np.c_[x, y, z]
        print(
            "SAN candidate",
            sign,
            inside(wall, v),
            "within wall,",
            inside(cavity, v),
            "within blood pool, of",
            len(v),
        )
    print(
        "Lateral wall span, 5/50/95 percentiles in mm",
        np.percentile(depths, [5, 50, 95]),
    )


ears()
sinus_node()


def splanchnic():
    """Check diagram reuse against real structures in the assembled male atlas."""
    from functools import lru_cache

    root = models.parents[1]

    def manifest(name):
        return json.loads((root / "app" / name).read_text())

    @lru_cache(None)
    def chunk(url):
        return (models / Path(url).name).read_bytes()

    def tree(p, c):
        raw = chunk(c["url"])
        v = (
            np.frombuffer(raw, "<f4", 3 * p["vertexCount"], p["positions"]).reshape(
                -1, 3
            )
            * 1000
        )
        t = np.frombuffer(raw, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3)
        return BVHTree.FromPolygons(v.tolist(), t.tolist(), all_triangles=True)

    records = {p["id"]: (p, atlas["chunks"][p["chunk"]]) for p in atlas["parts"]}
    for name in ("thorax-fit.json", "male-cns.json", "male-thorax-nerves.json"):
        data = manifest(name)
        for layer in [data, *data.get("layers", [])]:
            records.update({p["id"]: (p, layer["chunk"]) for p in layer["parts"]})
    data = manifest("guide-data.json")
    for p in data["parts"]:
        if not p["id"].startswith("GUIDE:splanchnic-"):
            continue
        b = tree(p, data["chunks"][p["chunk"]])
        low, high = np.array(p["bounds"])
        clashes = []
        for key, (q, c) in records.items():
            a, z = np.array(q["bounds"])
            if (a > high).any() or (z < low).any():
                continue
            if b.overlap(tree(q, c)):
                clashes.append(key)
        print(p["id"], len(clashes), "intersected records", clashes)


splanchnic()
