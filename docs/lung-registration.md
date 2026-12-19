# Left basal lung registration check

Run `node scripts/validate-lung-registration.mjs` from the repository root. The check assembles the male reference, including the phrenic fitting overlays, from the shipped model assets. It measures the left anterior and medial basal bronchial trees against all fitted lung segments, using the same sampling and assignment as `scripts/audit-anatomy.mjs`.

For each tree, every second vertex of each component is tested against the 2 mm voxel flood fill of the combined lung surface. Among all fitted lung meshes, the highest generalized winding number above 0.05 assigns a segment. A vertex counts toward named-segment agreement only if it also falls within the lung voxel fill. These open segment shells omit shared walls; this is a reproducible proxy, not proof of anatomical correctness. The airways and lung come from different donors.

| Tree | Samples | Named segment baseline | Whole lung baseline |
| --- | ---: | ---: | ---: |
| Left anterior basal | 219 | 156/219 (71.23%) | 219/219 (100.00%) |
| Left medial basal | 141 | 102/141 (72.34%) | 138/141 (97.87%) |

Baselines are measured from the assembled assets at `b25485c`. The check fails if either ratio for either tree falls more than 0.5 percentage points below its baseline, the same tolerance used by the audit regression gate. This allows roughly one sampled vertex of movement for these trees; sample counts can change with geometry, so the check compares ratios rather than requiring fixed counts. A passing result preserves the existing fit; it does not certify it as adequate.

For isolated experiments, `--fixture /path/to/file.json` replaces selected lung geometry in memory. The JSON object maps part IDs to objects with flat `pos` arrays in atlas metres and flat triangle-index `idx` arrays. It does not write model assets. A negative control made by reapplying `fit_basal_seam` to the already fitted assembled segments changed anterior agreement to 151/219 (68.95%) and medial agreement to 100/141 (70.92%); the check failed both while whole-lung containment remained unchanged. This is a regression fixture, not an improved anatomical fit.

This check does not evaluate pleural protrusion, clearance against other tissues, segment topology, airway centerlines or medical validity. Changes to fitting require those separate reviews and checks.
