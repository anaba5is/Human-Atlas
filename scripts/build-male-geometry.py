"""Shared standalone atlas chunk I/O. Calculations use millimeters."""

import ctypes as ct
import gzip
import json
import subprocess
import tempfile
from functools import lru_cache
from pathlib import Path

import numpy as np
import trimesh
from scipy import ndimage as nd

root = Path(__file__).resolve().parents[1]
models = root / "public/models"
atlas = json.loads((models / "atlas.json").read_text())
thorax = json.loads((root / "app/thorax-fit.json").read_text())
parts = {p["id"]: p for p in atlas["parts"]}
parts.update({p["id"]: dict(p, chunk=len(atlas["chunks"])) for p in thorax["parts"]})
chunks = atlas["chunks"] + [thorax["chunk"]]


@lru_cache(None)
def buffer(i):
    return (models / Path(chunks[i]["url"]).name).read_bytes()


@lru_cache(None)
def mesh(key):
    p = parts["FJ" + str(key) if isinstance(key, int) else key]
    b = buffer(p["chunk"])
    v = (
        np.frombuffer(b, "<f4", p["vertexCount"] * 3, p["positions"])
        .reshape(-1, 3)
        .astype(float)
        * 1000
    )
    f = np.frombuffer(b, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3)
    return trimesh.Trimesh(v, f, process=False)


