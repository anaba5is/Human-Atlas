# Human Atlas

A browser-based 3D anatomy explorer with short dissection lessons and practical exams. This is a study-oriented fork of [slorksmo/Human-Atlas](https://github.com/slorksmo/Human-Atlas). The [original deployment](https://atlas.taim.best/) runs the upstream viewer.

## Run locally

Use Node.js 22.13 or newer. The model files are included. No account or API key is required.

```sh
npm ci
npm run dev
```

Open [the atlas](http://127.0.0.1:3016/) or start with the [female thorax](http://127.0.0.1:3016/?body=female&region=thorax). To test a static build, run `npm run build` followed by `npm run preview`, then visit [the preview](http://127.0.0.1:4173/). Serve the built `dist/` at the root of a static host.

## Study

The four English practicals use female HRA geometry. Each has five short readings, three unlabeled 3D selections and two applied multiple-choice questions. Enter through **Practicals** or use a direct link.

| Practical | Time | Task |
| --- | --- | --- |
| [Lobes, fissures and lung roots](http://127.0.0.1:3016/?practical=lung-roots) | 9 min | Compare bronchial branches and pulmonary artery position. |
| [Cardiac inflow and outflow](http://127.0.0.1:3016/?practical=cardiac-flow) | 10 min | Reconstruct valve relationships and reason through pressure changes. |
| [From papilla to renal pelvis](http://127.0.0.1:3016/?practical=renal-drainage) | 8 min | Follow a collecting branch and localize an obstruction. |
| [Pelvic spaces and the adnexa](http://127.0.0.1:3016/?practical=pelvic-relations) | 10 min | Relate the ureter, uterine artery, peritoneal reflections and ovarian attachments. |

Tap a part during a guided step to inspect it. Clear the selected label to return to the teaching highlight. The first answer counts. Retry missed questions from the results screen. Bookmarks, last lesson positions and scores stay in local browser storage for the current origin. A shared study link identifies a lesson step or starts a fresh practical.

Each lesson links to written references, including [Michigan Medicine BlueLink](https://sites.google.com/a/umich.edu/bluelink/resources/learning-objectives) and [Texas Tech anatomy labs](https://anatomy.ttuhscep.edu/cardiovascular_system/heart.html). These are original educational exercises. They have not undergone independent faculty review. The universities have no affiliation with this fork.

## Explore

- Choose a reference body. **Regions** opens a framed anatomical group. The same region stays selected when you change bodies. The anatomical inventories differ.
- Choose a system name to show only that layer. Toggle its eye to combine systems. **Explode** spreads visible pieces for inspection.
- Use **/** or **Cmd/Ctrl + K** to search English or Arabic terms, US abbreviations and source identifiers. Try IVC, LAD, breastbone or FMA7235. Saved structures are available through Search for the current body.
- Drag to orbit, scroll over a target to zoom, and Shift-drag or right-drag to pan. On touchscreens, use one finger to rotate or two fingers to pan and pinch. The hand button switches primary drag to pan.
- Use the orientation cube or Views menu for standard projections. L and R refer to the patient. The arrow keys rotate, **+** and **−** zoom, **0** fits, **P** toggles pan and **R** resets.
- Select a structure for more detail. **F** focuses it in context, with hatching where another layer obstructs it. **H** hides it. Use **Isolate** to remove the surroundings. **Esc** dismisses a panel.
- The help menu includes language, appearance, shortcuts and model credits.

The female reference starts with a translucent body surface. **Add fitted bones & muscles** shows supplementary male-derived bones and donor leg muscles in place of the surface. These sources have different poses and should not be used for morphometric comparisons. The male lung selections show the bronchial and vascular trees. The female reference supplies lung segments. Thin serous membranes are discussed from source diagrams and are not separately selectable.

## The anatomy

Two reference bodies ship with the viewer. They come from separate research projects, so their coverage differs and they are not directly comparable.

| | Source | Structures | Named concepts | Systems | Triangles | Download |
| --- | --- | --- | --- | --- | --- | --- |
| Male | BodyParts3D 4.0 | 2,234 | 3,432 | 15 | 2,288,268 | ~34 MB |
| Female | Human Reference Atlas v1.10 | 1,220 | 1,439 | 18 | 2,765,488 | ~37 MB |

The **male** body is a whole-body reference covering every modeled system, from MRI and anatomical illustration.

The **female** body is an assembly of body surface, brain, and selected organs, including female reproductive anatomy. It is far more detailed than the male body in some places — its brain arrives already divided into 283 individually selectable regions, and its kidney into 87 — and far thinner in others. Of its 1,220 structures, 964 are its own; the remaining 256 fill gaps its source does not model, and are described under [Filling the gaps](#filling-the-gaps).

Neither body represents every human structure or variation. Individual meshes are distinct from named concepts, which may group several meshes. This is an educational explorer, not a diagnostic or surgical tool.

## Arabic

The interface, the system names, and the structure descriptions are written in both languages, and the layout mirrors to right-to-left from a single `dir` attribute on the document — the stylesheet uses logical properties throughout, so there is no second stylesheet to keep in step. Search matches either script and folds the Arabic letters that are written more than one way, so a query finds a term however it was typed.

Anatomical names are a harder problem than interface text, because a wrong term is worse than an English one: *ilium* and *ileum* differ by a letter in English and are unrelated words in Arabic. So the vocabulary is not translated by hand or by machine. Every concept in the male atlas carries its Foundational Model of Anatomy identifier, and Wikidata records the same identifier against items with Arabic labels, so `scripts/fetch-arabic-terms.mjs` joins the two exactly rather than matching on names. Wikidata is CC0, which is what makes the result redistributable.

That join alone reaches 21% of concepts. Most of what it misses is a side or a numbered variant of a name it did find, so those are composed from the base term with the agreement Arabic requires — gender taken from the head noun, and the definite article added when the phrase is definite either by its own article or by annexation. Coverage ends at 43% of the male atlas and 40% of the female, 1,900 terms in all. About 300 of them, the ones a reader is most likely to open, are checked by hand in `scripts/arabic-review.json`; those corrections are applied *before* composition, so every variant is built from a corrected base, and re-running the script never loses them.

Structures the vocabulary does not cover stay in English rather than being guessed at — ordinary in Arabic medical teaching, and honest about what is known. Where a name is translated, the English term appears beneath the Arabic one, so the reader always has the word the literature uses.

## How it works

Geometry is merged into batches and drawn with per-structure GPU textures controlling translation, visibility, and selection, while separate component geometry supports accurate picking. Exploded layouts pack only the visible pieces. Rendering updates when the scene changes, so orbit controls stay responsive without thousands of separate draw calls.

Optional WebMCP tools expose anatomy search and inspection to compatible browsers. The visible interface works without them.

## Filling the gaps

The female source models no skull, ribs, shoulder girdle, arm, or foot bones, and almost no muscle. Rather than show half a body, two sets of structures fill those gaps. Both are listed as systems of their own, drawn in their own colours, and switched off until asked for — a reader is never shown another body's anatomy without being told.

### Leg muscles from a second female body

The female source carries sixteen muscles in total, all in the eye and the knee. `scripts/import-lower-limb.mjs` fills the legs from [Andreassen et al. (2023)](https://doi.org/10.1038/s41597-022-01905-2), who segmented 76 lower-limb muscles from the Visible Human Female and released them under CC BY 4.0.

Both bodies model the hip bone, femur, patella, tibia, and fibula, so each group of muscles is fitted to the bones it actually spans — the hip muscles to the pelvis and femur, the thigh to the femur and patella, the calf to the tibia and fibula. The fit is a rotation, a uniform scale, and a translation, so no muscle is distorted, and each group gets its own scale and position so that a difference in limb posture between the two women does not carry through.

The rotation, though, is settled once for the whole import, from the centres of all twelve bones both bodies share. It has to be: an upright bounding box has the same corners however the structure inside it is turned, so fitting box to box cannot tell a pelvis from an upside-down one and will happily report a few millimetres of error either way. Bone centres encode the real arrangement and rule that out.

The two women turn out to be nearly the same size — fitted scales run 0.98 to 1.01 — and the shared bones agree to within 17 to 36 mm depending on the group. The check that matters is anatomical rather than numerical: in this body, gluteus medius ends 7 mm below the top of the pelvis and gluteus maximus 30 mm below, against 6 mm and 36 mm in the donor.

There is no equivalent open female source for the upper limb, so the arms carry bone only. No muscle is taken from the male body: muscle carries the build of the person it came from far too plainly for that to be honest.

### Bones from the male body

`scripts/borrow-anatomy.mjs` borrows 180 bones for the skull, chest, arms, and feet. Placement is measured, not eyeballed. Both bodies model the spine, sternum, pelvis, femur, tibia, fibula, patella, and brain, so each region is fitted by least squares to the structures it attaches to or encloses:

| Region | Bones | Fitted to | Scale |
| --- | --- | --- | --- |
| Skull and face | 22 | cervical spine, brain | 0.993 |
| Ribs and costal cartilage | 38 | thoracic spine, sternum | 0.875 |
| Shoulder, arm, hand | 64 | upper thoracic spine, sternum | 0.927 |
| Each foot and ankle | 28 | tibia and fibula of that leg | 0.898 |

Scale alone still leaves a limb in the donor's pose, and the two bodies do not stand alike — this one holds its arms further from the trunk and its feet straighter. So each limb is then turned about its own joint until it runs along the limb of this body's own surface:

| Limb | Turn | Reach |
| --- | --- | --- |
| Left arm | 21.4° | ×0.98 |
| Right arm | 23.4° | ×0.95 |
| Left foot | 18.4° | ×1.20 |
| Right foot | 16.8° | ×1.19 |

A bone turns as one rigid piece, about the centre of its rounded joint end, so the humeral head stays seated in the shoulder while the shaft swings out. Every anchor lands within 25 mm of its counterpart, and the result is checkable against the body surface: the brain sits wholly inside the borrowed cranium, the heart and lungs inside the borrowed ribcage, the foot bones inside the skin of the foot to within about a centimetre.

These remain a different person's bones, and a man's. They stand in for shape and position, and carry none of the skeletal differences between the sexes outside the pelvis, which is this body's own. Drop the system once a complete female source exists.

## Rebuilding the data

Browser-ready geometry is included, so rebuilding is optional. Simplification uses a 0.2% relative error limit per structure throughout.

**Male body** — obtain the BodyParts3D OBJ archive and English metadata tables, prepare the joined concepts and display-system mappings, then:

```sh
python3 scripts/convert-anatomy.py OBJ_DIRECTORY CONCEPT_MAP SYSTEM_MAP
node scripts/optimize-anatomy.mjs
node scripts/compress-models.mjs
```

**Female body** — download the source GLB and the Visible Human Female STL set linked in [ATTRIBUTION.md](public/ATTRIBUTION.md), then:

```sh
node --max-old-space-size=8192 scripts/convert-anatomy-glb.mjs v1.10.glb --supplement v1.5.glb
node --max-old-space-size=8192 scripts/optimize-anatomy.mjs atlas-female.json
node scripts/borrow-anatomy.mjs
node scripts/import-lower-limb.mjs path/to/"Final 3D STL Models-stl"
node scripts/compress-models.mjs
```

Keep that order. `borrow-anatomy` and `import-lower-limb` each append geometry to the end of the packaged chunks, and each replaces whatever its own previous run added, so either can be re-run on its own.

`--supplement` restores the ischium and pubis, which release v1.10 dropped and v1.5 carried; the bone geometry of the two releases is identical in world space, so the restored pieces need no fitting. Naming and system grouping live in `scripts/anatomy-female-systems.mjs`. Passing `--dump` to the converter prints the source scene graph without writing anything.

**Arabic vocabulary** — rebuild after changing either atlas, since it is keyed on their concept names:

```sh
node scripts/fetch-arabic-terms.mjs
```

It queries Wikidata and caches the answers in `scripts/arabic-wikidata.cache.json`; `--offline` rebuilds from that cache alone.

## Validate

```sh
npm test
npm run build
node scripts/validate-discovery.mjs --exhaustive
```

The checks cover both geometry inventories, model buffers, search and anatomical groupings, exploded layouts, gestures, camera fits and the practical questions. The practical validator raycasts the original triangle buffers at five viewport sizes and tests nearby taps against occluding structures. These checks address software behavior and visibility. Independent anatomical review and physical touchscreen testing remain separate.

Use `npm run plates` to regenerate the static preview illustrations from the local geometry.

## Deploy

Import the repository into Vercel as a Vite project; the included `vercel.json` configures `npm ci`, `npm run build`, and the `dist` output directory. Any static host works.

## Credits and licence

Application code is released under the [MIT License](LICENSE).

**The anatomy data is not.** It is licensed **CC BY 4.0**, which requires that attribution travel with it. Full credits, source links, and a record of every adaptation are in [ATTRIBUTION.md](public/ATTRIBUTION.md), which ships with the site. In short:

- **BodyParts3D**, © The Database Center for Life Science — the male body.
- **Human Reference Atlas**, HuBMAP, by Kristen Browne and Heidi Schlehlein, built on the Visible Human Project of the U.S. National Library of Medicine — the female body.
- **Andreassen et al. (2023)**, University of Denver — the female lower-limb muscles.
- **Wikidata** (CC0) — the Arabic anatomical vocabulary.

Third-party dependencies retain their own licences.

Issues and pull requests are welcome. For interaction problems, please include reproduction steps and browser and device details.
