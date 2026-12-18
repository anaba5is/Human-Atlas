"""Import peripheral nerve plexuses, major limb nerves, and cranial nerves from
Z-Anatomy (CC BY-SA 4.0) into a separate binary chunk for the male atlas.

Usage:
    /opt/homebrew/bin/blender --background /tmp/z-anatomy/extracted/Z-Anatomy/Startup.blend \\
        --python scripts/import-zanatomy-nerves.py

The script is idempotent: repeat runs replace ONLY `ZA:nerve-*` parts, concepts,
and the `zanatomy-nerves-male.bin` chunk entry in `public/models/atlas.json`,
leaving all BodyParts3D, `FIT:*`, and thoracic `ZA:` parts/chunks byte-identical.
"""

from __future__ import annotations

import gzip
import json
from pathlib import Path

import bmesh
import bpy
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "public" / "models"
ATLAS_PATH = MODELS_DIR / "atlas.json"
CHUNK_FILENAME = "zanatomy-nerves-male.bin"
CHUNK_URL = f"/models/{CHUNK_FILENAME}"
CHUNK_GZ_URL = f"/models/{CHUNK_FILENAME}.gz"
ID_PREFIX = "ZA:nerve-"

# Exact same 10 thoracic landmarks as scripts/import-zanatomy-thorax.py so all
# Z-Anatomy imports share the identical Z-Anatomy -> BodyParts3D alignment.
LANDMARKS = [
    ("Body of sternum", "FJ3178"),
    ("Manubrium of sternum", "FJ3290"),
    ("Trachea", "FJ2541"),
    ("Vertebra T1", "FJ3158"),
    ("Vertebra T6", "FJ3171"),
    ("Vertebra T12", "FJ3156"),
    ("First rib.l", "FJ3228"),
    ("First rib.r", "FJ3334"),
    ("Sixth rib.l", "FJ3233"),
    ("Sixth rib.r", "FJ3344"),
]


def bilateral(
    slug: str,
    base_name: str,
    max_tris: int,
    templates: list[str],
    extra_r: list[str] | None = None,
    extra_l: list[str] | None = None,
) -> list[tuple[str, str, int, list[str]]]:
    """Expand a bilateral nerve definition into left and right entries."""
    lower = base_name[0].lower() + base_name[1:]
    l_objs = [t.format(s="l") for t in templates] + (extra_l or [])
    r_objs = [t.format(s="r") for t in templates] + (extra_r or [])
    return [
        (f"{ID_PREFIX}{slug}-l", f"Left {lower}", max_tris, l_objs),
        (f"{ID_PREFIX}{slug}-r", f"Right {lower}", max_tris, r_objs),
    ]


