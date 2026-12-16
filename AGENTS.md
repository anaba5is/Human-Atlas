# Human Atlas — Cross-Agent Instructions

[Live atlas](https://anaba5is.github.io/Human-Atlas/) · [Source fork](https://github.com/anaba5is/Human-Atlas) · [Roadmap](docs/roadmap.md) · [Course map](docs/course-map.md) · [Independent review prompt](docs/gemini-review.md) · [Attribution](public/ATTRIBUTION.md)

This is the canonical instruction file for **Codex, Claude, Gemini, and Antigravity** agents working on Human Atlas.

## Mission

Help a science graduate independently reach U.S. preclinical medical school gross anatomy standards (**AAA / USMLE Step 1 aligned**: spatial relationships, structure–function, cross-sectional orientation, and clinical reasoning) while building an open-source educational platform for others. Use U.S. English, assume college-level science, and judge changes by what a learner can explain and recall after closing the app.

## Architecture & Stack

- **Runtime & tooling:** Node.js 24 (matches [CI](.github/workflows/atlas.yml)), React 19, Vite 8, Three.js, TypeScript (`strict`), `oxlint`.
- **Rendering:** Merged GPU-batched geometry with per-structure textures for transforms, visibility, and selection, paired with separate component geometry for accurate picking and 3-axis WebGL clipping planes.
- **Bundles:** `npm run build` runs `vite build && node scripts/pack-lessons.mjs` to produce per-lesson study bundles in `dist/`.

| Area | Key files |
| --- | --- |
| React entry, URL state, screen shell | `web/main.tsx`, `app/page.tsx` |
| Course readings, sequence, resume | `app/course-content.ts`, `app/curriculum.ts`, `app/Library.tsx` |
| Labs, questions, spaced review, feedback | `app/practicals.ts`, `app/lessons/regions.ts`, `app/lessons/preclinical.ts`, `app/lessons/male-preclinical.ts`, `app/question-links.ts`, `app/Study.tsx` |
| Sessions, scores, progress storage | `app/studio.ts` |
| Three.js scene, clipping, picking, layout | `app/scene.tsx`, `app/scene-math.ts`, `app/explosion-layout.ts`, `app/dissection.ts` |
| Search, layers, medical inspector | `app/discovery.ts`, `app/Explore.tsx`, `app/medical-notes.ts`, `app/Inventory.tsx` |
| Model metadata, female fit, CT skeleton | `app/anatomy.ts`, `app/female-fit.ts`, `app/osteology.ts`, `app/bone-notes.ts` |

## Commands

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run dev                                  # Dev server: http://127.0.0.1:3016/
npm test                                     # tsc --noEmit + oxlint + 11 scripts/validate-*.mjs checks
npm run build                                # vite build && node scripts/pack-lessons.mjs
node scripts/validate-discovery.mjs --exhaustive
npm run preview                              # Production preview: http://127.0.0.1:4173/
npm run plates                               # Regenerate static preview plates from local geometry
```

## Non-Negotiable Guardrails

1. **Never commit `dist/`.** Edit source files only; `dist/` is build output.
2. **Keep IDs stable.** Lesson IDs and structure IDs must remain backwards-compatible for saved browser progress, spaced-review records, and shared URLs.
3. **Deploy awareness.** Pushing to `main` triggers GitHub Actions CI and deploys to GitHub Pages once checks pass.
4. **License & provenance separation.** Application code is MIT (`LICENSE`). Current anatomical datasets are CC BY 4.0 (future Z-Anatomy derivatives will be CC BY-SA 4.0). Keep model sources, fitted donor layers, and coverage gaps transparent in `public/ATTRIBUTION.md` and the UI.
5. **Local storage scope.** Progress, bookmarks, and review schedules live in browser storage per origin (`3016`, `4173`, and the live site have separate histories).

## Current State & Product Decisions

- **3D spatial view over 2D flat inventory:** The layout dock provides **Body (`1`)**, **Systems (`2`)**, a `0–100%` spatial spread slider, and **Parts (`3`)** — keeping all structures in interactive 3D space so learners can freely rotate/orbit/move around them and click any part to open its structured detail card. `?layout=inventory` maps to 3D `Parts` spread.
- **Segmentation drag & selection control (`grabScope`, default `Organ`):** Dissection controls include a **System | Organ | Part** toggle (`app/dissection.ts`, `app/scene.tsx`, `app/Inventory.tsx`) so clicking or dragging an organ or multi-head muscle moves and inspects it as one atomic unit (with single-step `Cmd/Ctrl+Z` undo and one-click Return), while `System` moves an entire anatomical system and `Part` lets learners pull apart individual sub-meshes.
- **Male-focused default curriculum (23 total labs / 115 questions; 16 Male labs / 80 questions by default):** Default course track is `Male labs` until a higher-fidelity female / full-body dataset is sourced (`All labs` remains selectable for the 7 HRA female labs). Recent Male M1 / Step 1 additions: `posterior-mediastinum`, `cerebral-arteries`, `forearm-elbow`, `leg-ankle-foot`, and `retroperitoneum-aorta` (plus `coronary-circulation` on Female HRA).
- **Structured medical inspector (`app/medical-notes.ts`):** 164 high-yield preclinical reference cards (**Function, Attachments/Relations, Innervation + Spinal Levels, Blood Supply, Clinical Correlate**) displayed in the popup `Details` panel.
- **Built-in spaced review & lesson UX:** Tracks `streak` and `nextReview` (`[1, 3, 7, 14, 30]` days), adds a `Review` queue + `Due` badges, JSON progress Backup/Restore, active **"Try in 3D"** cues, and final-step **Self-check** checklists (holding off on external Anki/plugin integrations for now).
- **Cross-sectional study (`Slice` tool) & data fixes:** 3-axis WebGL clipping plane (**Axial / Coronal / Sagittal**), `Focus` preserves `Isolate`, eye icons sync during `Isolate`, and 5 misclassified male leg muscles (`fibularis longus/brevis/tertius`, `tibialis anterior/posterior`) are fixed to `muscular` in `app/discovery.ts`.

## Verified Dataset Gaps

Design labs, questions, and UI notes around these verified mesh boundaries—never claim a missing structure is selectable in 3D:

- **Male BodyParts3D 4.0 (2,234 structures):** **0** peripheral limb/trunk nerves (only CNS + orbital nerves), **3** lymphatic parts (spleen + 2 thymus lobes), **no thyroid gland**, and **no serous membranes**.
- **Female HRA v1.10 (964 native / 1,220 composite):** High-detail brain (283 parts), kidney (87 parts), heart/coronaries, lungs, and female pelvis, but limited native muscles and skeleton (supplemented by fitted donor meshes; the separate BoneHub CT skeleton uses its own pose).

## Multi-Agent Coordination Protocol

- **Before starting work:**
  1. Read `AGENTS.md` and `docs/roadmap.md`.
  2. Run `git status` and `npm test` to confirm a clean baseline.
- **While working:**
  - Stay within the requested scope; do not break existing validators or lesson/structure IDs.
  - When adding labs, verify geometry visibility, picking, and clinical accuracy against the actual dataset.
- **After finishing work:**
  1. Update `docs/roadmap.md` and `docs/course-map.md` (and `README.md` if counts/routes changed) when scope or curriculum changes.
  2. Run `npm test && npm run build`.
  3. Commit cleanly with clear provenance and without `dist/` or untracked scratch files.
