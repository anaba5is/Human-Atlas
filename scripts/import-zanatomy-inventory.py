"""Run with Blender in background mode, with auto-execution disabled, on Startup.blend."""

import bpy
import json
import re
import sys
from pathlib import Path

patterns = {
    "knee": r"cruciate|menisc|collateral ligament|patellar ligament|ligament of patella|patella|^(femur|tibia|fibula)\b",
    "cord": r"spinal cord|cauda equina|filum terminale|conus medullaris",
    "sinuses": r"sinus|sinuses",
    "thoracic": r"phrenic|recurrent laryngeal|splanchnic",
    "cervical": r"cervical nerve|cervical plexus|ansa cervicalis|occipital nerve|auricular nerve|supraclavicular nerve",
    "shoulder": r"\baxillary nerve|suprascapular nerve|subscapular nerve|thoracodorsal nerve|pectoral nerve|long thoracic nerve|dorsal scapular nerve",
    "face": r"parotid|orbicularis|buccinator|zygomaticus|frontalis|risorius|nasalis|mentalis|procerus|corrugator|labii|anguli oris|platysma",
    "ear": r"ossicle|malleus|incus|stapes|cochle|semicircular|tympani|tympanum|labyrinth|stapedius|utricle|saccule|vestibule|auditory tube",
    "perineum": r"pudendal|perine|ischiocavernosus|bulbospongiosus|anal sphincter|urethral sphincter|levator ani",
}


def inventory():
    rows = {}
    for group, pattern in patterns.items():
        rows[group] = [
            dict(
                name=o.name,
                kind=o.type,
                vertices=len(o.data.vertices) if o.type == "MESH" else None,
                modifiers=[m.type for m in o.modifiers],
            )
            for o in bpy.data.objects
            if o.type in {"MESH", "CURVE"} and re.search(pattern, o.name, re.I)
        ]
    return rows


if __name__ == "__main__":
    output = Path(sys.argv[sys.argv.index("--") + 1])
    output.write_text(json.dumps(inventory(), indent=2) + "\n")
