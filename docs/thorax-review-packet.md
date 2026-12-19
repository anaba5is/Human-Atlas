# Male Thorax Independent Anatomist Review Packet (Milestone 10)

**Status:** Prepared for independent anatomical review. Submission and sign-off are unconfirmed. No claim of anatomical validation is made until written sign-off is completed by a qualified anatomist.
**Scope:** Male Thorax only (`public/models/atlas.json`, `public/ct/thorax-axial.json`, and 8-stage dissection order in `app/thorax-layers.ts`). The female thorax is excluded from this review pending Milestone 9B/9C completion (female diaphragm and thoracic wall musculature).
**Audit Baseline:** `docs/anatomy-audit.md` and `docs/anatomy-audit.json` (generated 2026-12-19).

---

## 1. Executive Summary

This packet presents the current Male Thorax assembly in Anatomy Studio for independent anatomical review under Milestone 10 of [model-quality-plan.md](model-quality-plan.md). The Male Thorax is a multi-source educational composite anchored to BodyParts3D 4.0 (native adult male MRI reference) and supplemented with registered geometry from HuBMAP Human Reference Atlas (refitted male lung parenchyma, derived visceral pleura, and interventricular septum), Z-Anatomy (parietal pleura, thoracic nerves, sympathetic trunks, and mediastinal lymph nodes), and 3D Slicer SampleData (`CTChest` paired axial CT slices from T12 to T1).

The [audit](anatomy-audit.md) covers 2,457 male records, including aliases. It found 31 open meshes and 242 meshes with non-manifold edges. Surface crossings require separate review. All fitted lung vertices passed the skin check. These metrics do not establish anatomical accuracy. Please assess spatial relationships, cross-source registration and axial CT alignment independently.

---

## 2. Orthographic Inspection Plates

All five plates below are 800x600 RGBA orthographic software renders generated directly from the shipped binary buffers in `public/models/` via `node scripts/render-thorax-review.mjs` (zero manual retouching or post-processing).

### Plate 1: Anterior Thoracic Wall, Lungs, Heart, Great Vessels, and Parietal Pleura
![Male Thorax Anterior Layers](review-plates/thorax-anterior-layers.png)

- **File:** [thorax-anterior-layers.png](review-plates/thorax-anterior-layers.png) (`199` meshes; yaw `8 deg`, pitch `5 deg`, lower clip `y >= 1.13 m`)
- **Shown:** Native BodyParts3D thoracic vertebrae, 24 ribs, 14 costal cartilages, sternum (manubrium and body), diaphragm, trachea, heart chambers, coronary vessels, and great vessels; refitted HuBMAP lung lobes (`FIT:lung-00` to `FIT:lung-26`); translucent blue-teal Z-Anatomy parietal pleura (`ZA:pleura`).
- **Reviewer focus:** Inspect ribcage-to-lung clearance, costodiaphragmatic recess depth, sternal/mediastinal reflection of `ZA:pleura`, and areas where the refitted HuBMAP left upper lobe meets or slightly projects past the anterior contour of `ZA:pleura` and the upper anterior ribs.

### Plate 2: Refitted Lung Lobes, Bronchial Tree, and Pulmonary Vessels
![Male Thorax Airways and Lungs](review-plates/thorax-airways-lungs.png)

- **File:** [thorax-airways-lungs.png](review-plates/thorax-airways-lungs.png) (`138` meshes; yaw `-10 deg`, pitch `6 deg`)
- **Shown:** Opaque BodyParts3D trachea (`FJ2541`), main bronchi (`FJ2450`, `FJ2539`), 98 segmental bronchial tree meshes, pulmonary trunk and arteries (blue), and pulmonary veins (red), enclosed inside translucent refitted HuBMAP lung lobes (`FIT:lung-*`, colored subtly by upper, middle/lingular, and lower lobes).
- **Reviewer focus:** Inspect hilar entry alignment, overall bronchial tree containment (`99.6%` of sampled vertices inside lung; `93.2%` inside their named segment), and peripheral clearance at the apices and basal segments.

