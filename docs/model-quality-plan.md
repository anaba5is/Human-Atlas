# Model quality plan

Anatomy Studio's next development cycle prioritizes anatomical geometry over interface work (roughly 70% geometry and validation, 20% course content, 10% interface). The thorax is the flagship region: each milestone is proven there first, then repeated for the abdomen, pelvis, limbs, and head and neck.

Every milestone is measured by [anatomy-audit.md](anatomy-audit.md). `npm test` runs `node scripts/audit-anatomy.mjs --check`, which fails if a covered structure disappears, broken meshes increase, or the thoracic fit worsens. After an intended model change, run `npm run audit` and commit the new baseline with the model.

## Baseline (audit of commit 9f90826)

| Finding | Measurement |
| --- | --- |
| Thoracic checklist structures missing from both bodies | Parietal and visceral pleura, fibrous pericardium, pericardial sinuses, ligamentum arteriosum, thoracic duct, mediastinal lymph nodes, vagus, recurrent laryngeal, phrenic, intercostal and splanchnic nerves, sympathetic trunk, cardiac plexus |
| Other critical gaps | Brachial and lumbosacral plexuses, limb nerves, rectus abdominis, internal oblique, transversus abdominis |
| Male lung parenchyma | None in BodyParts3D 4.0. The displayed lungs are a HuBMAP donor fitted around BodyParts3D airways |
| Male segmental bronchial trees inside the fitted lung | 90.2%; outside points sit up to 23.5 mm beyond the pleural surface |
| Male segmental bronchial trees inside their named segment | 71.3%; basal and lingular trees are worst (right medial basal 0%, left anterior basal 7.8%) |
| Female geometry from another donor | 262 of 1,226 meshes (181 cross-sex approximations, 81 registered same-sex donors) |
| Female native muscular meshes | 17 |
| Male lymphatic meshes | 3 |
| Meshes with holes | Male 31, female 465 (mostly HRA tongue, palate, breast and bronchial cartilage surfaces) |

## Milestones

| # | Milestone | Exit criterion | Status |
| --- | --- | --- | --- |
| 1 | Coverage, provenance and geometry audit | Audit runs in `npm test`; baseline committed | Done |
| 2 | Provenance tier in the inspector | Every structure shows native, mirrored, registered or approximate | Done |
| 3 | Refit the male lung to its own airways | Segmental trees ≥ 98% inside the lung and ≥ 90% inside the named segment | Done |
| 4 | Thoracic membranes and nerves | Pleura, pericardium, phrenic, vagus, recurrent laryngeal nerves, sympathetic trunk and thoracic duct present in the male body | Blocked on source and license decision |
| 5 | Layered thoracic dissection | Skin → pectorals → ribs and intercostals → parietal pleura → lungs → pericardium → heart and great vessels → posterior mediastinum | After 4 |
| 6 | Regional high-detail geometry | Isolated-structure view loads a higher-resolution source; whole body keeps the current budget | Needs source survey |
| 7 | Paired CT section for the thorax | Slice plane shows the matching axial image with the selected structure highlighted | After 3 |
| 8 | Repeat for abdomen and abdominal wall | Abdominal wall muscles, inguinal canal, peritoneum and lymphatics covered | After 5 |
| 9 | Coherent female musculoskeletal reference | Female muscular coverage from one specimen or an explicitly validated registration | Needs source survey |
| 10 | Independent anatomist review | Written review of the thorax before any claim of anatomical validation | After 5 |

## Milestone notes

**3. Lung refit.** The airways, pulmonary vessels and heart come from one BodyParts3D specimen; the lung surfaces come from another donor in a different breathing state. Fitting the lung to the airways keeps the same-specimen relationships intact. Done via `scripts/refit-male-lungs.py` (smooth per-lung regularized Gaussian RBF deformation driven by volumetric segment centroids and generalized winding-number gradients, with welded-graph displacement smoothing, midline separation, and exact male skin containment). Before -> after measurements in `docs/anatomy-audit.md`: segmental trees inside the lung 90.2% -> 99.6% (outside distance median / p90 / max: 7.3 / 19.1 / 23.5 mm -> 2.9 / 6.2 / 8.5 mm), inside their named segment 71.3% -> 92.3% (right medial basal 0.0% -> 81.8%, left anterior basal 7.8% -> 57.1%, superior lingular 26.1% -> 88.0%, inferior lingular 32.0% -> 73.0%), fitted lung volume 3.99 L -> 4.07 L, skin containment 0 vertices outside skin (0.000 mm), and zero mesh geometry regressions (open meshes 31, non-manifold 242, inconsistent winding 0, inverted 0, degenerate triangles 3,411). Pulmonary arteries and veins can be checked the same way next.

**4. Sources.** Candidates, in order: Z-Anatomy (CC BY-SA 4.0; pleura, pericardium, peripheral nerves, plexuses, lymphatics, fascia), HuBMAP Human Reference Atlas updates (CC BY 4.0), TotalSegmentator labels (Apache 2.0 model; dataset licenses vary per collection). Z-Anatomy is itself derived from BodyParts3D, which should make its thoracic structures register closely to the male body. Share-alike data must stay separable from MIT code and CC BY data, with notices in `public/ATTRIBUTION.md`. Verify each asset's license before import.

**6. Detail.** Before adding levels of detail, measure what simplification removed: compare a sample of small vessels, nerves and foramina against the source OBJ files at matched views. Subdividing existing meshes only smooths them; it cannot recover lost anatomy.
