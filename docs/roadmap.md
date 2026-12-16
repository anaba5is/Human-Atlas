# Human Atlas Roadmap

[Canonical agent instructions](../AGENTS.md) · [Course map](course-map.md) · [Attribution](../public/ATTRIBUTION.md)

## North Star

Bring an independent science graduate to **U.S. preclinical medical school gross anatomy standards** (AAA / USMLE Step 1 aligned: spatial relationships, structure–function reasoning, cross-sectional orientation, and clinical correlation) on a laptop, while evolving Human Atlas into an open-source educational platform.

---

## Current Baseline & Active Sprint

The active sprint establishes the core M1 study loop on top of the existing BodyParts3D + HRA + BoneHub geometry:

- **Core UX & state reliability:**
  - Default course track set to **All labs**.
  - Preserve `Isolate` mode when triggering `Focus`.
  - Sync layer visibility eye icons while `Isolate` is active.
  - Fix singular/plural copy (`1 visible part`) and clarify Inventory `List` range display.
- **Curriculum expansion — 20 labs, 100 questions across 8 blocks:**
  - `coronary-circulation` (Female HRA) — coronary arteries, cardiac veins, and territorial ischemia.
  - `posterior-mediastinum` (Male BP3D) — thoracic aorta, azygos system, esophagus, and mediastinal relations.
  - `cerebral-arteries` (Male BP3D) — Circle of Willis, anterior/posterior circulation, and stroke territories.
- **Built-in spaced review:**
  - Per-question/lab `streak` and `nextReview` scheduling stored locally.
  - **Review due** filter for targeted retention sessions.
  - JSON progress export/import for backup and cross-device portability.
  - *Scope boundary:* External Anki/plugin integrations are intentionally deferred until the built-in loop matures.
- **Cross-sectional orientation (`Slice` tool):**
  - 3-axis WebGL clipping plane (**Axial / Coronal / Sagittal**) for live sectional inspection.

---

## Verified Dataset Coverage & Gaps

Every curriculum addition and UI feature must account for what is actually modeled in the current meshes:

| Dataset | Strengths | Verified Gaps |
| --- | --- | --- |
| **Male BodyParts3D 4.0** (2,234 structures) | Whole-body skeleton, muscles, vessels, airways, viscera, CNS | **0** peripheral limb/trunk nerves (CNS + orbital nerves only); **3** lymphatic parts (spleen + 2 thymus lobes); **no thyroid gland**; **no serous membranes** |
| **Female HRA v1.10** (964 native / 1,220 composite) | High-detail brain (283 parts), kidney (87 parts), heart & coronaries, lung lobes/segments, female pelvis | Limited native muscles and skeleton (currently supplemented by fitted male bones + Visible Human Female lower-limb muscles) |
| **BoneHub CT Skeleton** (143 segments) | Native female CT osteology in original scan pose | Separate pose from HRA organs; incomplete elbow coverage; grouped phalanges; 6 labeled lumbar vertebrae; no costal cartilage |

---

## Short-Term Med-School Curriculum Backlog

Prioritized for maximum M1 / USMLE Step 1 readiness using current + near-term geometry:

### 1. Next Priority Regional Labs
- **Forearm Compartments & Elbow:** Flexor/extensor compartments, pronator/supinator mechanics, cubital fossa, and osteologic landmarks.
- **Leg Compartments & Ankle/Foot:** Anterior/lateral/posterior compartments, tarsal tunnel, arches, and gait/injury mechanics.
- **Abdominal Wall & Inguinal Canal:** Rectus sheath, arcuate line, Hesselbach's triangle, direct vs. indirect hernia paths *(requires parametric helper geometry or Z-Anatomy fascial/ligament assets)*.
- **Cranial Nerves & Neck Triangles:** Anterior/posterior triangles, carotid sheath, and cranial nerve exit foramina *(pairs with Z-Anatomy for full peripheral nerve tracing)*.
- **Brachial & Lumbosacral Plexuses:** Roots, trunks, divisions, cords, terminal branches, and classic nerve-injury patterns *(blocked on peripheral nerve meshes — prioritized under Z-Anatomy integration)*.

