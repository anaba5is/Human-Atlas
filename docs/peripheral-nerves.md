# Peripheral nerves in the male atlas

The BodyParts3D 4.3 expansion added 59 named meshes. They are selectable in the nervous system, searchable by original FJ identifier and excluded by **Native only**. They add 77,290 triangles. No existing structure or lesson ID changed.

| Regional view | New meshes | Practice |
| --- | ---: | --- |
| [Cranial nerves III, VI and VIII](https://anaba5is.github.io/anatomy-studio/?body=male&region=cranial-nerve-trunks) | 6 | Compare the paired trunks with the brainstem and lateral rectus muscles. |
| [Face and jaw](https://anaba5is.github.io/anatomy-studio/?body=male&region=facial-sensation) | 32 | Hide the mandible to trace the inferior alveolar nerves. Compare them with the lingual nerves. |
| [Left cervical and shoulder nerves](https://anaba5is.github.io/anatomy-studio/?body=male&region=cervical-nerves) | 16 | Find C1 through C8, T1 and T2, both roots of the left ansa cervicalis and selected branches to the neck and shoulder. |
| [Left forearm and hand](https://anaba5is.github.io/anatomy-studio/?body=male&region=hand-nerves) | 5 | Compare the proximal anterior interosseous segment with the four palmar digital branches. |

## Right-sided sources

[Right shoulder](https://anaba5is.github.io/anatomy-studio/?body=male&region=right-shoulder-nerves) adds seven individually selectable Z-Anatomy branches in the male atlas. [Right forearm and hand](https://anaba5is.github.io/anatomy-studio/?body=male&region=right-hand-nerves) separates the anterior interosseous nerve and four digital groups from the previously combined median nerve. The thumb, index and middle groups each have two paths. The ring finger has one. The original median nerve ID remains selectable. Rebuild with [the Z-Anatomy importer](../scripts/import-zanatomy-nerves.py) and [HD exporter](../scripts/build-hd-lod.py).

The [4.3 concept map](https://github.com/olivercase/body_parts_3d_api/blob/fd527e6f4daf732fd814314d9257df5877b844bc/metadata/FMA2Obj.txt) lacks counterpart mirrors for the 21 left neck and limb entries. The [multi-version object list](https://github.com/olivercase/body_parts_3d_api/blob/fd527e6f4daf732fd814314d9257df5877b844bc/metadata/obj2FMA.html) names right-side objects including FJ4292 (phrenic), FJ4293 (C7) and FJ4396–4402 (C1–C6 and C8). Requesting the listed right IDs in the public export yielded an empty archive. Adding FJ4157 returned just that left-side control. Names alone do not verify geometry.

The [right cervical diagram](https://anaba5is.github.io/anatomy-studio/?body=male&region=guide-right-neck) is an optional reflection of C1–C8, T1–T2, the great auricular and supraclavicular nerves and two ansa cervicalis roots. Reproduce with `node scripts/mirror-neck.mjs` after importing the left meshes. This illustration does not establish right-sided variations and never enters normal nervous-system views or study packs.

## Interpretation

Some neighboring Z-Anatomy structures show a whole nerve tree where BodyParts3D labels one branch. Independently sourced surfaces can overlap or have gaps. The left anterior interosseous segment ends before pronator quadratus. The right segment reaches the vicinity of that muscle. Check the inspector for source differences. Seven thoracic checklist items still have no dedicated main-model geometry.

## Reproduction and checks

From the repository root run `uv run scripts/import-peripheral.py /tmp/bp43`, then `npm test` and `npm run build`. The importer checks [pinned source files](../scripts/bp43-peripheral.json) before packing a separate [licensed layer](../public/ATTRIBUTION.md). The source millimeter coordinates map to atlas millimeters as (x, z + 78.11, −y − 100). All bounding-box extrema for 11 shared bones agree within 0.25 mm. That verifies the coordinate frame only.

Each accepted BodyParts3D 4.3 peripheral mesh has a single connected component, consistent winding and a closed surface. Tests check side, skin containment, proximity to selected landmarks, region membership and native-only exclusion. For the four deep V2 and V3 meshes, the anterior–posterior ray test missed a skin boundary. Every vertex passed both the superior–inferior and left–right tests. Several superficial branches that crossed the skin boundary and a trunk that failed the topology audit were omitted. These engineering checks do not establish clinical accuracy.