# Format: (part_id, display_name, max_tris, [blender_object_names...])
TARGETS: list[tuple[str, str, int, list[str]]] = [
    # Brachial plexus (roots, trunks, divisions, posterior cord)
    *bilateral(
        "brachial-plexus",
        "Brachial plexus",
        2400,
        [
            "Roots of brachial plexus.{s}",
            "Superior trunk of brachial plexus.{s}",
            "Middle trunk of brachial plexus.{s}",
            "Inferior trunk of brachial plexus.{s}",
            "Anterior division of superior trunk of brachial plexus.{s}",
            "Posterior division of superior trunk of brachial plexus.{s}",
            "Anterior division of middle trunk of brachial plexus.{s}",
            "Posterior division of middle trunk of brachial plexus.{s}",
            "Anterior division of inferior trunk of brachial plexus.{s}",
            "Posterior division of inferior trunk of brachial plexus.{s}",
            "Posterior cord of brachial plexus.{s}",
        ],
    ),
    # Upper limb terminal nerves
    *bilateral(
        "median",
        "Median nerve",
        2200,
        [
            "Median nerve.{s}",
            "Anterior interosseous nerve of forearm.{s}",
            "Palmar branch of median nerve.{s}",
            "Muscular branches of median nerve.{s}",
            "Common palmar digital branches of median nerve.{s}",
            "Proper palmar digital branches of median nerve.{s}",
            "(Communicating branch of median nerve with ulnar nerve).{s}",
        ],
    ),
    *bilateral(
        "ulnar",
        "Ulnar nerve",
        2200,
        [
            "Ulnar nerve.{s}",
            "Muscular branches of ulnar nerve.{s}",
            "Palmar branch of ulnar nerve.{s}",
            "Deep branch of ulnar nerve.{s}",
            "Superficial branch of ulnar nerve.{s}",
            "Dorsal branch of ulnar nerve.{s}",
            "Dorsal digital branches of ulnar nerve.{s}",
            "Common palmar digital branches of ulnar nerve.{s}",
            "Proper palmar digital branches of ulnar nerve.{s}",
        ],
    ),
    *bilateral(
        "radial",
        "Radial nerve",
        2200,
        [
            "Radial nerve.{s}",
            "Muscular branches of radial nerve.{s}",
            "Deep branch of radial nerve.{s}",
            "Posterior interosseous nerve of forearm.{s}",
            "Superficial branch of radial nerve.{s}",
            "Dorsal digital branches of radial nerve.{s}",
            "Posterior antebrachial cutaneous nerve.{s}",
            "Inferior lateral brachial cutaneous nerve.{s}",
        ],
    ),
    *bilateral(
        "axillary",
        "Axillary nerve",
        1000,
        [
            "Axillary nerve.{s}",
            "Muscular branches of axillary nerve.{s}",
            "Superior lateral brachial cutaneous nerve.{s}",
        ],
    ),
    *bilateral(
        "musculocutaneous",
        "Musculocutaneous nerve",
        1000,
        [
            "Musculocutaneous nerve.{s}",
            "Lateral antebrachial cutaneous nerve.{s}",
        ],
    ),
    *bilateral(
        "suprascapular",
        "Suprascapular nerve",
        800,
        ["Suprascapular nerve.{s}"],
    ),
    *bilateral(
        "long-thoracic",
        "Long thoracic nerve",
        800,
        ["Long thoracic nerve.{s}"],
    ),
    # Lower limb nerves
    *bilateral(
        "sciatic",
        "Sciatic nerve",
        1200,
        ["Sciatic nerve.{s}"],
    ),
    *bilateral(
        "femoral",
        "Femoral nerve",
        2000,
        [
            "Femoral nerve.{s}",
            "Anterior cutaneous branches of femoral nerve.{s}",
            "Saphenous nerve.{s}",
            "Infrapatellar branch of saphenous nerve.{s}",
            "Medial crural cutaneous branches of saphenous nerve.{s}",
        ],
    ),
    *bilateral(
        "obturator",
        "Obturator nerve",
        1200,
        [
            "Obturator nerve.{s}",
            "Anterior branch of obturator nerve.{s}",
            "Posterior branch of obturator nerve.{s}",
        ],
    ),
    *bilateral(
        "tibial",
        "Tibial nerve",
        2400,
        [
            "Tibial nerve.{s}",
            "Medial plantar nerve.{s}",
            "Lateral plantar nerve.{s}",
            "Proper plantar digital branches of medial plantar nerve.{s}",
            "Common plantar digital branches of lateral plantar nerve.{s}",
            "Proper plantar digital branches of lateral plantar nerve.{s}",
            "Medial sural cutaneous nerve.{s}",
            "Sural nerve.{s}",
        ],
        # Startup.blend omits the .r suffix on the right common plantar digital curve (x = -0.079 m)
        extra_r=["Common plantar digital branches of medial plantar nerve"],
        extra_l=["Common plantar digital branches of medial plantar nerve.l"],
    ),
    *bilateral(
        "common-fibular",
        "Common fibular nerve",
        1000,
        [
            "Common fibular nerve.{s}",
            "Sural communicating branch of common fibular nerve.{s}",
        ],
    ),
    *bilateral(
        "deep-fibular",
        "Deep fibular nerve",
        1200,
        [
            "Deep fibular nerve.{s}",
            "Muscular branches of deep fibular nerve.{s}",
            "Dorsal digital branches of deep fibular nerve.{s}",
        ],
    ),
    *bilateral(
        "superficial-fibular",
        "Superficial fibular nerve",
        1400,
        [
            "Superficial fibular nerve.{s}",
            "Medial dorsal cutaneous nerve of foot.{s}",
            "Intermediate dorsal cutaneous nerve of foot.{s}",
            "Dorsal digital branches of superficial fibular nerve.{s}",
        ],
    ),
    # Cranial nerves (outside the orbit)
    *bilateral(
        "trigeminal",
        "Trigeminal nerve (V)",
        2600,
        [
            "Trigeminal nerve (V).{s}",
            "Sensory root of trigeminal nerve.{s}",
            "Motor root of trigeminal nerve.{s}",
            "Ophthalmic nerve.{s}",
            "Maxillary nerve.{s}",
            "Meningeal branch of maxillary nerve.{s}",
            "Anterior division of mandibular nerve.{s}",
            "Posterior division of mandibular nerve.{s}",
            "Inferior alveolar nerve.{s}",
            "Mental nerve.{s}",
            "Nerve to mylohyoid muscle.{s}",
            "Buccal nerve.{s}",
            "Lingual nerve.{s}",
        ],
    ),
    *bilateral(
        "facial",
        "Facial nerve (VII)",
        1000,
        [
            "Facial nerve (VII).{s}",
            "Chorda tympani.{s}",
        ],
    ),
    *bilateral(
        "glossopharyngeal",
        "Glossopharyngeal nerve (IX)",
        800,
        ["Glossopharyngeal nerve (IX).{s}"],
    ),
    *bilateral(
        "accessory",
        "Accessory nerve (XI)",
        800,
        ["Accessory nerve (XI).{s}"],
    ),
    *bilateral(
        "hypoglossal",
        "Hypoglossal nerve (XII)",
        800,
        ["Hypoglossal nerve (XII).{s}"],
    ),
]


