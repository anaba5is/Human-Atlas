"""Extract evaluated Z-Anatomy CNS anatomy and registration landmarks.
blender -b --factory-startup --disable-autoexec Startup.blend --python-exit-code 1 --python scripts/import-zanatomy-cns-source.py -- /tmp/cns.npz
"""

import sys

import bpy
import numpy as np

names = [
    "Frontal bone",
    "Occipital bone",
    "Sphenoid bone",
    "Sacrum",
    "White matter of spinal cord",
    "Anterior horn of spinal cord",
    "Posterior horn of spinal cord",
    "Cauda equina",
    "Superior sagittal sinus",
    "Inferior sagittal sinus",
    "Straight sinus",
    "Anterior intercavernous sinus",
    "Posterior intercavernous sinus",
    "Occipital sinus",
]
for side in (".l", ".r"):
    names += [
        k + side
        for k in (
            "Temporal bone",
            "Parietal bone",
            "Cavernous sinus",
            "Superior petrosal sinus",
            "Inferior petrosal sinus",
            "Sigmoid sinus",
            "Transverse sinus",
        )
    ]
for region, levels in (("C", range(3, 8)), ("T", range(1, 13)), ("L", range(1, 6))):
    names += ["Vertebra " + region + str(i) for i in levels]

arrays = {}
for name in names:
    obj = bpy.data.objects[name]
    copy = obj.copy()
    copy.data = obj.data.copy()
    bpy.context.collection.objects.link(copy)
    if copy.type == "CURVE":
        copy.data.use_fill_caps = True
        copy.data.bevel_resolution = 2
        copy.data.resolution_u = 5
    for m in copy.modifiers:
        m.show_viewport = True
        if m.type == "SUBSURF":
            m.levels = 1
    dg = bpy.context.evaluated_depsgraph_get()
    ev = copy.evaluated_get(dg)
    me = ev.to_mesh()
    me.calc_loop_triangles()
    v = np.array([ev.matrix_world @ p.co for p in me.vertices], dtype=float)
    f = np.array([t.vertices[:] for t in me.loop_triangles], dtype=np.uint32)
    arrays[name] = v[:, [0, 2, 1]] * [1000, 1000, -1000]
    arrays[name + "-f"] = f
    ev.to_mesh_clear()
    bpy.data.objects.remove(copy, do_unlink=True)
np.savez(sys.argv[sys.argv.index("--") + 1], **arrays)