### Plate 3: Mediastinal Viscera, Great Vessels, Thoracic Nerves, and Lymph Nodes
![Male Thorax Mediastinum and Nerves](review-plates/thorax-mediastinum-nerves.png)

- **File:** [thorax-mediastinum-nerves.png](review-plates/thorax-mediastinum-nerves.png) (`81` meshes; yaw `16 deg`, pitch `5 deg`, `y` range `1.15` to `1.48 m`)
- **Shown:** Native BodyParts3D thoracic spine, trachea, main bronchi, esophagus, ascending/arch/descending thoracic aorta, SVC, IVC, brachiocephalic vessels, azygos/hemiazygos/accessory hemiazygos veins, and translucent heart; Z-Anatomy vagus nerves (`ZA:vagus-l/r`, bright yellow), sympathetic trunks, ganglia, and sympathetic nerves (`ZA:sympathetic-*`, amber), intercostal nerves (`ZA:intercostal-nerves-l/r`, warm yellow), and 8 mediastinal/tracheobronchial lymph node groups (`ZA:lymph-*`, green).
- **Reviewer focus:** Inspect vagus nerve course relative to the aortic arch, trachea, hila, and esophagus; sympathetic chain and ganglia alignment along the thoracic vertebral heads; intercostal nerve segmental spacing; and tracheobronchial/paratracheal/pericardial lymph node placement.

### Plate 4: Isolated Male Heart, Coronary Vessels, and Registered Interventricular Septum
![Male Thorax Heart and Septum](review-plates/thorax-heart-septum.png)

- **File:** [thorax-heart-septum.png](review-plates/thorax-heart-septum.png) (`99` meshes; yaw `18 deg`, pitch `10 deg`, roll `-4 deg`, lower clip `y >= 1.24 m`)
- **Shown:** Translucent BodyParts3D outer ventricular and atrial myocardium (`FJ2428`, `FJ2438`, `FJ2439`) and chamber cavities; opaque native cardiac valves, papillary muscles, coronary arteries (red), cardiac veins (blue), aorta/pulmonary veins (red), and pulmonary trunk/arteries (blue); registered HuBMAP interventricular septum (`FIT:interventricular-septum`) highlighted in gold-amber.
- **Reviewer focus:** Inspect septal position and orientation between the right and left ventricular cavities, septal alignment relative to the anterior interventricular (LAD) artery and tricuspid/mitral valve rings, and absence of protrusion outside the ventricular myocardium.

---

### Plate 5. Fibrous pericardium reconstruction

![Translucent derived envelope over the cardiac surfaces](review-plates/thorax-pericardium.png)

The interactive dissection moves through the superficial wall, rib cage, parietal pleura, visceral pleura, lungs and airways, fibrous pericardium, heart and great vessels, and posterior mediastinum. Compare stages six and seven against this plate. Inspect the basal contour, vessel roots and potential intersections. The envelope cannot establish the position of the pericardial sinuses.

## 3. Provenance and Registration Summary

