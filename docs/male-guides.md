# Male 3D diagrams

In the male explorer, open **Layers → 3D diagrams** or search by structure name. Select a topic to view it with a small set of landmarks. **Show in body** restores broader context. Select an individual path to see its reading. A selected guide appears in teal. Purple indicates an unselected guide. Restore moved structures before judging spatial relationships.

Open **Inspect diagram and landmarks** to select a small structure by name. Switching between landmarks and body views preserves dissection moves and undo history. The phrenic and recurrent laryngeal diagrams include fitted Z-Anatomy vagus nerves for orientation. Exact branch points are unknown.

These are illustrations anchored to the BodyParts3D coordinate system. They indicate typical locations or paths. None was extracted from the reference specimen. The ten source gaps stay open in the [coverage audit](anatomy-audit.md). Do not infer tissue dimensions, surgical clearances, branching details, individual variation or measured distances. Nerves can overlap adjacent vessels and airways, particularly at the aortic arch. Sinuses are potential spaces. Purple volumes in those views mark positions rather than solid structures.

## Source search

The local BodyParts3D release lacked the ten targets. The Z-Anatomy scene included empty collections, surface regions and a nearby lymph node bearing the ligament name. None supplied the requested missing structures. The HuBMAP male heart asset had no separate conduction nodes or pericardial recesses. [SPARC vagus scaffolds](https://docs.sparc.science/docs/subject-specific-vagus-ssv-scaffolds) and a [human sinoatrial node model](https://github.com/mccsssk2/Human-Sinoatrial-Node-Anatomical-Model) remain leads for further review. We did not verify a compatible male registration and redistribution path for these sources.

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
uv run scripts/import-male-nerve-gaps.py /tmp/male-nerve-gaps
uv run scripts/import-male-lymph-gaps.py /tmp/male-lymph
uv run scripts/import-male-cardiac-gaps.py /tmp/male-cardiac
node scripts/pack-guides.mjs
node scripts/validate-guides.mjs
node scripts/render-thorax-review.mjs --diagrams
```
