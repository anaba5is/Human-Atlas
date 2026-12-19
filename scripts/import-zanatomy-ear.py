# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy","scipy","trimesh","scikit-image","fast-simplification"]
# ///
"""Build ear-only teaching meshes after import-zanatomy-ear-source.py.
uv run scripts/import-zanatomy-ear.py /tmp/ears.npz
"""

import runpy
import sys
from pathlib import Path

import fast_simplification
import numpy as np
import trimesh
from scipy import ndimage as nd
from skimage.measure import marching_cubes

imp = runpy.run_path(str(Path(__file__).with_name("import-zanatomy-cns.py")))
geo = imp["geo"]
source = np.load(sys.argv[1])


def center(v):
    return (v.min(0) + v.max(0)) / 2


src = np.stack([center(source[k]) for k in imp["skull"]])
dst = np.stack([center(geo["mesh"](n).vertices) for n in imp["skull"].values()])
scale = np.sum((src - src.mean(0)) * (dst - dst.mean(0))) / np.sum(
    (src - src.mean(0)) ** 2
)


def register(v):
    return (v - src.mean(0)) * scale + dst.mean(0)


rms = np.sqrt(np.mean(np.linalg.norm(register(src) - dst, axis=1) ** 2))
assert rms < 1
print("Skull landmark RMS", rms, "mm")


def cochlear_envelope(m):
    # Raw donor turns intersect near the apex. Keep the continuous exterior
    # with a fine isosurface. The discretization offsets the envelope slightly.
    step = 0.045
    g = geo["Grid"](m.bounds[0] - 0.3, m.bounds[1] + 0.3, step)
    g.add(m)
    field = nd.gaussian_filter(nd.binary_fill_holes(g.blocked).astype("f4"), 0.95)
    v, f, _, _ = marching_cubes(
        field, 0.68, spacing=(step,) * 3, allow_degenerate=False
    )
    v, f = fast_simplification.simplify(v, f, target_count=8500, agg=5)
    out = trimesh.Trimesh(v + g.lo, f)
    out.fix_normals()
    trimesh.smoothing.filter_taubin(out, lamb=0.35, nu=0.36, iterations=6)
    assert out.is_volume and out.euler_number == 2
    assert abs(out.volume / m.volume - 1) < 0.03
    return out


parts = []
groups = []
for side, label in [("l", "Left"), ("r", "Right")]:
    ids = []
    for name in (
        "Tympanic membrane",
        "Malleus",
        "Incus",
        "Stapes",
        "Vestibule",
        "Cochlea",
    ):
        key = name + "." + side
        m = imp["donor"](source, key)
        if not m.is_watertight:
            assert name in ("Vestibule", "Cochlea")
            m = imp["cap"](m)
        m.fix_normals()
        if name == "Cochlea":
            m = cochlear_envelope(m)
        m.vertices = register(m.vertices)
        assert m.is_volume and m.body_count == 1
        assert (m.vertices[:, 0] * (1 if side == "l" else -1) > 30).all()
        identifier = "ZA:ear-" + name.lower().replace(" ", "-") + "-" + side
        ids.append(identifier)
        system = "skeletal" if name in ("Malleus", "Incus", "Stapes") else "sensory"
        title = label + " " + name.lower()
        if name == "Vestibule":
            title += " and semicircular canals"
        parts.append((identifier, title, system, m))
    groups.append(("ZA:ear-" + side, label + " middle and inner ear", ids))
geo["publish"](parts, groups, "zanatomy-ear-male.bin", "male-ear.json", "Z-Anatomy")
