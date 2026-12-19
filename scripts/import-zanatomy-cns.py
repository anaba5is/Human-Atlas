# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy","scipy","trimesh","scikit-image","fast-simplification"]
# ///
"""Register Z-Anatomy dural sinuses, cord compartments and lumbar roots.
Run with uv run scripts/import-zanatomy-cns.py /tmp/cns.npz, after the
Blender export in import-zanatomy-cns-source.py. Requires a C++17 compiler.
"""

import itertools
import runpy
import sys
from pathlib import Path

import numpy as np
import trimesh
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree

geo = runpy.run_path(str(Path(__file__).with_name("build-male-geometry.py")))
mesh, parts, Grid = geo["mesh"], geo["parts"], geo["Grid"]
skull = {
    "Frontal bone": 3200,
    "Occipital bone": 3309,
    "Sphenoid bone": 3394,
    "Temporal bone.l": 3281,
    "Temporal bone.r": 3386,
    "Parietal bone.l": 3274,
    "Parietal bone.r": 3380,
}
spine = {
    "C": [3161, 3164, 3167, 3170, 3172],
    "T": [3158, 3160, 3163, 3166, 3169, 3171, 3173, 3174, 3175, 3154, 3155, 3156],
    "L": [3157, 3159, 3162, 3165, 3168],
}


def bones(grid):
    for k, p in parts.items():
        if p["system"] != "skeletal":
            continue
        a, b = np.array(p["bounds"]) * 1000
        if (b < grid.lo).any() or (
            a > grid.lo + np.array(grid.shape) * grid.step
        ).any():
            continue
        grid.add(mesh(k))
    return grid.finish(True)


def donor(a, k):
    return trimesh.Trimesh(a[k], a[k + "-f"])


def cap(m):
    """Triangulate each open end in its own best-fit plane without a center fan."""
    faces = m.faces.tolist()
    for loop in m.outline().discrete:
        ids = cKDTree(m.vertices).query(loop[:-1])[1].tolist()
        poly = m.vertices[ids]
        uv = (poly - poly.mean(0)) @ np.linalg.svd(
            poly - poly.mean(0), full_matrices=False
        )[2][:2].T

        def cross(u, v):
            return u[..., 0] * v[..., 1] - u[..., 1] * v[..., 0]

        if cross(uv, np.roll(uv, -1, axis=0)).sum() < 0:
            uv[:, 1] *= -1
        remaining = list(range(len(ids)))
        while len(remaining) > 3:
            candidates = []
            for i, b in enumerate(remaining):
                a, c = remaining[i - 1], remaining[(i + 1) % len(remaining)]
                area = cross(uv[b] - uv[a], uv[c] - uv[a])
                if area <= 0:
                    continue
                pts = uv[[j for j in remaining if j not in (a, b, c)]]
                if np.any(
                    np.logical_and.reduce(
                        [
                            cross(uv[q] - uv[p], pts - uv[p]) >= 0
                            for p, q in [(a, b), (b, c), (c, a)]
                        ]
                    )
                ):
                    continue
                candidates.append((area, i, [ids[a], ids[b], ids[c]]))
            _, i, face = max(candidates)
            faces.append(face)
            remaining.pop(i)
        faces.append([ids[j] for j in remaining])
    out = trimesh.Trimesh(m.vertices, faces, process=False)
    out.fix_normals()
    assert out.is_volume
    return out


