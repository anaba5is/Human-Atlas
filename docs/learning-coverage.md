# Learning coverage audit

This is a mesh-ID inventory of the authored practicals, not a measure of clinical competence. It covers every lab assigned to the course blocks, separately for the male and female references. The male inventory uses the assembled thorax, joints, CNS, thoracic nerves and guides; the female inventory uses its composite manifest. Every referenced step and question ID, including focus IDs, is checked against its assembled reference. The audit also validates optional-drill IDs against their exact guided step. Presence in a manifest does not establish visibility, pickability, fit, or anatomical accuracy.

Run `node scripts/audit-learning-coverage.mjs --check` to verify the generated tables and curriculum fingerprint, `--write` to refresh them, or `--json` for the complete per-lab list of IDs, source and display names, provenance, question answers, and alternatives. The script derives counts from the current data; it does not hardcode curriculum totals.

**Definitions.** Highlighted IDs occur in a teaching step's `highlight`. Context-only IDs occur in a step's `only` but are never highlighted within the reporting group; question-only context is excluded. Accepted IDs are in a spotter's `correctIds`. “Highlighted without spotter” means no same-ID accepted 3D answer within the group; it does **not** mean the underlying concept is never tested. “No spotter or exact choice” also excludes highlighted IDs whose source or display name exactly matches a multiple-choice answer in the same lab; the remainder is a review candidate, not a proven absence of assessment. “Spotter not highlighted” is the reverse set difference. The separate practice table counts optional, unscored drills and unique accepted practice IDs; these do not count as scored questions, saved scores, or evidence that a learner completed practice. “Practice IDs not scored as spotters” subtracts accepted spotter IDs within the same reporting group, and “highlighted IDs without either” subtracts both spotter and optional-practice IDs from highlighted meshes. For block rows the group is one sex within that block; the total row is the union across blocks. A mesh highlighted in one lab and tested in another therefore disappears from the union gap, while the JSON retains per-lab gaps. Block rows should not be summed to calculate totals.

IDs are meshes, not anatomical concepts: a muscle can have multiple heads and one artery can comprise many separately numbered segments. Repeated occurrences count one ID per lab and do not count repeated steps within a lab. Mixed rounds draw existing questions from these same labs and are not additional authored questions; their repeated appearances do not add coverage. The separate table of accepted IDs uses **within-lab** highlights, so its rows can exceed the union gap. A multiple-ID spotter can accept anatomical alternatives; it must not be counted as one question per mesh. The JSON records the source-name alias available to single-ID free recall, which is a text alias and not an additional anatomical target. Exact source/display-name matches to multiple-choice answers are reported conservatively; synonyms, compound answers and questions testing relationships are not resolved by that string comparison.

“Approximate” follows the application's provenance classification; registered and mirrored sources remain distinct in the JSON. An approximate highlight is not proof that its geometry is suitable for scoring. Review in 3D may select accepted visible targets dynamically even when they were not a teaching-step highlight, so the final table is an inventory for review, not a list of broken review links.

<!-- coverage:start -->
| Block | Reference | Labs | Highlighted | Context only | Accepted IDs | Highlighted without spotter | No spotter or exact choice | Spotter not highlighted | Approximate highlighted |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| foundations | male | 2 | 14 | 55 | 6 | 9 | 9 | 1 | 3 |
| foundations | female | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| back | male | 5 | 28 | 61 | 12 | 16 | 10 | 0 | 0 |
| back | female | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| upper-limb | male | 8 | 47 | 20 | 15 | 32 | 16 | 0 | 0 |
| upper-limb | female | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lower-limb | male | 8 | 37 | 13 | 15 | 22 | 9 | 0 | 0 |
| lower-limb | female | 1 | 6 | 20 | 3 | 3 | 3 | 0 | 0 |
| thorax | male | 8 | 74 | 153 | 20 | 60 | 48 | 6 | 3 |
| thorax | female | 2 | 24 | 41 | 8 | 17 | 16 | 1 | 0 |
| abdomen | male | 7 | 39 | 26 | 13 | 26 | 11 | 0 | 0 |
| abdomen | female | 2 | 18 | 41 | 15 | 14 | 13 | 11 | 0 |
| pelvis | male | 3 | 13 | 1 | 4 | 9 | 2 | 0 | 0 |
| pelvis | female | 1 | 8 | 22 | 3 | 7 | 7 | 2 | 0 |
| head-neck | male | 9 | 71 | 38 | 25 | 49 | 36 | 3 | 0 |
| head-neck | female | 1 | 6 | 3 | 3 | 3 | 3 | 0 | 0 |
| **All blocks (union)** | **male** | **50** | **315** | **313** | **108** | **217** | **135** | **10** | **6** |
| **All blocks (union)** | **female** | **7** | **62** | **126** | **32** | **44** | **42** | **14** | **0** |

