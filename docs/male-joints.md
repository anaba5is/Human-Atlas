# Male knee registration and Z-Anatomy inventory

The full male viewer adds seven selectable tissues per side from [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy). Search for **right ACL**, **left MCL**, **left knee menisci** or **right knee ligaments and menisci**. The female practical and its saved IDs remain unchanged.

| Right knee | Left knee |
| --- | --- |
| ![Right knee with translucent femur](review-plates/knee-r.png) | ![Left knee with translucent femur](review-plates/knee-l.png) |

The teal anterior and rust posterior cruciates cross between the condyles. The gold fibular collateral ligament is lateral. The two purple tibial collateral layers are medial. The menisci appear blue. The renderer hides the patella and makes the femur translucent. The images and adapted joint geometry are [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Registration and limits

Each side uses its own donor objects. Four landmarks locate the distal femur, proximal tibia, fibular head region and patella. A similarity fit balances those centers with local surface correspondences. The maximum landmark residual was approximately 5 mm. Smooth adjustments in millimeters keep tissues outside the reference bones while preserving face orientation. The superficial medial sheet has an additional medial offset near its distal end. The deep sheet has two source components. Small gaps at insertions are possible. This composite is for spatial study, with no independent anatomical review or validated joint kinematics.

All 6,200 vertices passed the reference skin check. Blender checked each knee tissue against the other six and against four bones, with no triangle intersections across 49 distinct pairs per side. That test does not check every neighboring muscle, vessel or nerve. A repeat export reproduced the two binary files and manifest byte for byte.

## Source inventory

The inventory scans object names in the local Startup.blend with auto-execution disabled. The script records object type, base vertex count and modifiers. A two-vertex annotation does not qualify as tissue. The findings concern this release only.

| Region | Findings and disposition |
| --- | --- |
| Knee | Both cruciates, both menisci, the fibular collateral ligament and two tibial collateral layers imported bilaterally. The patellar ligament objects with e/o suffixes are separate attachment surfaces with no continuous span. |
| Cord and canals | White matter, anterior horn and posterior horn use mirror, array and curve modifiers. Cauda equina is a mirrored curve. Evaluate the generated geometry along the vertebral canal before importing. |
| Dural venous sinuses | Superior and inferior sagittal, straight, transverse, sigmoid, cavernous, intercavernous, occipital and petrosal candidates require cranial registration. |
| Thorax and neck | Phrenic matches are vessels. No named phrenic, recurrent laryngeal or splanchnic nerve geometry was found. Cervical nerves and cervical plexus matches are two-vertex labels. |
| Shoulder | Left dorsal scapular, subscapular, thoracodorsal and pectoral curves are present. Check continuity and overlap with existing plexus data first. |
| Face and ear | Facial muscle objects, accessory parotid tissue, malleus, incus, stapes, tympanic membrane, cochlea and vestibule are candidates. Exclude attachment labels and brainstem nuclei. |
| Perineum | Bilateral pudendal nerve curves, external anal sphincter meshes and levator ani components need pelvic landmark checks. |

## Reproduction

Run from the repository root with Blender, uv and Node installed. The app assembles the isolated joint manifest during dev staging and production build. The inventory file stays outside the repository.

```sh
scene=/tmp/z-anatomy/extracted/Z-Anatomy/Startup.blend
blender -b --factory-startup --disable-autoexec "$scene" --python-exit-code 1 --python scripts/import-zanatomy-inventory.py -- /tmp/inventory.json
blender -b --factory-startup --disable-autoexec "$scene" --python-exit-code 1 --python scripts/import-zanatomy-knee-source.py -- /tmp/knees.npz
uv run scripts/import-zanatomy-joints.py /tmp/knees.npz
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/validate-knee-surfaces.py
npm test && npm run build
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/validate-knee-surfaces.py -- --built
node scripts/render-thorax-review.mjs --knees --reconstructions
```
