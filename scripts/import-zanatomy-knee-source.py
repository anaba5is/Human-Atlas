"""Extract world-space knee landmarks and evaluated tissues from Z-Anatomy.
Use Blender with --factory-startup --disable-autoexec and -- /tmp/knees.npz.
"""

from pathlib import Path
import runpy
import sys
import bpy
import numpy as np

helpers = runpy.run_path(str(Path(__file__).with_name("import-zanatomy-nerves.py")))
parts = {
    "femur": "Femur",
    "tibia": "Tibia",
    "fibula": "Fibula",
    "patella": "Patella",
    "acl": "Anterior cruciate ligament",
    "pcl": "Posterior cruciate ligament",
    "lcl": "Fibular collateral ligament",
    "deep-mcl": "Deep part of tibial collateral ligament",
    "superficial-mcl": "Superficial part of tibial collateral ligament",
    "medial-meniscus": "Medial meniscus",
    "lateral-meniscus": "Lateral meniscus",
}


def extract():
    result = {}
    for side in ("l", "r"):
        for key, name in parts.items():
            obj = bpy.data.objects[name + "." + side]
            copy = obj.copy()
            copy.data = obj.data.copy()
            bpy.context.collection.objects.link(copy)
            for mod in copy.modifiers:
                mod.show_viewport = True
                if mod.type == "SUBSURF":
                    mod.levels = 2
            v, f, stats = helpers["eval_blender_obj_to_arrays"](
                copy, 1.0, np.eye(3), np.zeros(3)
            )
            bpy.data.objects.remove(copy, do_unlink=True)
            print(
                "KNEE",
                key,
                side,
                len(v),
                v.min(0).round(4),
                v.max(0).round(4),
                stats["closed"],
                stats["nm"],
            )
            result[key + side] = v
            result[key + side + "-faces"] = f
    return result


np.savez(sys.argv[sys.argv.index("--") + 1], **extract())
