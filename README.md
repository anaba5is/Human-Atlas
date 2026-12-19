# Anatomy Studio

An interactive browser-based 3D human anatomy explorer paired with a structured preclinical gross anatomy curriculum. Inspect, dissect, and slice whole-body 3D models alongside guided regional labs, paired axial thorax CT, active-recall practicals, and structured medical reference cards.

[Live Demo](https://anaba5is.github.io/anatomy-studio/) · [Start Course](https://anaba5is.github.io/anatomy-studio/?course=1&track=male&block=foundations) · [Compare View](https://anaba5is.github.io/anatomy-studio/?compare=1) · [Course Map](docs/course-map.md) · [Brand Identity](docs/brand-identity.md) · [Roadmap](docs/roadmap.md)

## 3D practice

Try the [19-landmark thorax round](https://anaba5is.github.io/anatomy-studio/?practical=bronchial-tree&practice=block), [14-landmark male round](https://anaba5is.github.io/anatomy-studio/?practical=bronchial-tree&practice=block&track=male) or [five cardiac flow exercises](https://anaba5is.github.io/anatomy-studio/?practical=cardiac-flow&practice=lab). Select a structure in the model or choose it from the list. Practice rounds are unscored. The lesson link opens the current landmark without revealing the answer.

## Male thorax

Open **Regions → Thorax → Inspect in thorax** to study the [phrenic nerves](https://anaba5is.github.io/anatomy-studio/?body=male&region=thorax&structure=FIT%3Aphrenic), [recurrent laryngeal nerves](https://anaba5is.github.io/anatomy-studio/?body=male&region=thorax&structure=FIT%3Arecurrent-laryngeal), [thoracic duct](https://anaba5is.github.io/anatomy-studio/?body=male&region=thorax&structure=FIT%3Athoracic-duct), cisterna chyli and ligamentum arteriosum. All five reconstructions are approximate. For the five diagram-only topics, **Practice without markers** hides the illustration so you can locate the surrounding anatomy. [Geometry and limits](docs/male-guides.md#reconstructed-thoracic-surfaces)

The male lung and pleural surfaces come from different donors. They cross in places, particularly near the diaphragm. See the [axial sections and fit measurements](docs/pleural-fit.md) before interpreting the spacing between surfaces.

## Study a connection

Select a structure such as the **right axillary nerve** and open **Explore connections** in its inspector. Follow the stages, predict the effect of a lesion and reveal the muscle targets. Closing the activity restores the original dissection. The 50 guided views cover 20 nerve cases, 12 blood-flow routes and 18 muscle attachment views. Attachment steps highlight the whole bone and describe the site in words. Where a matching structure exists, compare the two sides in the same pose.

The [middle and inner ear](https://anaba5is.github.io/anatomy-studio/?model=ear) opens separately because the reference skull lacks the necessary cavities. Select either side and isolate any of six structures. Search for **cochlea**, **stapes** or **ear** from the fitted male viewer.

## Key Features

Explore the [right shoulder](https://anaba5is.github.io/anatomy-studio/?body=male&region=right-shoulder-nerves) and [right forearm and hand](https://anaba5is.github.io/anatomy-studio/?body=male&region=right-hand-nerves) with 12 separately selectable Z-Anatomy meshes. The optional [right cervical diagram](https://anaba5is.github.io/anatomy-studio/?body=male&region=guide-right-neck) uses 14 mirrored left-side meshes and is excluded from the model count.

The male nervous system includes 59 additional BodyParts3D 4.3 meshes. Open [cranial nerves III, VI and VIII](https://anaba5is.github.io/anatomy-studio/?body=male&region=cranial-nerve-trunks), [face and jaw](https://anaba5is.github.io/anatomy-studio/?body=male&region=facial-sensation), [left cervical and shoulder nerves](https://anaba5is.github.io/anatomy-studio/?body=male&region=cervical-nerves) or [left forearm and hand](https://anaba5is.github.io/anatomy-studio/?body=male&region=hand-nerves). The default fitted view includes these nerves. See [source and coverage limits](docs/peripheral-nerves.md).

Open the [male phrenic nerve diagram](https://anaba5is.github.io/anatomy-studio/?body=male&region=guide-phrenic) or choose **Layers → 3D diagrams**. [Ten illustrative topics](docs/male-guides.md) cover gaps in the original anatomy. The diagrams are excluded from the specimen count and quizzes. The [recurrent laryngeal guide](https://anaba5is.github.io/anatomy-studio/?body=male&region=guide-recurrent-laryngeal) fits SPARC virtual paths to the male model. Choose **Compare BodyParts3D 4.3** to inspect the source trunks. The [phrenic comparison](https://anaba5is.github.io/anatomy-studio/?body=male&region=guide-bp43-FJ4157) includes the left trunk and four branch meshes. Each of the ten diagrams has an ungraded recall question.

- **Interactive 3D exploration & dissection:** Switch between `Body`, `Systems`, and spatial `Parts` spread; drag or select by `System`, `Organ`, or `Part` with atomic `Cmd/Ctrl + Z` undo and one-click return; inspect live `Axial`, `Coronal`, and `Sagittal` WebGL cross-sections with `Slice`.
- **High-density multi-reference anatomy:** 2,457 male records including aliases and 1,158 female meshes with per-tissue PBR shading (matte ivory cortical bone, blue-slate hyaline cartilage) and lazy-loaded isolated HD geometry for 45 focal structures.
- **Paired trunk axial CT (`T1` to `L5`) & layered dissection:** Open `Regions` to peel anatomical layers across Thorax (8 male / 5 female stages), Abdomen (6 male stages), Upper limb (5 male stages), and Lower limb (5 male stages), paired with synchronized axial thorax and abdomen CT views (`T2` to `L5` quick-jump landmarks, `Soft / Lung / Bone` windows, and wheel scrubbing).
- **Preclinical gross anatomy course** — 8 regional blocks, 57 labs and 285 questions. The default male track contains 50 labs and 250 questions. In Review, choose **Recall from new angles** for a reordered practical with rotated 3D targets and typed answers. **Refocus** returns to the teaching angle. Existing scores and review intervals are preserved.
- **Spatial relationships** — Nearby structures are ranked using a bounded sample of loaded vertices. Box estimates are used while loading. These distances are approximate and do not prove contact. Every distinct male lab landmark has quick-card text.
- **Side-by-side compare & instant search:** Synchronized Male vs. Female dual-canvas compare mode, separate 143-segment female CT osteology view, and `/` or `Cmd/Ctrl + K` search by anatomical name, familiar group (`hamstrings`, `kneecap`, `windpipe`), abbreviation, or FMA ID.

The female thorax includes five dissection stages. Its diaphragm is an inferred dome based on female organ boundaries. The female cartilage arches follow rib and sternum landmarks. These surfaces are approximate. The chest wall still lacks pectoral and intercostal muscle meshes.

## Open a structure

Select **Copy structure link** in the inspector to share the structure and its isolated state. A link opens the reference anatomy without sending saved progress or manual dissection offsets. Try [left abducens nerve](https://anaba5is.github.io/anatomy-studio/?body=male&structure=BP43%3AFJ3927) or [isolated cricoid cartilage](https://anaba5is.github.io/anatomy-studio/?body=male&structure=FJ2769&isolate=1). **Study in a lab** links to steps where the selected mesh appears. Opening a step from the inspector leaves the previous resume position unchanged until you advance.

[Male reference quality checks](docs/male-quality-checks.md) document corrected labels, repeated source meshes, eye fragments and foot registration.

## Inspect while moving

Open the [male thorax](https://anaba5is.github.io/anatomy-studio/?body=male&region=thorax&layout=explode) and drag a structure. On a laptop the right panel follows the grab and stays open after release. Use **Organ** for a whole structure, **Part** for one component or **System** for a layer. On narrow screens the panel opens after release to keep the target visible.

Use **Cmd/Ctrl + Z** to undo a drag or return. Add **Shift** to redo. A new move starts a new sequence.

## Quick Start

Requires **Node.js 22.13+** (CI uses Node 24). All 3D models are bundled in the repository; no account or API keys are required.

```sh
npm ci
npm run dev
npm test
npm run build
```

The development command prepares a copy of the corrected models under `node_modules/.cache`. Restart it after changing source model files. The dev server runs at `http://127.0.0.1:3016/`. `npm run build` outputs a static bundle to `dist/` with relative paths ready for GitHub Pages or any static host.

For a local preview without a server, run `node scripts/local-preview.mjs` after the build and open `dist/preview.html`. Keep the other dist files alongside it.

## Data & Attribution

| Source | Coverage | License |
| --- | --- | --- |
| **BodyParts3D 4.3** (DBCLS) | 59 registered nerve meshes and seven optional comparison meshes | CC BY-SA 2.1 Japan |
| **BodyParts3D 4.0** (DBCLS) | Male reference underlying the 2,457-mesh composite | CC BY 4.0 |
| **HuBMAP Human Reference Atlas** (Male Lung v1.4 & Female v1.10) | Female organ reference underlying the 1,158-mesh composite, male lungs, and heart septum | CC BY 4.0 |
| **Andreassen et al. (2023)** | Visible Human Female lower-limb muscles | CC BY 4.0 |
| **BoneHub Educational Atlas** | 106 registered female bones and a separate 143-segment CT skeleton | CC BY 4.0 |
| **TotalSegmentator CT Lite** | Fitted thyroid, female viscera, brachiocephalic veins and paired deep back muscles | CC BY 4.0 |
| **Z-Anatomy** | Male thorax, nerves, CNS, abdominal wall, knees and isolated ears | CC BY-SA 4.0 |

Full source citations, registration methodology, and adaptation records live in [public/ATTRIBUTION.md](public/ATTRIBUTION.md) and [docs/organ-sources.md](docs/organ-sources.md).

## License

- **Application code:** [MIT License](LICENSE), originally derived from [slorksmo/Human-Atlas](https://github.com/slorksmo/Human-Atlas).
- Anatomical assets use CC BY 4.0 or CC BY-SA 4.0 as listed in the [attribution record](public/ATTRIBUTION.md).
- **Educational notice:** Study and reference tool only; not intended for clinical diagnosis or surgical guidance.
