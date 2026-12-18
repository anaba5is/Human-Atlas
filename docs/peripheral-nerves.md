# BodyParts3D 4.3 peripheral nerves

The main male reference contains 59 additional named meshes. They are selectable in the nervous system, searchable by original FJ identifier and excluded by **Native only**. They add 77,290 triangles. No existing structure or lesson ID changed.

| Regional view | New meshes | Practice |
| --- | ---: | --- |
| [Cranial nerves III, VI and VIII](https://anaba5is.github.io/anatomy-studio/?body=male&region=cranial-nerve-trunks) | 6 | Compare the paired trunks with the brainstem and lateral rectus muscles. |
| [Face and jaw](https://anaba5is.github.io/anatomy-studio/?body=male&region=facial-sensation) | 32 | Hide the mandible to trace the inferior alveolar nerves. Compare them with the lingual nerves. |
| [Left cervical and shoulder nerves](https://anaba5is.github.io/anatomy-studio/?body=male&region=cervical-nerves) | 16 | Find C1 through C8, T1 and T2, both roots of the left ansa cervicalis and selected branches to the neck and shoulder. |
| [Left forearm and hand](https://anaba5is.github.io/anatomy-studio/?body=male&region=hand-nerves) | 5 | Compare the proximal anterior interosseous segment with the four palmar digital branches. |

## Interpretation

Some neighboring Z-Anatomy structures show a whole nerve tree where BodyParts3D labels one branch. Independently sourced surfaces can overlap or have gaps. The four views isolate the named branches from those broader trees. The anterior interosseous segment ends before pronator quadratus. The neck, shoulder and hand additions are left-sided. No right-sided copies were synthesized. The ten thoracic checklist gaps remain open.

## Reproduction and checks

From the repository root run `uv run scripts/import-peripheral.py /tmp/bp43`, then `npm test` and `npm run build`. The importer checks [pinned source files](../scripts/bp43-peripheral.json) before packing a separate [licensed layer](../public/ATTRIBUTION.md). The source millimeter coordinates map to atlas millimeters as (x, z + 78.11, −y − 100). All bounding-box extrema for 11 shared bones agree within 0.25 mm. That verifies the coordinate frame only.

Each accepted mesh has a single connected component, consistent winding and a closed surface. Tests check side, skin containment, proximity to selected landmarks, region membership and native-only exclusion. For the four deep V2 and V3 meshes, the anterior–posterior ray test missed a skin boundary. Every vertex passed both the superior–inferior and left–right tests. Several superficial branches that crossed the skin boundary and a trunk that failed the topology audit were omitted. These engineering checks do not establish clinical accuracy.