# The right median trunk originally included eight separately traceable paths.
# Keep its ID stable while exporting the AIN and digital paths independently.
RIGHT_BRANCHES = {
    "superior-subscapular": "Superior subscapular nerve",
    "inferior-subscapular": "Inferior subscapular nerve",
    "thoracodorsal": "Thoracodorsal nerve",
    "dorsal-scapular": "Dorsal scapular nerve",
    "subclavian": "Subclavian nerve",
    "medial-pectoral": "Medial pectoral nerve",
    "lateral-pectoral": "Lateral pectoral nerve",
    "ain": "Anterior interosseous nerve of forearm",
}
DIGITAL = "Proper palmar digital branches of median nerve.r"
for pid, _, _, objects in TARGETS:
    if pid == ID_PREFIX + "median-r":
        objects.remove(RIGHT_BRANCHES["ain"] + ".r")
        objects.remove(DIGITAL)
for slug, label in RIGHT_BRANCHES.items():
    name = "Right " + label[0].lower() + label[1:]
    TARGETS.append((ID_PREFIX + slug + "-r", name.removesuffix(" of forearm"), 2000, [label + ".r"]))


def digital_targets():
    """Group the seven source splines by distal digit, using the original spline order."""
    source = bpy.data.objects[DIGITAL]
    assert len(source.data.splines) == 7
    # Three paths cross the skin in the initial thorax fit. These small
    # translations (atlas mm) are checked against skin and distal bones.
    digits = {
        "thumb": [(1, (0, 0, 0)), (2, (-2.5, 2, 1.5))],
        "index finger": [(0, (0, 0, 0)), (3, (-4, 0, -1))],
        "middle finger": [(4, (0, 0, 0)), (5, (-3, .5, -.5))],
        "ring finger": [(6, (0, 0, 0))],
    }
    targets = []
    offsets = {}
    for digit, splines in digits.items():
        names = []
        for index, offset in splines:
            dup = source.copy()
            dup.data = source.data.copy()
            bpy.context.collection.objects.link(dup)
            for sp in [s for i, s in enumerate(dup.data.splines) if i != index]:
                dup.data.splines.remove(sp)
            names.append(dup.name)
            offsets[dup.name] = np.array(offset) / 1000
        pid = ID_PREFIX + "digital-" + digit.split()[0] + "-r"
        label = "Proper palmar digital " + ("branches" if len(splines)>1 else "branch")
        targets.append((pid, label + " of right median nerve to right " + digit, 2400, names))
    return targets, offsets


PAIR_CONCEPTS: list[tuple[str, str]] = [
    ("brachial-plexus", "Brachial plexus"),
    ("median", "Median nerve"),
    ("ulnar", "Ulnar nerve"),
    ("radial", "Radial nerve"),
    ("axillary", "Axillary nerve"),
    ("musculocutaneous", "Musculocutaneous nerve"),
    ("suprascapular", "Suprascapular nerve"),
    ("long-thoracic", "Long thoracic nerve"),
    ("sciatic", "Sciatic nerve"),
    ("femoral", "Femoral nerve"),
    ("obturator", "Obturator nerve"),
    ("tibial", "Tibial nerve"),
    ("common-fibular", "Common fibular nerve"),
    ("deep-fibular", "Deep fibular nerve"),
    ("superficial-fibular", "Superficial fibular nerve"),
    ("trigeminal", "Trigeminal nerve (V)"),
    ("facial", "Facial nerve (VII)"),
    ("glossopharyngeal", "Glossopharyngeal nerve (IX)"),
    ("accessory", "Accessory nerve (XI)"),
    ("hypoglossal", "Hypoglossal nerve (XII)"),
]

