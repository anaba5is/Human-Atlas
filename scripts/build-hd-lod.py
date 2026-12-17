"""Build optional on-demand high-detail (HD) isolated-structure meshes from
Z-Anatomy (CC BY-SA 4.0) into public/models/hd/.

Usage:
    /opt/homebrew/bin/blender --background /tmp/z-anatomy/extracted/Z-Anatomy/Startup.blend \\
        --python scripts/build-hd-lod.py

This script reads public/models/atlas.json (without modifying it) to compute the
exact same landmark similarity transforms used by:
  - scripts/import-zanatomy-thorax.py and scripts/import-zanatomy-nerves.py (10-LM)
  - scripts/import-zanatomy-abdomen.py (20-LM)

Each HD mesh aligns 1:1 with its base whole-body mesh with zero shift, and is
packed into its own gzip-compressed binary file in public/models/hd/<safe-id>.bin.gz
plus public/models/hd/index.json. None of these files are fetched until the user
isolates a matching structure in the viewer.
"""

from __future__ import annotations

import gzip
import importlib.util
import json
import re
from pathlib import Path

import bmesh
import bpy
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "public" / "models"
ATLAS_PATH = MODELS_DIR / "atlas.json"
HD_DIR = MODELS_DIR / "hd"

# Curated high-impact isolated structures (45 total) where Startup.blend holds
# substantially higher anatomical resolution than the whole-body base chunk.
# Format: (part_id, group, max_tris)
#   group: "thorax" (10-LM), "nerves" (10-LM), "abdomen" (20-LM)
#   max_tris: 0 means un-decimated (curves evaluated at res_u=4, bevel=2);
#             >0 sets a generous HD cap only for ultra-dense sculpt meshes.
HD_TARGETS: list[tuple[str, str, int]] = [
    # Thoracic membranes & nerves (7)
    ("ZA:pleura", "thorax", 16000),
    ("ZA:vagus-l", "thorax", 0),
    ("ZA:vagus-r", "thorax", 10000),
    ("ZA:sympathetic-trunk-l", "thorax", 0),
    ("ZA:sympathetic-trunk-r", "thorax", 0),
    ("ZA:intercostal-nerves-l", "thorax", 10000),
    ("ZA:intercostal-nerves-r", "thorax", 10000),
    # Peripheral & cranial nerves (26)
    ("ZA:nerve-brachial-plexus-l", "nerves", 0),
    ("ZA:nerve-brachial-plexus-r", "nerves", 0),
    ("ZA:nerve-median-l", "nerves", 8000),
    ("ZA:nerve-median-r", "nerves", 8000),
    ("ZA:nerve-ulnar-l", "nerves", 8000),
    ("ZA:nerve-ulnar-r", "nerves", 8000),
    ("ZA:nerve-radial-l", "nerves", 9000),
    ("ZA:nerve-radial-r", "nerves", 9000),
    ("ZA:nerve-axillary-r", "nerves", 0),
    ("ZA:nerve-musculocutaneous-r", "nerves", 0),
    ("ZA:nerve-suprascapular-r", "nerves", 0),
    ("ZA:nerve-long-thoracic-r", "nerves", 0),
    ("ZA:nerve-sciatic-l", "nerves", 0),
    ("ZA:nerve-sciatic-r", "nerves", 0),
    ("ZA:nerve-femoral-l", "nerves", 0),
    ("ZA:nerve-femoral-r", "nerves", 0),
    ("ZA:nerve-obturator-r", "nerves", 0),
    ("ZA:nerve-tibial-r", "nerves", 9000),
    ("ZA:nerve-common-fibular-r", "nerves", 0),
    ("ZA:nerve-deep-fibular-r", "nerves", 0),
    ("ZA:nerve-superficial-fibular-r", "nerves", 0),
    ("ZA:nerve-trigeminal-r", "nerves", 11000),
    ("ZA:nerve-facial-r", "nerves", 9000),
    ("ZA:nerve-glossopharyngeal-r", "nerves", 0),
    ("ZA:nerve-accessory-r", "nerves", 0),
    ("ZA:nerve-hypoglossal-r", "nerves", 0),
    # Abdominal wall & peritoneum (12)
    ("ZA:abd-rectus-abdominis-l", "abdomen", 10000),
    ("ZA:abd-rectus-abdominis-r", "abdomen", 10000),
    ("ZA:abd-internal-oblique-l", "abdomen", 10000),
    ("ZA:abd-internal-oblique-r", "abdomen", 10000),
    ("ZA:abd-transversus-abdominis-l", "abdomen", 10000),
    ("ZA:abd-transversus-abdominis-r", "abdomen", 10000),
    ("ZA:abd-inguinal-ligament-l", "abdomen", 0),
    ("ZA:abd-inguinal-ligament-r", "abdomen", 0),
    ("ZA:abd-linea-alba", "abdomen", 0),
    ("ZA:abd-greater-omentum", "abdomen", 12000),
    ("ZA:abd-lesser-omentum", "abdomen", 0),
    ("ZA:abd-mesocolon", "abdomen", 10000),
]