| Source Dataset | License | Provenance Tier | Thoracic Structures Included | Registration Method | Quantitative Fit and Containment Metrics |
| --- | --- | --- | --- | --- | --- |
| **BodyParts3D 4.0** (DBCLS, adult male TARO MRI) | CC BY 4.0 | `native` (1,993 male meshes) / `mirrored` (241 male meshes) | Sternum, 24 ribs, 14 costal cartilages, thoracic vertebrae, thoracic wall muscles, diaphragm, trachea, main and 98 segmental bronchi, pulmonary vessels, heart chambers/valves/coronaries, aorta, venae cavae, azygos system, esophagus, thymus | Reference coordinate frame (Y-up meters); `meshoptimizer` quadric (`target = 22%`, `maxRelError = 0.002`) | Reference host geometry (`81.2%` of total male triangles are native; `12.8%` mirrored) |
| BodyParts3D heart envelope | CC BY 4.0 | Approximate | Fibrous pericardium | Offset from heart and vessel roots | 5,000 triangles, inferred surface |
| **HuBMAP HRA `lung-male` v1.4** (Visible Human Male) | CC BY 4.0 | `registered` (`FIT:lung-00` to `FIT:lung-26`, 27 meshes) | Bilateral lung hila and 20 bronchopulmonary segment surfaces (`public/models/organs-male.bin`) | Per-lung regularized Gaussian RBF deformation (`scripts/refit-male-lungs.py`) driven by BodyParts3D airway segment centroids and generalized winding-number gradients, with midline separation and skin containment | Inside lung: `90.2% -> 99.6%` (`8,767` sampled airway vertices); inside named segment: `71.3% -> 93.2%`; outside distance median / p90 / max: `2.9 / 6.2 / 8.5 mm` (down from `7.3 / 19.1 / 23.5 mm`); voxelized volume `3.68 L`; `0` vertices outside male skin (`FJ2810`) |
| **HuBMAP `lung-male` v1.4 (derived serosa)** | CC BY 4.0 | `approximate` (`FIT:visceral-pleura-l/r`, 2 meshes) | Bilateral visceral pleura shells (`public/models/thorax-supplement-male.bin`, `12,000` tris) | Derived `0.35 mm` outward offset from refitted male lung surfaces, adjusted where the nearest lung vertex is enclosed (`scripts/import-male-thorax-gaps.py`) | Closed surfaces with residual crossings. See [bilateral measurements](pleural-fit.md) for results with and without the phrenic overlays. |
| **HuBMAP HRA `heart-male` v1.3** (Visible Human Male) | CC BY 4.0 | `registered` (`FIT:interventricular-septum`, 1 mesh) | Male interventricular septum (`public/models/thorax-supplement-male.bin`, `8,074` tris) | 8-landmark initialization + trimmed ICP registration onto BodyParts3D cardiac chambers (`scripts/import-male-thorax-gaps.py`) | ICP RMS error `4.80 mm`; `0` vertices outside heart wall or skin; closed, manifold, outward-facing, `0` topology defects |
| **Z-Anatomy `Startup.blend`** (`Z-Anatomy/Models-of-human-anatomy`) | CC BY-SA 4.0 (strictly isolated chunk) | `registered` (`ZA:*`, 19 thoracic meshes) | Parietal pleura (`ZA:pleura`), bilateral vagus nerves, intercostal nerves, sympathetic trunks/ganglia/nerves, and 8 mediastinal/tracheobronchial lymph node groups (`public/models/zanatomy-thorax-male.bin`, `29,464` tris) | 10-landmark thoracic similarity transform (sternum body, manubrium, trachea, T1/T6/T12 vertebrae, bilateral 1st and 6th ribs; `scripts/import-zanatomy-thorax.py`) | Uniform scale `0.96074`; 10-landmark RMS error `3.83 mm` (max `7.23 mm`; rigid scale 1.0 was `5.70 mm` RMS); `0` vertices outside male skin (`FJ2810`); all 19 meshes closed, manifold, outward-facing, `0` defects. On-demand isolated HD LOD (`public/models/hd/`) uses the identical 10-landmark transform (`3.98x` overall triangle gain across 25 curated Z-Anatomy structures) |
| **3D Slicer SampleData `CTChest`** (`CT-chest.nrrd`) | 3D Slicer BSD-style | Separate clinical specimen reference | 32 axial CT slices spanning T12 to T1 (`public/ct/thorax-axial.json`, 64 WebP images, `320x256`) | Linear registration to Male BodyParts3D ribcage, sternum, and T1-T12 vertebral bounds (`scripts/build-thorax-ct.py`) | Axial span `y = 1.135` to `1.455 m` (`T12` center `1.1539 m` to `T1` center `1.4375 m`); `x = -0.1777` to `0.1697 m`; `z = -0.1199` to `0.1521 m`; soft-tissue (`WL=40, WW=400`) and lung (`WL=-600, WW=1500`) windows; radiological orientation (`A`, `P`, `R`, `L`) |