GROUP_CONCEPTS: list[tuple[str, str, list[str]]] = [
    (f"{ID_PREFIX}{slug}", label, [f"{ID_PREFIX}{slug}-l", f"{ID_PREFIX}{slug}-r"])
    for slug, label in PAIR_CONCEPTS
] + [
    (
        f"{ID_PREFIX}lumbosacral-plexus",
        "Lumbosacral plexus",
        [
            f"{ID_PREFIX}sciatic-l",
            f"{ID_PREFIX}sciatic-r",
            f"{ID_PREFIX}femoral-l",
            f"{ID_PREFIX}femoral-r",
            f"{ID_PREFIX}obturator-l",
            f"{ID_PREFIX}obturator-r",
            f"{ID_PREFIX}tibial-l",
            f"{ID_PREFIX}tibial-r",
            f"{ID_PREFIX}common-fibular-l",
            f"{ID_PREFIX}common-fibular-r",
            f"{ID_PREFIX}deep-fibular-l",
            f"{ID_PREFIX}deep-fibular-r",
            f"{ID_PREFIX}superficial-fibular-l",
            f"{ID_PREFIX}superficial-fibular-r",
        ],
    ),
]


def read_bp3d_mesh(atlas: dict, chunk_bufs: list[bytes], part_id: str) -> tuple[np.ndarray, np.ndarray]:
    part = next(p for p in atlas["parts"] if p["id"] == part_id)
    buf = chunk_bufs[part["chunk"]]
    pos = np.frombuffer(buf, "<f4", 3 * part["vertexCount"], part["positions"]).reshape(-1, 3).astype(np.float64)
    idx = np.frombuffer(buf, "<u4", part["indexCount"], part["indices"]).reshape(-1, 3).copy()
    return pos, idx


def object_bbox_center(obj: bpy.types.Object, depsgraph: bpy.types.Depsgraph) -> np.ndarray:
    ev = obj.evaluated_get(depsgraph)
    me = ev.to_mesh()
    coords = np.empty(len(me.vertices) * 3, dtype=np.float64)
    me.vertices.foreach_get("co", coords)
    coords = coords.reshape(-1, 3)
    ev.to_mesh_clear()
    M = np.array(obj.matrix_world, dtype=np.float64)
    world = coords @ M[:3, :3].T + M[:3, 3]
    return 0.5 * (world.min(axis=0) + world.max(axis=0))


def fit_umeyama(src: np.ndarray, dst: np.ndarray, allow_scale: bool = True) -> tuple[float, np.ndarray, np.ndarray]:
    """Return (scale, R, t) minimizing sum || s * R @ src_i + t - dst_i ||^2 with det(R)=+1."""
    mu_s = src.mean(axis=0)
    mu_d = dst.mean(axis=0)
    X = src - mu_s
    Y = dst - mu_d
    cov = (Y.T @ X) / len(src)
    U, S, Vt = np.linalg.svd(cov)
    D = np.eye(3)
    if np.linalg.det(U) * np.linalg.det(Vt) < 0:
        D[2, 2] = -1.0
    R = U @ D @ Vt
    if allow_scale:
        var_s = np.sum(X ** 2) / len(src)
        scale = float(np.trace(np.diag(S) @ D) / var_s)
    else:
        scale = 1.0
    t = mu_d - scale * (R @ mu_s)
    return scale, R, t


def audit_mesh_stats(pos: np.ndarray, tri: np.ndarray) -> dict:
    """Match scripts/audit-anatomy.mjs meshStats (0.01 mm weld)."""
    WELD = 1e5
    q = np.round(pos * WELD).astype(np.int64)
    weld_map: dict[tuple[int, int, int], int] = {}
    remap = np.empty(len(pos), dtype=np.int64)
    for i, row in enumerate(q):
        key = (int(row[0]), int(row[1]), int(row[2]))
        w = weld_map.get(key)
        if w is None:
            w = len(weld_map)
            weld_map[key] = w
        remap[i] = w
    n = len(weld_map)
    edges: dict[int, list[int]] = {}
    degen = 0
    volume = 0.0
    for t in tri:
        a, b, c = int(remap[t[0]]), int(remap[t[1]]), int(remap[t[2]])
        pa, pb, pc = pos[t[0]], pos[t[1]], pos[t[2]]
        cr = np.cross(pb - pa, pc - pa)
        twice = float(np.linalg.norm(cr))
        if a == b or b == c or a == c or twice < 1e-12:
            degen += 1
            continue
        volume += float(np.dot(pa, cr)) / 6.0
        for p, qv in ((a, b), (b, c), (c, a)):
            key = p * n + qv if p < qv else qv * n + p
            d = 1 if p < qv else -1
            e = edges.get(key)
            if e is None:
                edges[key] = [1, d]
            else:
                e[0] += 1
                e[1] += d
    bnd = sum(1 for c, _ in edges.values() if c == 1)
    nm = sum(1 for c, _ in edges.values() if c > 2)
    flip = sum(1 for c, d in edges.values() if c == 2 and d != 0)
    closed = bnd == 0 and nm == 0
    return {
        "tris": len(tri),
        "bnd": bnd,
        "nm": nm,
        "flip": flip,
        "degen": degen,
        "closed": closed,
        "inverted": closed and volume < 0,
        "volume": volume,
    }


