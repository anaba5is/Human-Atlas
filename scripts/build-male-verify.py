"""Independent checks on serialized supplemental geometry.
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/build-male-verify.py
"""

import gzip
import json
from functools import lru_cache
from pathlib import Path

import numpy as np
from mathutils.bvhtree import BVHTree

root = Path(__file__).resolve().parents[1]
folder = root / "public/models"
atlas = json.loads((folder / "atlas.json").read_text())


@lru_cache(None)
def chunk(url):
    return (folder / Path(url).name).read_bytes()


def read(p, path=None):
    data = chunk(path or atlas["chunks"][p["chunk"]]["url"])
    v = (
        np.frombuffer(data, "<f4", 3 * p["vertexCount"], p["positions"])
        .reshape(-1, 3)
        .astype(float)
        * 1000
    )
    f = np.frombuffer(data, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3)
    return v, f


def tree(v, f):
    return BVHTree.FromPolygons(v.tolist(), f.tolist(), all_triangles=True)


def join(group):
    v = []
    f = []
    offset = 0
    for p in group:
        points, faces = read(p)
        v.append(points)
        f.append(faces + offset)
        offset += len(points)
    return tree(np.vstack(v), np.vstack(f))


skin = join([p for p in atlas["parts"] if p["id"] == "FJ2810"])
bones = join([p for p in atlas["parts"] if p["system"] == "skeletal"])


def inside(point, axis=2):
    for sign in [-1, 1]:
        direction = [0, 0, 0]
        direction[axis] = sign
        start = point
        for _ in range(2):
            hit = skin.ray_cast(start, direction)[0]
            if hit is None:
                return False
            hit[axis] += sign * 0.001
            start = hit
    return True


def verify(file):
    data = json.loads((root / "app" / file).read_text())
    c = data["chunk"]
    assert gzip.decompress(chunk(c["gzip"])) == chunk(c["url"])
    total = 0
    for p in data["parts"]:
        v, f = read(p, c["url"])
        b = tree(v, f)
        collision = b.overlap(bones)
        # The orbit and nasal openings can interrupt a z ray. In that
        # case require enclosure along both remaining orthogonal axes.
        missed = [x.tolist() for x in v if not inside(x.tolist())]
        outside = sum(not (inside(x, 0) and inside(x, 1)) for x in missed)
        assert not b.overlap(skin), p["id"]
        crossings = [
            (i, j)
            for i, j in b.overlap(b)
            if i < j and not set(f[i]).intersection(f[j])
        ]
        assert not crossings, (p["id"], len(crossings))

        print(
            "FIT",
            p["id"],
            len(v),
            "skin misses",
            outside,
            "bone intersections",
            len(collision),
        )
        assert not collision and not outside, p["id"]
        total += len(v)
    print("Verified", file, total, "vertices")


verify("male-cns.json")
verify("male-thorax-nerves.json")


def verify_courses():
    """Independent triangle tests, including the actual closed nerve caps."""
    records = {p["id"]: (p, None) for p in atlas["parts"]}
    for name in ("thorax-fit", "male-joints", "male-cns", "male-thorax-nerves"):
        layer = json.loads((root / "app" / f"{name}.json").read_text())
        for p in layer["parts"]:
            records[p["id"]] = (p, layer["chunk"]["url"])
    for overlay in layer["layers"]:
        for p in overlay["parts"]:
            assert p["id"] in records
            records[p["id"]] = (p, overlay["chunk"]["url"])
    targets = {p["id"]: tree(*read(p, layer["chunk"]["url"])) for p in layer["parts"]}
    for key, (p, url) in records.items():
        lo, hi = np.asarray(p["bounds"]) * 1000
        if (
            hi[1] < 1240
            or lo[1] > 1490
            or lo[0] > 95
            or hi[0] < -45
            or hi[2] < -40
            or lo[2] > 70
        ):
            continue
        other = tree(*read(p, url))
        for name, b in targets.items():
            if key != name:
                assert not b.overlap(other), (key, name)
    print("No nerve-to-neighbor triangle intersections in the supplemental assembly.")


verify_courses()


def verify_isolated_ears():
    """An isolated ear reference has no cranial bone clearance claim."""
    ear = json.loads((root / "app/male-ear.json").read_text())
    c = ear["chunk"]
    assert gzip.decompress(chunk(c["gzip"])) == chunk(c["url"])
    assert len(ear["parts"]) == 12
    for p in ear["parts"]:
        v, f = read(p, c["url"])
        sign = 1 if p["id"].endswith("-l") else -1
        assert np.min(v[:, 0] * sign) > 30
        b = tree(v, f)
        assert not b.overlap(skin)
        assert all(
            inside(q.tolist()) or (inside(q.tolist(), 0) and inside(q.tolist(), 1))
            for q in v
        )
        assert not any(
            i < j and not set(f[i]).intersection(f[j]) for i, j in b.overlap(b)
        ), p["id"]
        weld = np.floor(v * 100 + 0.5)
        assert len(np.unique(weld, axis=0)) == len(v)
    print(
        "Verified isolated ears for orientation, skin containment, self-intersections and weld tolerance."
    )


verify_isolated_ears()