def cranial(a, grid):
    # Translation and uniform scale of all seven corresponding skull bone centers.
    ctr = lambda v: (v.min(0) + v.max(0)) / 2
    src = np.stack([ctr(a[k]) for k in skull])
    dst = np.stack([ctr(mesh(n).vertices) for n in skull.values()])
    scale = np.sum((src - src.mean(0)) * (dst - dst.mean(0))) / np.sum(
        (src - src.mean(0)) ** 2
    )

    def rigid(v):
        return (v - src.mean(0)) * scale + dst.mean(0)

    errors = np.linalg.norm(rigid(src) - dst, axis=1)
    print("Cranial landmark RMS (mm)", np.sqrt((errors**2).mean()))
    assert errors.max() < 6
    names = [
        k for k in a if "sinus" in k and not k.endswith("-f") and k != "Occipital sinus"
    ]
    solids = []
    for name in names:
        m = donor(a, name)
        if name == "Superior sagittal sinus":
            # The final evaluated ring doubles back through its end cap.
            # Sweep the measured ring centers and radii up to that turn.
            rings = a[name].reshape(-1, 8, 3)[2:-2]
            line = rings.mean(1)
            radii = np.linalg.norm(rings - line[:, None], axis=2).mean(1)
            m = geo["tube"](line, radii, 8)
        if name.startswith("Cavernous"):
            # Keep the enclosed chamber only. Omit two duplicated open tubes.
            m = max(m.split(only_watertight=False), key=lambda c: abs(c.volume))
        m.fix_normals()
        assert m.is_volume
        solids.append(m)
    # Move neighboring sinus surfaces together using inward bone-distance gradients.
    start = rigid(np.vstack([m.vertices for m in solids]))
    v = start.copy()
    from scipy.spatial.distance import cdist

    for _ in range(18):
        dist = grid.sample(v)
        bad = dist < 1.15
        if not bad.any():
            break
        q = v[bad]
        grad = grid.gradient(q)
        direction = grad / np.maximum(np.linalg.norm(grad, axis=1, keepdims=True), 0.15)
        move = direction * np.minimum((1.35 - dist[bad])[:, None], 1.0)
        controls, steps = cluster(q, move, 4)
        weights = np.exp(-cdist(v, controls, "sqeuclidean") / (2 * 6.5**2))
        v += (weights @ steps) / np.maximum(weights.sum(1, keepdims=True), 0.75)
    assert np.linalg.norm(v - start, axis=1).max() < 9
    out = {}
    for k, m, x in zip(
        names, solids, np.split(v, np.cumsum([len(m.vertices) for m in solids])[:-1])
    ):
        out[k] = trimesh.Trimesh(x, m.faces, process=False)
    return out


def cluster(v, d, mm):
    _, labels = np.unique(np.round(v / mm), axis=0, return_inverse=True)

    def mean(x):
        return np.stack(
            [np.bincount(labels, weights=y) / np.bincount(labels) for y in x.T], 1
        )

    return mean(v), mean(d)


def canal(grid, y, guess):
    # Follow the local maximum of midsagittal bone clearance within the foramen.
    z = guess[:, None] + np.linspace(-6, 6, 49)
    q = np.stack([np.full_like(z, -0.75), np.broadcast_to(y[:, None], z.shape), z], 2)
    distances = grid.sample(q.reshape(-1, 3)).reshape(z.shape)
    choice = np.argmax(distances - 0.035 * (z - guess[:, None]) ** 2, axis=1)
    return nd.gaussian_filter1d(z[np.arange(len(y)), choice], 2)


def spinal(a, grid):
    white = "White matter of spinal cord"
    raw = a[white]
    rings = raw[np.argsort(raw[:, 1])].reshape(102, 77, 3)
    centers = (rings.max(1) + rings.min(1)) / 2
    # End the taper near the L1/L2 disc, and start at the inferior medulla.
    lo = mesh(3212).bounds.mean(0)[1]
    hi = min(mesh(1769).bounds[0, 1], mesh(1831).bounds[0, 1]) - 0.45
    donor_y = []
    native_y = []
    for letter, ids in spine.items():
        for i, n in enumerate(ids, 3 if letter == "C" else 1):
            donor_y.append(donor(a, "Vertebra " + letter + str(i)).bounds.mean(0)[1])
            native_y.append(mesh(n).bounds.mean(0)[1])
    # Spread caudal shortening over the lower thoracic cord.
    use = np.array(donor_y) > 1220
    ymap = PchipInterpolator(
        np.r_[centers[0, 1], np.array(donor_y)[use][::-1], centers[-1, 1]],
        np.r_[lo, np.array(native_y)[use][::-1], hi],
    )
    stations = np.arange(1105, 1549, dtype=float)
    heights = [
        1110,
        1130,
        1150,
        1170,
        1190,
        1210,
        1230,
        1250,
        1270,
        1290,
        1310,
        1330,
        1350,
        1370,
        1390,
        1410,
        1430,
        1450,
        1470,
        1490,
        1510,
        1530,
        1550,
    ]
    guess = np.interp(
        stations,
        heights,
        [
            -30,
            -34,
            -41,
            -49,
            -52,
            -59,
            -62,
            -67,
            -69,
            -72,
            -73,
            -70,
            -68,
            -65,
            -57,
            -50,
            -44,
            -37,
            -31,
            -31,
            -35,
            -38,
            -41,
        ],
    )
    z = canal(grid, stations, guess)
    center = PchipInterpolator(centers[:, 1], centers[:, [0, 2]])

    def warp(v, widths):
        y = ymap(v[:, 1])
        delta = v[:, [0, 2]] - center(v[:, 1])
        delta *= np.interp(y, stations, widths)[:, None]
        return np.c_[delta[:, 0] - 0.75, y, delta[:, 1] + np.interp(y, stations, z)]

    widths = np.full(len(stations), 0.96)
    for _ in range(30):
        v = warp(raw, widths)
        bad = grid.sample(v) < 0.95
        if not bad.any():
            break
        dist = cKDTree(v[bad, 1, None]).query(stations[:, None])[0]
        widths -= 0.028 * np.exp(-0.5 * (dist / 7) ** 2)
    print("Cord scale", widths.min(), widths.max(), "clearance", grid.sample(v).min())
    assert widths.min() > 0.50
    out = {}
    for name in [
        white,
        "Anterior horn of spinal cord",
        "Posterior horn of spinal cord",
    ]:
        components = []
        for m in donor(a, name).split(only_watertight=False):
            if name == white and len(m.vertices) < 500:
                continue  # Internal median septum
            # The distal array tapers to a sub-0.2 mm ring. Terminate it
            # at a single pole to avoid nearly collinear cap triangles.
            # The next ring also has features below the atlas 0.01 mm
            # weld tolerance. Keep the original end position when merging.
            v = m.vertices.copy()
            pole = v[v[:, 1] < centers[0, 1] + 1].mean(0)
            v[v[:, 1] < centers[1, 1] + 1] = pole
            m = trimesh.Trimesh(v, m.faces, validate=True)
            m = cap(m)
            components.append(
                trimesh.Trimesh(warp(m.vertices, widths), m.faces, process=False)
            )
        out[name] = trimesh.util.concatenate(components)
        # Test precisely what the JS audit will see after float32 encoding.
        meters = (out[name].vertices / 1000).astype("<f4").astype(float)
        welded = np.floor(meters * 1e5 + 0.5)
        assert len(np.unique(welded, axis=0)) == len(meters), name
    return out