The [phrenic overlays](../public/ATTRIBUTION.md) replace portions of the lung and pleural geometry in the assembled model. The original plates provide orientation. Use the assembled viewer to review changes near the nerves.

### Axial comparison of the pleural surfaces

![Bilateral parietal and visceral contours at four levels](review-plates/pleural-sections.svg)

Inspect the posterior contours at 1,219 mm and the patient's right side at 1,401 mm. These sections come from the assembled meshes. See the [measurement method and attribution](pleural-fit.md).

### Per-Segment Bronchial Tree Containment (Lowest-Scoring Segments)

Across 20 trees and 8,767 samples the audit measures 99.5% inside the lung and 93.1% in the named segment. Multiple segments claim 0.1%. The five lowest concordance scores follow. See the [full audit](anatomy-audit.md) for the other trees.

| Segmental tree | Meshes | Inside lung | Inside named segment |
| --- | ---: | ---: | ---: |
| Inferior lingular | 2 | 100.0% | 70.0% |
| Left anterior basal | 3 | 100.0% | 71.2% |
| Left medial basal | 2 | 97.9% | 72.3% |
| Right medial basal | 2 | 100.0% | 81.8% |
| Left posterior | 3 | 100.0% | 83.3% |


---

## 4. Known Missing Structures and Caveats

The [supplemental diagrams](male-guides.md) are separate from the specimen review. Please evaluate the direction and landmark choices independently. Diagram markers do not count as evidence of measured anatomy.

### Missing Thoracic Checklist Structures

The assembled model includes estimated courses for both phrenic and recurrent laryngeal nerves, the thoracic duct, cisterna chyli and ligamentum arteriosum. Review their paths separately from the source anatomy. Five checklist topics still lack dedicated male meshes.

| Structure | Checklist Region | Priority | Notes |
| --- | --- | --- | --- |
| Transverse and oblique pericardial sinuses | Heart and pericardium | High | Potential spaces shown in a separate diagram. |
| Splanchnic nerves (greater, lesser, least) | Thorax: nerves | High | Absent in BodyParts3D 4.0 and Z-Anatomy (empty collection). |
| Breast / mammary gland | Thorax: wall | High | Two dedicated meshes on the female reference. |
| Conduction system (SA/AV node, bundle of His) | Heart and pericardium | Medium | Absent in BodyParts3D 4.0 and Z-Anatomy (empty collection). |
| Cardiac plexus | Thorax: nerves | Medium | Absent in BodyParts3D 4.0 and Z-Anatomy (empty collection). |

### Geometric and Specimen Caveats

