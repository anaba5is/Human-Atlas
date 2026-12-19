# Anatomy data attribution

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

- License: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html (updated 2025-02-27)
- Dataset: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- License terms: https://creativecommons.org/licenses/by/4.0/
- Source geometry: `isa_BP3D_4.0_obj_99.zip`, BodyParts3D 4.0.
- English names and relationships: IS-A and PART-OF concept, element, and inclusion tables from the same archive.
- Publication: Mitsuhashi et al. (2009), BodyParts3D: 3D structure database for anatomical concepts. https://doi.org/10.1093/nar/gkn613

Adaptations: axes and units converted from millimeters/Z-up to meters/Y-up; translated to rest at the stage; geometry simplified using meshoptimizer with 0.2% relative error limit per structure; normals quantized to signed 16-bit; packed into binary chunks; curated display system groupings and colors. The source contains 2,234 individual OBJ meshes; all remain represented. The combined hierarchy contains 3,432 named FMA concepts, which may reference multiple meshes. Original source identity is preserved in the manifest.

Source OBJ comments mention an older CC BY-SA 2.1 Japan license. The official current database license linked above supersedes that legacy text and explicitly permits redistribution and adaptation under CC BY 4.0.

BodyParts3D represents an adult male reference anatomy based on TARO MRI and anatomical illustration refinements. It is not a complete model of every possible human anatomical structure or variation. This interface is educational and is not a clinical tool.

## Female reference anatomy

Kristen Browne and Heidi Schlehlein, Human Reference Atlas / HuBMAP, *3D Reference Organ Set for Female* (2023-2026). CC BY 4.0. Geometry adapted for this viewer. The viewer packages release **v1.10**, with eight pelvic structures carried over from **v1.5** as described below.

- Citation: Browne, Kristen, and Heidi Schlehlein. *3D Reference Organ Set for Female, v1.10*. HuBMAP, 2026. Dataset DOI `10.48539/HBM637.DWBM.744` (not yet resolving at the time of writing).
- Built on the Visible Human Dataset of the U.S. National Library of Medicine: Spitzer, Victor M., and David G. Whitlock. "The Visible Human Dataset: The Anatomical Platform for Human Simulation." *The Anatomical Record* 253, no. 2 (2002): 49-57.
- Reference library: https://humanatlas.io/3d-reference-library
- Original GLB: https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.10/assets/3d-vh-f-united.glb
- Supplement GLB: https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.5/assets/3d-vh-f-united.glb
- License: https://creativecommons.org/licenses/by/4.0/

Adaptations: node transforms baked and the native meter/Y-up coordinates translated onto the stage, coincident vertices welded and source normals averaged, geometry simplified with a 0.2% per-structure relative error bound, and normals quantized. Display systems follow the ten system nodes in the source scene graph, with the circulatory, nervous, skeletal, and reproductive subtrees split further to match the viewer's systems; colors are curated for this interface. A small number of source names carry spelling errors, which are corrected for display only. All 964 source meshes are represented, and the named source nodes become 1,173 selectable individual or compound concepts; a few collapse where a parent repeats its child's label and membership.

Release v1.10 dropped the ischium and pubis meshes that v1.5 carried. Because the bone geometry of the two releases is identical in world space — every shared skeletal structure matches to within floating-point noise — those eight pieces are taken from v1.5 and placed unmodified alongside the v1.10 geometry, rather than being fitted or approximated. The converter takes only the names listed in `CARRIED_OVER` in `scripts/anatomy-female-systems.mjs`, and a restored subtree contributes only its own concepts, so it never duplicates a group the current release already names. The pelvis is the most sexually dimorphic part of the skeleton, which is why the loss was worth reversing.

This is a reference assembly with whole-body surface and selected organs, including female reproductive anatomy. Its skeleton covers the vertebrae, sternum and manubrium, pelvis, and knee bones; there is no skull, rib, arm, hand, or foot bone in the source at any release. Its muscle coverage is limited to the eye and knee. It is not a complete model of every human structure or a single-person scan. Eight placenta and umbilical structures are classified under Pregnancy reference and hidden by default.

The two reference bodies come from separate projects and are not directly comparable in coverage or level of detail.

## Female lower-limb muscle

Thor E. Andreassen, Donald R. Hume, Landon D. Hamilton, Karen E. Walker, Sean E. Higinbotham, and Kevin B. Shelburne, *Three Dimensional Lower Extremity Musculoskeletal Geometry of the Visible Human Female and Male*, Scientific Data 10, 34 (2023). CC BY 4.0.

- Publication: https://doi.org/10.1038/s41597-022-01905-2
- Dataset: https://digitalcommons.du.edu/visiblehuman/1/ and https://simtk.org/projects/3d-vh-geometry
- Package used: `Final 3D STL Models-stl.zip` (Visible Human Female)
- License: https://creativecommons.org/licenses/by/4.0/
- Underlying imagery: the Visible Human Project, U.S. National Library of Medicine.