def publish(entries, groups, filename, manifest, source):
    data = bytearray()

    def append(arr):
        data.extend(bytes(-len(data) % 4))
        offset = len(data)
        data.extend(arr.tobytes())
        return offset

    records = []
    concepts = []
    for key, name, system, m in entries:
        v = (m.vertices / 1000).astype("<f4")
        t = m.faces.astype("<u4")
        assert np.isfinite(v).all() and t.max() < len(v)
        serialized = trimesh.Trimesh(v, t, process=False)
        assert serialized.is_volume and serialized.area_faces.min() > 1e-13, (
            key,
            serialized.area_faces.min(),
        )
        normals = np.rint(serialized.vertex_normals.clip(-1, 1) * 32767).astype("<i2")
        records.append(
            {
                "id": key,
                "name": name,
                "system": system,
                "conceptId": key,
                "fittedSource": source,
                "positions": append(v),
                "normals": append(normals),
                "indices": append(t),
                "vertexCount": len(v),
                "indexCount": t.size,
                "bounds": [v.min(0).tolist(), v.max(0).tolist()],
            }
        )
        concepts.append({"id": key, "name": name, "elements": [key]})
    for key, name, items in groups:
        assert set(items) <= {p["id"] for p in records}
        concepts.append({"id": key, "name": name, "elements": items})
    packed = gzip.compress(bytes(data), mtime=0)
    url = "/models/" + filename
    chunk = {
        "url": url,
        "bytes": len(data),
        "gzip": url + ".gz",
        "gzipBytes": len(packed),
    }
    (models / filename).write_bytes(data)
    (models / (filename + ".gz")).write_bytes(packed)
    (root / "app" / manifest).write_text(
        json.dumps({"parts": records, "concepts": concepts, "chunk": chunk}, indent=2)
        + "\n"
    )
    print(
        filename,
        len(records),
        "parts",
        sum(r["indexCount"] // 3 for r in records),
        "triangles",
    )


@lru_cache(None)
def rasterizer():
    with tempfile.TemporaryDirectory() as folder:
        lib = Path(folder) / "voxel.so"
        subprocess.run(
            [
                "c++",
                "-std=c++17",
                "-shared",
                "-fPIC",
                "-O3",
                str(root / "scripts/build-male-voxel.cpp"),
                "-o",
                str(lib),
            ],
            check=True,
        )
        fn = ct.CDLL(str(lib)).voxel
        fn.argtypes = [
            ct.c_void_p,
            ct.c_int,
            ct.c_int,
            ct.c_int,
            ct.c_void_p,
            ct.c_int,
            ct.c_int,
        ]
        fn.restype = None
        return fn


class Grid:
    def __init__(self, lo, hi, step):
        self.lo = np.array(lo, dtype=float)
        self.step = step
        self.shape = tuple(np.ceil((hi - self.lo) / step).astype(int) + 1)
        self.blocked = np.zeros(self.shape, np.uint8)

    def add(self, m, fill=True):
        t = np.ascontiguousarray((m.triangles - self.lo) / self.step, dtype=np.float64)
        rasterizer()(
            self.blocked.ctypes.data, *self.shape, t.ctypes.data, len(t), int(fill)
        )

    def finish(self, signed=False):
        self.dist = (nd.distance_transform_edt(self.blocked == 0) * self.step).astype(
            np.float32
        )
        if signed:
            self.dist -= nd.distance_transform_edt(self.blocked) * self.step
        return self

    def sample(self, q):
        return nd.map_coordinates(
            self.dist,
            ((q - self.lo) / self.step).T,
            order=1,
            mode="constant",
            cval=-100,
        )

    def gradient(self, q):
        h = self.step
        return np.stack(
            [
                (self.sample(q + d) - self.sample(q - d)) / (2 * h)
                for d in np.eye(3) * h
            ],
            1,
        )


def tube(path, radius, sides=12):
    """Parallel transport a circular cross section with explicitly capped ends."""
    path = np.array(path, dtype=float)
    radii = np.broadcast_to(radius, (len(path),))
    tangent = np.gradient(path, axis=0)
    tangent /= np.linalg.norm(tangent, axis=1)[:, None]
    axis = np.eye(3)[np.argmin(abs(tangent[0]))]
    angles = np.arange(sides) * 2 * np.pi / sides
    rings = []
    for center, t, r in zip(path, tangent, radii):
        axis = axis - t * (axis @ t)
        axis /= np.linalg.norm(axis)
        rings.append(
            center
            + r
            * (
                np.cos(angles)[:, None] * axis
                + np.sin(angles)[:, None] * np.cross(t, axis)
            )
        )
    f = []
    for i in range(len(path) - 1):
        for j in range(sides):
            a = i * sides + j
            b = i * sides + (j + 1) % sides
            f.extend([(a, b, b + sides), (a, b + sides, a + sides)])
    last = (len(path) - 1) * sides
    for j in range(1, sides - 1):
        f.extend([(0, j + 1, j), (last, last + j, last + j + 1)])
    m = trimesh.Trimesh(np.vstack(rings), f, process=False)
    assert m.is_volume
    return m


def sample_path(points, step=0.55):
    from scipy.interpolate import PchipInterpolator

    lengths = np.r_[0, np.linalg.norm(np.diff(points, axis=0), axis=1).cumsum()]
    return PchipInterpolator(lengths, points)(
        np.linspace(0, lengths[-1], int(np.ceil(lengths[-1] / step)) + 1)
    )


def route(grid, reference, clearance, margin, penalty=0.015, snap=4):
    """Minimum-cost path in a bounded 3D corridor with a preferred centerline."""
    from scipy.spatial import cKDTree
    from skimage.graph import route_through_array

    ref = (np.asarray(reference) - grid.lo) / grid.step
    a = np.maximum(0, np.floor(ref.min(0) - margin / grid.step).astype(int))
    b = np.minimum(
        grid.dist.shape, np.ceil(ref.max(0) + margin / grid.step).astype(int) + 1
    )
    dist = grid.dist[tuple(map(slice, a, b))]
    indices = np.argwhere(dist > clearance)
    tree = cKDTree(indices)
    gaps, ids = tree.query(ref[[0, -1]] - a)
    if gaps.max() * grid.step > snap:
        raise ValueError(("landmark outside free space", gaps * grid.step))
    cost = np.full(dist.shape, np.inf)
    address = tuple(indices.T)
    near = cKDTree(ref).query(indices + a)[0] * grid.step
    cost[address] = (
        1
        + penalty * near**2
        + 0.6 / np.maximum(dist[address] - 0.5 * clearance, 0.1) ** 2
    )
    path, _ = route_through_array(cost, *indices[ids], fully_connected=True)
    return grid.lo + (np.array(path) + a) * grid.step


def smooth_path(p, sigma, step):
    raw = sample_path(p, step)
    if sigma <= 0:
        return raw
    q = nd.gaussian_filter1d(raw, sigma / step, axis=0, mode="nearest")
    # Preserve endpoint landmarks without adding a long terminal edge.
    t = np.arange(len(q)) * step
    for j in (0, -1):
        q += (raw[j] - q[j]) * np.exp(-0.5 * ((t - t[j]) / sigma) ** 2)[:, None]
    return sample_path(q, step)