1. **Multi-specimen composite:** Airways, pulmonary vessels, heart chambers, great vessels, esophagus, skeleton, and diaphragm come from BodyParts3D 4.0 (TARO MRI). Lung parenchyma, visceral pleura, and interventricular septum come from HuBMAP Visible Human Male. Parietal pleura, thoracic nerves, and mediastinal lymph nodes come from Z-Anatomy. Contacts and clearances across donor boundaries are registered approximations rather than single-cadaver segmentations.
2. **Pleural clearance.** The fit constrains the upper left lung against the largest closed left parietal shell, with native airway clusters held fixed. The restricted anterior projection fell from about 29 mm to 8.12 mm. The [bilateral measurements](pleural-fit.md) show larger discrepancies elsewhere, up to 26.68 mm for left lung vertices and 19.14 mm for right lung vertices. Inspect the left posterior basal surface separately. Some native bronchial vertices already lie outside the other donor’s pleura. Review residual rib and pleural crossings and the voxelized lung volume (3.64 L in the current assembly). The source has intersecting triangles, and the refinement still introduces 20 additional crossing pairs in the combined left-lung triangulation before seam partition. These surfaces are unsuitable for volumetry or surgical planning.
3. **Intersegmental boundaries.** Local branch-centroid fitting raised left medial basal concordance from 24.8% to 72.3% and anterior basal from 57.1% to 71.2%. It retained the existing faces and changed their assignment across the fitted seams. Review the inferior lingular and left posterior trees in particular, since both lost concordance during the upper lobe adjustment. The winding-number score measures agreement with the reference airways, not independent anatomical validation.
4. **Open boundary edges in HuBMAP segment shells:** The male atlas has `31` open meshes total, primarily HuBMAP lung segment and hilar shells (`FIT:lung-*`) where shared intersegmental walls are stored once by a neighboring segment rather than duplicated. All `19` Z-Anatomy thoracic meshes and all `3` supplemental thoracic meshes (`FIT:visceral-pleura-l/r`, `FIT:interventricular-septum`) have `0` boundary edges and `0` non-manifold edges.
5. **Separate-specimen axial CT:** The 32 paired axial CT slices (`public/ct/thorax-axial.json`) come from 3D Slicer `CTChest`, a separate clinical CT subject from BodyParts3D. Linear scaling between T1 and T12 aligns vertebral levels and general thoracic compartments for educational orientation, but soft-tissue boundaries (heart silhouette, diaphragmatic dome height, tracheal carina level) will not match BodyParts3D millimeter-for-millimeter.
6. **Whole-body simplification:** Base Z-Anatomy thoracic meshes are decimated (`13.10x` overall across all 80 Z-Anatomy imports; e.g., `ZA:pleura` 112,288 -> 5,000 tris; `ZA:vagus-r` 45,924 -> 2,064 tris). Small BodyParts3D distal branches drop to 52-102 triangles. For 25 curated Z-Anatomy structures, isolating the structure in Explore mode automatically swaps in an on-demand HD mesh (`public/models/hd/`, `3.98x` triangle gain).

---

## 5. Independent Anatomist Sign-Off Checklist

### Reviewer Metadata

| Field | Entry |
| --- | --- |
| Reviewer Name | |
| Credentials and Institutional Affiliation | |
| Review Date | |
| Repository Commit / Build Inspected | |
| Review Modality | [ ] Inspection Plates + Packet Only  [ ] Interactive 3D Viewer + Axial CT + Packet |

Review the inferred pericardial envelope separately and record any corrections to its basal or vascular boundaries.

### Domain 1: Spatial Relationships (Thoracic Wall, Ribcage, Diaphragm, and Mediastinum)

- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Sternum, 24 ribs, 14 costal cartilages, and T1-T12 thoracic vertebrae maintain anatomically sound proportions and articulations.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Diaphragm dome height (right higher than left) and caval/esophageal/aortic hiatus relationships are anatomically defensible.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Anterior, middle, and posterior mediastinal compartments are correctly ordered anterior-to-posterior (sternum -> heart/great vessels -> trachea/esophagus -> descending aorta/azygos -> thoracic vertebrae).
- **Notes / Specific Defects:**

### Domain 2: Pleura and Airway Fit (Parietal Pleura, Visceral Pleura, Refitted Lung Lobes, Bronchi)

- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Refitted HuBMAP lung lobes sit coherently around the BodyParts3D bronchial tree and pulmonary hila (`99.6%` inside-lung containment).
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Left basal segment boundary spillover (`left medial basal` / `left anterior basal`, `72.3%` / `71.2%` named-segment concordance) is acceptable for preclinical teaching with current disclosure, or requires targeted segment refitting.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Z-Anatomy parietal pleura (`ZA:pleura`) and derived visceral pleura (`FIT:visceral-pleura-l/r`) accurately represent pleural reflections, domes, and costodiaphragmatic recesses (including disposition of the left upper anterior lung/pleura overlap visible in Plate 1).
- **Notes / Specific Defects:**

