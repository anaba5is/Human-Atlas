# Human Atlas

A browser-based 3D anatomy explorer with movable structures and a guided gross anatomy course. This is a study-oriented fork of [slorksmo/Human-Atlas](https://github.com/slorksmo/Human-Atlas). The [original deployment](https://atlas.taim.best/) runs the upstream viewer.

[Open Human Atlas](https://anaba5is.github.io/Human-Atlas/) · [Start the course](https://anaba5is.github.io/Human-Atlas/?course=1&track=male&block=foundations) · [Try dissection](https://anaba5is.github.io/Human-Atlas/?body=male&region=thorax&layout=explode) · [Course map](docs/course-map.md) · [Roadmap](docs/roadmap.md)

## Run locally

Use Node.js 22.13 or newer. The model files are included. No account or API key is required.

```sh
npm ci
npm run dev
```

Open [the atlas](http://127.0.0.1:3016/) or start with the [female thorax](http://127.0.0.1:3016/?body=female&region=thorax). To test a static build, run `npm run build` followed by `npm run preview`, then visit [the preview](http://127.0.0.1:4173/). Serve the built `dist/` at the root of a static host.

## Study

Start with [Orientation and body cavities](https://anaba5is.github.io/Human-Atlas/?course=1&track=male&block=foundations). Each of the eight blocks starts with a short reading, then a sequence of guided 3D labs and practicals. The [course map](docs/course-map.md) explains prerequisites, sources, model limitations and further study. The order draws on US medical school objectives and is independent of any individual school.

- [Male labs](https://anaba5is.github.io/Human-Atlas/?course=1&track=male) is the default course route. It spans all eight blocks with 18 labs and 90 questions.
- [All labs](https://anaba5is.github.io/Human-Atlas/?course=1&track=all) adds seven complementary HRA female labs. The full sequence has 42 short readings, 125 guided steps, 75 model selections and 50 applied clinical questions.
- [Cumulative practical](https://anaba5is.github.io/Human-Atlas/?practical=mixed&quiz=1&track=male) covers one question per lab with rotated review camera angles. Five rounds cover every question. Switch 3D spotters between **Click in 3D** and **Type name** (reverse free-recall). Built-in spaced review schedules missed and completed labs for review, and you can export or restore local progress as JSON. During feedback, choose **Review in 3D** to revisit the relevant teaching step without losing the current result.

| Block | Lab | Model | Estimated time |
| --- | --- | --- | --- |
| Orientation and body cavities | [01 · Cavities and thoracic landmarks](https://anaba5is.github.io/Human-Atlas/?practical=thoracic-map) | male | 9 min |
| Back and spinal cord | [02 · Vertebral landmarks and curves](https://anaba5is.github.io/Human-Atlas/?practical=spinal-column) | male | 9 min |
| Shoulder to hand | [03 · Rotator cuff and shoulder mechanics](https://anaba5is.github.io/Human-Atlas/?practical=rotator-cuff) | male | 10 min |
| Shoulder to hand | [04 · Elbow, forearm compartments and arterial supply](https://anaba5is.github.io/Human-Atlas/?practical=forearm-elbow) | male | 10 min |
| Shoulder to hand | [05 · Wrist and carpal tunnel](https://anaba5is.github.io/Human-Atlas/?practical=wrist-hand) | male | 9 min |
| Hip to foot | [06 · Hip stability and the thigh](https://anaba5is.github.io/Human-Atlas/?practical=hip-thigh) | male | 10 min |
| Hip to foot | [07 · Knee restraints and injury patterns](https://anaba5is.github.io/Human-Atlas/?practical=knee-stability) | female | 9 min |
| Hip to foot | [08 · Leg compartments, ankle mortise and pulses](https://anaba5is.github.io/Human-Atlas/?practical=leg-ankle-foot) | male | 10 min |
| Lungs, heart and circulation | [09 · Trachea and bronchial branching](https://anaba5is.github.io/Human-Atlas/?practical=bronchial-tree) | male | 8 min |
| Lungs, heart and circulation | [10 · Cardiac inflow and outflow](https://anaba5is.github.io/Human-Atlas/?practical=cardiac-flow) | male | 10 min |
| Lungs, heart and circulation | [11 · Coronary circulation and ischemic territories](https://anaba5is.github.io/Human-Atlas/?practical=coronary-circulation) | female | 10 min |
| Lungs, heart and circulation | [12 · Lobes, fissures and lung roots](https://anaba5is.github.io/Human-Atlas/?practical=lung-roots) | female | 9 min |
| Lungs, heart and circulation | [13 · Lung lobes, fissures and bronchopulmonary segments](https://anaba5is.github.io/Human-Atlas/?practical=male-lung-lobes) | male | 9 min |
| Lungs, heart and circulation | [14 · Diaphragmatic hiatuses and posterior mediastinum](https://anaba5is.github.io/Human-Atlas/?practical=posterior-mediastinum) | male | 9 min |
| Gut, liver and kidneys | [14 · Pancreas and the portal confluence](https://anaba5is.github.io/Human-Atlas/?practical=pancreatic-relations) | male | 10 min |
| Gut, liver and kidneys | [15 · Abdominal aorta, kidneys and retroperitoneal relations](https://anaba5is.github.io/Human-Atlas/?practical=retroperitoneum-aorta) | male | 10 min |
| Gut, liver and kidneys | [16 · Colonic blood supply and border zones](https://anaba5is.github.io/Human-Atlas/?practical=mesenteric-supply) | female | 10 min |
| Gut, liver and kidneys | [17 · From papilla to renal pelvis](https://anaba5is.github.io/Human-Atlas/?practical=renal-drainage) | female | 8 min |
| Pelvis and perineum | [18 · Bladder, prostate and seminal tract](https://anaba5is.github.io/Human-Atlas/?practical=male-pelvic-organs) | male | 9 min |
| Pelvis and perineum | [19 · Pelvic spaces and the adnexa](https://anaba5is.github.io/Human-Atlas/?practical=pelvic-relations) | female | 10 min |
| Head, neck and brain | [20 · Larynx and anterior neck](https://anaba5is.github.io/Human-Atlas/?practical=larynx-neck) | male | 9 min |
| Head, neck and brain | [22 · Thyroid, carotid sheath and anterior neck](https://anaba5is.github.io/Human-Atlas/?practical=thyroid-neck) | male | 9 min |
| Head, neck and brain | [23 · Ventricles and CSF flow](https://anaba5is.github.io/Human-Atlas/?practical=csf-pathways) | male | 10 min |
| Head, neck and brain | [24 · Circle of Willis and stroke territories](https://anaba5is.github.io/Human-Atlas/?practical=cerebral-arteries) | male | 10 min |
| Head, neck and brain | [25 · Eye movements and cranial nerves](https://anaba5is.github.io/Human-Atlas/?practical=orbital-motility) | female | 9 min |

Tap a part during a guided step to inspect it. Clear the selected label to return to the teaching highlight. The first answer counts. Retry missed questions from the results screen. Bookmarks, last lesson positions and scores stay in local browser storage for the current origin. A shared study link identifies a lesson step or starts a fresh practical.

Each lesson links to written references, including [Michigan Medicine BlueLink](https://sites.google.com/a/umich.edu/bluelink/resources/learning-objectives) and [Texas Tech anatomy labs](https://anatomy.ttuhscep.edu/cardiovascular_system/heart.html). These are original educational exercises. They have not undergone independent faculty review. The universities have no affiliation with this fork.

## Explore

Use the same body to explore the [lungs](https://anaba5is.github.io/Human-Atlas/?body=male&region=lungs&layout=explode), [stomach and pancreas](https://anaba5is.github.io/Human-Atlas/?body=male&region=stomach&layout=explode) or [thyroid](https://anaba5is.github.io/Human-Atlas/?body=male&region=neck). Both references include these regions. With **Lungs** selected, choose **Surfaces**, **Branches** or **Both**. In the abdomen, **Organs** separates the stomach from the liver while keeping the individual organs together. Choose **Body** to restore the assembled view.

**Try the sternum exercise.** Open the [male thorax](https://anaba5is.github.io/Human-Atlas/?body=male&region=thorax&layout=explode), drag the sternum aside, and follow the line back to its original position. Drag empty space to orbit. Use **Return part** to put it back, **Cmd/Ctrl + Z** to undo a move, or **Body** to reassemble everything. **Systems** separates intact systems. **Parts** spreads individual structures. Select **Hold in place** to keep the target at its original position as the surrounding structures separate. In a teaching step, use **Move parts** to uncover a deeper structure. Tests always open in their prescribed view.

- Choose a reference body. **Regions** opens a framed anatomical group. The same region stays selected when you change bodies. The anatomical inventories differ.
- Choose a system name to show a single layer. Toggle its eye to combine systems. Press **1** for the assembled body, **2** for 3D system separation, and **3** for 3D spatial part separation. Use the **System / Organ / Part** toggle (defaults to **Organ**) to control whether dragging and clicking moves a whole system, an intact organ/muscle, or an individual subpart.
- Use the **Slice** tool in the camera rail for live **Axial, Coronal, and Sagittal** WebGL cross-sections.
- Clicking high-yield structures opens structured preclinical reference cards covering function, attachments/relations, innervation, blood supply, and clinical correlates.
- Use **/** or **Cmd/Ctrl + K** to search English terms, US abbreviations and source identifiers. Try IVC, LAD, breastbone or FMA7235. Saved structures are available through Search for the current body.
- Drag to orbit, scroll over a target to zoom, and Shift-drag or right-drag to pan. On touchscreens, use one finger to rotate or two fingers to pan and pinch. The hand button switches primary drag to pan.
- Use the orientation cube or Views menu for standard projections. L and R refer to the patient. The arrow keys rotate, **+** and **−** zoom, **0** fits, **P** toggles pan and **R** resets.
- Select a structure for more detail. **F** focuses it in context, with hatching where another layer obstructs it. **H** hides it. Use **Isolate** to remove the surroundings. **Esc** dismisses a panel.
- The help menu includes appearance, shortcuts and model credits.

Both reference bodies include [supplemental organs](docs/organ-sources.md). The male model includes fitted HuBMAP male lung surfaces. Both thyroid glands and the female stomach, esophagus and adrenal glands are fitted from CT masks. The female diaphragm uses a male reference. Choose **Native only** under Systems for the original anatomy. The CT skeleton is separate. Thin serous membranes remain outside the selectable inventory.

## Female skeletal anatomy

[Open the female CT skeleton](https://anaba5is.github.io/Human-Atlas/?body=female&model=bonehub) to study 143 CT-derived segments from [BoneHub](https://bonehub.github.io/Educational-Atlas/). This is a separate female scan with its own pose and 12 region presets. It retains grouped phalanges, incomplete elbow coverage and six labeled lumbar vertebrae. The organ composite uses the HRA reference with separately marked supplementary anatomy. The CT skeleton contains no fitted male bones.

All 170 individual and grouped selections include a concise note with a link to OpenStax or specimen documentation.

The prepared models are included. To rebuild the CT set, use a scratch directory with `node scripts/build-bonehub-source.mjs <directory>`, then `node scripts/build-bonehub.mjs <directory>`. Check input and output integrity with `node scripts/validate-bonehub.mjs <directory>`. Source versions, changes and citations are in the [credits](public/ATTRIBUTION.md).

## The anatomy

The organ explorer includes two reference bodies. They come from separate research projects, so their coverage differs and they are not directly comparable.

| | Source | Structures | Named concepts | Systems | Triangles | Download |
| --- | --- | --- | --- | --- | --- | --- |
| Male | BodyParts3D 4.0 | 2,262 | 3,461 | 15 | 2,310,717 | ~34 MB |
| Female | Human Reference Atlas v1.10 | 1,226 | 1,446 | 19 | 2,798,840 | ~37 MB |

The **male** body is a whole-body reference covering every modeled system, from MRI and anatomical illustration.

The **female** body is an assembly of body surface, brain, and selected organs, including female reproductive anatomy. It is far more detailed than the male body in some places — its brain arrives already divided into 283 individually selectable regions, and its kidney into 87 — and far thinner in others. Of its 1,226 structures, 964 are native. The remaining 262 fill gaps its source does not model, and are described under [Filling the gaps](#filling-the-gaps).

Neither body represents every human structure or variation. Individual meshes are distinct from named concepts, which may group several meshes. This is an educational explorer, not a diagnostic or surgical tool.

## How it works

Geometry is merged into batches and drawn with per-structure GPU textures controlling translation, visibility, and selection, while separate component geometry supports accurate picking. Exploded layouts pack only the visible pieces. Rendering updates when the scene changes, so orbit controls stay responsive without thousands of separate draw calls.

Optional WebMCP tools expose anatomy search and inspection to compatible browsers. The visible interface works without them.

## Filling the gaps

See [the supplement inventory and regeneration steps](docs/organ-sources.md) for the additional male and female organs. Run that step after rebuilding the base data.

The HRA reference lacks most skull, rib and limb structures. The composite draws its fitted bones and lower limb muscles as two separately labeled systems. Use the Native only preset to hide these sources. The fit script in scripts/fit-female.py adjusts selected donor meshes. It keeps the native HRA geometry unchanged.

### Leg muscles from a second female body

The female source carries sixteen muscles in total, all in the eye and the knee. `scripts/import-lower-limb.mjs` fills the legs from [Andreassen et al. (2023)](https://doi.org/10.1038/s41597-022-01905-2), who segmented 76 lower-limb muscles from the Visible Human Female and released them under CC BY 4.0.

Both bodies model the hip bone, femur, patella, tibia, and fibula, so each group of muscles is fitted to the bones it actually spans — the hip muscles to the pelvis and femur, the thigh to the femur and patella, the calf to the tibia and fibula. The fit is a rotation, a uniform scale, and a translation, so no muscle is distorted, and each group gets its own scale and position so that a difference in limb posture between the two women does not carry through.

The rotation, though, is settled once for the whole import, from the centres of all twelve bones both bodies share. It has to be: an upright bounding box has the same corners however the structure inside it is turned, so fitting box to box cannot tell a pelvis from an upside-down one and will happily report a few millimetres of error either way. Bone centres encode the real arrangement and rule that out.

The two women turn out to be nearly the same size — fitted scales run 0.98 to 1.01 — and the shared bones agree to within 17 to 36 mm depending on the group. The check that matters is anatomical rather than numerical: in this body, gluteus medius ends 7 mm below the top of the pelvis and gluteus maximus 30 mm below, against 6 mm and 36 mm in the donor.

The female composite currently lacks upper-limb muscles. Its fitted upper-limb bones come from BodyParts3D. The separate [female CT skeleton](#female-skeletal-anatomy) provides a second way to study these bones in their original pose.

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

The fitted bones support spatial orientation. Their shape reflects the male source, so they cannot establish female bone morphology. The pelvis comes from the female HRA reference. See the [composite adjustments](public/ATTRIBUTION.md#composite-geometry-adjustments) for the additional fitting applied in this fork.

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

## Validate

```sh
npm test
npm run build
node scripts/validate-discovery.mjs --exhaustive
```

The checks cover all three geometry inventories, model buffers, search and anatomical groupings, exploded layouts, gestures, camera fits and the practical questions. The practical validator raycasts the original triangle buffers at five viewport sizes and tests nearby taps against occluding structures. These checks address software behavior and visibility. Independent anatomical review and physical touchscreen testing remain separate.

Use `npm run plates` to regenerate the static preview illustrations from the local geometry.

## Deploy

GitHub Actions tests the atlas and publishes the verified build to GitHub Pages on updates to main. For other static hosts, serve the files inside dist. Paths are relative, so a subdirectory is supported.

## Credits and licence

Application code is released under the [MIT License](LICENSE).

Anatomical data is separately licensed **CC BY 4.0**, which requires that attribution travel with it. Full credits, source links, and a record of every adaptation are in [ATTRIBUTION.md](public/ATTRIBUTION.md), which ships with the site. In short:

- **BodyParts3D**, © The Database Center for Life Science — the male body.
- **Human Reference Atlas**, HuBMAP, by Kristen Browne and Heidi Schlehlein, built on the Visible Human Project of the U.S. National Library of Medicine — the female body.
- **Andreassen et al. (2023)**, University of Denver — the female lower-limb muscles.
- **BoneHub Educational Atlas**, Alavi and Asseln (2026) and Andreassen et al. (2023) — the separate [Visible Human Female CT skeleton](public/ATTRIBUTION.md#visible-human-female-skeleton).
- **HuBMAP male lung and TotalSegmentator CT Lite** — [fitted organ credits](public/ATTRIBUTION.md#fitted-organ-surfaces).

Third-party dependencies retain their own licences.
