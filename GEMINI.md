# Human Atlas — Gemini Project Handoff

[Live atlas](https://anaba5is.github.io/Human-Atlas/) · [Source fork](https://github.com/anaba5is/Human-Atlas) · [Canonical agent instructions](AGENTS.md) · [Roadmap](docs/roadmap.md) · [Independent review prompt](docs/gemini-review.md) · [Course map](docs/course-map.md)

Read [AGENTS.md](AGENTS.md) and [docs/roadmap.md](docs/roadmap.md) for the canonical architecture, verified dataset gaps, and multi-agent protocol shared across Codex, Claude, Gemini, and Antigravity.

## Mission & Review Standard

Human Atlas helps a science graduate independently reach U.S. preclinical medical school gross anatomy standards (**AAA / USMLE Step 1 aligned**: spatial relationships, structure–function, cross-sectional orientation, and clinical reasoning) while building an open-source educational platform. Use U.S. English, assume college-level science, and judge the app by what a learner can do after closing it.

For a review, start with the live experience if available and report the scope of your checks (including any limits on browser, source, or reference access). For implementation, follow the requested scope. Pushing to `main` triggers a public GitHub Pages release after CI passes.

## Current Sprint Highlights

- **Default track & UX fixes:** Course defaults to **All labs**; `Focus` preserves `Isolate` mode; layer eye icons stay synced during `Isolate`; `1 visible part` singularization fixed; Inventory `List` range clarified.
- **20 labs, 100 questions across 8 blocks:** Adds `coronary-circulation` (Female HRA), `posterior-mediastinum` (Male BP3D), and `cerebral-arteries` (Male BP3D).
- **Spaced review:** Built-in `streak` and `nextReview` scheduling, **Review due** filter, and JSON progress export/import.
- **Cross-sectional `Slice` tool:** 3-axis WebGL clipping plane (**Axial / Coronal / Sagittal**).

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
