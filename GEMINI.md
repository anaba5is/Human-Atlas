# Human Atlas — Gemini Project Handoff

[Live atlas](https://anaba5is.github.io/Human-Atlas/) · [Source fork](https://github.com/anaba5is/Human-Atlas) · [Canonical agent instructions](AGENTS.md) · [Roadmap](docs/roadmap.md) · [Independent review prompt](docs/gemini-review.md) · [Course map](docs/course-map.md)

Read [AGENTS.md](AGENTS.md) and [docs/roadmap.md](docs/roadmap.md) for the canonical architecture, verified dataset gaps, and multi-agent protocol shared across Codex, Claude, Gemini, and Antigravity.

## Mission & Review Standard

Human Atlas helps a science graduate independently reach U.S. preclinical medical school gross anatomy standards (**AAA / USMLE Step 1 aligned**: spatial relationships, structure–function, cross-sectional orientation, and clinical reasoning) while building an open-source educational platform. Use U.S. English, assume college-level science, and judge the app by what a learner can do after closing it.

For a review, start with the live experience if available and report the scope of your checks (including any limits on browser, source, or reference access). For implementation, follow the requested scope. Pushing to `main` triggers a public GitHub Pages release after CI passes.

## Current State Highlights

- **3D spatial exploration & track defaults:** Layout dock uses **Body (`1`) / Systems (`2`) / Parts (`3`)** in 3D space (no flat 2D tile grid; `?layout=inventory` routes to 3D `Parts` spread) and clicking any structure opens rich structured medical details (`app/medical-notes.ts`, 164 preclinical cards). Default course track is **Male labs** (16 Male labs / 80 questions) while female anatomy awaits a higher-fidelity dataset (`All labs` includes all 23 labs / 115 questions).
- **Segmentation drag & selection control (`grabScope`, default `Organ`):** Dissection controls provide a **System | Organ | Part** toggle so dragging or selecting an organ (e.g., liver, heart, lungs, brain) or multi-head muscle (biceps, triceps, deltoid, gastrocnemius, etc.) moves and inspects it as one atomic unit with single-step undo, while `System` moves a whole system and `Part` exposes individual sub-meshes.
- **23 labs, 115 questions across 8 blocks:** Recent M1 / Step 1 additions include `coronary-circulation` (Female HRA), `posterior-mediastinum`, `cerebral-arteries`, `forearm-elbow`, `leg-ankle-foot`, and `retroperitoneum-aorta` (Male BP3D).
- **Spaced review & lesson UX:** Built-in `streak` and `nextReview` scheduling, `Review` filter + `Due` badges, JSON Backup/Restore, active **"Try in 3D"** prompts, and final-step **Self-check** checklists.
- **Cross-sectional `Slice` tool & fixes:** 3-axis WebGL clipping plane (**Axial / Coronal / Sagittal**), `Focus` preserves `Isolate`, eye icons sync during `Isolate`, and 5 misclassified male leg muscles are corrected in `app/discovery.ts`.

## Run and Verify

Use Node.js 24 to match [CI](.github/workflows/atlas.yml). Models are included locally.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run dev                                  # http://127.0.0.1:3016/
npm test                                     # tsc --noEmit + oxlint + 11 validate-*.mjs scripts
npm run build                                # vite build && node scripts/pack-lessons.mjs
node scripts/validate-discovery.mjs --exhaustive
npm run preview                              # http://127.0.0.1:4173/
npm run plates                               # Regenerate static preview plates
```

Never commit `dist/`. Keep lesson and structure IDs stable for saved progress, spaced review state, and shared URLs. Progress, bookmarks, and scores are scoped per browser origin.

## Checks That Need a Person or a Browser

- **Teaching & spaced review.** Trace a [guided lab](https://anaba5is.github.io/Human-Atlas/?practical=cardiac-flow&track=all) through a missed question and **Review in 3D**. Verify that feedback teaches the distinction, the answer key is defensible, and the selected mesh matches the claim. Check the **Review due** flow and JSON export/import round-trip.
- **Spatial & cross-sectional learning.** In the [exploded thorax](https://anaba5is.github.io/Human-Atlas/?body=male&region=thorax&layout=explode), uncover a deeper structure, orbit, test `Isolate` + `Focus`, undo, and reassemble. Test the **Slice** tool across Axial, Coronal, and Sagittal planes.
- **Model provenance & gaps.** [All labs](https://anaba5is.github.io/Human-Atlas/?course=1&track=all) combines Male BodyParts3D 4.0 (0 peripheral limb/trunk nerves, 3 lymphatic parts, no thyroid, no serous membranes) with native Female HRA v1.10 (detailed brain, kidney, heart/coronaries, lungs, female pelvis; limited native muscles/skeleton). The [female explorer](https://anaba5is.github.io/Human-Atlas/?body=female&region=thorax) can show fitted donor layers, and the [BoneHub CT skeleton](https://anaba5is.github.io/Human-Atlas/?body=female&model=bonehub) uses its own pose. Keep these distinctions visible and preserve [public/ATTRIBUTION.md](public/ATTRIBUTION.md).
