"""Recompute with Blender --background Startup.blend --disable-autoexec --python scripts/extract-foot-landmarks.py.
Uses Z-Anatomy CC BY-SA 4.0 and the thoracic frame from import-zanatomy-nerves.py.
Run from the project root. No scene data is saved.
"""

import bpy, runpy, numpy as np, json
from pathlib import Path

z = runpy.run_path("scripts/import-zanatomy-nerves.py")
for n in ("Oesophagus", "Oesophagus-profile"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)
a = json.loads(z["ATLAS_PATH"].read_text())
bs = [(z["MODELS_DIR"] / Path(c["url"]).name).read_bytes() for c in a["chunks"]]
deps = bpy.context.evaluated_depsgraph_get()
src = []
dst = []
for name, id in z["LANDMARKS"]:
    src.append(z["object_bbox_center"](bpy.data.objects[name], deps))
    q, _ = z["read_bp3d_mesh"](a, bs, id)
    dst.append(0.5 * (q.min(axis=0) + q.max(axis=0)))
fit = z["fit_umeyama"](np.array(src), np.array(dst), allow_scale=True)
ordinals = ["first", "second", "third", "fourth", "fifth"]
names = (
    [
        "Talus",
        "Calcaneus",
        "Cuboid bone",
        "Navicular bone",
        "Medial cuneiform bone",
        "Intermediate cuneiform bone",
        "Lateral cuneiform bone",
    ]
    + [n.title() + " metatarsal bone" for n in ordinals]
    + [
        p + " phalanx of " + n + " finger of foot"
        for p in ["Proximal", "Middle", "Distal"]
        for n in ordinals
        if p != "Middle" or n != "first"
    ]
)
left = [
    3280,
    3256,
    3258,
    3307,
    3271,
    3264,
    3267,
    3241,
    3244,
    3247,
    3250,
    3253,
    3329,
    3328,
    3311,
    3312,
    3315,
    3293,
    3294,
    3295,
    3298,
    3182,
    3179,
    3180,
    3181,
    3185,
]
right = [
    3385,
    3360,
    3364,
    3308,
    3377,
    3370,
    3373,
    3351,
    3353,
    3355,
    3357,
    3359,
    3310,
    3319,
    3320,
    3321,
    3324,
    3300,
    3301,
    3302,
    3305,
    3192,
    3189,
    3190,
    3191,
    3195,
]
res = {}
for side, ids in [("l", left), ("r", right)]:
    src = []
    dst = []
    for name, bp in zip(names, ids):
        x = z["object_bbox_center"](bpy.data.objects[name + "." + side], deps)
        v, _ = z["read_bp3d_mesh"](a, bs, "FJ" + str(bp))
        src.append(fit[0] * (x @ fit[1].T) + fit[2])
        dst.append(0.5 * (v.min(0) + v.max(0)))
    src = np.array(src)
    dst = np.array(dst)
    s, R, t = z["fit_umeyama"](src, dst, allow_scale=True)

    res[side] = {
        "matrix": np.column_stack((s * R, t)).tolist(),
        "landmarks": {"FJ" + str(k): p.tolist() for k, p in zip(ids, src)},
    }
Path("scripts/foot-landmarks.json").write_text(json.dumps(res, indent=2) + "\n")