### Optional unscored 3D practice

| Block | Reference | Unscored drills | Unique practice IDs | Practice IDs not scored as spotters | Highlighted IDs without either |
| --- | --- | ---: | ---: | ---: | ---: |
| foundations | male | 2 | 3 | 3 | 6 |
| foundations | female | 0 | 0 | 0 | 0 |
| back | male | 0 | 0 | 0 | 16 |
| back | female | 0 | 0 | 0 | 0 |
| upper-limb | male | 3 | 3 | 3 | 29 |
| upper-limb | female | 0 | 0 | 0 | 0 |
| lower-limb | male | 5 | 5 | 4 | 18 |
| lower-limb | female | 0 | 0 | 0 | 3 |
| thorax | male | 14 | 21 | 10 | 50 |
| thorax | female | 5 | 5 | 4 | 13 |
| abdomen | male | 0 | 0 | 0 | 26 |
| abdomen | female | 1 | 1 | 1 | 13 |
| pelvis | male | 0 | 0 | 0 | 9 |
| pelvis | female | 0 | 0 | 0 | 7 |
| head-neck | male | 0 | 0 | 0 | 49 |
| head-neck | female | 0 | 0 | 0 | 3 |
| **All blocks (union)** | **male** | **24** | **32** | **19** | **198** |
| **All blocks (union)** | **female** | **6** | **6** | **5** | **39** |

- male: 380 lab–mesh highlight occurrences, 315 distinct meshes; 65 occurrences repeat a mesh highlighted in another lab.
- female: 62 lab–mesh highlight occurrences, 62 distinct meshes; 0 occurrences repeat a mesh highlighted in another lab.

- male: 292 distinct normalized highlighted display labels; 9 labels belong to multiple mesh IDs.
- female: 62 distinct normalized highlighted display labels; 0 labels belong to multiple mesh IDs.

- male: 104 spotter questions, 18 with multiple acceptable IDs; 18 single-ID questions have a source-name alias different from the displayed answer.
- female: 21 spotter questions, 3 with multiple acceptable IDs; 10 single-ID questions have a source-name alias different from the displayed answer.

- male: 92 highlighted mesh IDs have an exact normalized source/display-name match to a multiple-choice answer in the same lab; this conservative comparison does not resolve clinical synonyms.
- female: 2 highlighted mesh IDs have an exact normalized source/display-name match to a multiple-choice answer in the same lab; this conservative comparison does not resolve clinical synonyms.

Applied labs: 23; 23 spotters and 92 multiple-choice questions.

### Accepted IDs not highlighted within their lab

