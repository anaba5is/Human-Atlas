"""Import thoracic membranes, nerves, and mediastinal lymph nodes from Z-Anatomy
(CC BY-SA 4.0) into a separate binary chunk for the male atlas.

Usage:
    /opt/homebrew/bin/blender --background /tmp/z-anatomy/extracted/Z-Anatomy/Startup.blend \\
        --python scripts/import-zanatomy-thorax.py

The script is idempotent: repeat runs replace any existing `ZA:` parts, concepts,
and `zanatomy-thorax-male.bin` chunk entry in `public/models/atlas.json`, leaving
all BodyParts3D and `FIT:` chunks byte-identical.
"""

from __future__ import annotations

import gzip
import json
import math
import struct
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "public" / "models"
ATLAS_PATH = MODELS_DIR / "atlas.json"
CHUNK_FILENAME = "zanatomy-thorax-male.bin"
CHUNK_URL = f"/models/{CHUNK_FILENAME}"
CHUNK_GZ_URL = f"/models/{CHUNK_FILENAME}.gz"

# Shared thoracic landmarks between Z-Anatomy (Startup.blend) and BodyParts3D (atlas.json).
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

# Verified thoracic structures present in Startup.blend.
# Format: (blender_object_name, part_id, display_name, system, max_tris)
TARGETS = [
    # Membrane
    ("Pleura", "ZA:pleura", "Parietal pleura", "connective", 5000),
    # Thoracic nerves
    ("Vagus nerve (X).l", "ZA:vagus-l", "Left vagus nerve", "nervous", 1800),
    ("Vagus nerve (X).r", "ZA:vagus-r", "Right vagus nerve", "nervous", 2800),
    ("Intercostal nerves.l", "ZA:intercostal-nerves-l", "Left intercostal nerves", "nervous", 3000),
    ("Intercostal nerves.r", "ZA:intercostal-nerves-r", "Right intercostal nerves", "nervous", 3000),
    ("Sympathetic trunk.l", "ZA:sympathetic-trunk-l", "Left sympathetic trunk", "nervous", 2000),
    ("Sympathetic trunk.r", "ZA:sympathetic-trunk-r", "Right sympathetic trunk", "nervous", 2000),
    ("Ganglia of sympathetic trunk.l", "ZA:sympathetic-ganglia-l", "Left ganglia of sympathetic trunk", "nervous", 2200),
    ("Ganglia of sympathetic trunk.r", "ZA:sympathetic-ganglia-r", "Right ganglia of sympathetic trunk", "nervous", 2200),
    ("Sympathetic nerves.l", "ZA:sympathetic-nerves-l", "Left sympathetic nerves", "nervous", 2200),
    ("Sympathetic nerves.r", "ZA:sympathetic-nerves-r", "Right sympathetic nerves", "nervous", 2200),
    # Mediastinal & tracheobronchial lymph nodes
    ("Inferior tracheobronchial nodes", "ZA:lymph-tracheobronchial-inf", "Inferior tracheobronchial lymph nodes", "lymphatic", 1200),
    ("Superior tracheobronchial nodes", "ZA:lymph-tracheobronchial-sup", "Superior tracheobronchial lymph nodes", "lymphatic", 840),
    ("Paratracheal thoracic nodes", "ZA:lymph-paratracheal", "Paratracheal thoracic lymph nodes", "lymphatic", 1200),
    ("Pretracheal nodes.l", "ZA:lymph-pretracheal-l", "Left pretracheal lymph nodes", "lymphatic", 504),
    ("Pretracheal nodes.r", "ZA:lymph-pretracheal-r", "Right pretracheal lymph nodes", "lymphatic", 504),
    ("Lateral pericardial nodes", "ZA:lymph-pericardial-lat", "Lateral pericardial lymph nodes", "lymphatic", 672),
    ("Prepericardial nodes", "ZA:lymph-prepericardial", "Prepericardial lymph nodes", "lymphatic", 672),
    ("Node of ligamentum arteriosum", "ZA:lymph-ligamentum-arteriosum", "Lymph node of ligamentum arteriosum", "lymphatic", 168),
]

