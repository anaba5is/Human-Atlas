# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.4.6","scipy==1.17.1","scikit-image==0.26.0"]
# ///
"""Approximate a female diaphragm dome from the adjacent female organ surfaces.

Run uv run scripts/import-female-diaphragm.py --apply after importing organs.
The output is a landmark-based study aid, not a segmented muscle. The central
tendon, peripheral insertions, crura and neurovascular detail are not modeled.
No vertices from the male or previous diaphragm participate in construction.
"""

import argparse
import gzip
import json
import runpy
from pathlib import Path

import numpy as np
from scipy import ndimage as nd
from scipy.spatial import Delaunay
from skimage.measure import find_contours

helpers = runpy.run_path(
    str(Path(__file__).with_name("import-female-bonehub-skeleton.py"))
)
models = helpers["MODELS"]
reader = helpers["AtlasReader"](models / "atlas-female.json")
x, z = np.mgrid[-170:171, -210:61]
ID = "FIT:diaphragm"
FILE = "diaphragm-female.bin"


def project(ids, lower):
    """Rasterize triangle heights along the superior axis at 1 mm spacing."""
    out = np.full(x.shape, np.nan)
    for key in ids:
        for pid in reader.concepts.get(key, [key]):
            assert pid.startswith("HRAF") or pid in ("FIT:stomach", "FIT:esophagus")
            v, faces = reader.mesh_mm(pid)
            t = v[faces][:, :, [0, 2, 1]] + [170, 210, 0]
            lo = np.ceil(t[:, :, :2].min(1)).astype(int).clip(min=0)
            hi = (
                np.floor(t[:, :, :2].max(1))
                .astype(int)
                .clip(max=np.array(out.shape) - 1)
            )
            dims = np.maximum(0, hi - lo + 1)
            size = dims.prod(axis=1)
            ix = np.repeat(np.arange(len(faces)), size)
            n = np.arange(len(ix)) - np.repeat(np.cumsum(size) - size, size)
            i = lo[ix, 0] + n // dims[ix, 1]
            j = lo[ix, 1] + n % dims[ix, 1]
            a, b, c = t[ix].transpose(1, 2, 0)
            u, w = b - a, c - a
            det = u[0] * w[1] - w[0] * u[1]
            det[abs(det) < 1e-10] = np.nan
            s = ((i - a[0]) * w[1] - (j - a[1]) * w[0]) / det
            r = ((j - a[1]) * u[0] - (i - a[0]) * u[1]) / det
            ok = (s >= 0) & (r >= 0) & (r + s <= 1)
            y = a[2] + s * u[2] + r * w[2]
            (np.fmin if lower else np.fmax).at(out, (i[ok], j[ok]), y[ok])
    return out


def envelopes():
    upper = project(["HRA:lungs", "HRA:heart"], True)
    lower = project(["HRA:liver", "HRA:spleen", "HRA:kidney", "FIT:stomach"], False)
    return upper, lower


