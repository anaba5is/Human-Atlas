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
| 4 | Thoracic membranes and nerves | Pleura, thoracic nerves, sympathetic trunk, and mediastinal lymphatics present in the male body | Partial (Z-Anatomy CC BY-SA 4.0 imported; pericardium, phrenic, recurrent laryngeal, splanchnic, and thoracic duct absent from Startup.blend) |
| 5 | Layered thoracic dissection | Skin → pectorals → ribs and intercostals → parietal pleura → lungs → pericardium → heart and great vessels → posterior mediastinum | After 4 |
| 6 | Regional high-detail geometry | Isolated-structure view loads a higher-resolution source; whole body keeps the current budget | Needs source survey |
| 7 | Paired CT section for the thorax | Slice plane shows the matching axial image with the selected structure highlighted | After 3 |
| 8 | Repeat for abdomen and abdominal wall | Abdominal wall muscles, inguinal canal, peritoneum and lymphatics covered | After 5 |
| 9 | Coherent female musculoskeletal reference | Female muscular coverage from one specimen or an explicitly validated registration | Needs source survey |
| 10 | Independent anatomist review | Written review of the thorax before any claim of anatomical validation | After 5 |

## Milestone notes

**3. Lung refit.** The airways, pulmonary vessels and heart come from one BodyParts3D specimen; the lung surfaces come from another donor in a different breathing state. Fitting the lung to the airways keeps the same-specimen relationships intact. Done via `scripts/refit-male-lungs.py` (smooth per-lung regularized Gaussian RBF deformation driven by volumetric segment centroids and generalized winding-number gradients, with welded-graph displacement smoothing, midline separation, and exact male skin containment). Before -> after measurements in `docs/anatomy-audit.md`: segmental trees inside the lung 90.2% -> 99.6% (outside distance median / p90 / max: 7.3 / 19.1 / 23.5 mm -> 2.9 / 6.2 / 8.5 mm), inside their named segment 71.3% -> 92.3% (right medial basal 0.0% -> 81.8%, left anterior basal 7.8% -> 57.1%, superior lingular 26.1% -> 88.0%, inferior lingular 32.0% -> 73.0%), fitted lung volume 3.99 L -> 4.07 L, skin containment 0 vertices outside skin (0.000 mm), and zero mesh geometry regressions (open meshes 31, non-manifold 242, inconsistent winding 0, inverted 0, degenerate triangles 3,411). Pulmonary arteries and veins can be checked the same way next.

**4. Thoracic membranes, nerves, and mediastinal lymphatics (Z-Anatomy CC BY-SA 4.0).** Imported reproducibly via `scripts/import-zanatomy-thorax.py` from `Z-Anatomy/Models-of-human-anatomy` (`Startup.blend`) into a separate CC BY-SA 4.0 binary chunk (`public/models/zanatomy-thorax-male.bin`, 624,972 B raw / 374.0 KB gzipped, 29,464 triangles), kept strictly separate from MIT code and CC BY 4.0 BodyParts3D/HRA/TotalSegmentator buffers, with ShareAlike attribution in `public/ATTRIBUTION.md`. Aligned using a 10-landmark thoracic similarity transform (sternum body, manubrium, trachea, T1/T6/T12 vertebrae, and bilateral first and sixth ribs; uniform scale 0.96074, landmark RMS error 3.83 mm, max 7.23 mm; rigid scale=1.0 was 5.70 mm RMS), with 0 vertices outside male skin (`FJ2810`). Imported 19 closed, manifold meshes: parietal pleura (`ZA:pleura`, connective system), bilateral vagus nerves, intercostal nerves, sympathetic trunks, ganglia of sympathetic trunk, and sympathetic nerves (`nervous` system), plus 8 mediastinal and tracheobronchial lymph node groups (`lymphatic` system). Audit before -> after: male checklist coverage 42 mesh / 3 grouped / 27 missing -> 48 mesh / 3 grouped / 21 missing (+6: parietal pleura, intercostal nerves, vagus nerve, sympathetic trunk, mediastinal lymph nodes, lymph nodes); male lymphatic meshes 3 -> 11; male closed manifold meshes 1,992 -> 2,011 with zero topology regressions (open 31, non-manifold 242, inconsistent winding 0, inverted 0, degenerate triangles 3,411). Verified absent from `Startup.blend` (no MESH or CURVE geometry, only empty collections in some cases): fibrous pericardium, pericardial sinuses, visceral pleura, ligamentum arteriosum, thoracic duct, phrenic nerves, recurrent laryngeal nerves, splanchnic nerves, and cardiac plexus; these remain open for a future CC-compatible source.

**4b. Peripheral nerve plexuses, limb nerves, and cranial nerves (Z-Anatomy CC BY-SA 4.0).** Expanded the Z-Anatomy integration reproducibly via `scripts/import-zanatomy-nerves.py` into a dedicated CC BY-SA 4.0 binary chunk (`public/models/zanatomy-nerves-male.bin`, 870,720 B raw / 508.3 KB gzipped, 40,712 triangles from 112,288 source triangles), reusing the exact 10-landmark thoracic similarity transform (`scale = 0.96074`, RMS `3.83 mm`) and tagging all entries with `ZA:nerve-*` so thoracic and peripheral nerve imports never overwrite each other. Imported 40 closed, manifold, outward-facing meshes (20 bilateral pairs) plus 21 grouping concepts (20 bilateral pairs + `Lumbosacral plexus`): bilateral brachial plexuses (roots, trunks, divisions, posterior cord), 7 upper limb nerve pairs (median, ulnar, radial, axillary, musculocutaneous, suprascapular, long thoracic), 7 lower limb nerve pairs (sciatic, femoral, obturator, tibial, common fibular, deep fibular, superficial fibular), and 5 extra-orbital cranial nerve pairs (trigeminal V, facial VII, glossopharyngeal IX, accessory XI, hypoglossal XII), all in the `nervous` system. Audit before -> after: male checklist coverage 48 mesh / 3 grouped / 21 missing -> 51 mesh / 4 grouped / 17 missing (closing Brachial plexus, Median / ulnar / radial nerves, Sciatic / femoral nerves, and Lumbosacral plexus, and expanding Cranial nerves from 10 to 20 meshes); male meshes 2,281 -> 2,321; male closed manifold meshes 2,011 -> 2,051 with zero topology regressions (open 31, non-manifold 242, inconsistent winding 0, inverted 0, degenerate triangles 3,411).

**6. Detail.** Before adding levels of detail, measure what simplification removed: compare a sample of small vessels, nerves and foramina against the source OBJ files at matched views. Subdividing existing meshes only smooths them; it cannot recover lost anatomy.
