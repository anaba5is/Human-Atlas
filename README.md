# Anatomy Studio

An interactive browser-based 3D human anatomy explorer paired with a structured preclinical gross anatomy curriculum. Inspect, dissect, and slice whole-body 3D models alongside guided regional labs, active-recall practicals, and structured medical reference cards.

[Live Demo](https://anaba5is.github.io/anatomy-studio/) · [Start Course](https://anaba5is.github.io/anatomy-studio/?course=1&track=male&block=foundations) · [Compare View](https://anaba5is.github.io/anatomy-studio/?compare=1) · [Course Map](docs/course-map.md) · [Roadmap](docs/roadmap.md)

## Key Features

- **Interactive 3D exploration & dissection:** Switch between `Body`, `Systems`, and 3D spatial `Parts` spread; drag or select by `System`, `Organ`, or `Part` with atomic `Cmd/Ctrl + Z` undo and one-click return; inspect live `Axial`, `Coronal`, and `Sagittal` WebGL cross-sections with `Slice`.

- **Per-tissue PBR rendering:** Distinct PBR shading per tissue class, including matte ivory cortical bone and smooth blue-slate hyaline cartilage.

- **Preclinical gross anatomy course:** 8 regional blocks, 28 guided 3D labs, and 140 questions (21 Male labs / 105 questions by default, plus 7 complementary Female HRA labs). Includes monochrome 3D spotters with `Click in 3D` and `Type name` reverse free-recall modes, rotated review angles, built-in spaced review, and JSON progress backup.

- **220+ structured medical reference cards:** Inspect function, attachments/relations, innervation, blood supply, and clinical correlates directly in the 3D details inspector.

- **Side-by-side Male vs. Female comparison:** Synchronized dual-canvas compare mode for inspecting skeletal dimorphism and regional organ differences.

- **Instant search & female CT osteology:** Search (`/` or `Cmd/Ctrl + K`) by English name, clinical abbreviation, or FMA ID, and switch to the separate 143-segment female CT skeleton view.

## Finding structures by familiar names

Press **/** and try **hamstrings**, **left quad**, **calves**, **kneecap**, or **windpipe**. Muscle groups appear when all their members are available in the chosen reference. Select a group to inspect its members. Individual structure descriptions show familiar terms or group membership below the anatomical name.

## Exploring the thorax and back

Open **Regions → Thorax** and use **Start**, **Deeper** and **Back** to move between layers. The female reference has four stages beginning at the rib cage. The male reference has seven, including separate parietal and derived visceral pleural layers. **Deep back and spine** opens from behind. The female CT segmentation groups the muscles on each side.

## Quick Start

Requires **Node.js 22.13+** (CI uses Node 24). All 3D models are bundled in the repository; no account or API keys are required.

```sh
npm ci
npm run dev
npm test
npm run build
```

The dev server runs at `http://127.0.0.1:3016/`. `npm run build` outputs a static bundle to `dist/` with relative paths ready for GitHub Pages or any static host.

## Data & Attribution

| Source | Coverage | License |
| --- | --- | --- |
| **BodyParts3D 4.0** (DBCLS) | Male reference underlying the 2,345-mesh composite | CC BY 4.0 |
| **HuBMAP Human Reference Atlas** (Male Lung v1.4 & Female v1.10) | Female organ reference underlying the 1,156-mesh composite, male lungs and heart septum | CC BY 4.0 |
| **Andreassen et al. (2023)** | Visible Human Female lower-limb muscles | CC BY 4.0 |
| **BoneHub Educational Atlas** | 106 registered female bones and a separate 143-segment CT skeleton | CC BY 4.0 |
| **TotalSegmentator CT Lite** | Fitted thyroid, female viscera, costal cartilage and paired deep back muscles | CC BY 4.0 |
| **Z-Anatomy** | Male thorax, nerves and abdominal wall | CC BY-SA 4.0 |

Full source citations, registration methodology, and adaptation records live in [public/ATTRIBUTION.md](public/ATTRIBUTION.md) and [docs/organ-sources.md](docs/organ-sources.md).

## License

- **Application code:** [MIT License](LICENSE), originally derived from [slorksmo/Human-Atlas](https://github.com/slorksmo/Human-Atlas).
- Anatomical assets use CC BY 4.0 or CC BY-SA 4.0 as listed in the [attribution record](public/ATTRIBUTION.md).
- **Educational notice:** Study and reference tool only; not intended for clinical diagnosis or surgical guidance.
