# Male 3D diagrams

In the male explorer, open **Layers → 3D diagrams** or search by structure name. Select a topic to view it with a small set of landmarks. **Show in body** restores broader context. Select an individual path to see its reading. A selected guide appears in teal. Purple indicates an unselected guide. Restore moved structures before judging spatial relationships.

Open **Inspect diagram and landmarks** to select a small structure by name. Switching between landmarks and body views preserves dissection moves and undo history. The phrenic and recurrent laryngeal diagrams include fitted Z-Anatomy vagus nerves for orientation. Exact branch points are unknown.

The ten teaching diagrams are illustrations anchored to the BodyParts3D coordinate system. They indicate typical locations or paths. None was extracted from the reference specimen. The [coverage audit](anatomy-audit.md) counts the three independent reconstructions below as approximate meshes. Seven entries remain without dedicated main-model meshes. Do not infer tissue dimensions, surgical clearances, branching details, individual variation or measured distances. Nerves can overlap adjacent vessels and airways, particularly at the aortic arch. Sinuses are potential spaces. Purple volumes in those views mark positions rather than solid structures.

## Reconstructed thoracic surfaces

In **Regions → Thorax**, select **Inspect in thorax**. Five topics have approximate surfaces in the main model. The five others remain diagrams with an optional ungraded landmark exercise. The original teaching diagrams remain accessible under **3D diagrams** and by adding “diagram” to a search. The male practicals use estimated nerves as explicitly labeled teaching references, never as tap answers. Native-only mode hides estimates.