76 lower-limb muscles from this set are added to the female reference body, which models almost no muscle of its own. They are a second woman's anatomy, not this body's, and are labeled separately in the composite view. The native view omits them.

Adaptations: millimetres converted to metres; each group of muscles placed by a least-squares fit of a uniform scale and a translation onto the hip bone, femur, patella, tibia, and fibula that both bodies model, group by group so that a difference in limb posture between the two women does not carry through; the rotation between the two coordinate systems settled once for the whole import from the centres of all twelve shared bones, rather than per group from bounding boxes, which cannot distinguish a structure from an inverted one; vertices welded from the source triangle soup, normals derived and quantized, geometry simplified to the same 0.2% per-structure bound as the rest of the viewer. Fitted scales are 0.98 to 1.01 and the shared bones agree to within 17 to 36 mm. Placement is checked anatomically as well: gluteus medius ends 7 mm below the top of the pelvis here against 6 mm in the donor, and gluteus maximus 30 mm against 36 mm. Muscle names are expanded from the source file names, with four source misspellings corrected for display.

The bones, cartilage, and ligaments of this set are not used: the female reference already models the leg bones and the knee ligaments, and the donor's are not needed. No open female source covers the upper limb, so the arms carry borrowed male bone and no muscle.

## Female skeletal completion (BoneHub and HRA)