| Reference | Lab | Question | Answer | Accepted IDs not highlighted in this lab | Missing / accepted |
| --- | --- | ---: | --- | --- | ---: |
| male | thoracic-map | 1 | Manubrium | `FJ3290` | 1/1 |
| male | spinal-column | 2 | Axis | `FJ3177` | 1/1 |
| male | brachial-plexus-nerves | 1 | Right clavicle | `FJ3362` | 1/1 |
| male | leg-ankle-foot | 1 | Right talus | `FJ3385` | 1/1 |
| male | leg-ankle-foot | 3 | Right calcaneus | `FJ3360` | 1/1 |
| male | bronchial-tree | 3 | Right main bronchus | `FJ2539` | 1/1 |
| male | cardiac-flow | 3 | Aortic valve | `FJ2426`, `FJ2431`, `FJ2435` | 3/3 |
| male | male-coronary-circulation | 2 | Right coronary artery | `FJ2723` | 1/1 |
| female | coronary-circulation | 1 | Left coronary artery | `HRAF0720` | 1/1 |
| male | posterior-mediastinum | 2 | Twelfth thoracic vertebra | `FJ3156` | 1/1 |
| male | posterior-mediastinum | 3 | Superior vena cava | `FJ3645` | 1/1 |
| male | pancreatic-relations | 2 | Duodenum | `FJ2573` | 1/1 |
| male | pancreatic-relations | 3 | Spleen | `FJ2561` | 1/1 |
| female | mesenteric-supply | 2 | Transverse colon | `HRAF0518` | 1/1 |
| female | mesenteric-supply | 3 | Descending colon | `HRAF0521` | 1/1 |
| female | renal-drainage | 3 | Minor calyx | `HRAF0578`, `HRAF0579`, `HRAF0580`, `HRAF0581`, `HRAF0582`, `HRAF0583`, `HRAF0585`, `HRAF0586`, `HRAF0587` | 9/10 |
| female | pelvic-relations | 1 | Rectum | `HRAF0524` | 1/1 |
| female | pelvic-relations | 4 | Left ovary | `HRAF0432` | 1/1 |
| male | larynx-neck | 1 | Cricoid cartilage | `FJ2769` | 1/1 |
| male | cerebral-arteries | 1 | Anterior cerebral artery | `FJ1654`, `FJ1654M` | 2/2 |

Curriculum and inventory SHA-256: `84a73b213d6af85f7f869461bd2e164ad1538b4377688cbc80dff190a7f9c93b`.
<!-- coverage:end -->


## Priorities for further review

These are ID-level candidates, not claims that an underlying concept is absent from all assessment. New practice must first be checked for visibility, independent picking, source fit, and clinical precision.

- **Male orbit:** the highlighted left medial rectus (`FJ1308`) is not a scored spotter or optional drill in the lab. The lesson contrasts adduction with lateral rectus abduction, while the current spotter selects lateral rectus ([lesson](../app/lessons/male-unlocked.ts#L200)). Consider a spatial comparison; avoid treating the existing clinical question as missing.
- **Male neck:** the highlighted inferior thyroid arteries (`FJ2209`, `FJ2210`) are not spotter or practice targets. The lesson describes their relation to thyroid surgery and tests nerve injury in a vignette ([lesson](../app/lessons/male-preclinical.ts#L440)). Evaluate whether registered geometry and adjacent nerves support a reliable localization task before proposing one.
- **Female colon:** the highlighted splenic flexure (`HRAF0526`) is not a spotter or practice target. The lesson teaches it as a watershed, while the scored spotters select other colon segments ([lesson](../app/practicals.ts#L1480)). A new spatial question could pair identification with the arterial-territory explanation, subject to picking checks.
- **Female orbit:** the highlighted right superior rectus (`HRAF0390`) is not a spotter or practice target. It is taught alongside inferior rectus and is discussed in a multiple-choice explanation ([lesson](../app/practicals.ts#L842)). Consider a separate spatial comparison only if each muscle is distinguishable in the chosen view.

The earlier teres-minor, meniscus, LCL, papilla and aortic-cusp candidates now have **unscored** practice records ([drill data](../app/landmark-drills.ts)). The aortic cusps were already accepted scored targets; the optional task adds practice, not scored coverage. In the female renal lab one calyx is highlighted and ten are accepted alternatives; the other nine should not be interpreted as nine absent concepts. Approximate surfaces require provenance-appropriate tasks and should not be scored solely to improve an ID count.
