# Human Atlas project handoff

[Live atlas](https://anaba5is.github.io/Human-Atlas/) · [Source fork](https://github.com/anaba5is/Human-Atlas) · [Independent review prompt](docs/gemini-review.md) · [Course map](docs/course-map.md)

Human Atlas is for a science graduate studying gross anatomy independently on a laptop. The goal is to explain spatial relationships, reason through a new case and recall the anatomy from another viewpoint. Use U.S. English and assume college-level science. Judge the app by what a learner can do after closing it.

For a review, start with the live experience if available. Report the scope of your checks, including any limits on browser, source or reference access. For implementation, follow the owner's requested scope. A push to this fork's `main` triggers a public GitHub Pages release after checks pass.

## Run and verify

Use Node.js 24 to match [CI](.github/workflows/atlas.yml). From the repository root, install once and start the local site. The models are included.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run dev
```

Open [the development server](http://127.0.0.1:3016/). For the production path, run these commands in another terminal and open [the preview](http://127.0.0.1:4173/).

```sh
npm test
npm run build
node scripts/validate-discovery.mjs --exhaustive
npm run preview
```

The build uses [pack-lessons.mjs](scripts/pack-lessons.mjs) to generate smaller study bundles from the full models. Test direct lesson links in the preview. Edit source files and keep generated `dist/` out of commits. Progress, bookmarks and scores are local to each browser origin, so the two ports and the live site have separate histories.

## Where to work

| Area | Key files |
| --- | --- |
| React entry, URL parameters, screen state | [web/main.tsx](web/main.tsx), [app/page.tsx](app/page.tsx) |
| Course readings, sources, ordering and resume | [course-content.ts](app/course-content.ts), [curriculum.ts](app/curriculum.ts), [Library.tsx](app/Library.tsx) |
| Labs, questions and feedback | [practicals.ts](app/practicals.ts), [lessons/regions.ts](app/lessons/regions.ts), [question-links.ts](app/question-links.ts), [Study.tsx](app/Study.tsx) |
| Sessions, scores and test scenes | [studio.ts](app/studio.ts) |
| Three.js rendering, picking, camera and movement | [scene.tsx](app/scene.tsx), [scene-math.ts](app/scene-math.ts), [explosion-layout.ts](app/explosion-layout.ts), [dissection.ts](app/dissection.ts) |
| Search, layers and inventory | [discovery.ts](app/discovery.ts), [Explore.tsx](app/Explore.tsx), [Inventory.tsx](app/Inventory.tsx) |
| Model metadata, composite fit and CT skeleton | [anatomy.ts](app/anatomy.ts), [female-fit.ts](app/female-fit.ts), [osteology.ts](app/osteology.ts), [bone-notes.ts](app/bone-notes.ts) |

## Checks that need a person or a browser

- **Teaching.** Trace a [guided lab](https://anaba5is.github.io/Human-Atlas/?practical=cardiac-flow&track=male) through a missed question and **Review in 3D**. Verify that the explanation teaches the distinction, the answer key is defensible and the selected mesh represents the claim. Keep lesson and structure IDs stable for saved progress and shared links. [Automated checks](README.md#validate) cover structure and visibility. Faculty review and evidence of retention remain separate questions.
- **Spatial learning.** In the [exploded thorax](https://anaba5is.github.io/Human-Atlas/?body=male&region=thorax&layout=explode), uncover a deeper structure, orbit, undo and reassemble. Check whether a learner can still explain the original relationship. Try a trackpad and keyboard when available.
- **Model provenance.** The default track uses BodyParts3D male anatomy. [All labs](https://anaba5is.github.io/Human-Atlas/?course=1&track=all) adds native Human Reference Atlas female structures. The [female explorer](https://anaba5is.github.io/Human-Atlas/?body=female&region=thorax) can also show fitted donor layers. The [BoneHub CT skeleton](https://anaba5is.github.io/Human-Atlas/?body=female&model=bonehub) has its own pose. Keep these distinctions visible, document coverage gaps, and preserve [credits and adaptation records](public/ATTRIBUTION.md).