The native HuBMAP HRA Female release models the vertebrae, sternum, pelvis, and knee/leg bones, but omits the skull, ribs, costal cartilages, shoulder girdle, arms, hands, and feet. Instead of cross-sex borrowed male bones, Anatomy Studio registers 106 CT-derived Visible Human Female bones from the [BoneHub Educational Atlas](https://bonehub.github.io/Educational-Atlas/) (CC BY 4.0, credited below) together with landmark-anchored bilateral costal cartilage arches bridging BoneHub ribs 1 through 10 directly to the HRA Female manubrium and sternum via `scripts/import-female-bonehub-skeleton.py` (`public/models/female-bonehub-registered.bin` / `.bin.gz`, tagged `BH:*` in `public/models/atlas-female.json`). Both BoneHub and HRA Female originate from the National Library of Medicine Visible Human Female specimen. Regions are registered from shared cervical/thoracic vertebrae, sternum, and distal leg joints, cleaned to zero degenerate or open edges, and verified within 1 mm of the HRA Female skin shell (`HRAF0003`). BoneHub's partial right-elbow CT field of view, fused cranium+maxilla, and digit-grouped phalanges remain documented caveats.

## Anatomy Studio adaptations

This version adapts [slorksmo/Human-Atlas](https://github.com/slorksmo/Human-Atlas) and retains the upstream [MIT notice](./licenses/Human-Atlas.txt). The original model buffers are unchanged. The two explorer manifests append fitted parts, concept IDs and chunk references. The viewer regroups selected structures at runtime, including the male heart, atria, mitral leaflets, lung branches and selected mediastinal contents, and the female sternum, pelvic bones and aorta. The nine BodyParts3D hepatovenous segment meshes are displayed with the digestive system and grouped with the liver. The viewer also corrects selected system memberships and provides search synonyms. See `app/discovery.ts` for the mapping rules. These are display adaptations, and the source geometry remains subject to the licenses above.

The illustrations in `public/plates` are orthographic renderings of the credited BodyParts3D, HuBMAP and TotalSegmentator meshes. The renderer in `scripts/render-plates.mjs` uses custom lighting and colors, selects subsets of each region, omits the eyes from the brain thumbnails and sections the right HRA kidney to expose its collecting system. The female upper-limb thumbnail shows registered BoneHub female bones.

Guided lessons and questions use BodyParts3D or native HRA meshes as indicated in each unit. The block readings link to sources in `app/course-content.ts`. Lab references are defined in `app/practicals.ts`, `app/lessons/regions.ts`, `app/lessons/preclinical.ts` and `app/lessons/male-preclinical.ts`. No medical school, publisher or data provider has endorsed this adaptation.

The interface bundles [Geist](./licenses/Geist-OFL.txt) and [Newsreader](./licenses/Newsreader-OFL.txt) through Fontsource under the SIL Open Font License 1.1.


## Composite geometry adjustments

The composite view adjusts the pose and fit of 142 supplemental BodyParts3D bone and face meshes and 23 of the Andreassen muscle meshes. The fit uses the HRA skin as a spatial constraint. The original female structures remain unchanged. Runtime transforms, normal corrections and adjusted bounds are stored separately from the source geometry. The script `scripts/fit-female.py` regenerates `app/female-fit.json`. The full composite suppresses duplicate donor rectus femoris meshes when the native set is visible. The native buccal mucosa is hidden behind the fitted skull by default and can still be searched. These adjustments support orientation, not anatomical measurements.

## Visible Human Female skeleton

The [BoneHub Educational Atlas](https://bonehub.github.io/Educational-Atlas/) supplies the 143 CT-derived female skeletal meshes in the independent CT skeleton view. They are released under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Both citations requested by the publisher are given below.

- Alavi, S. H., and Asseln, M. (2026). [Visible Human Full-Skeleton 3D Bone Models](https://doi.org/10.57967/hf/10464). Hugging Face.
- Andreassen, T. E., Hume, D. R., Hamilton, L. D., Walker, K. E., Higinbotham, S. E. and Shelburne, K. B. (2023). [Three Dimensional Lower Extremity Musculoskeletal Geometry of the Visible Human Female and Male](https://doi.org/10.1038/s41597-022-01905-2). Scientific Data 10, 34.

The import uses the [pinned female educational STL files](https://github.com/BoneHub/Educational-Atlas/tree/c315569199186c94e72e4bc509cd0110eb3b78e6/webpage/Mesh/02_Female). Their original pose is preserved. The build shifts the origin, rotates coordinates to Y-up, converts millimeters to meters, merges identical vertices within each mesh, removes 42 degenerate triangles, recalculates normals, and packages the result for web delivery. English labels and region groups are provided for exploration.

The elbows are partially captured. Costal cartilage is absent. Each digit's phalanges share one label. The cranium includes the maxilla, and the sacrum includes the coccyx. This specimen has six labeled lumbar vertebrae. The CT view is separate from the HRA composite. It is not a co-registered organ overlay.

## Fitted organ surfaces

The additional geometry below is adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The source labels identify the original donors. A composite combines separate specimens for educational orientation. Its alignments, contacts and fine branches are approximate.

- Kristen Browne and Heidi Schlehlein, 2024. [3D Reference Organ for Lung, Male, v1.4](https://doi.org/10.48539/HBM532.KLZD.394). HuBMAP, based on the Visible Human Male from the National Library of Medicine. [Creator and license record](https://github.com/hubmapconsortium/hra-kg/blob/main/digital-objects/ref-organ/lung-male/v1.4/raw/metadata.yaml). The 27 hilar and segment surfaces are fitted to the male BodyParts3D thorax. The original BodyParts3D airways and vessels remain available. The donor airway geometry was omitted. Bilateral visceral pleura shells (`FIT:visceral-pleura-l`, `FIT:visceral-pleura-r` in `public/models/thorax-supplement-male.bin`) are derived from the refitted male lung surfaces with a 0.35 mm outward offset. The importer adjusts crossings where the nearest lung vertex is enclosed by the parietal pleura (`ZA:pleura`). Both sides retain crossings before and after the phrenic adjustments described below.

The additional male lung registration in `scripts/refit-male-lungs.py --refine-left` uses the above HuBMAP surfaces with BodyParts3D branch centroids and rib positions. It adjusts the left lung and its derived visceral shell using a shared displacement field, checks clearance against the separate Z-Anatomy parietal surface, and estimates the basal and superior lingular boundaries on the existing triangulation. These are registered teaching approximations. Native airways, right lung surfaces and donor parietal geometry are unchanged.
- Kristen Browne and Heidi Schlehlein, HuBMAP, *3D Reference Organ for Heart, Male, v1.3* ([3d-vh-m-heart.glb](https://cdn.humanatlas.io/digital-objects/ref-organ/heart-male/v1.3/assets/3d-vh-m-heart.glb), CC BY 4.0). Supplies the male interventricular septum (`FIT:interventricular-septum` in `public/models/thorax-supplement-male.bin`), registered onto the BodyParts3D male heart chambers via `scripts/import-male-thorax-gaps.py` (8-landmark + trimmed ICP RMS 4.80 mm, 0 vertices outside heart or skin).
- Fibrous pericardium (`FIT:fibrous-pericardium` in `public/models/pericardium-male.bin`, CC BY 4.0): smooth +2.2 mm volumetric envelope derived from the BodyParts3D male heart and intrapericardial great-vessel roots via `scripts/import-male-pericardium.py`, flattened inferiorly against the central tendon of the diaphragm and bounded outside the parietal pleura (`ZA:pleura`) and inside male skin (`FJ2810`). Pending independent anatomist review.
- Jakob Wasserthal and collaborators, University Hospital Basel. [TotalSegmentator dataset](https://zenodo.org/records/10047292) and [publication](https://doi.org/10.1148/ryai.230024). Combined labels and CT volumes by YongchengYAO, [TotalSegmentator CT Lite](https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite/tree/6f14b84ecf8ad7592fd7ad06c57c26d34ee61067) (CC BY 4.0). Case s1045 supplies the male thyroid surface and the paired axial abdominal CT slices below. Case s1159 supplies the female stomach, esophagus, thyroid, both adrenal glands, and deep back muscle groups.
- Female diaphragm (`FIT:diaphragm`, CC BY 4.0). Reconstructed by `scripts/import-female-diaphragm.py` from the credited HRA female lung, heart, liver, spleen and kidney surfaces and the registered CT Lite female stomach. The estimated dome replaces the previous male-derived buffer. Openings and thickness are illustrative, with no segmented attachment sites, crura or central tendon. The largest sampled overlap with adjacent organ envelopes is about 3.4 mm.
- Female brachiocephalic veins (CC BY 4.0). The two surfaces use labels 59 and 60 from the credited TotalSegmentator CT Lite female case s1159. The importer smooths, simplifies and fits the surfaces to HRA female superior vena cava and shoulder landmarks. Nearest vertex gaps are approximately 0.36 mm on the left and 0.32 mm on the right. These are registration checks only.

The supplemental meshes are packed in separate binary chunks with recalculated normals. The corresponding region illustrations render the same geometry. See the [reproduction notes](https://github.com/anaba5is/anatomy-studio/blob/main/docs/organ-sources.md).

## Z-Anatomy thoracic, abdominal, joint and peripheral nervous structures (CC BY-SA 4.0)

106 knee, thoracic membrane, nerve, mediastinal lymph node, peripheral nerve plexus, limb nerve, cranial nerve, abdominal wall, peritoneal, and abdominal/inguinal lymph node meshes in the male reference body come from [Z-Anatomy (`Z-Anatomy/Models-of-human-anatomy`)](https://github.com/Z-Anatomy/Models-of-human-anatomy) (`Startup.blend`), licensed under [Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/).

- **ShareAlike separation:** These meshes are packed into four standalone binary chunks (`public/models/zanatomy-joints-male.bin` / `.bin.gz`, `public/models/zanatomy-thorax-male.bin` / `.bin.gz`, `public/models/zanatomy-nerves-male.bin` / `.bin.gz`, and `public/models/zanatomy-abdomen-male.bin` / `.bin.gz`), plus optional lazy-loaded isolated high-detail buffers under `public/models/hd/` (`index.json` and 45 per-structure `.bin.gz` files built by `scripts/build-hd-lod.py`), and tagged with `ZA:` identifiers in `public/models/atlas.json`. They remain strictly separate from the MIT-licensed application code and the CC BY 4.0 BodyParts3D, HuBMAP, Andreassen, BoneHub, and TotalSegmentator buffers. Any redistribution or adaptation of `zanatomy-thorax-male.bin`, `zanatomy-nerves-male.bin`, `zanatomy-abdomen-male.bin`, or `public/models/hd/` must follow the CC BY-SA 4.0 ShareAlike terms.
- **Knees** (`zanatomy-joints-male.bin`, 14 meshes). Each side includes the anterior and posterior cruciates, the fibular collateral ligament, superficial and deep tibial collateral layers, and medial and lateral menisci. The source objects are from the Z-Anatomy release credited above. The adapted buffers, `app/male-joints.json` and knee review plates remain CC BY-SA 4.0. Blender evaluates and triangulates the donor objects. A per-side similarity transform uses the femur, tibia, fibula and patella. Smooth local adjustments limit bone and soft-tissue overlap. The small clearances are illustrative. The patellar attachment patches are excluded. Reproduce with `scripts/import-zanatomy-knee-source.py` and `scripts/import-zanatomy-joints.py`.
- **Thoracic structures (`zanatomy-thorax-male.bin`, 19 meshes):** Parietal pleura (`ZA:pleura`, connective system), bilateral vagus nerves, intercostal nerves, sympathetic trunks, ganglia of sympathetic trunk, and sympathetic nerves (`ZA:vagus-*`, `ZA:intercostal-nerves-*`, `ZA:sympathetic-*`, nervous system), and 8 mediastinal and tracheobronchial lymph node groups (`ZA:lymph-*`, lymphatic system). Extracted via `scripts/import-zanatomy-thorax.py` (29,464 triangles, 374.0 KB gzipped).
- **Peripheral plexuses, limb nerves, and cranial nerves (`zanatomy-nerves-male.bin`, 52 meshes):** Bilateral brachial plexuses (roots, trunks, divisions, and posterior cord), upper limb terminal nerves (median, ulnar, radial, axillary, musculocutaneous, suprascapular, and long thoracic nerves with their major branches), lower limb nerves (sciatic, femoral, obturator, tibial, common fibular, deep fibular, and superficial fibular nerves with their major branches, also grouped under the lumbosacral plexus concept), and extra-orbital cranial nerves (trigeminal V, facial VII, glossopharyngeal IX, accessory XI, and hypoglossal XII), all tagged `ZA:nerve-*` in the `nervous` system. Extracted reproducibly via `scripts/import-zanatomy-nerves.py` (40,712 triangles, 508.3 KB gzipped).
- **Abdominal wall, peritoneal folds, and abdominal/inguinal lymph nodes (`zanatomy-abdomen-male.bin`, 21 meshes):** Bilateral rectus abdominis, internal abdominal oblique, transversus abdominis, and pyramidalis muscles (`muscular` system), linea alba, bilateral inguinal ligaments, greater omentum, lesser omentum, and mesocolon (`connective` system), and abdominal para-aortic, mesenteric, common iliac, bilateral external iliac, and bilateral inguinal lymph node groups (`lymphatic` system), all tagged `ZA:abd-*`. Extracted reproducibly via `scripts/import-zanatomy-abdomen.py` (32,538 triangles, 416.9 KB gzipped).
- **Adaptations and alignment:** The thoracic and peripheral nerve chunks share the 10-landmark thoracic similarity transform (sternum body, manubrium, trachea, T1/T6/T12 vertebrae, and bilateral first and sixth ribs) from Z-Anatomy Z-up meters to BodyParts3D Y-up meters (uniform scale `0.96074`, thoracic RMS error `3.83 mm`, max `7.23 mm`). The abdominal chunk uses a 20-landmark combined trunk similarity transform adding L1-L5 vertebrae, sacrum, bilateral hip bones, and bilateral external oblique muscles (uniform scale `0.96194`, thoracic RMS `4.74 mm`, abdominal RMS `8.09 mm` vs `12.90 mm` under the thoracic-only fit, with `0` vertices outside the male skin shell `FJ2810`). Curves are end-capped, open mesh seams are closed, and multi-component groups are offset below 0.05 mm where needed before welding so every exported mesh is closed, manifold, and outward-facing, with recalculated area-weighted normals quantized to signed 16-bit integers.

The right shoulder additions use the Z-Anatomy right superior and inferior subscapular, thoracodorsal, dorsal scapular, subclavian, medial pectoral and lateral pectoral curves. The right anterior interosseous nerve and seven proper palmar digital curves were separated from the right median nerve, which was also rebuilt in HD. The seven digital curves form four selectable groups. Three curves received translations of up to 4.13 mm to remain within the reference skin. These adaptations and corresponding study geometry retain [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

### Mirrored cervical teaching layer

BodyParts3D, © Database Center for Life Science (DBCLS), [4.3 source](https://github.com/olivercase/body_parts_3d_api/tree/fd527e6f4daf732fd814314d9257df5877b844bc). The separate `bp43-neck-mirrored.bin` and compressed copy reflect 14 left meshes across the atlas midline and reverse the X normals and triangle winding. Anatomy Studio created these illustrations. They retain [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/).

### Viewer geometry corrections

The distributed male BodyParts3D buffers retain the original license. The preparation step removes mathematically zero-area faces, separates detached left eye fragments from right labels and updates stale bounds. The viewer corrects four inverted side-label pairs and suppresses five exactly repeated surfaces. Source identifiers remain searchable. The distal portions of six Z-Anatomy lower-leg nerves and three matching high-detail buffers are registered with 26 foot bone centers per side under the same CC BY-SA 4.0 terms as the source. The regional nerve thumbnails are renders of the corresponding BodyParts3D and Z-Anatomy layers with their respective licenses. [Reproduction and limitations](https://github.com/anaba5is/anatomy-studio/blob/main/docs/male-quality-checks.md).

## Paired axial trunk CT reference slices (T1 through L5)

- **Thorax (`T1` to `T12`):** The 32 paired axial thoracic CT slices in `public/ct/` (`soft-00.webp` to `soft-31.webp` and `lung-00.webp` to `lung-31.webp`, metadata in `public/ct/thorax-axial.json`) are derived from the 3D Slicer SampleData `CTChest` dataset (`CT-chest.nrrd`, SHA-256 `4507b664690840abb6cb9af2d919377ffc4ef75b167cb6fd0f747befdb12e38e`), distributed under the 3D Slicer BSD-style open-source license for educational, academic, and visualization use. Source archive: https://github.com/Slicer/SlicerTestingData/releases/download/SHA256/4507b664690840abb6cb9af2d919377ffc4ef75b167cb6fd0f747befdb12e38e. Generated reproducibly via `scripts/build-thorax-ct.py` (`320x256` grayscale WebP, soft tissue `WL=40, WW=400` and lung `WL=-600, WW=1500`).
- **Abdomen (`L1` to `L5`):** The 28 paired axial abdominal CT slices in `public/ct/` (`abd-soft-00.webp` to `abd-soft-27.webp` and `abd-bone-00.webp` to `abd-bone-27.webp`, metadata in `public/ct/abdomen-axial.json`) are derived from TotalSegmentator CT Lite male case `s1045` (`Images/s1045.nii.gz`, `no_pathology`, SHA-256 `f9727bc02cc7e9925cb75c369fa23f783659ad691051ee8148e95ea647707b6a`), licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). Source archive: https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite/resolve/6f14b84ecf8ad7592fd7ad06c57c26d34ee61067/Images.zip. Generated reproducibly via `scripts/build-abdomen-ct.py` (`320x256` grayscale WebP, soft tissue `WL=40, WW=400` and bone/vascular `WL=300, WW=1500`), linearly registered to Male BodyParts3D L1 through L5 vertebrae and iliac wings. Both CT scans are separate reference specimens from BodyParts3D and are not clinical diagnostic tools.

## Female deep back muscle groups

The left and right surfaces are derived from labels 86 and 87 in female case s1159 of [TotalSegmentator CT Lite](https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite), combined by YongchengYAO from [TotalSegmentator](https://zenodo.org/records/10047292) by Jakob Wasserthal and collaborators, University Hospital Basel, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The adaptation smooths and simplifies the masks, aligns them along spinal landmarks and adjusts for neighboring bones and skin. Each side is a composite label. Individual muscle boundaries and exact attachments are unavailable. The source CT images are not distributed.

## Male thoracic reconstructions

BodyParts3D © The Database Center for Life Science, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The separate `male-thorax-fit.bin` buffer, gzip copy and reconstructed review plates are adaptations under CC BY 4.0. Anatomy Studio generated a tapered ligament from vessel intersections and a connected reservoir and duct from interpolated paths, reference cross-sections and venous landmarks. The source contains no segmentation of these three structures. [Methods and educational references](https://github.com/anaba5is/anatomy-studio/blob/main/docs/male-guides.md#reconstructed-thoracic-surfaces).

## Male teaching diagrams

These 21 illustrative paths and markers were authored for Anatomy Studio using spatial landmarks from BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. The diagram buffers (`male-guide-nerves`, `male-guide-lymph`, `male-guide-cardiac`) and their derived plates are distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Their control points, radii and shape estimates are teaching choices. The two recurrent laryngeal paths adapt Lin et al.’s virtual M000 coordinates from SPARC 426 v7 (credited below) with hand-placed controls and estimated junctions at the fitted Z-Anatomy vagus trunks. No donor segment is embedded in either path. The phrenic and recurrent review plates also show the separately credited Z-Anatomy meshes under CC BY-SA 4.0.

### BodyParts3D 4.3 peripheral nerves

BodyParts3D, © Database Center for Life Science (DBCLS). [Source files and license](https://github.com/olivercase/body_parts_3d_api/tree/fd527e6f4daf732fd814314d9257df5877b844bc) · [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/). The 59 registered nerve meshes with IDs beginning `BP43:` retain this license in `bp43-peripheral.bin`, its gzip copy and the corresponding portions of the male study bundle. Changes include conversion to atlas coordinates, vertex welding, removal of duplicate or degenerate faces, normal recalculation and binary packing. The original FJ identifier follows the prefix. [File names and SHA-256 checksums](https://github.com/anaba5is/anatomy-studio/blob/main/scripts/bp43-peripheral.json) include eleven additional alignment references.

### BodyParts3D 4.3 comparison layer

BodyParts3D, © Database Center for Life Science (DBCLS). [Source collection and license notice](https://github.com/olivercase/body_parts_3d_api/tree/fd527e6f4daf732fd814314d9257df5877b844bc). The nerve geometry in `bp43-comparison.bin`, its compressed copy and the corresponding nerve components in the comparison plates are distributed under [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/). Adaptations include coordinate conversion, vertex welding, removal of duplicate and degenerate faces, retention of the main connected component of FJ3923, FJ4021, FJ4157, FJ4156, FJ4226, FJ4279 and FJ4291, normal recalculation and binary packing. Surrounding landmarks retain their respective credits above.

The paths and markers carry the prefix `GUIDE:`. They are excluded from specimen coverage and assessments. Each topic links to the anatomy reading used for its interpretation. See [sources, construction and limitations](https://github.com/anaba5is/anatomy-studio/blob/main/docs/male-guides.md).

### Independent sinoatrial node volume

[Original human SAN](https://github.com/mccsssk2/Human-Sinoatrial-Node-Anatomical-Model/tree/c902033916f3fdec96b9a0653ceed6602577dc5f) from Sanjay Kharche, 2017. [Unmodified VTK source](models/san/originalSAN.vtk) and [GNU GPL v3 license](models/san/LICENSE.txt). This separate data file retains its own license. The viewer displays the original histological reconstruction in source coordinates. No sex or registration to the atlas is assumed.

- Chandler et al. (2011). [Computer three-dimensional anatomical reconstruction of the human sinus node and a novel paranodal area](https://doi.org/10.1002/ar.21379).
- Kharche et al. (2017). [Computational assessment of the functional role of sinoatrial node exit pathways in the human heart](https://doi.org/10.1371/journal.pone.0183727).

The two pericardial branches and two phrenico-abdominal branch sets use side labels inferred from the source coordinates. FJ4279 is labeled as an inferred abdominal branch set following the [original object list](https://github.com/olivercase/body_parts_3d_api/blob/fd527e6f4daf732fd814314d9257df5877b844bc/metadata/obj2FMA.html) despite the conflicting trunk label in the exported file. Geometry is retained in the registered frame without moving the branches onto the diaphragm.

### SPARC vagus nerve comparisons

Mabelle Lin and colleagues, [Scaffold map – Human vagus nerve, version 7](https://doi.org/10.26275/tjzi-muqm), SPARC dataset 426, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The comparison viewer extracts connected node coordinates, trims adjacent trunk segments and displays rotatable line projections. The displayed line widths are arbitrary. These coordinates remain independent of the atlas specimen.

The virtual paths come from [Human vagus nerve segmentation](https://doi.org/10.26275/k7hi-uttf). Donor segments come from stitched SPARC derivatives of [f001](https://doi.org/10.26275/rvfz-bdo3), [f006](https://doi.org/10.26275/uzk6-5ntj), [f007](https://doi.org/10.26275/dp8r-bb7w), [f010](https://doi.org/10.26275/ohiz-hpe2) and [f018](https://doi.org/10.26275/xulq-rf3s). Original node identifiers and file paths accompany the extracted coordinates.

## Male CNS and thoracic nerve supplements

The full male build assembles these independently licensed assets. Use the native-only filter for same-specimen review. The supplemental geometry is intended for spatial teaching and has not received independent anatomical review.

### Dural venous sinuses, spinal cord and lumbar roots

[Z-Anatomy, Models of Human Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy), Startup.blend, SHA-256 `9f08a17ea0115fed80b2a73ecdf0a1bc2ab2f6956f37c593ce23d513ea35afcd`. The adapted `models/zanatomy-cns-male.bin`, its gzip copy and the associated geometry manifest `app/male-cns.json` remain under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). BodyParts3D © The Database Center for Life Science, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), supplies registration landmarks.

- **15 sinus meshes.** Superior and inferior sagittal, straight, anterior and posterior intercavernous, plus left and right transverse, sigmoid, cavernous, superior petrosal and inferior petrosal sinuses. Registration uses the frontal, occipital, sphenoid, paired parietal and paired temporal bones, with about 0.44 mm RMS error between corresponding bone centers. This measures landmark alignment only. Local adjustments move tissue clear of bone. The cavernous chambers omit duplicated open tubular components. The superior sagittal sweep ends before a reversed terminal ring. Sinus junctions and continuity with veins need separate review.
- **Three spinal cord meshes.** Evaluated white matter and paired anterior and posterior horns follow the reference canal from the inferior medulla to the L1/L2 disc region. Vertebral landmarks constrain length. Cross sections shrink locally for clearance. The preparation omits an internal duplicate septal sheet, caps the superior openings and merges the two narrowest distal rings at the original tip to avoid degenerate faces at the 0.01 mm audit tolerance. Gray matter coverage is incomplete.
- **One partial cauda equina mesh.** Evaluated mirrored splines provide the central pair and lumbar branches. Their registered courses are resampled, joined at branch origins and resurfaced. The distal extent stops before the reference sacrum obstructs the donor course. Individual sacral and coccygeal root trajectories remain unresolved.

### Estimated bilateral nerve paths

The four curves in `models/male-thorax-nerves.bin` and its gzip copy are procedural teaching reconstructions. Their positions use BodyParts3D landmarks and collision checks against the separate registered layers. No SPARC donor segments or earlier guide curves were copied. The estimated radii (0.35–0.56 mm) and terminal clearances are modeling choices. Use the label **Approximate**. The nerve paths are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), with attribution to BodyParts3D, Z-Anatomy and the HuBMAP lung creators credited above.

The [phrenic reference](https://www.ncbi.nlm.nih.gov/books/NBK513325/) informs the scalene, lung-root and mediastinal landmarks. The [laryngeal nerve reference](https://pmc.ncbi.nlm.nih.gov/articles/PMC4097206/) informs the different left and right arterial loops. These models end near the diaphragm or cricoid. Cervical root origins, intramuscular branching and laryngeal terminal branches are outside their scope.

The recurrent laryngeal pair clears the original thoracic fit. The left course loops below the arch posterior to the modeled ligamentum arteriosum. The right course loops under the right subclavian artery. Both ascend near the tracheoesophageal groove. Small gaps at the vagal origins keep the surfaces independently selectable.

**Phrenic fit limitation.** The original donor lungs and pleural layers overlap the cardiac reference. The assembled phrenic model therefore requires two separately licensed replacement buffers and their gzip copies. The original files, native airways and native cardiac structures remain unchanged.

| Buffer | Source and license | Adaptation |
| --- | --- | --- |
| `models/male-phrenic-hra.bin` | [HuBMAP male lung v1.4](https://doi.org/10.48539/HBM532.KLZD.394), Kristen Browne and Heidi Schlehlein, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Local lateral adjustment of fitted lung and derived visceral pleura vertices, up to 13.1 mm |
| `models/male-phrenic-za.bin` | Z-Anatomy parietal pleura, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Local lateral adjustment up to 16.1 mm |

Both fits retain the same face indices, counts and anatomical IDs. To preserve the original airway registration, lung and visceral displacements taper smoothly between 8 and 26 mm from the projected nerve course in the sagittal plane. The airway audit on 8,767 samples changes from 99.56% to 99.54% inside the lungs and from 93.24% to 93.10% in the named segment. The fit clears the nerves but increases some pre-existing donor-surface overlaps, particularly between the nested parietal sheets and around ribs. Review these tradeoffs before assessing spatial relationships in the composite. A clear nerve path does not certify the surrounding anatomy.

### Integration and verification

The assembly functions return new full-male catalogues without changing the input, female atlas or reduced study bundles. Apply them before catalogue preparation. Keep the original illustrated guides separate. Use `isEstimatedThoraxNerve` for both individual and group IDs when assigning approximate provenance, and exclude those targets from native-only and assessment views. The original spinal cord concept `FMA7647` retains its canal and gains the three cord meshes.

```ts
const cns = assembleMaleCns(fullMaleAtlas);
const recurrentOnly = assembleMaleThoraxNerves(cns, false);
const withPhrenicFit = assembleMaleThoraxNerves(cns, true);
```

Import the functions from `app/male-cns.ts` and `app/male-thorax-nerves.ts`. For independent reproduction, use Blender with automatic scripts disabled, uv, a C++17 compiler and Node from the repository root.

```sh
scene=/tmp/z-anatomy/extracted/Z-Anatomy/Startup.blend
blender -b --factory-startup --disable-autoexec "$scene" --python-exit-code 1 --python scripts/import-zanatomy-cns-source.py -- /tmp/cns.npz
uv run scripts/import-zanatomy-cns.py /tmp/cns.npz
uv run scripts/build-male-thorax-nerves.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/build-male-verify.py
node scripts/validate-thorax-fit.mjs
npm test && npm run build
```

The Blender check tests the 23 CNS and thoracic nerve meshes for self-intersections, bone intersections and skin containment, then independently checks the four nerve meshes against neighboring triangles. The Node check follows the complete capped courses using conservative segment radii and tests both source and production assemblies. It also checks the arterial turns, nerve endpoints, mediastinal ordering, topology, binary integrity and search results.

## Isolated ear reference and registration probes

The paired ear reference uses [Z-Anatomy, Models of Human Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy), the same Startup.blend identified above. The adapted `models/zanatomy-ear-male.bin`, gzip copy and associated `app/male-ear.json` geometry remain under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). BodyParts3D © The Database Center for Life Science, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), supplies the seven skull landmarks. Blender evaluates bilateral tympanic membranes, mallei, incudes, stapes, vestibules with semicircular canals, and cochleae. Each side retains its donor pose within the registration. Open junctions are capped for isolated inspection. A 0.045 mm isosurface resolves intersecting turns in the donor cochlear envelope, with a final volume change under 3% before registration. These meshes describe external forms only.

The 12 meshes contain 59,136 triangles. Skull landmark centers align with 0.44 mm RMS error, but the reference temporal bones lack suitable internal spaces. The initial alignment placed all 1,268 incus vertices and all 2,171 stapes vertices on each side inside those bones. Show the ear in isolation. No clearance from the reference skull or continuity with the cranial nerves is implied.

Reproduce with the toolchain above. The preflight command reports measurements without exporting further geometry.

```sh
blender -b --factory-startup --disable-autoexec "$scene" --python-exit-code 1 --python scripts/import-zanatomy-ear-source.py -- /tmp/ears.npz
uv run scripts/import-zanatomy-ear.py /tmp/ears.npz
blender -b --factory-startup --disable-autoexec "$scene" --python-exit-code 1 --python scripts/import-male-preflight.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/build-male-verify.py
```

Two additional registration probes remain experimental. Neither creates a reference mesh.

- The Kharche sinoatrial node data credited above were oriented near the superior caval inlet along the lateral atrial wall, using the [subepicardial location](https://pmc.ncbi.nlm.nih.gov/articles/PMC4711507/) as a constraint. The thin principal axis spans approximately 5.86 mm. The sampled reference wall has a median thickness of 2.01 mm along the left–right axis. Two trial orientations placed 680 and 727 of 4,233 tissue samples inside the right atrial blood pool. These trials do not establish a usable patient-to-donor alignment.
- Five of six illustrated splanchnic paths intersect assembled tissues. Some contacts are expected at the diaphragm, while others involve lung or vascular surfaces. The model lacks the corresponding [prevertebral ganglion targets](https://www.ncbi.nlm.nih.gov/books/NBK560504/). Keep all six as teaching guides pending a landmark-supported reconstruction.