- [Thoracic duct and cisterna chyli](review-plates/reconstructed-lymphatics.png). The outlet ring of the modeled reservoir and inlet of the duct share all twelve perimeter points. The route uses interpolated waypoints, actual vertebral and esophageal cross-sections and local adjustments near arterial and venous crossings. Its cervical segment returns to the modeled left venous angle. The sac is one possible morphology. See [Lymphatic Anatomy and Physiology](https://pmc.ncbi.nlm.nih.gov/articles/PMC7394563/) and [CT evaluation of the central lymphatics](https://pmc.ncbi.nlm.nih.gov/articles/PMC3587101/).
- [Ligamentum arteriosum](review-plates/reconstructed-ligament.png). A tapered surface connects 32 pairs of sampled vessel-wall points. The ends follow the inferior arch and superior proximal left pulmonary artery. Footprint and thickness are estimates. See [aortic arch development](https://www.ncbi.nlm.nih.gov/books/NBK553173/).

The [generator](../scripts/reconstruct-thorax.py) writes a separate BodyParts3D-derived chunk. Run `uv run scripts/reconstruct-thorax.py`, then `npm test` and `npm run build`. The build and audit share the same manifest assembly function. The [validator](../scripts/validate-thorax-fit.mjs) checks closed, oriented surfaces, attachment rings, lymphatic continuity, laterality, venous termination and clearance along the route against nearby reference surfaces. The terminal venous attachment is intentionally allowed. These are geometric checks, not confirmation of tissue boundaries, dimensions, lumen patency or absence of all possible intersections. Separate original diagrams retain their URLs and are hidden when the corresponding reconstruction is shown.

The estimated phrenic and recurrent laryngeal courses are generated separately from the older SPARC illustrations. Their shape is constrained by this atlas and does not measure either donor. See [source data and registration limits](../public/ATTRIBUTION.md#estimated-bilateral-nerve-paths). The pericardial sinus guides cannot be reconstructed by simply subtracting the heart from the sac. At both 0.60 and 0.45 mm grid spacing the candidate spaces communicated in the largest residual volume. The serous reflections needed to delimit the recesses are absent.

## Nerve registration and comparison

Open either nerve diagram and choose **Compare BodyParts3D 4.3**. **Show in body** displays the selected source set in the male model. **Return to teaching diagram** restores the teaching view. Switching sources starts a new scene.

- [SPARC teaching fit](review-plates/guide-recurrent-laryngeal.png). The M000 virtual branches are parameterized by arc length. The importer interpolates displacements through manually chosen controls around the vessels and along the airway. The endpoints use fitted vagus cross-sections and the cricoid as landmarks. The deformation is substantial, particularly at the right turn. It cannot recover a donor course. The seven donor segments have no matching vessel and larynx landmarks to determine rotation and extent in this body. They remain independent.
- [BodyParts3D recurrent trunks](review-plates/guide-bp43-recurrent.png) and [left phrenic trunk](review-plates/guide-bp43-FJ4157.png). The [4.3 collection](https://github.com/olivercase/body_parts_3d_api/tree/fd527e6f4daf732fd814314d9257df5877b844bc) contains 3,210 meshes. Map millimetres to atlas millimetres with (x, z + 78.11, −y − 100). All six bounding-box extrema agree within 0.21 mm for each of eight shared surfaces including the airway, great vessels and diaphragm. This checks frame alignment only. Vessel and airway overlaps in the source geometry preclude using these meshes for graded relationships.
- FJ3923 had a detached contralateral fragment. Only its principal left component is included. FJ4021 supplies the right recurrent trunk. FJ4157 supplies the left phrenic trunk. FJ4279 also carries a left trunk label but lies across the diaphragm. Neither it nor FJ4291 establishes a right cervical-to-diaphragmatic trunk. No mirrored substitute was added.

The validator checks every packed teaching tube ring, proximity to the ipsilateral vagus and cricoid, and clearance along each centerline against the aortic arch, right subclavian artery, trachea, esophagus, cricoid, thyroid cartilage and left pulmonary artery. It subtracts the tube radius and sampling allowance. This test covers the two fitted M000 paths in the assembled pose only. The separate 4.3 comparisons are checked for topology, side and isolation from normal study scenes.

### Phrenic branches and connected views

In the [phrenic comparison](https://anaba5is.github.io/anatomy-studio/?body=male&region=guide-bp43-FJ4157), open **Inspect diagram and landmarks** to select a branch. The two pericardial meshes (FJ4156 right, FJ4226 left) and two abdominal branch sets (FJ4291 right, FJ4279 left) use sides inferred from the coordinate frame. FJ4279 is a provisional identification based on the original object filename, shape and location. The exported label duplicates the trunk name. No second trunk was created.

The two left branches approach the source trunk within 0.5 mm in the packed model. This is a geometry check only. The abdominal branches on the left sit above the diaphragm and the right trunk is absent. The derived fibrous pericardium is shown for orientation. The inspector warns about source mismatches. These comparisons remain outside the graded inventory.

The duct and cisterna diagrams include each other as selectable landmarks, as do the left recurrent nerve and ligament diagrams. Showing the full body keeps those companions visible while hiding unrelated diagrams. The ten original topics now each include one ungraded recall prompt.

## Additional thoracic source checks

Five topics still rely on diagrams alone. The [right cervical diagram](peripheral-nerves.md#right-sided-sources) is a separate mirrored comparison.

| Targets | Evidence and limitation |
| --- | --- |
| Phrenic and recurrent laryngeal nerves | The broader DBCLS catalog lists FJ4292, but the public export supplied no right phrenic OBJ. The 4.3 recurrent meshes remain comparison-only because of overlaps. |
| Splanchnic nerves and cardiac plexus | The [Physiome file](https://models.cellml.org/workspace/add/file/0e87cfe22ee373402a1db5d73b82383e8bd34fba/nerve_centerlines.exf) represents the cardiac plexus with one node. Its generic splanchnic group does not distinguish all three bilateral thoracic targets. |
| Thoracic duct and cisterna chyli | The [Human Reference Atlas male lymph node v1.4 crosswalk](https://github.com/hubmapconsortium/hra-kg/blob/7950003fff8a837f252551eb777055cfd8186e6d/digital-objects/ref-organ/lymph-node-male/v1.4/raw/crosswalk.csv) includes local lymphatic vessels without a central duct or reservoir. |
| Ligamentum arteriosum and pericardial sinuses | Neither the [male blood vessel](https://github.com/hubmapconsortium/hra-kg/blob/7950003fff8a837f252551eb777055cfd8186e6d/digital-objects/ref-organ/blood-vasculature-male/v1.3/raw/crosswalk.csv) nor [male heart](https://github.com/hubmapconsortium/hra-kg/blob/7950003fff8a837f252551eb777055cfd8186e6d/digital-objects/ref-organ/heart-male/v1.3/raw/crosswalk.csv) crosswalk identifies those targets. The Z-Anatomy object named Node of ligamentum arteriosum is a lymph node. |
| SA and AV nodes | The [HiP-CT study](https://pmc.ncbi.nlm.nih.gov/articles/PMC13244724/) identifies a normally connected control heart. Its [CC BY 4.0 scan record](https://doi.org/10.15151/ESRF-DC-2299337095) describes a 9.595 µm image volume. The [analysis repository](https://github.com/VaishnaviSabari/conduction-tools) supplied no labeled AV node mesh. Acquiring a reviewed mask remains necessary for registration. |
| Male mammary gland | The [HRA reference organ catalog](https://github.com/hubmapconsortium/hra-kg/tree/7950003fff8a837f252551eb777055cfd8186e6d/digital-objects/ref-organ) lists female mammary glands. [ICRP 110](https://www.icrp.org/publication.asp?id=ICRP+Publication+110) describes computational phantoms. No redistributable male gland segmentation was verified. |

## Source search

The original BodyParts3D 4.0 release lacked the ten targets. The Z-Anatomy scene included empty collections, surface regions and a nearby lymph node bearing the ligament name. None supplied the requested missing structures. The HuBMAP male heart asset had no separate conduction nodes or pericardial recesses.

### External model review

| Topic | Evidence and decision |
| --- | --- |
| SA and AV nodes | Open **Explore the SA node in 3D** in this diagram. [Kharche's original volume](https://github.com/mccsssk2/Human-Sinoatrial-Node-Anatomical-Model/tree/c902033916f3fdec96b9a0653ceed6602577dc5f) provides 4,233 labeled voxels from [human histology](https://doi.org/10.1002/ar.21379). The viewer retains the source proportions and uses the original volume instead of the modified ellipsoid. No AV node or atlas transform is supplied. [Human conduction imaging](https://www.nature.com/articles/s41598-017-07694-8) is a lead for AV tissue. |
| Recurrent laryngeal nerves | [SPARC 426 v7](https://doi.org/10.26275/tjzi-muqm) supplies seven partial donor traces and two virtual routes in the independent viewer. No full donor course has been registered to the male body. |
| Cardiac plexus | M000 provides two virtual cardiac branches directed toward the deep plexus. Each has two points. The plexus itself is missing. |
| Phrenic and thoracic splanchnic nerves | The [Physiome centerlines](https://models.physiomeproject.org/workspace/add/file/0e87cfe22ee373402a1db5d73b82383e8bd34fba/nerve_centerlines.exf) contain a two-node phrenic group and a generic splanchnic group. These labels do not establish bilateral courses for the individual targets. |
| Thoracic duct and cisterna chyli | [LyNoS](https://github.com/raidionics/LyNoS) addresses lymph nodes. No separately labeled duct and reservoir verified in this review. |
| Ligamentum arteriosum | No adult ligament segmentation verified. A fetal duct or nearby lymph node would misrepresent the target. |
| Pericardial sinuses | [Candidate illustration](https://sketchfab.com/3d-models/pericardial-sinuses-e7cc55a7dfc94c07a36e38a125897bc2) lacks verified specimen provenance and reuse terms in this review. |
| Male mammary glands | No compatible male gland segmentation verified. Breast simulation phantoms alone cannot establish tissue boundaries in this specimen. |

The separate GPLv3 volume is distributed unchanged with its [license and citations](../public/ATTRIBUTION.md). The VTK reader checks dimensions, spacing and labels. The guide validator pins the file hash and checks the occupied bounds. These checks establish fidelity to the source file, not clinical validation.

### SPARC source review

We checked the annotation groups of 42 scaffold files and the stitched file endings for 40 donor sides in the [v7 manifest](https://sparc-prod-aod-discover-publish50-use1.s3.amazonaws.com/426/manifest.json). Reduced scaffolds can hide the density of the original trace. The viewer uses connected segments from the stitched EXF files. Each donor branch shares exactly one node with its adjacent vagus trunk.

| Donor | Left points | Right points |
| --- | ---: | ---: |
| f001, male | 108 | — |
| f010, male | — | 284 |
| f007, male | 2 | 2 |
| f018, female | 231 | 220 |
| f006, female | 654 | — |

A dash means the side is omitted from this viewer. Point counts include the junction and do not measure completeness. The [virtual M000 model](https://doi.org/10.26275/k7hi-uttf) uses literature-based branches. Straight lines between source nodes omit higher-order interpolation. Donor and virtual views are scaled independently. They cannot be used to compare distances or infer anatomical placement.

Rebuild with `python3 scripts/import-sparc.py /tmp/sparc-v7` from the repository root. Allow approximately 1.2 GB for cached source files. The importer checks SHA-256 hashes, follows EXF connectivity and retains source IDs. Run `node scripts/validate-guides.mjs` to check the extracted data.

The [Visible Human Male object catalog](https://zenodo.org/records/15882019) lists pericardium without separate sinus labels and has no male mammary gland label. [Lymph Atlas](https://satviktri.github.io/lymph-atlas/) describes its routes as schematic. Neither resolved the remaining segmentation gaps.

## Study and review

| Diagram | What to inspect | Reference |
| --- | --- | --- |
| [Phrenic nerves](review-plates/guide-phrenic.png) | Compare the two courses in front of the lung roots. | [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK513325/) |
| [Recurrent laryngeal nerves](review-plates/guide-recurrent-laryngeal.png) | Compare the right subclavian and left aortic turns. | [Larynx](https://www.ncbi.nlm.nih.gov/books/NBK538202/) |
| [Splanchnic nerves](review-plates/guide-splanchnic.png) | Follow greater, lesser and least routes on each side. | [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK560504/) |
| [Cardiac plexus](review-plates/guide-cardiac-plexus.png) | Locate the superficial and deep regions. Branches are omitted. | [Complete Anatomy](https://www.elsevier.com/resources/anatomy/nervous-system/peripheral-nervous-system/cardiac-plexus/21638) |
| [Thoracic duct](review-plates/guide-thoracic-duct.png) | Trace the ascent to the left venous angle. | [Lymphatic anatomy](https://pmc.ncbi.nlm.nih.gov/articles/PMC7394563/) |
| [Cisterna chyli](review-plates/guide-cisterna-chyli.png) | Compare the reservoir with the abdominal aorta. | [Lymphatic anatomy](https://pmc.ncbi.nlm.nih.gov/articles/PMC7394563/) |
| [Ligamentum arteriosum](review-plates/guide-ligamentum-arteriosum.png) | Identify the estimated bridge near the arch. | [Kenhub](https://www.kenhub.com/en/library/anatomy/ductus-arteriosus) |
| [Conduction nodes](review-plates/guide-cardiac-conduction-nodes.png) | Two enlarged markers only. The His bundle and distal network are absent. | [SA node](https://www.ncbi.nlm.nih.gov/mesh?term=Sinoatrial+Node), [AV node](https://www.ncbi.nlm.nih.gov/books/NBK557664/) |
| [Pericardial sinuses](review-plates/guide-sinuses.png) | Compare the transverse passage and oblique recess. | [Pericardium](https://www.ncbi.nlm.nih.gov/books/NBK482256/) |
| [Male mammary locations](review-plates/guide-mammary.png) | Subareolar positions only. Gland tissue and ducts are not segmented. | [Male surface landmarks](https://pubmed.ncbi.nlm.nih.gov/11743381/) |

## Rebuild

Run from the repository root. The source manifests stay unchanged. An independent anatomy review is still needed.

```sh
uv run scripts/import-bp43.py /tmp/bp43
uv run scripts/import-male-nerve-gaps.py /tmp/male-nerve-gaps
uv run scripts/import-male-lymph-gaps.py /tmp/male-lymph
uv run scripts/import-male-cardiac-gaps.py /tmp/male-cardiac
node scripts/pack-guides.mjs
node scripts/validate-guides.mjs
node scripts/render-thorax-review.mjs --diagrams
```