def eval_blender_obj_to_arrays(
    dup: bpy.types.Object,
    scale: float,
    R: np.ndarray,
    t: np.ndarray,
) -> tuple[np.ndarray, np.ndarray, dict]:
    """Convert one evaluated Blender object into cleaned float32 BP3D arrays + stats."""
    depsgraph = bpy.context.evaluated_depsgraph_get()
    ev = dup.evaluated_get(depsgraph)
    me = ev.to_mesh()
    bm = bmesh.new()
    bm.from_mesh(me)
    ev.to_mesh_clear()

    bm.transform(dup.matrix_world)

    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bad_faces = [f for f in bm.faces if len(f.verts) != 3 or f.calc_area() < 1e-12]
    if bad_faces:
        bmesh.ops.delete(bm, geom=bad_faces, context="FACES")

    open_edges = [e for e in bm.edges if len(e.link_faces) == 1]
    if open_edges:
        bmesh.ops.holes_fill(bm, edges=open_edges, sides=16)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bad_faces = [f for f in bm.faces if len(f.verts) != 3 or f.calc_area() < 1e-12]
        if bad_faces:
            bmesh.ops.delete(bm, geom=bad_faces, context="FACES")

    loose_verts = [v for v in bm.verts if not v.link_faces]
    if loose_verts:
        bmesh.ops.delete(bm, geom=loose_verts, context="VERTS")

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.index_update()
    pos_za = np.array([v.co[:] for v in bm.verts], dtype=np.float64)
    tri = np.array([[v.index for v in f.verts] for f in bm.faces], dtype=np.uint32)
    bm.free()

    pos = scale * (pos_za @ R.T) + t
    pos_f32 = pos.astype(np.float32)
    pos64 = pos_f32.astype(np.float64)

    q = np.round(pos64 * 1e5).astype(np.int64)
    va, vb, vc = pos64[tri[:, 0]], pos64[tri[:, 1]], pos64[tri[:, 2]]
    twice = np.linalg.norm(np.cross(vb - va, vc - va), axis=1)
    qa, qb, qc = q[tri[:, 0]], q[tri[:, 1]], q[tri[:, 2]]
    valid = (
        (twice >= 1e-11)
        & np.any(qa != qb, axis=1)
        & np.any(qb != qc, axis=1)
        & np.any(qa != qc, axis=1)
    )
    tri = tri[valid]

    stats = audit_mesh_stats(pos64, tri)
    if stats["closed"] and stats["volume"] < 0:
        tri = tri[:, [0, 2, 1]].copy()
        stats = audit_mesh_stats(pos64, tri)
    return pos_f32, tri, stats