def build():
    upper, lower = envelopes()
    # Use nearby facing surfaces and ignore the unrelated far side of
    # the chest where a superior-axis ray misses the base of the lung.
    u = np.minimum(upper, 1238)
    l = np.maximum(lower, 1140)
    height = np.where(
        np.isfinite(u) & np.isfinite(l),
        u - np.clip((u - l) / 2, 0, 22),
        np.where(np.isfinite(u), u - 6, l + 6),
    )
    valid = np.isfinite(height)
    y = height[
        tuple(
            nd.distance_transform_edt(
                ~valid, return_indices=True, return_distances=False
            )
        )
    ]
    y = nd.gaussian_filter(y, 7)
    # A caudally sloping perimeter, with a posterior notch at the spine.
    surface = nd.gaussian_filter(np.isfinite(upper).astype(float), 9) > 0.34
    surface = nd.binary_fill_holes(surface)
    outside = nd.distance_transform_edt(~surface)
    y -= outside * 1.85
    y = nd.gaussian_filter(y, 3)
    y = np.fmin(y, upper - 2)
    y = np.fmax(y, lower + 2)
    y = np.where((upper - lower) < 4, (upper + lower) / 2, y)
    # Bound the slope at organ silhouette edges by extending the contact
    # constraints outward before smoothing the unobserved perimeter.
    roof = np.nan_to_num(upper, nan=1500.0)
    floor = np.nan_to_num(lower, nan=900.0)
    for _ in range(32):
        roof = np.minimum(roof, nd.minimum_filter(roof, 3) + 1.5)
        floor = np.maximum(floor, nd.maximum_filter(floor, 3) - 1.5)
    y = np.clip(y, floor, roof)
    y = np.where(floor > roof, (floor + roof) / 2, y)
    y = nd.gaussian_filter(y, 2)
    mask = outside <= 7
    mask &= (x / 32) ** 2 + ((z + 145) / 40) ** 2 > 1
    mask &= ((x - 32) / 16) ** 2 + ((z + 118) / 20) ** 2 > 1
    # Local vascular and esophageal clearances are illustrative.
    mask |= (x / 37) ** 2 + ((z + 92) / 30) ** 2 < 1

    mask = nd.gaussian_filter(mask.astype(float), 1.8) > 0.5

    mask &= ((x - 16) / 7) ** 2 + ((z + 98) / 10) ** 2 > 1
    mask &= ((x + 7) / 11) ** 2 + ((z + 92) / 14) ** 2 > 1
    rings = []
    for ring in find_contours(mask.astype(float), 0.5):
        if len(ring) < 15:
            continue
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(ring, axis=0), axis=1))]
        pts = np.linspace(0, s[-1], int(s[-1] / 2.5), endpoint=False)
        rings.append(np.array([np.interp(pts, s, col) for col in ring.T]).T)
    seeds = np.argwhere(nd.distance_transform_edt(mask) > 2.25)
    seeds = seeds[(seeds[:, 0] % 3 == 0) & (seeds[:, 1] % 3 == 0)]
    uv = np.vstack([seeds, *rings])
    triangles = Delaunay(uv).simplices
    faces = triangles[triangles.min(1) < len(seeds)]
    points = np.column_stack(
        [uv[:, 0] - 170, nd.map_coordinates(y, uv.T, order=1), uv[:, 1] - 210]
    )
    top = nd.map_coordinates(upper, uv.T, order=1)
    bottom = nd.map_coordinates(lower, uv.T, order=1)
    center = np.fmax(np.fmin(points[:, 1], top - 1.25), bottom + 1.25)
    center = np.where((top - bottom) < 2.5, (top + bottom) / 2, center)
    half = np.where((top - bottom) < 2.5, np.clip((top - bottom) / 2, 0.35, 1.15), 1.15)
    points[:, 1] = center
    n = len(points)
    lower_v = points - half[:, None] * [0, 1, 0]
    upper_v = points + half[:, None] * [0, 1, 0]
    edges = np.vstack([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]])
    _, idx, counts = np.unique(
        np.sort(edges, 1), axis=0, return_index=True, return_counts=True
    )
    i, j = edges[idx[counts == 1]].T
    f = np.vstack(
        [
            faces,
            faces[:, ::-1] + n,
            np.stack([j, i, i + n], 1),
            np.stack([j, i + n, j + n], 1),
        ]
    )
    verts = np.vstack([lower_v, upper_v])
    v, f, stats = helpers["clean_and_orient_mesh"](verts / 1000, f)
    lengths = np.linalg.norm(v[f] - v[f[:, [1, 2, 0]]], axis=2)
    print("longest edge (mm)", lengths.max() * 1000)
    print(stats)
    assert not any(stats[k] for k in ["bnd", "nm", "flip", "deg"]) and stats["vol"] > 0
    query = helpers["build_skin_sdf"](
        *reader.mesh_mm("HRAF0003"), [-180, 1000, -250], [180, 1300, 120], 2
    )
    dist = query(v * 1000)
    print("Skin max signed distance", dist.max(), len(dist[dist >= 0]))
    assert dist.max() < 0
    for name, envelope, direction in [("thoracic", upper, 1), ("abdominal", lower, -1)]:
        margin = (
            v[:, 1] * 1000
            - nd.map_coordinates(
                envelope, (v[:, [0, 2]] * 1000 + [170, 210]).T, order=1
            )
        ) * direction
        print(
            name,
            "vertex clearance proxy, max overlap mm",
            np.nanmax(margin),
            "above 3mm",
            sum(margin > 3),
        )
    return v, f


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--out", type=Path, default=Path("/tmp/dome-output"))
    args = parser.parse_args()
    out = models if args.apply else args.out
    out.mkdir(parents=True, exist_ok=True)
    v, f = build()
    buffer = bytearray()

    def pack(arr):
        buffer.extend(bytes(-len(buffer) % 4))
        offset = len(buffer)
        buffer.extend(arr.tobytes())
        return offset

    atlas = reader.data
    part = reader.parts.get(ID)
    old = atlas["chunks"][part["chunk"]] if part else None
    if not part:
        slot = len(atlas["chunks"])
        part = {"id": ID, "name": "Diaphragm", "conceptId": ID, "system": "muscular"}
        atlas["parts"].append(part)
        atlas["concepts"].append({"id": ID, "name": "Diaphragm", "elements": [ID]})
    elif old["url"].endswith(FILE):
        slot = part["chunk"]
    else:
        slot = len(atlas["chunks"])
        assert old["url"].endswith("/organs-female.bin")
        assert part["indices"] + part["indexCount"] * 4 == old["bytes"]
        if args.apply:
            path = models / "organs-female.bin"
            trimmed = path.read_bytes()[: part["positions"]]
            packed = gzip.compress(trimmed, mtime=0)
            old.update(bytes=len(trimmed), gzipBytes=len(packed))
            path.write_bytes(trimmed)
            (models / "organs-female.bin.gz").write_bytes(packed)
    part.update(
        chunk=slot,
        positions=pack(v),
        normals=pack(helpers["compute_normals_i16"](v, f)),
        indices=pack(f),
        vertexCount=len(v),
        indexCount=f.size,
        bounds=[v.min(0).tolist(), v.max(0).tolist()],
        fittedSource="Derived from female organ interfaces (CC BY 4.0)",
    )
    zipped = gzip.compress(bytes(buffer), mtime=0)
    chunk = {
        "url": "/models/" + FILE,
        "bytes": len(buffer),
        "gzip": "/models/" + FILE + ".gz",
        "gzipBytes": len(zipped),
    }
    (out / FILE).write_bytes(buffer)
    (out / (FILE + ".gz")).write_bytes(zipped)
    if args.apply:
        atlas["chunks"][slot : slot + 1] = [chunk]
        atlas["triangles"] = sum(p["indexCount"] // 3 for p in atlas["parts"])
        reader.path.write_text(
            json.dumps(atlas, ensure_ascii=False, separators=(",", ":"))
        )
    else:
        (out / "diaphragm-female.json").write_text(
            json.dumps({"part": part, "chunk": chunk}, indent=2)
        )
    print(len(v), len(f), part["bounds"])


if __name__ == "__main__":
    main()
