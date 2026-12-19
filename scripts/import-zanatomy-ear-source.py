"""Extract evaluated ear tissues, preserving the donor's paired pose.
blender -b --factory-startup --disable-autoexec Startup.blend --python-exit-code 1 --python scripts/import-zanatomy-ear-source.py -- /tmp/ears.npz
"""

import sys

import bpy
import numpy as np

out = {}
deps = bpy.context.evaluated_depsgraph_get()
names = ["Frontal bone", "Occipital bone", "Sphenoid bone"]
for side in "lr":
    names.extend(
        k + "." + side
        for k in (
            "Temporal bone",
            "Parietal bone",
            "Incus",
            "Malleus",
            "Stapes",
            "Cochlea",
            "Tympanic membrane",
            "Vestibule",
        )
    )
for name in names:
    ev = bpy.data.objects[name].evaluated_get(deps)
    me = ev.to_mesh()
    me.calc_loop_triangles()
    out[name] = np.array([ev.matrix_world @ p.co for p in me.vertices])[
        :, [0, 2, 1]
    ] * [1000, 1000, -1000]
    out[name + "-f"] = np.array(
        [t.vertices[:] for t in me.loop_triangles], dtype=np.uint32
    )
    ev.to_mesh_clear()
np.savez(sys.argv[sys.argv.index("--") + 1], **out)