def evaluate_single_object(
    obj: bpy.types.Object,
    target_tris: int,
    scale: float,
    R: np.ndarray,
    t: np.ndarray,
) -> tuple[list[tuple[np.ndarray, np.ndarray]], int]:
    """Evaluate one Z-Anatomy CURVE or MESH into clean, closed, outward-facing components."""
    dup = obj.copy()
    dup.data = obj.data.copy()
    bpy.context.collection.objects.link(dup)

    if dup.type == "CURVE":
        dup.data.use_fill_caps = True
        dup.data.resolution_u = min(dup.data.resolution_u, 4)
        dup.data.bevel_resolution = min(dup.data.bevel_resolution, 1)

    depsgraph = bpy.context.evaluated_depsgraph_get()
    ev = dup.evaluated_get(depsgraph)
    me_raw = ev.to_mesh()
    source_tris = sum(max(0, len(p.vertices) - 2) for p in me_raw.polygons)
    ev.to_mesh_clear()

    if dup.type == "CURVE":
        # Prefer clean low-poly curve tessellation over COLLAPSE decimation so tubes
        # stay 100% manifold without pinched edges.
        for res_u, bev_res in ((2, 1), (1, 1), (1, 0)):
            ev = dup.evaluated_get(depsgraph)
            me_check = ev.to_mesh()
            cur_tris = sum(max(0, len(p.vertices) - 2) for p in me_check.polygons)
            ev.to_mesh_clear()
            if cur_tris <= target_tris:
                break
            dup.data.resolution_u = min(dup.data.resolution_u, res_u)
            dup.data.bevel_resolution = min(dup.data.bevel_resolution, bev_res)
            depsgraph = bpy.context.evaluated_depsgraph_get()
    elif dup.type == "MESH" and source_tris > target_tris:
        ratio = max(0.15, min(1.0, target_tris / float(source_tris)))
        mod = dup.modifiers.new(name="DecimateImport", type="DECIMATE")
        mod.decimate_type = "COLLAPSE"
        mod.ratio = ratio
        mod.use_collapse_triangulate = True

    pos_f32, tri, stats = eval_blender_obj_to_arrays(dup, scale, R, t)
    is_clean = (
        stats["bnd"] == 0
        and stats["nm"] == 0
        and stats["flip"] == 0
        and stats["degen"] == 0
        and not stats["inverted"]
    )
    if is_clean:
        bpy.data.objects.remove(dup, do_unlink=True)
        return [(pos_f32, tri)], source_tris

    # If a multi-spline curve has overlapping branch caps (causing nm > 0), evaluate each spline separately
    components: list[tuple[np.ndarray, np.ndarray]] = []
    if dup.type == "CURVE" and len(dup.data.splines) > 1:
        n_splines = len(dup.data.splines)
        for keep_idx in range(n_splines):
            sdup = dup.copy()
            sdup.data = dup.data.copy()
            bpy.context.collection.objects.link(sdup)
            for sp in [sp for idx, sp in enumerate(sdup.data.splines) if idx != keep_idx]:
                sdup.data.splines.remove(sp)
            sp_pos, sp_tri, sp_stats = eval_blender_obj_to_arrays(sdup, scale, R, t)
            if sp_stats["nm"] > 0 or sp_stats["bnd"] > 0:
                sdup.data.resolution_u = 2
                sdup.data.bevel_resolution = 1
                sp_pos, sp_tri, sp_stats = eval_blender_obj_to_arrays(sdup, scale, R, t)
            bpy.data.objects.remove(sdup, do_unlink=True)
            if len(sp_tri) > 0:
                components.append((sp_pos, sp_tri))
        bpy.data.objects.remove(dup, do_unlink=True)
        return components, source_tris

    # Fallback: retry single curve at higher resolution
    if dup.type == "CURVE":
        dup.data.resolution_u = 2
        dup.data.bevel_resolution = 1
        pos_f32, tri, _ = eval_blender_obj_to_arrays(dup, scale, R, t)
    bpy.data.objects.remove(dup, do_unlink=True)
    return [(pos_f32, tri)], source_tris