def load_module(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Could not load module: {path}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def safe_slug(part_id: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", part_id.lower()).strip("-")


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


def fit_umeyama(src: np.ndarray, dst: np.ndarray) -> tuple[float, np.ndarray, np.ndarray]:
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
    var_s = np.sum(X ** 2) / len(src)
    scale = float(np.trace(np.diag(S) @ D) / var_s)
    t = mu_d - scale * (R @ mu_s)
    return scale, R, t


def compute_transform(
    atlas: dict,
    chunk_bufs: list[bytes],
    landmarks: list[tuple[str, str]],
    depsgraph: bpy.types.Depsgraph,
) -> tuple[float, np.ndarray, np.ndarray, float]:
    src_pts = []
    dst_pts = []
    for za_name, bp_id in landmarks:
        obj = bpy.data.objects.get(za_name)
        if obj is None:
            raise RuntimeError(f"Landmark missing in Startup.blend: {za_name}")
        src_pts.append(object_bbox_center(obj, depsgraph))
        bp_pos, _ = read_bp3d_mesh(atlas, chunk_bufs, bp_id)
        dst_pts.append(0.5 * (bp_pos.min(axis=0) + bp_pos.max(axis=0)))
    src_arr = np.array(src_pts, dtype=np.float64)
    dst_arr = np.array(dst_pts, dtype=np.float64)
    scale, R, t = fit_umeyama(src_arr, dst_arr)
    err = np.linalg.norm((scale * (src_arr @ R.T) + t) - dst_arr, axis=1) * 1000.0
    rms = float(np.sqrt(np.mean(err ** 2)))
    return scale, R, t, rms


def clean_bmesh_to_bp3d(
    bm: bmesh.types.BMesh,
    scale: float,
    R: np.ndarray,
    t: np.ndarray,
) -> tuple[np.ndarray, np.ndarray]:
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

    # Ensure positive signed volume on closed shells
    v0, v1, v2 = pos64[tri[:, 0]], pos64[tri[:, 1]], pos64[tri[:, 2]]
    vol = float(np.sum(np.einsum("ij,ij->i", v0, np.cross(v1 - v0, v2 - v0))) / 6.0)
    if vol < 0:
        tri = tri[:, [0, 2, 1]].copy()

    return pos_f32, tri


def evaluate_hd_object(
    obj: bpy.types.Object,
    target_tris: int,
    scale: float,
    R: np.ndarray,
    t: np.ndarray,
) -> tuple[np.ndarray, np.ndarray, int]:
    """Evaluate a single Z-Anatomy MESH or CURVE at high detail."""
    dup = obj.copy()
    dup.data = obj.data.copy()
    bpy.context.collection.objects.link(dup)

    depsgraph = bpy.context.evaluated_depsgraph_get()
    ev = dup.evaluated_get(depsgraph)
    me_raw = ev.to_mesh()
    source_tris = sum(max(0, len(p.vertices) - 2) for p in me_raw.polygons)
    ev.to_mesh_clear()

    if dup.type == "CURVE":
        # Preserve smooth circular cross-sections and faithful spline curvature.
        # Compact native curves (< 10k source tris) keep higher curve resolution.
        dup.data.use_fill_caps = True
        if target_tris == 0 and source_tris <= 10000:
            dup.data.resolution_u = min(dup.data.resolution_u, 6)
            dup.data.bevel_resolution = min(dup.data.bevel_resolution, 3)
        else:
            dup.data.resolution_u = min(dup.data.resolution_u, 4)
            dup.data.bevel_resolution = min(dup.data.bevel_resolution, 2)
        depsgraph = bpy.context.evaluated_depsgraph_get()
        ev = dup.evaluated_get(depsgraph)
        me_eval = ev.to_mesh()
        cur_tris = sum(max(0, len(p.vertices) - 2) for p in me_eval.polygons)
        ev.to_mesh_clear()

        if target_tris > 0 and cur_tris > target_tris:
            # Lower spline resolution slightly before resorting to decimation
            dup.data.resolution_u = min(dup.data.resolution_u, 3)
            depsgraph = bpy.context.evaluated_depsgraph_get()
            ev = dup.evaluated_get(depsgraph)
            me_baked = bpy.data.meshes.new_from_object(ev)
            ev.to_mesh_clear()
            baked_tris = sum(max(0, len(p.vertices) - 2) for p in me_baked.polygons)
            bpy.data.objects.remove(dup, do_unlink=True)
            dup = bpy.data.objects.new("HdCurveBaked", me_baked)
            dup.matrix_world = obj.matrix_world.copy()
            bpy.context.collection.objects.link(dup)
            if baked_tris > target_tris:
                mod = dup.modifiers.new(name="HdDecimate", type="DECIMATE")
                mod.decimate_type = "COLLAPSE"
                mod.ratio = max(0.15, min(1.0, target_tris / float(baked_tris)))
                mod.use_collapse_triangulate = True
            depsgraph = bpy.context.evaluated_depsgraph_get()
    else:
        # MESH: if subsurf pushes count far above target_tris, step down subsurf gently
        if target_tris > 0 and source_tris > target_tris:
            for mod in dup.modifiers:
                if mod.type == "SUBSURF" and mod.levels > 1:
                    mod.levels = 1
                    mod.render_levels = 1
            depsgraph = bpy.context.evaluated_depsgraph_get()
            ev = dup.evaluated_get(depsgraph)
            me_sub = ev.to_mesh()
            sub_tris = sum(max(0, len(p.vertices) - 2) for p in me_sub.polygons)
            ev.to_mesh_clear()
            if sub_tris > target_tris:
                mod = dup.modifiers.new(name="HdDecimate", type="DECIMATE")
                mod.decimate_type = "COLLAPSE"
                mod.ratio = max(0.15, min(1.0, target_tris / float(sub_tris)))
                mod.use_collapse_triangulate = True
                depsgraph = bpy.context.evaluated_depsgraph_get()

    ev = dup.evaluated_get(depsgraph)
    me = ev.to_mesh()
    bm = bmesh.new()
    bm.from_mesh(me)
    ev.to_mesh_clear()
    bm.transform(dup.matrix_world)
    bpy.data.objects.remove(dup, do_unlink=True)

    pos_f32, tri = clean_bmesh_to_bp3d(bm, scale, R, t)
    bm.free()
    return pos_f32, tri, source_tris


def evaluate_hd_target(
    obj_names: list[str],
    max_tris: int,
    scale: float,
    R: np.ndarray,
    t: np.ndarray,
) -> tuple[np.ndarray, np.ndarray, np.ndarray, int]:
    """Evaluate one or more Z-Anatomy objects into one packed HD Y-up mesh."""
    depsgraph = bpy.context.evaluated_depsgraph_get()
    raw_counts: list[int] = []
    objs: list[bpy.types.Object] = []
    for name in obj_names:
        obj = bpy.data.objects.get(name)
        if obj is None:
            raise RuntimeError(f"Missing object in Startup.blend: {name}")
        objs.append(obj)
        ev = obj.evaluated_get(depsgraph)
        me = ev.to_mesh()
        raw_counts.append(sum(max(0, len(p.vertices) - 2) for p in me.polygons))
        ev.to_mesh_clear()

    total_raw = sum(raw_counts)
    all_pos: list[np.ndarray] = []
    all_tri: list[np.ndarray] = []
    v_offset = 0
    for obj, raw_c in zip(objs, raw_counts):
        if max_tris > 0 and total_raw > 0:
            sub_budget = max(256, int(round(max_tris * (raw_c / float(total_raw)))))
        else:
            sub_budget = 0
        pos_f32, tri, _ = evaluate_hd_object(obj, sub_budget, scale, R, t)
        all_pos.append(pos_f32)
        all_tri.append(tri + v_offset)
        v_offset += len(pos_f32)

    pos_f32 = np.concatenate(all_pos, axis=0).astype("<f4")
    tri_u32 = np.concatenate(all_tri, axis=0).astype(np.uint32)

    # Smooth area-weighted vertex normals
    pos64 = pos_f32.astype(np.float64)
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

    return pos_f32, norm_i16, tri_u32, total_raw


def pack_hd_buffer(
    pos_f32: np.ndarray,
    norm_i16: np.ndarray,
    tri_u32: np.ndarray,
) -> tuple[bytes, dict]:
    buf = bytearray()
    pos_off = 0
    buf.extend(pos_f32.astype("<f4").tobytes())

    norm_off = len(buf)
    buf.extend(norm_i16.astype("<i2").tobytes())

    while len(buf) % 4 != 0:
        buf.append(0)
    idx_off = len(buf)
    use_u16 = len(pos_f32) <= 65535
    if use_u16:
        buf.extend(tri_u32.astype("<u2").tobytes())
        index_type = "u16"
    else:
        buf.extend(tri_u32.astype("<u4").tobytes())
        index_type = "u32"

    meta = {
        "positions": pos_off,
        "normals": norm_off,
        "indices": idx_off,
        "indexType": index_type,
        "bytes": len(buf),
    }
    return bytes(buf), meta


def main():
    thorax_mod = load_module("thorax", ROOT / "scripts" / "import-zanatomy-thorax.py")
    nerves_mod = load_module("nerves", ROOT / "scripts" / "import-zanatomy-nerves.py")
    abdomen_mod = load_module("abdomen", ROOT / "scripts" / "import-zanatomy-abdomen.py")

    atlas = json.loads(ATLAS_PATH.read_text())
    chunk_bufs = [(MODELS_DIR / Path(c["url"]).name).read_bytes() for c in atlas["chunks"]]
    base_parts = {p["id"]: p for p in atlas["parts"]}

    # Build lookup from part_id -> list of Blender object names
    obj_lookup: dict[str, list[str]] = {}
    for obj_name, pid, _disp, _sys, _max_t in thorax_mod.TARGETS:
        obj_lookup[pid] = [obj_name]
    for pid, _disp, _max_t, names in nerves_mod.TARGETS:
        obj_lookup[pid] = list(names)
    for pid, _disp, _sys, _max_t, names in abdomen_mod.TARGETS:
        obj_lookup[pid] = list(names)

    depsgraph = bpy.context.evaluated_depsgraph_get()
    s10, R10, t10, rms10 = compute_transform(atlas, chunk_bufs, thorax_mod.LANDMARKS, depsgraph)
    s20, R20, t20, rms20 = compute_transform(atlas, chunk_bufs, abdomen_mod.COMBINED_LANDMARKS, depsgraph)
    print(f"10-LM thorax/nerves transform: scale={s10:.5f}, RMS={rms10:.2f} mm")
    print(f"20-LM abdomen transform:       scale={s20:.5f}, RMS={rms20:.2f} mm")

    HD_DIR.mkdir(parents=True, exist_ok=True)
    # Remove any stale .bin.gz files from prior runs
    for old in HD_DIR.glob("*.bin.gz"):
        old.unlink()

    index: dict[str, dict] = {}
    total_raw_bytes = 0
    total_gz_bytes = 0
    total_hd_tris = 0
    total_base_tris = 0

    print("\n=== Building HD isolated-structure buffers ===")
    for part_id, group, max_tris in HD_TARGETS:
        if part_id not in base_parts:
            raise RuntimeError(f"Part ID not found in atlas.json: {part_id}")
        obj_names = obj_lookup[part_id]
        scale, R, t = (s20, R20, t20) if group == "abdomen" else (s10, R10, t10)

        pos_f32, norm_i16, tri_u32, source_tris = evaluate_hd_target(obj_names, max_tris, scale, R, t)
        raw_bytes, layout = pack_hd_buffer(pos_f32, norm_i16, tri_u32)
        gz_bytes = gzip.compress(raw_bytes, compresslevel=9)

        filename = f"{safe_slug(part_id)}.bin.gz"
        (HD_DIR / filename).write_bytes(gz_bytes)

        base_tris = base_parts[part_id]["indexCount"] // 3
        hd_tris = len(tri_u32)
        verts = len(pos_f32)
        ratio = hd_tris / base_tris if base_tris else 0.0

        # Check alignment delta against base mesh bounding box center
        base_bounds = np.array(base_parts[part_id]["bounds"], dtype=np.float64)
        base_ctr = 0.5 * (base_bounds[0] + base_bounds[1])
        hd_ctr = 0.5 * (pos_f32.min(axis=0) + pos_f32.max(axis=0))
        shift_mm = float(np.linalg.norm(hd_ctr - base_ctr) * 1000.0)

        index[part_id] = {
            "file": filename,
            "verts": verts,
            "tris": hd_tris,
            "baseTris": base_tris,
            "sourceTris": source_tris,
            "bytes": layout["bytes"],
            "gzipBytes": len(gz_bytes),
            "positions": layout["positions"],
            "normals": layout["normals"],
            "indices": layout["indices"],
            "indexType": layout["indexType"],
        }
        total_raw_bytes += layout["bytes"]
        total_gz_bytes += len(gz_bytes)
        total_hd_tris += hd_tris
        total_base_tris += base_tris

        print(
            f"  {part_id:32s} base={base_tris:5d} -> hd={hd_tris:6d} ({ratio:4.1f}x, src={source_tris:6d}) "
            f"V={verts:5d} {layout['indexType']} gz={len(gz_bytes)/1024:6.1f} KB shift={shift_mm:.2f} mm"
        )

    index_path = HD_DIR / "index.json"
    index_path.write_text(json.dumps(index, indent=2) + "\n")
    print(
        f"\nDone: {len(index)} HD structures | base={total_base_tris:,} -> hd={total_hd_tris:,} tris "
        f"({total_hd_tris / total_base_tris:.2f}x) | raw={total_raw_bytes/1024/1024:.2f} MB | "
        f"gzip={total_gz_bytes/1024/1024:.2f} MB"
    )


if __name__ == "__main__":
    main()