### Domain 3: Mediastinal Nerves, Vessels, and Lymphatics

- [ ] Review the estimated bilateral phrenic paths against the lung roots and pericardium. Record any conflict with the adjusted pleural surfaces.
- [ ] Review both recurrent laryngeal loops, their separation from the vagus and their endpoints. Note any region unsuitable for teaching.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Bilateral vagus nerves (`ZA:vagus-l`, `ZA:vagus-r`) follow anatomically valid thoracic courses relative to the aortic arch, pulmonary hila (posterior to root of lung), and esophagus.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Bilateral sympathetic trunks, ganglia, and sympathetic nerves (`ZA:sympathetic-*`) align appropriately along the heads of the ribs / lateral thoracic vertebral bodies.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Intercostal nerves (`ZA:intercostal-nerves-l/r`) track the costal grooves without gross misregistration into adjacent ribs or pleural cavity.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Great vessels (aorta, SVC, IVC, brachiocephalic vessels, azygos/hemiazygos veins) and the 8 mediastinal/tracheobronchial lymph node groups (`ZA:lymph-*`) are placed at anatomically accurate stations.
- **Notes / Specific Defects:**

### Domain 4: Cardiac and Septal Alignment

- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Cardiac chambers, four valves, papillary muscles, and great-vessel roots show accurate anatomic orientation and continuity.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Right coronary, left anterior descending (LAD), circumflex arteries, and coronary sinus sit cleanly in the atrioventricular and interventricular grooves.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Registered HuBMAP interventricular septum (`FIT:interventricular-septum`, ICP RMS `4.80 mm`) sits cleanly between right and left ventricular cavities without protruding through the epicardial wall or obstructing valve orifices.
- **Notes / Specific Defects:**

### Domain 5: Paired Axial CT Level Accuracy

- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Radiological orientation markers (`A`, `P`, `R`, `L`) and soft-tissue (`WL=40, WW=400`) / lung (`WL=-600, WW=1500`) window presets are correct.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Vertebral level labels (`T1` through `T12`, `y = 1.455` down to `1.135 m`) match key axial landmarks (sternoclavicular junction/T2-T3, aortic arch/T4, carina/T4-T5, four-chamber heart/T7-T9, diaphragmatic dome/T9-T11) within acceptable separate-specimen educational tolerance.
- [ ] **Pass** / [ ] **Revise** / [ ] **Block** : Separate-specimen disclosure is clear enough to prevent clinical or diagnostic misinterpretation.
- **Notes / Specific Defects:**

---

## 6. Final Verdict Table

| Review Domain | Verdict (Pass / Revise / Block) | Blocking Defects or Required Revisions |
| --- | --- | --- |
| 1. Spatial Relationships (Wall, Ribcage, Diaphragm, Mediastinum) | | |
| 2. Pleura and Airway Fit | | |
| 3. Mediastinal Nerves, Vessels, and Lymphatics | | |
| 4. Cardiac and Septal Alignment | | |
| 5. Paired Axial CT Level Accuracy | | |
| **Overall Male Thorax Disposition** | **[ ] Pass  [ ] Revise  [ ] Block** | |

### Sign-Off Criteria

- **Pass:** No critical anatomical errors in the present structures; the five omissions, estimated nerve and lymphatic paths and multi-specimen caveats are clearly disclosed to learners.
- **Revise:** Non-blocking spatial discrepancies (for example, `ZA:pleura` anterior clearance over the refitted left upper lobe, left basal segment boundary refinement, or CT level offset adjustment) must be corrected and re-verified on updated plates before any validation statement is published.
- **Block:** Critical anatomical misplacement (for example, inverted laterality, major nerve or vessel crossing on the wrong side of a landmark, or septal/valvular misregistration) prohibits any validation claim until remediated and re-reviewed.

**Reviewer Signature:** ___________________________  **Date:** _______________