def union_roots(curves):
    """Resurface connected donor splines at their shared branch origins."""
    import fast_simplification
    from skimage.measure import marching_cubes

    step = 0.18
    cloud = np.vstack(curves)
    lo = cloud.min(0) - 1.5
    size = np.ceil((cloud.max(0) + 1.5 - lo) / step).astype(int)
    field = np.full(size, 2, dtype=np.float32)
    # Restrict the exact capsule-distance evaluation to each short edge.
    for q in curves:
        for a, b in itertools.pairwise(q):
            low = np.floor((np.minimum(a, b) - 1 - lo) / step).astype(int)
            high = np.ceil((np.maximum(a, b) + 1 - lo) / step).astype(int) + 1
            sl = tuple(map(slice, low, high))
            g = np.indices(high - low).reshape(3, -1).T
            d = (g + low) * step + lo - a
            u = b - a
            dist = np.linalg.norm(
                d - np.clip((d @ u) / (u @ u), 0, 1)[:, None] * u, axis=1
            )
            np.minimum(field[sl], dist.reshape(field[sl].shape), out=field[sl])
    vertices, faces, _, _ = marching_cubes(
        field, 0.5, spacing=(step,) * 3, allow_degenerate=False
    )
    vertices, faces = fast_simplification.simplify(
        vertices, faces, target_count=10000, agg=5
    )
    result = trimesh.Trimesh(vertices + lo, faces)
    result.fix_normals(multibody=True)
    trimesh.smoothing.filter_taubin(result, lamb=0.35, nu=0.36, iterations=4)
    assert result.is_volume and result.body_count == 2 and result.euler_number == 4
    return result