### 2. High-Yield Medical Inspector Cards (Top 300 Structures)
- Structured reference cards directly in the 3D inspector for the 300 highest-yield M1 structures:
  - **O / I / A / N / V** (Origin, Insertion, Action, Innervation, Vascular supply) for musculoskeletal structures, or **Relations / Supply / Drainage / Innervation** for viscera and vessels.
  - Concise **Clinical Pearl** linking structure to a classic Step 1 presentation or injury mechanism.
- Keep data modular, auditable, and linked to open references (OpenStax, BlueLink, Texas Tech).

### 3. Active Recall & Exam Transfer
- **Reverse free-recall spotter mode:** Highlight a structure in 3D without choices and require typed recall (matched via `discovery.ts` aliases and medical abbreviations) before revealing feedback.
- **Randomized review angles:** Perturb camera azimuth/elevation on spaced-review repetitions so learners prove 3D spatial understanding rather than memorizing a single static screenshot.

### 4. Paired 2D Cross-Sectional Radiology
- Sync open-licensed 2D **axial CT/MRI slices** alongside the 3D `Slice` clipping plane so learners map 3D organs directly to clinical radiology orientation (patient-right on viewer-left, vertebral level landmarks).

---

## Long-Term 3D Asset & Local Agent Rendering Pipeline

To close the verified anatomical gaps (peripheral nerves, plexuses, ligaments, lymphatics, serous planes) and elevate visual clarity to medical-illustration quality without sacrificing browser FPS:

### 1. Next-Generation Open Anatomical Datasets
- **Z-Anatomy (CC BY-SA 4.0, Blender):** Full-body anatomical upgrade adding peripheral nerves, brachial/lumbosacral plexuses, joint ligaments, fasciae, thyroid/endocrine organs, and lymphatic networks.
  - *Licensing guardrail:* Keep MIT application code strictly separated from CC BY-SA 4.0 derivative anatomical data, with explicit source/share-alike notices in `public/ATTRIBUTION.md`.
- **TotalSegmentator + Open CT/MRI (Visible Human / TCIA):** Geometrically registered 3D organ/vessel segmentations derived directly from open volumetric CT/MRI scans, enabling 1:1 co-registered 3D meshes and 2D axial/coronal/sagittal radiology slices.
- **Harvard SPL / Open Anatomy:** Peer-reviewed specialist regional atlases (neuroanatomy, head/neck, inner ear, pelvic floor) for targeted high-resolution modules.

### 2. Local Agent + Headless Blender (`bpy`) PBR Pipeline
Build a reproducible, script-driven offline asset pipeline orchestrated by local coding agents:
- **Automated geometry cleanup & retopology:** Manifold repair, normal consistency, anatomical coordinate normalization, and adaptive decimation tuned per structure size.
- **Per-tissue PBR material library:** Physically grounded, distinguishable tissue shaders—moist viscera, fibrous striated muscle, matte porous bone, translucent cartilage, distinct arterial/venous vessels, and pale-yellow peripheral nerves.
- **Cycles vertex-AO baking:** Bake ambient occlusion into vertex attributes offline in Blender Cycles so deep crevices, sulci, and vascular grooves read clearly in WebGL at **zero runtime FPS cost**.
- **Web delivery optimization:** Quantization and `meshoptimizer` compression integrated with `scripts/pack-lessons.mjs` to keep per-lab downloads fast on laptops.
- **Offline Cycles hero plates:** Extend `npm run plates` with optional headless Cycles renders for high-clarity course illustrations and documentation figures.

---

## Keeping This Roadmap Current

Whenever a sprint lands or priorities shift, update this file alongside `docs/course-map.md` and `AGENTS.md` before committing.