GROUP_CONCEPTS = [
    (
        "ZA:mediastinal-lymph-nodes",
        "Mediastinal lymph nodes",
        [
            "ZA:lymph-tracheobronchial-inf",
            "ZA:lymph-tracheobronchial-sup",
            "ZA:lymph-paratracheal",
            "ZA:lymph-pretracheal-l",
            "ZA:lymph-pretracheal-r",
            "ZA:lymph-pericardial-lat",
            "ZA:lymph-prepericardial",
            "ZA:lymph-ligamentum-arteriosum",
        ],
    ),
    ("ZA:vagus-nerves", "Vagus nerve", ["ZA:vagus-l", "ZA:vagus-r"]),
    ("ZA:intercostal-nerves", "Intercostal nerves", ["ZA:intercostal-nerves-l", "ZA:intercostal-nerves-r"]),
    (
        "ZA:sympathetic-trunk",
        "Sympathetic trunk",
        [
            "ZA:sympathetic-trunk-l",
            "ZA:sympathetic-trunk-r",
            "ZA:sympathetic-ganglia-l",
            "ZA:sympathetic-ganglia-r",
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


def evaluate_target(obj: bpy.types.Object, max_tris: int, scale: float, R: np.ndarray, t: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray, int]:
    """Evaluate a Z-Anatomy MESH or CURVE into clean triangulated Y-up arrays (pos, norm, tri, source_tris)."""
    # Copy object + data so we never mutate the original scene destructively
    dup = obj.copy()
    dup.data = obj.data.copy()
    bpy.context.collection.objects.link(dup)

    if dup.type == "CURVE":
        # Cap ends so tubes are closed manifold volumes and use clean low-poly curve resolution
        dup.data.use_fill_caps = True
        dup.data.resolution_u = min(dup.data.resolution_u, 4)
        dup.data.bevel_resolution = min(dup.data.bevel_resolution, 1)

    depsgraph = bpy.context.evaluated_depsgraph_get()
    ev = dup.evaluated_get(depsgraph)
    me_raw = ev.to_mesh()
    source_tris = sum(max(0, len(p.vertices) - 2) for p in me_raw.polygons)
    ev.to_mesh_clear()

    # If still above max_tris, bake to a mesh and apply COLLAPSE decimation cleanly
    if dup.type == "CURVE":
        if source_tris > max_tris:
            dup.data.resolution_u = 2
            dup.data.bevel_resolution = 1
            depsgraph = bpy.context.evaluated_depsgraph_get()
            ev = dup.evaluated_get(depsgraph)
            me_check = ev.to_mesh()
            cur_tris = sum(max(0, len(p.vertices) - 2) for p in me_check.polygons)
            ev.to_mesh_clear()
            if cur_tris > max_tris:
                dup.data.resolution_u = 1
                depsgraph = bpy.context.evaluated_depsgraph_get()
        ev = dup.evaluated_get(depsgraph)
        me_baked = bpy.data.meshes.new_from_object(ev)
        ev.to_mesh_clear()
        baked_tris = sum(max(0, len(p.vertices) - 2) for p in me_baked.polygons)
        bpy.data.objects.remove(dup, do_unlink=True)
        dup = bpy.data.objects.new("BakedCurveTemp", me_baked)
        dup.matrix_world = obj.matrix_world.copy()
        bpy.context.collection.objects.link(dup)
        if baked_tris > max_tris:
            ratio = max(0.05, min(1.0, max_tris / float(baked_tris)))
            mod = dup.modifiers.new(name="DecimateImport", type="DECIMATE")
            mod.decimate_type = "COLLAPSE"
            mod.ratio = ratio
            mod.use_collapse_triangulate = True
        depsgraph = bpy.context.evaluated_depsgraph_get()
    elif dup.type == "MESH" and source_tris > max_tris:
        ratio = max(0.04, min(1.0, max_tris / float(source_tris)))
        mod = dup.modifiers.new(name="DecimateImport", type="DECIMATE")
        mod.decimate_type = "COLLAPSE"
        mod.ratio = ratio
        mod.use_collapse_triangulate = True
        depsgraph = bpy.context.evaluated_depsgraph_get()

    ev = dup.evaluated_get(depsgraph)
    me = ev.to_mesh()
    bm = bmesh.new()
    bm.from_mesh(me)
    ev.to_mesh_clear()

    # Transform to world space (Z-Anatomy meters, Z-up)
    bm.transform(dup.matrix_world)

    # Weld coincident vertices (e.g. curve seam / decimate seams), triangulate, drop degenerate faces, recalc normals
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])

    # Remove degenerate / zero-area faces
    bad_faces = [f for f in bm.faces if len(f.verts) != 3 or f.calc_area() < 1e-12]
    if bad_faces:
        bmesh.ops.delete(bm, geom=bad_faces, context="FACES")

    # Fill any tiny leftover holes on closed curves if present (e.g., 3-4 edge cap seams)
    open_edges = [e for e in bm.edges if len(e.link_faces) == 1]
    if open_edges:
        bmesh.ops.holes_fill(bm, edges=open_edges, sides=16)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bad_faces = [f for f in bm.faces if len(f.verts) != 3 or f.calc_area() < 1e-12]
        if bad_faces:
            bmesh.ops.delete(bm, geom=bad_faces, context="FACES")

    # Remove loose vertices/edges
    loose_verts = [v for v in bm.verts if not v.link_faces]
    if loose_verts:
        bmesh.ops.delete(bm, geom=loose_verts, context="VERTS")

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

    # Extract arrays
    bm.verts.index_update()
    pos_za = np.array([v.co[:] for v in bm.verts], dtype=np.float64)
    tri = np.array([[v.index for v in f.verts] for f in bm.faces], dtype=np.uint32)
    bm.free()

    # Clean up temporary object
    bpy.data.objects.remove(dup, do_unlink=True)

    # Apply alignment transform: p_bp3d = scale * (R @ p_za) + t
    pos = scale * (pos_za @ R.T) + t

    # Filter out any triangles that became degenerate after 0.01 mm quantization or float32 cast
    pos_f32 = pos.astype(np.float32)
    pos64 = pos_f32.astype(np.float64)
    q = np.round(pos64 * 1e5).astype(np.int64)
    va = pos64[tri[:, 0]]
    vb = pos64[tri[:, 1]]
    vc = pos64[tri[:, 2]]
    twice = np.linalg.norm(np.cross(vb - va, vc - va), axis=1)
    qa, qb, qc = q[tri[:, 0]], q[tri[:, 1]], q[tri[:, 2]]
    valid = (
        (twice >= 1e-11)
        & np.any(qa != qb, axis=1)
        & np.any(qb != qc, axis=1)
        & np.any(qa != qc, axis=1)
    )
    tri = tri[valid]

    # Ensure positive signed volume on closed meshes
    stats = audit_mesh_stats(pos64, tri)
    if stats["closed"] and stats["volume"] < 0:
        tri = tri[:, [0, 2, 1]].copy()

    # Compute smooth area-weighted vertex normals
    v0 = pos64[tri[:, 0]]
    v1 = pos64[tri[:, 1]]
    v2 = pos64[tri[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    vn = np.zeros_like(pos64)
    np.add.at(vn, tri[:, 0], fn)
    np.add.at(vn, tri[:, 1], fn)
    np.add.at(vn, tri[:, 2], fn)
    norms = np.linalg.norm(vn, axis=1, keepdims=True)
    vn = vn / np.where(norms > 1e-12, norms, 1.0)
    norm_i16 = np.round(np.clip(vn, -1.0, 1.0) * 32767.0).astype("<i2")

    return pos_f32.astype("<f4"), norm_i16, tri.astype("<u4"), source_tris


def check_skin_containment(skin_pos: np.ndarray, skin_tri: np.ndarray, pts: np.ndarray) -> tuple[int, float]:
    """Count vertices outside the double-walled male skin mesh (FJ2810).

    FJ2810 has both outer and inner skin surfaces, so an interior point hits the
    skin shell >= 2 times along +Z (anterior) and >= 2 times along -Z (posterior).
    """
    verts = [Vector(p) for p in skin_pos]
    polys = [tuple(int(i) for i in t) for t in skin_tri]
    bvh = BVHTree.FromPolygons(verts, polys)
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
        front = count_hits(origin, dirs[0])
        behind = count_hits(origin, dirs[1])
        if not (front >= 2 and behind >= 2):
            loc, _norm, _idx, dist = bvh.find_nearest(origin)
            outside_dists.append(float(dist) * 1000.0 if dist is not None else 0.0)
    return len(outside_dists), (max(outside_dists) if outside_dists else 0.0)


def main():
    atlas = json.loads(ATLAS_PATH.read_text())
    chunk_bufs = [(MODELS_DIR / Path(c["url"]).name).read_bytes() for c in atlas["chunks"]]

    depsgraph = bpy.context.evaluated_depsgraph_get()

    # 1. Compute landmark alignment (compare rigid s=1 vs similarity)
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

    print(f"=== Landmark alignment ({len(LANDMARKS)} thoracic landmarks) ===")
    print(f"  Rigid (s=1.0000):      RMS = {rms_rig:.2f} mm, max = {err_rig.max():.2f} mm")
    print(f"  Similarity (s={s_sim:.4f}): RMS = {rms_sim:.2f} mm, max = {err_sim.max():.2f} mm")
    for (za_name, bp_id), er, es in zip(LANDMARKS, err_rig, err_sim):
        print(f"    {za_name:24s} -> {bp_id}: rigid={er:5.2f} mm  sim={es:5.2f} mm")

    # Use similarity if it meaningfully improves fit (Z-Anatomy thoracic cage is ~4-5% wider than BP3D)
    use_sim = rms_sim < rms_rig * 0.85
    scale, R, t = (s_sim, R_sim, t_sim) if use_sim else (s_rig, R_rig, t_rig)
    print(f"Selected transform: {'similarity' if use_sim else 'rigid'} (scale={scale:.5f}, RMS={(rms_sim if use_sim else rms_rig):.2f} mm)")

    # 2. Load male skin for containment check
    skin_pos, skin_tri = read_bp3d_mesh(atlas, chunk_bufs, "FJ2810")

    # 3. Evaluate all targets and pack binary buffer
    buf = bytearray()
    new_parts = []
    new_concepts = []
    total_tris = 0
    total_source_tris = 0
    total_outside_skin = 0

    print("\n=== Evaluating & packing Z-Anatomy thoracic structures ===")
    for za_name, part_id, display_name, system, max_tris in TARGETS:
        obj = bpy.data.objects.get(za_name)
        if obj is None:
            raise RuntimeError(f"Target missing in Startup.blend: {za_name}")

        pos_f32, norm_i16, tri_u32, src_tris = evaluate_target(obj, max_tris, scale, R, t)
        stats = audit_mesh_stats(pos_f32.astype(np.float64), tri_u32)
        out_n, out_max_mm = check_skin_containment(skin_pos, skin_tri, pos_f32.astype(np.float64))
        total_outside_skin += out_n

        print(
            f"  {part_id:32s} V={len(pos_f32):5d} T={stats['tris']:5d} (src {src_tris:6d}) "
            f"bnd={stats['bnd']:2d} nm={stats['nm']:2d} flip={stats['flip']:2d} degen={stats['degen']:2d} "
            f"inv={int(stats['inverted'])} outSkin={out_n} ({out_max_mm:.1f}mm)"
        )
        if stats["bnd"] > 0 or stats["nm"] > 0 or stats["flip"] > 0 or stats["degen"] > 0 or stats["inverted"]:
            print(f"    WARNING: topology issue on {part_id}: {stats}")

        # 4-byte align positions
        while len(buf) % 4 != 0:
            buf.append(0)
        pos_off = len(buf)
        buf.extend(pos_f32.tobytes())

        # 2-byte align normals (already 4-byte aligned after f32)
        norm_off = len(buf)
        buf.extend(norm_i16.tobytes())

        # 4-byte align indices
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
                "chunk": -1,  # filled after chunk index is known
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

    # 4. Write separate CC BY-SA 4.0 binary chunk
    raw_bytes = bytes(buf)
    gz_bytes = gzip.compress(raw_bytes, compresslevel=9, mtime=0)
    (MODELS_DIR / CHUNK_FILENAME).write_bytes(raw_bytes)
    (MODELS_DIR / (CHUNK_FILENAME + ".gz")).write_bytes(gz_bytes)
    print(f"\nWrote {CHUNK_FILENAME}: {len(raw_bytes):,} B raw, {len(gz_bytes):,} B gzipped ({len(gz_bytes)/1024:.1f} KB)")
    print(f"Total outside male skin (FJ2810): {total_outside_skin} vertices")

    # 5. Idempotently update atlas.json
    prev_za_tris = sum(p["indexCount"] // 3 for p in atlas["parts"] if p["id"].startswith("ZA:"))
    atlas["parts"] = [p for p in atlas["parts"] if not p["id"].startswith("ZA:")]
    atlas["concepts"] = [c for c in atlas["concepts"] if not c["id"].startswith("ZA:")]

    # Find or append chunk entry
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
    atlas["triangles"] = int(atlas["triangles"]) - prev_za_tris + total_tris

    ATLAS_PATH.write_text(json.dumps(atlas, ensure_ascii=False, separators=(",", ":")))
    print(f"Updated {ATLAS_PATH.name}: {len(atlas['parts'])} parts, {len(atlas['concepts'])} concepts, {atlas['triangles']:,} triangles")


if __name__ == "__main__":
    main()
