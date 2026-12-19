# Anatomy Studio Roadmap

[Male knee registration and source inventory](male-joints.md) covers 14 selectable tissues. The full male reference includes fitted dural sinuses, cord compartments, partial lumbar cauda equina and estimated thoracic nerves. Review the five remaining [thoracic gaps](anatomy-audit.md) and donor overlaps before grading fine spatial relationships.

The [peripheral nerve expansion](peripheral-nerves.md) adds 59 registered meshes to the main male model and four regional views. Seven right shoulder meshes and five forearm and digital selections are integrated from Z-Anatomy. The right neck diagram remains a mirrored teaching aid. Prioritize independent right cervical geometry, continuity with parent nerves and the remaining thoracic gaps.

Both SPARC virtual recurrent paths are fitted for teaching. [Seven BodyParts3D 4.3 comparison meshes](male-guides.md#nerve-registration-and-comparison) remain outside the assessment inventory pending resolution of anatomical overlaps. The right phrenic trunk and donor registration remain open.

The [SPARC comparison](male-guides.md#sparc-source-review) adds seven donor segments and bilateral virtual recurrent and cardiac branches. Full specimen registration remains open.

The [external model review](male-guides.md#external-model-review) records all ten gaps. An independent SA node reconstruction is available. Registration to the male heart and AV node sourcing remain open.

[Course map](course-map.md) · [Model quality plan](model-quality-plan.md) · [Anatomy audit](anatomy-audit.md) · [Attribution](../public/ATTRIBUTION.md)

> Current work prioritizes the male reference, starting with thoracic geometry, accurate picking and dissection controls. See the [model quality plan](model-quality-plan.md).

## North Star

Bring an independent science graduate to **U.S. preclinical medical school gross anatomy standards** (AAA / USMLE Step 1 aligned: spatial relationships, structure–function reasoning, cross-sectional orientation, and clinical correlation) on a laptop, while evolving Anatomy Studio into an open-source educational platform.

---

## Thorax practice and dissection

The [layer review](thorax-layer-review.md) covers coronary vessels, the thymus and descending aorta. Use the [thorax round](https://anaba5is.github.io/anatomy-studio/?practical=bronchial-tree&practice=block) to practice 19 landmarks across both references. Two more chest-wall exercises are in Foundations. The [coverage audit](learning-coverage.md) counts all 30 optional exercises separately from the scored practicals.

## Next review

**Thorax.** Inspect the [four axial sections](pleural-fit.md) alongside the [rib and diaphragm contacts](thoracic-contacts.md). Prioritize the left posterior base and the right superior region. The [seven local adjustments](pleural-experiments.md) each worsened at least one check. Moving the [parietal shell alone](pleural-constraints.md) also introduced tradeoffs in both reconstructions. Preserve the existing geometry while evaluating the donor alignment. Any replacement needs a comparison against the same airway samples, both pleural surfaces and adjacent structures, followed by independent anatomical review.

**Course.** The [learning coverage audit](learning-coverage.md) identifies teaching targets that learners can see but do not have to select on a practical. Optional [landmark practice](course-map.md) now covers teres minor, both right menisci and a renal papilla. The geometric picking test samples five viewport sizes. A separate [spotter audit](spotter-visibility.md) checks the scored questions against the packed geometry during the production build. Check the smallest targets on a touch device before considering scored use. A single structure may span multiple meshes.

**Orientation.** Guided steps and practice now include optional contours of the body and nearby landmarks. Verify local alignment with the lesson when introducing new reference sources. Keep outlines out of camera bounds and picking, and keep additional internal landmarks hidden until a scored question has been answered.

**Interface.** Verify touch targets on a physical phone, especially Compare in landscape. Check that small-screen layouts keep the model caveats accessible. Follow the [viewer conventions](brand-identity.md#before-adding-a-viewer-or-study-control).

## Current baseline

Five of the ten original topics have [estimated surfaces](male-guides.md#reconstructed-thoracic-surfaces). The other five use diagrams with marker-free practice on reference landmarks. Future geometry needs source-supported boundaries and clearance tests.

The [male reference quality pass](male-quality-checks.md) corrects side labels, layer assignments, duplicate surfaces, eye fragments and distal nerve fit. A second anatomical review is still needed for the uncertain thigh vessel and for tissue relationships across donors. The inspector links directly to matching lab steps and dissection focus preserves existing moves.

All ten diagrams support direct landmark selection and preserve dissection history across context changes. The two nerve diagrams with vagus landmarks include clinical recall prompts. Verify branch geometry independently before representing any connection as measured.

The [male diagram library](male-guides.md) offers spatial illustrations for all ten missing topics. Replace them only with verified source geometry after checking provenance, fit and the expected relationships.

- The female reference now includes paired deep back muscles and registered CT bones. Its five thoracic stages include the mammary structures, shoulder girdle, and two registered brachiocephalic veins. The male thorax separately exposes the derived visceral pleura. The female diaphragm is reconstructed from female organ interfaces. A direct segmentation is still needed.

- **Fitted organs.** Both bodies include lungs, stomach and thyroid. In the abdomen the grouped layout separates organs to reveal the stomach and pancreas. [Input sources and registration limits](organ-sources.md) describe which structures come from additional donors.

- **Lung exploration and camera feedback.** The lung region on either reference separates the two lungs around the airway tree, with independent drag and return. BodyParts3D retains its own branch view. Camera fits ease into position and isolated or returning structures briefly change color. Reduced motion uses immediate updates.

- **Laptop interaction feedback:** Sliding selection indicators for dissection, slice axes and course tracks, dock entry and search reveal. Reduced motion keeps changes immediate.

- **3D spatial exploration (`Body / Systems / Parts`):** Replaced the flat 2D tile Inventory dock mode with a true 3D spatial `Parts` spread (`explode = 0.65`, `spreadBy = 'part'`) so learners can orbit/rotate/move around all visible structures and click any part to pop up structured medical details. (`?layout=inventory` routes to 3D `Parts` spread.)
- **Segmentation drag & selection control (`System / Organ / Part`, default `Organ`):** Added `grabScope` (`app/dissection.ts`, `app/scene.tsx`, `app/Inventory.tsx`) so clicking or dragging an organ or multi-head muscle moves and selects it as a single atomic unit (with single-step `Cmd/Ctrl+Z` undo and one-click Return), `System` moves an entire system together, and `Part` lets learners pull apart individual sub-meshes.
- **Male-focused curriculum** — 57 labs and 285 questions overall, including 50 male labs and 250 questions by default.
  - Default track is **Male labs** while female anatomy awaits a higher-fidelity full-body dataset (`All labs` toggle still includes the 7 HRA female labs).
  - Recently added M1 / Step 1 labs: `thyroid-neck` (Male), `male-lung-lobes` (Male), `coronary-circulation` (Female HRA), `posterior-mediastinum` (Male), `cerebral-arteries` (Male), `forearm-elbow` (Male), `leg-ankle-foot` (Male), and `retroperitoneum-aorta` (Male).
- **Structured medical inspector** — 50 guided connection views, including 20 lesion exercises. Whole-bone attachment highlighting is approximate. Add insertion footprints only when source landmarks are available.
- **Active-recall spotters, rotated review angles & spaced review:** Monochrome 3D spotters supporting both `Click in 3D` and `Type name` reverse free-recall (matched via `discovery.ts` aliases and clinical abbreviations), rotated camera angles on review repetitions, `streak` + `nextReview` (`[1, 3, 7, 14, 30]` days), `Review` filter + `Due` badges, JSON progress Backup/Restore, **"Try in 3D"** prompts, and final-step **Self-check** checklists. *(External Anki/plugin integrations remain deferred.)*
- **Side-by-side Male vs. Female comparison view (`?compare=1`):** Split-screen dual-canvas view with synchronized camera orbit and zoom for inspecting skeletal dimorphism (pelvis, ribcage) and regional organ differences.
- **3-axis WebGL `Slice` clipping plane & UX/data fixes:** Axial/Coronal/Sagittal slicing with clipped raycasting; `Focus` preserves `Isolate`; eye icons sync during `Isolate`; 5 misclassified male leg muscles fixed to `muscular` in `app/discovery.ts`.
- **Per-tissue PBR rendering & distinct bone vs. hyaline-cartilage coloring:** Batched cartilage structures (costal cartilages, intervertebral discs, menisci, symphyses, and laryngeal/tracheal cartilages) render in cool blue-slate hyaline cartilage (`#8eb0c2`) with smoother sheen against warm matte ivory cortical bone (`#efe2c4`), alongside tissue-specific roughness and environment reflection profiles for muscle, moist viscera, vascular walls, neural tissue, and connective tissue.

---

## Verified Dataset Coverage & Gaps

Every curriculum addition and UI feature must account for what is actually modeled in the current meshes:

| Dataset | Strengths | Verified Gaps |
| --- | --- | --- |
| **Male BodyParts3D 4.0** (2,457 composite) | Whole-body reference with Z-Anatomy nerves and thoracic layers | Incomplete peripheral and lymphatic coverage. Visceral pleura is derived. |
| **Female HRA v1.10** (964 native / 1,158 composite) | Female CT skeleton, deep back groups, lower limb muscles, brain and viscera | Upper-body wall musculature and nerves are incomplete. The diaphragm is an inferred surface. |
| **BoneHub CT Skeleton** (143 segments) | Native female CT osteology in original scan pose | Separate pose from HRA organs; incomplete elbow coverage; grouped phalanges; 6 labeled lumbar vertebrae; no costal cartilage |

---

## Short-Term Med-School Curriculum Backlog

Prioritized for maximum M1 / USMLE Step 1 readiness using current + near-term geometry:

### 1. Next Priority Regional Labs (Male-First Until Higher-Fidelity Female/Full-Body Source Lands)
- **Coronary & Great-Vessel Variants (Male) / Pericardial Reflections:** Extend Block 05 on the male model and pair with cross-sectional thoracic CT landmarks.
- **Abdominal wall and inguinal canal** — Build on the registered rectus and oblique layers with verified fascial boundaries, the arcuate line and hernia pathways.
- **Cranial Nerves & Neck Triangles:** Anterior/posterior triangles, carotid sheath, and cranial nerve exit foramina *(pairs with Z-Anatomy for full peripheral nerve tracing)*.
- **Brachial & Lumbosacral Plexuses:** Roots, trunks, divisions, cords, terminal branches, and classic nerve-injury patterns *(partial coverage in the male model; prioritized under Z-Anatomy integration)*.

### 2. Improve inspector specificity
- All 500 distinct male teaching labels now resolve to explanatory text. Prioritize clinical peer review and structure-specific relationships for labels that still rely on a shared card.

### 3. Paired 2D Cross-Sectional Radiology
- Sync open-licensed 2D **axial CT/MRI slices** alongside the 3D `Slice` clipping plane so learners map 3D organs directly to clinical radiology orientation (patient-right on viewer-left, vertebral level landmarks).

---

## Long-Term 3D Asset & Local Agent Rendering Pipeline

To close the verified anatomical gaps (peripheral nerves, plexuses, ligaments, lymphatics, serous planes) and improve visual clarity without reducing browser FPS:

### 1. Next-Generation Open Anatomical Datasets
- **Z-Anatomy (CC BY-SA 4.0, Blender):** Full-body anatomical upgrade adding peripheral nerves, brachial/lumbosacral plexuses, joint ligaments, fasciae, thyroid/endocrine organs, and lymphatic networks.
  - *Licensing guardrail:* Keep MIT application code strictly separated from CC BY-SA 4.0 derivative anatomical data, with explicit source/share-alike notices in `public/ATTRIBUTION.md`.
- **TotalSegmentator + Open CT/MRI (Visible Human / TCIA):** Geometrically registered 3D organ/vessel segmentations derived directly from open volumetric CT/MRI scans, enabling 1:1 co-registered 3D meshes and 2D axial/coronal/sagittal radiology slices.
- **Harvard SPL / Open Anatomy:** Peer-reviewed specialist regional atlases (neuroanatomy, head/neck, inner ear, pelvic floor) for targeted high-resolution modules.

### 2. Local Agent + Headless Blender (`bpy`) PBR Pipeline
Build a reproducible, script-driven offline asset pipeline orchestrated by local coding agents:
- **Automated geometry cleanup & retopology:** Manifold repair, normal consistency, anatomical coordinate normalization, and adaptive decimation tuned per structure size.
- **Per-tissue PBR material library:** Distinguishable tissue shaders for moist viscera, fibrous striated muscle, matte porous bone, translucent cartilage, distinct arterial/venous vessels, and pale-yellow peripheral nerves.
- **Cycles vertex-AO baking:** Bake ambient occlusion into vertex attributes offline in Blender Cycles so deep crevices, sulci, and vascular grooves read clearly in WebGL at **zero runtime FPS cost**.
- **Web delivery optimization:** Quantization and `meshoptimizer` compression integrated with `scripts/pack-lessons.mjs` to keep per-lab downloads fast on laptops.
- **Offline Cycles hero plates:** Extend `npm run plates` with optional headless Cycles renders for high-clarity course illustrations and documentation figures.

---

## Keeping This Roadmap Current

Whenever a milestone lands or priorities shift, update this file alongside `docs/course-map.md` and `README.md`.