def roots(a, grid):
    """Keep paired lumbar splines and truncate before the closed sacral mesh."""
    raw = a["Cauda equina"].reshape(-1, 8, 3)
    assert raw.shape == (294, 8, 3)
    centers = raw.mean(1)
    assert np.max(abs(np.linalg.norm(raw - centers[:, None], axis=2) - 0.5)) < 0.01
    stations = np.arange(986, 1126, dtype=float)
    guess = np.interp(
        stations,
        [986, 1000, 1020, 1040, 1060, 1080, 1100, 1125],
        [-56, -53, -45, -37, -29, -27, -29, -32],
    )
    mid = canal(grid, stations, guess)
    # Map branch origins to successive lumbar foramina. Preserve the donor
    # branching direction and relative depth with respect to the central pair.
    levels = [989, 1005, 1034, 1061, 1094, 1117]
    parent = centers[18:69]
    fit = PchipInterpolator(parent[[50, 30, 25, 20, 15, 14], 1], levels)
    offsets = PchipInterpolator(parent[::-1, 1], parent[::-1, 2])

    def project(q):
        y = fit(q[:, 1])
        return np.c_[
            q[:, 0] - 0.75, y, np.interp(y, stations, mid) + q[:, 2] - offsets(q[:, 1])
        ]

    bundle = []
    for side in [0, 147]:
        base = project(centers[side + 32 : side + 49])
        base = np.vstack(
            [base, [-0.75 + centers[side + 48, 0], 991, np.interp(991, stations, mid)]]
        )
        paths = [base]
        for start, stop, origin in [
            (141, 147, 1),
            (69, 80, 6),
            (80, 91, 11),
            (91, 102, 16),
        ]:
            q = centers[start + side : stop + side]
            # Truncate distal extensions after exiting the vertebral column.
            q = q[abs(q[:, 0]) < 26]
            path = project(q)
            path[:, 1] = base[origin, 1] + (q[:, 1] - q[0, 1]) * 0.50
            path[:, 2] = base[origin, 2] + (q[:, 2] - q[0, 2]) * 0.75
            if origin == 16:
                # Use the L5/S1 foraminal level instead of a sacral exit.
                path[:, 2] = base[origin, 2] + np.linspace(0, 6, len(q))
            paths.append(path)
        for p in paths:
            q = geo["sample_path"](p, 0.65)
            initial = q.copy()
            if grid.sample(q).min() < 1.4:
                path = geo["route"](grid, q, 1.6, 11, 0.06)
                q = geo["smooth_path"](path, 1.7, 0.55)
            for _ in range(40):
                d = grid.sample(q)
                if d.min() > 1.4:
                    break
                g = grid.gradient(q)
                g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 0.1)
                delta = g * np.clip(1.65 - d, 0, 1)[:, None]
                q += nd.gaussian_filter1d(delta, 2, axis=0)
            print(
                "Root clearance and correction",
                grid.sample(q).min().round(2),
                cKDTree(initial).query(q)[0].max().round(2),
            )
            assert grid.sample(q).min() > 1 and cKDTree(initial).query(q)[0].max() < 8
            bundle.append(q)
    merged = union_roots(bundle)
    # Bring each proximal root up alongside the conus without moving the
    # more caudal foraminal exits or cutting through the terminal pole.
    xyz = merged.vertices.copy()
    u = np.clip((xyz[:, 1] - 1100) / 17, 0, 1)
    taper = u * u * (3 - 2 * u)
    xyz[:, 0] -= np.sign(xyz[:, 0] + 0.75) * 0.82 * taper
    xyz[:, 1] += (mesh(3212).bounds.mean(0)[1] + 2 - 1117) * taper
    merged.vertices = xyz
    return {"Cauda equina (lumbar portion)": merged}


def save(items):
    records = []
    veins = []
    cord = []
    horns = []
    for name, m in items.items():
        key = name.lower().split(" (")[0].replace(" ", "-").replace(".", "-")
        key = {
            "white-matter-of-spinal-cord": "cord-white",
            "anterior-horn-of-spinal-cord": "cord-anterior-horns",
            "posterior-horn-of-spinal-cord": "cord-posterior-horns",
        }.get(key, key)
        key = "ZA:cns-" + key
        if name.endswith((".l", ".r")):
            name = ("Left " if name.endswith(".l") else "Right ") + name[:-2].lower()
        if "sinus" in name:
            system = "venous"
            veins.append(key)
        else:
            system = "nervous"
            if "spinal cord" in name:
                cord.append(key)
            if "horn" in name:
                horns.append(key)
        records.append((key, name, system, m))
    groups = [
        ("ZA:cns-dural-sinuses", "Dural venous sinuses", veins),
        ("ZA:cns-spinal-cord", "Spinal cord", cord),
        ("ZA:cns-gray-horns", "Spinal cord gray matter horns", horns),
        (
            "ZA:cns-cord-and-roots",
            "Spinal cord and lumbar cauda equina",
            cord + ["ZA:cns-cauda-equina"],
        ),
    ]
    geo["publish"](
        records, groups, "zanatomy-cns-male.bin", "male-cns.json", "Z-Anatomy"
    )


def main(path):
    a = np.load(path)
    items = {}
    for fit, lo, hi, step in [
        (cranial, [-83, 1540, -120], [83, 1722, 85], 0.6),
        (spinal, [-22, 1070, -100], [22, 1560, -5], 0.5),
        (roots, [-61, 860, -115], [61, 1160, 0], 0.5),
    ]:
        grid = bones(Grid(lo, hi, step))
        result = fit(a, grid)
        for name, m in result.items():
            assert (
                grid.sample(np.vstack([m.vertices, m.triangles_center])).min() > 0.10
            ), name
        items.update(result)
        del grid
    save(items)


if __name__ == "__main__":
    main(sys.argv[1])
