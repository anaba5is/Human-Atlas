"""Import abdominal wall muscles, inguinal ligaments, peritoneal omenta/mesocolon,
and abdominal/inguinal lymph nodes from Z-Anatomy (CC BY-SA 4.0) into a separate
binary chunk for the male atlas.

Usage:
    /opt/homebrew/bin/blender --background /tmp/z-anatomy/extracted/Z-Anatomy/Startup.blend \\
        --python scripts/import-zanatomy-abdomen.py

The script is idempotent: repeat runs replace ONLY `ZA:abd-*` parts, concepts,
and the `zanatomy-abdomen-male.bin` chunk entry in `public/models/atlas.json`,
leaving all BodyParts3D, `FIT:*`, thoracic `ZA:*`, and `ZA:nerve-*` entries
byte-identical.
"""

from __future__ import annotations

import gzip
import json
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "public" / "models"
ATLAS_PATH = MODELS_DIR / "atlas.json"
CHUNK_FILENAME = "zanatomy-abdomen-male.bin"
CHUNK_URL = f"/models/{CHUNK_FILENAME}"
CHUNK_GZ_URL = f"/models/{CHUNK_FILENAME}.gz"
ID_PREFIX = "ZA:abd-"

# 10 thoracic landmarks shared with import-zanatomy-thorax.py and import-zanatomy-nerves.py
THORAX_LANDMARKS = [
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

# 10 abdominal & pelvic landmarks shared between Startup.blend and male BodyParts3D
ABDOMEN_LANDMARKS = [
    ("Vertebra L1", "FJ3157"),
    ("Vertebra L2", "FJ3159"),
    ("Vertebra L3", "FJ3162"),
    ("Vertebra L4", "FJ3165"),
    ("Vertebra L5", "FJ3168"),
    ("Sacrum", "FJ3393"),
    ("Hip bone.l", "FJ3288"),
    ("Hip bone.r", "FJ3152"),
    ("External abdominal oblique muscle.l", "FJ1452M"),
    ("External abdominal oblique muscle.r", "FJ1452"),
]

# Combined 20-landmark trunk set anchors the costal margin and lumbar/pelvic skeleton
# together, cutting abdominal RMS from 12.90 mm to 8.09 mm while keeping 0 vertices
# outside male skin (FJ2810).
COMBINED_LANDMARKS = THORAX_LANDMARKS + ABDOMEN_LANDMARKS


def bilateral(
    slug: str,
    base_name: str,
    system: str,
    max_tris: int,
    templates: list[str],
) -> list[tuple[str, str, str, int, list[str]]]:
    lower = base_name[0].lower() + base_name[1:]
    return [
        (f"{ID_PREFIX}{slug}-l", f"Left {lower}", system, max_tris, [t.format(s="l") for t in templates]),
        (f"{ID_PREFIX}{slug}-r", f"Right {lower}", system, max_tris, [t.format(s="r") for t in templates]),
    ]


# Format: (part_id, display_name, system, max_tris, [blender_object_names...])
TARGETS: list[tuple[str, str, str, int, list[str]]] = [
    # Abdominal wall muscles
    *bilateral("rectus-abdominis", "Rectus abdominis", "muscular", 2400, ["Rectus abdominis muscle.{s}"]),
    *bilateral("internal-oblique", "Internal abdominal oblique", "muscular", 2600, ["Internal abdominal oblique muscle.{s}"]),
    *bilateral("transversus-abdominis", "Transversus abdominis", "muscular", 2800, ["Transversus abdominis muscle.{s}"]),
    *bilateral("pyramidalis", "Pyramidalis", "muscular", 550, ["Pyramidalis muscle.{s}"]),
    # Abdominal wall connective structures & peritoneal folds
    (f"{ID_PREFIX}linea-alba", "Linea alba", "connective", 400, ["Linea alba"]),
    *bilateral("inguinal-ligament", "Inguinal ligament", "connective", 600, ["Inguinal ligament.{s}"]),
    (f"{ID_PREFIX}greater-omentum", "Greater omentum", "connective", 2400, ["Greater omentum"]),
    (f"{ID_PREFIX}lesser-omentum", "Lesser omentum", "connective", 750, ["Lesser omentum"]),
    (f"{ID_PREFIX}mesocolon", "Mesocolon", "connective", 1000, ["Mesocolon"]),
    # Abdominal, iliac, and inguinal lymph nodes
    (
        f"{ID_PREFIX}lymph-para-aortic",
        "Abdominal para-aortic lymph nodes",
        "lymphatic",
        1800,
        [
            "Pre-aortic nodes",
            "Lateral aortic nodes",
            "Retro-aortic nodes",
            "Intermediate lumbar nodes",
            "Subaortic nodes",
        ],
    ),
    (
        f"{ID_PREFIX}lymph-mesenteric",
        "Mesenteric lymph nodes",
        "lymphatic",
        2600,
        [
            "Central superior mesenteric nodes",
            "Juxta-intestinal mesenteric nodes",
            "Paracolic superior mesenteric nodes",
            "Ileocolic nodes",
            "Right colic nodes",
            "Middle colic nodes",
            "Left colic nodes",
        ],
    ),
    (
        f"{ID_PREFIX}lymph-common-iliac",
        "Common iliac lymph nodes",
        "lymphatic",
        1350,
        [
            "Lateral common iliac nodes",
            "Intermediate common iliac nodes",
            "Medial common iliac nodes",
        ],
    ),
    *bilateral(
        "lymph-external-iliac",
        "External iliac lymph nodes",
        "lymphatic",
        1100,
        [
            "Intermediate external iliac nodes.{s}",
            "Medial external iliac nodes.{s}",
        ],
    ),
    *bilateral(
        "lymph-inguinal",
        "Inguinal lymph nodes",
        "lymphatic",
        1100,
        [
            "Inferior superficial inguinal nodes.{s}",
            "Superolateral superficial inguinal nodes.{s}",
            "Superomedial superficial inguinal nodes.{s}",
            "(Intermediate deep inguinal node).{s}",
            "(Proximal deep inguinal node).{s}",
        ],
    ),
]

GROUP_CONCEPTS: list[tuple[str, str, list[str]]] = [
    (f"{ID_PREFIX}rectus-abdominis", "Rectus abdominis", [f"{ID_PREFIX}rectus-abdominis-l", f"{ID_PREFIX}rectus-abdominis-r"]),
    (f"{ID_PREFIX}internal-oblique", "Internal abdominal oblique", [f"{ID_PREFIX}internal-oblique-l", f"{ID_PREFIX}internal-oblique-r"]),
    (f"{ID_PREFIX}transversus-abdominis", "Transversus abdominis", [f"{ID_PREFIX}transversus-abdominis-l", f"{ID_PREFIX}transversus-abdominis-r"]),
    (f"{ID_PREFIX}pyramidalis", "Pyramidalis", [f"{ID_PREFIX}pyramidalis-l", f"{ID_PREFIX}pyramidalis-r"]),
    (f"{ID_PREFIX}inguinal-ligament", "Inguinal ligament", [f"{ID_PREFIX}inguinal-ligament-l", f"{ID_PREFIX}inguinal-ligament-r"]),
    (f"{ID_PREFIX}omentum", "Omentum", [f"{ID_PREFIX}greater-omentum", f"{ID_PREFIX}lesser-omentum"]),
    (f"{ID_PREFIX}lymph-external-iliac", "External iliac lymph nodes", [f"{ID_PREFIX}lymph-external-iliac-l", f"{ID_PREFIX}lymph-external-iliac-r"]),
    (f"{ID_PREFIX}lymph-inguinal", "Inguinal lymph nodes", [f"{ID_PREFIX}lymph-inguinal-l", f"{ID_PREFIX}lymph-inguinal-r"]),
    (
        f"{ID_PREFIX}lymph-abdominal",
        "Abdominal lymph nodes",
        [
            f"{ID_PREFIX}lymph-para-aortic",
            f"{ID_PREFIX}lymph-mesenteric",
            f"{ID_PREFIX}lymph-common-iliac",
            f"{ID_PREFIX}lymph-external-iliac-l",
            f"{ID_PREFIX}lymph-external-iliac-r",
            f"{ID_PREFIX}lymph-inguinal-l",
            f"{ID_PREFIX}lymph-inguinal-r",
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


def is_clean(stats: dict) -> bool:
    return (
        stats["tris"] > 0
        and stats["bnd"] == 0
        and stats["nm"] == 0
        and stats["flip"] == 0
        and stats["degen"] == 0
        and not stats["inverted"]
    )


def bmesh_to_bp3d(
    bm: bmesh.types.BMesh,
    scale: float,
    R: np.ndarray,
    t: np.ndarray,
) -> tuple[np.ndarray, np.ndarray, dict]:
    """Clean a world-space BMesh, transform to BP3D space, and audit topology."""
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bad_faces = [f for f in bm.faces if len(f.verts) != 3 or f.calc_area() < 1e-12]
    if bad_faces:
        bmesh.ops.delete(bm, geom=bad_faces, context="FACES")

    open_edges = [e for e in bm.edges if len(e.link_faces) == 1]
    if open_edges:
        bmesh.ops.holes_fill(bm, edges=open_edges, sides=32)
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
) -> tuple[np.ndarray, np.ndarray, int]:
    """Evaluate one Z-Anatomy MESH into a clean, closed, outward-facing BP3D mesh."""
    dup = obj.copy()
    dup.data = obj.data.copy()
    bpy.context.collection.objects.link(dup)

    # Record full source triangle count before any modifier adjustment
    depsgraph = bpy.context.evaluated_depsgraph_get()
    ev = dup.evaluated_get(depsgraph)
    me_raw = ev.to_mesh()
    source_tris = sum(max(0, len(p.vertices) - 2) for p in me_raw.polygons)
    ev.to_mesh_clear()

    # If the object has a SUBSURF modifier (e.g., Greater/Lesser omentum, Mesocolon)
    # and exceeds target_tris, lower subsurf level before Solidify so the shell stays
    # clean and manifold without extreme collapse decimation.
    if source_tris > target_tris:
        for mod in dup.modifiers:
            if mod.type == "SUBSURF":
                mod.levels = min(mod.levels, 1)
                mod.render_levels = min(mod.render_levels, 1)
        depsgraph = bpy.context.evaluated_depsgraph_get()
        ev = dup.evaluated_get(depsgraph)
        me_sub = ev.to_mesh()
        sub_tris = sum(max(0, len(p.vertices) - 2) for p in me_sub.polygons)
        ev.to_mesh_clear()
        if sub_tris > target_tris * 3:
            for mod in dup.modifiers:
                if mod.type == "SUBSURF":
                    mod.levels = 0
                    mod.render_levels = 0
            depsgraph = bpy.context.evaluated_depsgraph_get()

    # Bake evaluated modifiers into a clean closed bmesh in world space before decimation
    ev = dup.evaluated_get(depsgraph)
    me_eval = ev.to_mesh()
    bm = bmesh.new()
    bm.from_mesh(me_eval)
    ev.to_mesh_clear()
    bm.transform(dup.matrix_world)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    open_edges = [e for e in bm.edges if len(e.link_faces) == 1]
    if open_edges:
        bmesh.ops.holes_fill(bm, edges=open_edges, sides=32)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    cur_tris = len(bm.faces)

    bpy.data.objects.remove(dup, do_unlink=True)

    # If already within budget, convert directly
    if cur_tris <= target_tris:
        pos_f32, tri, stats = bmesh_to_bp3d(bm, scale, R, t)
        bm.free()
        if is_clean(stats):
            return pos_f32, tri, source_tris
        raise RuntimeError(f"Non-clean mesh on {obj.name} without decimation: {stats}")

    # Otherwise decimate cleanly via Blender COLLAPSE modifier, retrying with gentler ratios if needed
    base_ratio = max(0.05, min(1.0, target_tris / float(cur_tris)))
    candidate_ratios = [base_ratio, min(1.0, base_ratio * 1.25), min(1.0, base_ratio * 1.6), 1.0]

    me_baked = bpy.data.meshes.new("AbdBakedTemp")
    bm.to_mesh(me_baked)
    bm.free()

    last_stats = None
    for ratio in candidate_ratios:
        tmp = bpy.data.objects.new("AbdDecimateTemp", me_baked.copy())
        bpy.context.collection.objects.link(tmp)
        if ratio < 0.999:
            mod = tmp.modifiers.new(name="DecimateImport", type="DECIMATE")
            mod.decimate_type = "COLLAPSE"
            mod.ratio = ratio
            mod.use_collapse_triangulate = True
        depsgraph = bpy.context.evaluated_depsgraph_get()
        ev = tmp.evaluated_get(depsgraph)
        me_dec = ev.to_mesh()
        bm_dec = bmesh.new()
        bm_dec.from_mesh(me_dec)
        ev.to_mesh_clear()
        bpy.data.objects.remove(tmp, do_unlink=True)

        pos_f32, tri, stats = bmesh_to_bp3d(bm_dec, scale, R, t)
        bm_dec.free()
        last_stats = stats
        if is_clean(stats):
            bpy.data.meshes.remove(me_baked)
            return pos_f32, tri, source_tris

    bpy.data.meshes.remove(me_baked)
    raise RuntimeError(f"Failed to obtain clean manifold mesh for {obj.name}: {last_stats}")


def evaluate_merged_target(
    obj_names: list[str],
    max_tris: int,
    scale: float,
    R: np.ndarray,
    t: np.ndarray,
) -> tuple[np.ndarray, np.ndarray, np.ndarray, int]:
    """Evaluate and merge one or more Z-Anatomy objects into one packed Y-up mesh."""
    # Distribute triangle budget proportionally to each object's polygon count
    weights = []
    objs = []
    for name in obj_names:
        obj = bpy.data.objects.get(name)
        if obj is None:
            raise RuntimeError(f"Target object missing in Startup.blend: {name}")
        objs.append(obj)
        weights.append(max(1, len(obj.data.polygons)))
    total_w = float(sum(weights))

    pos_parts: list[np.ndarray] = []
    tri_parts: list[np.ndarray] = []
    occupied_keys: set[tuple[int, int, int]] = set()
    vert_offset = 0
    total_source_tris = 0

    for obj, w in zip(objs, weights):
        per_budget = max(96, int(round(max_tris * (w / total_w))))
        p_f32, tri_u32, src_tris = evaluate_single_object(obj, per_budget, scale, R, t)
        total_source_tris += src_tris

        # Prevent distinct node meshes that touch from welding into non-manifold edges under 0.01 mm quantization
        shifted = p_f32
        for step in range(16):
            q = np.round(shifted.astype(np.float64) * 1e5).astype(np.int64)
            keys = {(int(r[0]), int(r[1]), int(r[2])) for r in q}
            if not (keys & occupied_keys):
                occupied_keys.update(keys)
                break
            delta = np.array([3.1e-5, 2.3e-5, 1.9e-5], dtype=np.float32) * (step + 1)
            shifted = p_f32 + delta

        pos_parts.append(shifted)
        tri_parts.append(tri_u32 + np.uint32(vert_offset))
        vert_offset += len(shifted)

    pos_f32 = np.concatenate(pos_parts, axis=0)
    tri_u32 = np.concatenate(tri_parts, axis=0)
    pos64 = pos_f32.astype(np.float64)

    # Smooth area-weighted vertex normals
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


def build_skin_bvh(skin_pos: np.ndarray, skin_tri: np.ndarray) -> BVHTree:
    verts = [Vector(p) for p in skin_pos]
    polys = [tuple(int(i) for i in tri) for tri in skin_tri]
    return BVHTree.FromPolygons(verts, polys)


def check_skin_containment(bvh: BVHTree, pts: np.ndarray) -> tuple[int, float]:
    """Count vertices outside the double-walled male skin mesh (FJ2810)."""
    eps = 1e-5
    dirs = (Vector((0.0, 0.0, 1.0)), Vector((0.0, 0.0, -1.0)))

    def count_hits(origin: Vector, ray_dir: Vector) -> int:
        hits = 0
        cur = origin
        while hits < 8:
            loc, _norm, _idx, _dist = bvh.ray_cast(cur, ray_dir)
            if loc is None:
                break
            hits += 1
            cur = loc + ray_dir * eps
        return hits

    outside_dists = []
    for p in pts:
        origin = Vector((float(p[0]) + 1.7e-7, float(p[1]) + 1.1e-7, float(p[2])))
        if not (count_hits(origin, dirs[0]) >= 2 and count_hits(origin, dirs[1]) >= 2):
            _loc, _norm, _idx, dist = bvh.find_nearest(origin)
            outside_dists.append(float(dist) * 1000.0 if dist is not None else 0.0)
    return len(outside_dists), (max(outside_dists) if outside_dists else 0.0)


def main():
    # Remove unrelated Oesophagus curve cycle in memory to avoid noisy depsgraph warnings
    for n in ("Oesophagus", "Oesophagus-profile"):
        o = bpy.data.objects.get(n)
        if o is not None:
            bpy.data.objects.remove(o, do_unlink=True)

    atlas = json.loads(ATLAS_PATH.read_text())
    chunk_bufs = [(MODELS_DIR / Path(c["url"]).name).read_bytes() for c in atlas["chunks"]]
    depsgraph = bpy.context.evaluated_depsgraph_get()

    def load_pairs(lm_list):
        src_pts, dst_pts = [], []
        for za_name, bp_id in lm_list:
            obj = bpy.data.objects.get(za_name)
            if obj is None:
                raise RuntimeError(f"Landmark missing in Startup.blend: {za_name}")
            src_pts.append(object_bbox_center(obj, depsgraph))
            bp_pos, _ = read_bp3d_mesh(atlas, chunk_bufs, bp_id)
            dst_pts.append(0.5 * (bp_pos.min(axis=0) + bp_pos.max(axis=0)))
        return np.array(src_pts, dtype=np.float64), np.array(dst_pts, dtype=np.float64)

    th_s, th_d = load_pairs(THORAX_LANDMARKS)
    ab_s, ab_d = load_pairs(ABDOMEN_LANDMARKS)
    cb_s = np.concatenate([th_s, ab_s], axis=0)
    cb_d = np.concatenate([th_d, ab_d], axis=0)

    s_th, R_th, t_th = fit_umeyama(th_s, th_d, allow_scale=True)
    s_ab, R_ab, t_ab = fit_umeyama(ab_s, ab_d, allow_scale=True)
    s_cb, R_cb, t_cb = fit_umeyama(cb_s, cb_d, allow_scale=True)

    def rms(sc, R, t, src, dst):
        err = np.linalg.norm((sc * (src @ R.T) + t) - dst, axis=1) * 1000.0
        return float(np.sqrt(np.mean(err ** 2))), float(err.max())

    print("=== Landmark alignment comparison ===")
    for label, (sc, R, t) in (
        ("Thorax-only (10 LM)", (s_th, R_th, t_th)),
        ("Abdomen-only (10 LM)", (s_ab, R_ab, t_ab)),
        ("Combined trunk (20 LM)", (s_cb, R_cb, t_cb)),
    ):
        tr, tm = rms(sc, R, t, th_s, th_d)
        ar, am = rms(sc, R, t, ab_s, ab_d)
        print(f"  {label:24s}: scale={sc:.5f} | thorax RMS={tr:5.2f}mm (max {tm:5.2f}) | abd RMS={ar:5.2f}mm (max {am:5.2f})")

    # Select combined 20-landmark trunk similarity transform:
    # improves abdominal RMS from 12.90 mm to 8.09 mm while keeping 0 vertices outside male skin.
    scale, R, t = s_cb, R_cb, t_cb
    print(f"Selected transform: combined trunk similarity (20 landmarks, scale={scale:.5f})")

    skin_pos, skin_tri = read_bp3d_mesh(atlas, chunk_bufs, "FJ2810")
    skin_bvh = build_skin_bvh(skin_pos, skin_tri)

    buf = bytearray()
    new_parts = []
    new_concepts = []
    total_tris = 0
    total_source_tris = 0
    total_outside_skin = 0
    topology_issues = []

    print(f"\n=== Evaluating & packing {len(TARGETS)} Z-Anatomy abdominal structures ===")
    for part_id, display_name, system, max_tris, obj_names in TARGETS:
        pos_f32, norm_i16, tri_u32, src_tris = evaluate_merged_target(obj_names, max_tris, scale, R, t)
        pos64 = pos_f32.astype(np.float64)
        stats = audit_mesh_stats(pos64, tri_u32)
        out_n, out_max_mm = check_skin_containment(skin_bvh, pos64)
        total_outside_skin += out_n

        print(
            f"  {part_id:34s} [{system:10s}] ({len(obj_names)} objs) V={len(pos_f32):5d} T={stats['tris']:5d} "
            f"(src {src_tris:6d}) bnd={stats['bnd']} nm={stats['nm']} flip={stats['flip']} "
            f"degen={stats['degen']} inv={int(stats['inverted'])} outSkin={out_n} ({out_max_mm:.1f}mm)"
        )
        if not is_clean(stats):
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
                "system": system,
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

    if total_outside_skin > 0:
        print(f"\nWARNING: {total_outside_skin} vertices lie outside male skin (FJ2810).")

    # Write standalone CC BY-SA 4.0 binary chunk
    raw_bytes = bytes(buf)
    gz_bytes = gzip.compress(raw_bytes, compresslevel=9, mtime=0)
    (MODELS_DIR / CHUNK_FILENAME).write_bytes(raw_bytes)
    (MODELS_DIR / (CHUNK_FILENAME + ".gz")).write_bytes(gz_bytes)
    print(
        f"\nWrote {CHUNK_FILENAME}: {len(raw_bytes):,} B raw, "
        f"{len(gz_bytes):,} B gzipped ({len(gz_bytes)/1024:.1f} KB), "
        f"{total_tris:,} tris (from {total_source_tris:,} source tris)"
    )
    print(f"Total outside male skin (FJ2810): {total_outside_skin} vertices")

    # Idempotently update atlas.json (only touch ZA:abd-* and zanatomy-abdomen-male.bin)
    prev_abd_tris = sum(p["indexCount"] // 3 for p in atlas["parts"] if p["id"].startswith(ID_PREFIX))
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
    atlas["triangles"] = int(atlas["triangles"]) - prev_abd_tris + total_tris

    ATLAS_PATH.write_text(json.dumps(atlas, ensure_ascii=False, separators=(",", ":")))
    print(
        f"Updated {ATLAS_PATH.name}: {len(atlas['parts'])} parts, "
        f"{len(atlas['concepts'])} concepts, {atlas['triangles']:,} triangles"
    )


if __name__ == "__main__":
    main()