def evaluate_merged_nerve(
    obj_names: list[str],
    max_tris: int,
    scale: float,
    R: np.ndarray,
    t: np.ndarray,
    offsets: dict[str, np.ndarray],
) -> tuple[np.ndarray, np.ndarray, np.ndarray, int]:
    """Evaluate and merge a nerve's Z-Anatomy objects into one packed Y-up mesh."""
    per_obj_budget = max(120, max_tris // max(1, len(obj_names)))
    pos_parts: list[np.ndarray] = []
    tri_parts: list[np.ndarray] = []
    occupied_keys: set[tuple[int, int, int]] = set()
    vert_offset = 0
    total_source_tris = 0

    for name in obj_names:
        obj = bpy.data.objects.get(name)
        if obj is None:
            raise RuntimeError(f"Target object missing in Startup.blend: {name}")
        comps, src_tris = evaluate_single_object(obj, per_obj_budget, scale, R, t + offsets.get(name, 0))
        if not comps:
            raise RuntimeError(f"Empty evaluated mesh for {name}")
        total_source_tris += src_tris

        for p_f32, tri_u32 in comps:
            # Prevent distinct branch tubes that start at identical curve points from
            # accidentally welding into non-manifold edges under 0.01 mm quantization.
            shifted = p_f32
            for step in range(16):
                q = np.round(shifted.astype(np.float64) * 1e5).astype(np.int64)
                keys = {(int(r[0]), int(r[1]), int(r[2])) for r in q}
                if not (keys & occupied_keys):
                    occupied_keys.update(keys)
                    break
                # Deterministic sub-0.05 mm micro-offset (invisible at meter scale)
                delta = np.array([3.1e-5, 2.3e-5, 1.9e-5], dtype=np.float32) * (step + 1)
                shifted = p_f32 + delta
            pos_parts.append(shifted)
            tri_parts.append(tri_u32 + np.uint32(vert_offset))
            vert_offset += len(shifted)

    pos_f32 = np.concatenate(pos_parts, axis=0)
    tri_u32 = np.concatenate(tri_parts, axis=0)
    pos64 = pos_f32.astype(np.float64)

    # Compute smooth area-weighted vertex normals
    v0 = pos64[tri_u32[:, 0]]
    v1 = pos64[tri_u32[:, 1]]
    v2 = pos64[tri_u32[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    vn = np.zeros_like(pos64)
    np.add.at(vn, tri_u32[:, 0], fn)
    np.add.at(vn, tri_u32[:, 1], fn)
    np.add.at(vn, tri_u32[:, 2], fn)
    norms = np.linalg.norm(vn, axis=1, keepdims=True)
    vn = vn / np.where(norms > 1e-12, norms, 1.0)
    norm_i16 = np.round(np.clip(vn, -1.0, 1.0) * 32767.0).astype("<i2")

    return pos_f32.astype("<f4"), norm_i16, tri_u32.astype("<u4"), total_source_tris


def main():
    # Remove unrelated Oesophagus curve cycle in memory to avoid noisy depsgraph warnings
    for n in ("Oesophagus", "Oesophagus-profile"):
        o = bpy.data.objects.get(n)
        if o is not None:
            bpy.data.objects.remove(o, do_unlink=True)

    atlas = json.loads(ATLAS_PATH.read_text())
    chunk_bufs = [(MODELS_DIR / Path(c["url"]).name).read_bytes() for c in atlas["chunks"]]
    depsgraph = bpy.context.evaluated_depsgraph_get()

    # 1. Compute landmark alignment (exact same 10 thoracic landmarks as import-zanatomy-thorax.py)
    src_pts = []
    dst_pts = []
    for za_name, bp_id in LANDMARKS:
        obj = bpy.data.objects.get(za_name)
        if obj is None:
            raise RuntimeError(f"Landmark missing in Startup.blend: {za_name}")
        za_ctr = object_bbox_center(obj, depsgraph)
        bp_pos, _ = read_bp3d_mesh(atlas, chunk_bufs, bp_id)
        bp_ctr = 0.5 * (bp_pos.min(axis=0) + bp_pos.max(axis=0))
        src_pts.append(za_ctr)
        dst_pts.append(bp_ctr)

    src_arr = np.array(src_pts, dtype=np.float64)
    dst_arr = np.array(dst_pts, dtype=np.float64)

    s_rig, R_rig, t_rig = fit_umeyama(src_arr, dst_arr, allow_scale=False)
    err_rig = np.linalg.norm((s_rig * (src_arr @ R_rig.T) + t_rig) - dst_arr, axis=1) * 1000.0
    rms_rig = float(np.sqrt(np.mean(err_rig ** 2)))

    s_sim, R_sim, t_sim = fit_umeyama(src_arr, dst_arr, allow_scale=True)
    err_sim = np.linalg.norm((s_sim * (src_arr @ R_sim.T) + t_sim) - dst_arr, axis=1) * 1000.0
    rms_sim = float(np.sqrt(np.mean(err_sim ** 2)))

    use_sim = rms_sim < rms_rig * 0.85
    scale, R, t = (s_sim, R_sim, t_sim) if use_sim else (s_rig, R_rig, t_rig)
    print(
        f"Landmark alignment ({len(LANDMARKS)} landmarks): "
        f"{'similarity' if use_sim else 'rigid'} scale={scale:.5f} RMS={(rms_sim if use_sim else rms_rig):.2f} mm"
    )

    # 2. Evaluate all nerve targets and pack binary buffer
    buf = bytearray()
    new_parts = []
    new_concepts = []
    total_tris = 0
    total_source_tris = 0
    topology_issues = []

    print(f"\n=== Evaluating & packing {len(TARGETS)} Z-Anatomy peripheral & cranial nerves ===")
    digital, offsets = digital_targets()
    for part_id, display_name, max_tris, obj_names in TARGETS + digital:
        pos_f32, norm_i16, tri_u32, src_tris = evaluate_merged_nerve(obj_names, max_tris, scale, R, t, offsets)
        stats = audit_mesh_stats(pos_f32.astype(np.float64), tri_u32)

        print(
            f"  {part_id:34s} ({len(obj_names):2d} objs) V={len(pos_f32):5d} T={stats['tris']:5d} "
            f"(src {src_tris:6d}) bnd={stats['bnd']} nm={stats['nm']} flip={stats['flip']} "
            f"degen={stats['degen']} inv={int(stats['inverted'])}"
        )
        if stats["bnd"] > 0 or stats["nm"] > 0 or stats["flip"] > 0 or stats["degen"] > 0 or stats["inverted"]:
            topology_issues.append((part_id, stats))

        while len(buf) % 4 != 0:
            buf.append(0)
        pos_off = len(buf)
        buf.extend(pos_f32.tobytes())

        norm_off = len(buf)
        buf.extend(norm_i16.tobytes())

        while len(buf) % 4 != 0:
            buf.append(0)
        idx_off = len(buf)
        buf.extend(tri_u32.tobytes())

        bounds = [pos_f32.min(axis=0).tolist(), pos_f32.max(axis=0).tolist()]
        new_parts.append(
            {
                "id": part_id,
                "name": display_name,
                "system": "nervous",
                "conceptId": part_id,
                "chunk": -1,
                "positions": pos_off,
                "normals": norm_off,
                "indices": idx_off,
                "vertexCount": int(len(pos_f32)),
                "indexCount": int(tri_u32.size),
                "bounds": bounds,
            }
        )
        new_concepts.append({"id": part_id, "name": display_name, "elements": [part_id]})
        total_tris += int(len(tri_u32))
        total_source_tris += int(src_tris)

    for cid, cname, elems in GROUP_CONCEPTS:
        new_concepts.append({"id": cid, "name": cname, "elements": elems})

    if topology_issues:
        print("\nERROR: Topology defects detected:")
        for pid, st in topology_issues:
            print(f"  {pid}: {st}")
        raise SystemExit(1)

    # 3. Write standalone CC BY-SA 4.0 binary chunk
    raw_bytes = bytes(buf)
    gz_bytes = gzip.compress(raw_bytes, compresslevel=9, mtime=0)
    (MODELS_DIR / CHUNK_FILENAME).write_bytes(raw_bytes)
    (MODELS_DIR / (CHUNK_FILENAME + ".gz")).write_bytes(gz_bytes)
    print(
        f"\nWrote {CHUNK_FILENAME}: {len(raw_bytes):,} B raw, "
        f"{len(gz_bytes):,} B gzipped ({len(gz_bytes)/1024:.1f} KB), "
        f"{total_tris:,} tris (from {total_source_tris:,} source tris)"
    )

    # 4. Idempotently update atlas.json (only touch ZA:nerve-* and zanatomy-nerves-male.bin)
    prev_nerve_tris = sum(p["indexCount"] // 3 for p in atlas["parts"] if p["id"].startswith(ID_PREFIX))
    atlas["parts"] = [p for p in atlas["parts"] if not p["id"].startswith(ID_PREFIX)]
    atlas["concepts"] = [c for c in atlas["concepts"] if not c["id"].startswith(ID_PREFIX)]

    chunk_idx = next((i for i, c in enumerate(atlas["chunks"]) if c["url"] == CHUNK_URL), None)
    chunk_entry = {
        "url": CHUNK_URL,
        "bytes": len(raw_bytes),
        "gzip": CHUNK_GZ_URL,
        "gzipBytes": len(gz_bytes),
    }
    if chunk_idx is None:
        chunk_idx = len(atlas["chunks"])
        atlas["chunks"].append(chunk_entry)
    else:
        atlas["chunks"][chunk_idx] = chunk_entry

    for p in new_parts:
        p["chunk"] = chunk_idx

    atlas["parts"].extend(new_parts)
    atlas["concepts"].extend(new_concepts)
    atlas["triangles"] = int(atlas["triangles"]) - prev_nerve_tris + total_tris

    atlas["sourceTriangles"] += total_tris - prev_nerve_tris
    ATLAS_PATH.write_text(json.dumps(atlas, ensure_ascii=False, separators=(",", ":")))
    print(
        f"Updated {ATLAS_PATH.name}: {len(atlas['parts'])} parts, "
        f"{len(atlas['concepts'])} concepts, {atlas['triangles']:,} triangles"
    )


if __name__ == "__main__":
    main()
