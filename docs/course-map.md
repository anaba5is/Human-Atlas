# Regional gross anatomy course map

Study downloads are grouped by block. Shared meshes are stored once. The cumulative practical uses the complete study subset for each body. Previously scored labs offer **Recall from new angles**. This changes the question order and 3D viewpoint while keeping each answer linked to its original teaching step.

**Body context** is on by default. Faint outlines show the body and nearby structures during guided steps and practice. Zoom out or rotate the model to see the surrounding anatomy. The outlines cannot be selected. While a practical question is unanswered, only the body contour is added. Use the person icon to hide or restore the outlines. Your browser remembers this setting independently of your scores.

For 3D questions, **Select in 3D** accepts the specified parts on the model. **Type name** asks for the structure they form. Include the side when the field asks for it. After grading, **Review in 3D** opens the teaching view with the accepted answer highlighted. **Return to answer** restores the question view without grading it again.

Start an unscored [thorax round with both references](https://anaba5is.github.io/anatomy-studio/?practical=bronchial-tree&practice=block) or use the [male track](https://anaba5is.github.io/anatomy-studio/?practical=bronchial-tree&practice=block&track=male). In the course, choose **Practice 19 landmarks** on the thorax block overview, or **Practice 14 landmarks** with the male track selected. A lab with multiple exercises offers its own shorter round. **Copy link** preserves the current prompt without sharing your answer. Returning to the guided step does not change a score or review date.

Choose **Practice** beside a step in the dissection sequence, or **Practice in 3D** inside the step. Identify a landmark on the model or choose its name from the list. A miss identifies what you selected and lets you try again. These exercises do not change practical scores or review intervals. Try [lateral knee stability](https://anaba5is.github.io/anatomy-studio/?practical=male-knee-stability&step=5) or [renal drainage](https://anaba5is.github.io/anatomy-studio/?practical=renal-drainage&step=3).

The [learning coverage audit](learning-coverage.md) separates teaching highlights from accepted 3D answers for each block and reference. After editing practicals, run `node scripts/audit-learning-coverage.mjs --write` and review the changes before running `npm test`.

The 23 applied labs combine a 3D localization task and four structure–function comparisons. Trace the five landmarks before testing yourself. The mediastinal nerve lab uses estimated courses for teaching. Its 3D spotter assesses the diaphragm. The spinal labs show the fitted cord and lumbar roots, with the distal sacral roots and dural sac omitted.

Use **Study in a lab** in the structure inspector to open a matching step. A highlighted target takes priority over a background landmark. The mapping covers 628 male and 188 female meshes present in teaching steps. It excludes the optional diagrams. Links preserve the reference body and the explorer scene is restored on exit.

The male neck, lower-limb nerve, cranial nerve, pleural and spine labs now include additional reference landmarks. The lumbar level exercise uses a posterior view containing both iliac crests. Missed questions can be retried from Review. Repeating a perfect test before it is due does not advance the interval again.

For optional thoracic review, open **Regions → Thorax → Inspect in thorax** to locate the reconstructed nerve courses, fitted surfaces and diagram-only topics in context. Use **Open focused teaching diagram** and answer the expandable question before reading each explanation. Trace the cisterna chyli into the thoracic duct, then identify the two veins at the left venous angle. Compare the left recurrent laryngeal loop with the ligamentum arteriosum. In the phrenic source view, identify the four distal branch meshes and explain why the right trunk cannot be reconstructed from them alone.

In the brachial plexus lab, locate the right anterior interosseous nerve beside the median nerve. In [the right hand view](https://anaba5is.github.io/anatomy-studio/?body=male&region=right-hand-nerves), select each digit’s median nerve branches. Compare the extent of the trace with the partial left reference. The separate mirrored cervical diagram is for orientation only.

In the recurrent laryngeal guide, use **Compare BodyParts3D 4.3** and **Return to teaching diagram**. Identify which geometry was deformed around the vessels and why the donor segments alone cannot locate the entire loop.

In the male cranial nerves lab, compare the CN III trunks with the midbrain. Find CN VI and VIII on either side of CN VII in the temporal bone step. For additional ungraded practice, use the [four peripheral nerve views](peripheral-nerves.md). Search for `left CN VI`, `right V3`, `C8 nerve` or `AIN`.

Open **Explore SPARC** under recurrent laryngeal nerves. Compare a virtual path with a donor segment. Identify where the source stops and explain why a complete loop cannot be inferred from that segment alone.

For cardiac conduction, open **SA and AV nodes** under 3D diagrams and rotate the independent SA node histology volume. Compare its shape with the enlarged location marker.

For optional thorax practice, open the [male diagrams](male-guides.md). Compare the vagus nerves with each illustrated route and answer the phrenic and recurrent laryngeal questions before revealing the explanations. These checks are ungraded.

Start with the [first reading](https://anaba5is.github.io/anatomy-studio/?course=1&track=all&block=foundations). Each block has short readings followed by two to ten model-based labs. Read the block once, then do one lab at a time. Before turning on a label, name the structure, give one relationship and predict what would change if its function were lost.

The **full course** includes 57 labs with 285 guided steps and 285 questions. Of these, 125 ask you to identify a structure on a model and 160 ask you to apply a concept. The listed lab times add up to 509 minutes before reading and review. The [male model track](https://anaba5is.github.io/anatomy-studio/?course=1&track=male) includes 50 labs across all eight blocks, totaling 444 minutes. The numbers below follow the full sequence.

The teaching sequence draws on [Michigan Medicine’s first-year anatomy objectives](https://sites.google.com/a/umich.edu/bluelink/resources/learning-objectives) and Texas Tech’s regional laboratory materials. Each block links the model exercise to a written reference and distinguishes what you can identify in 3D from what you need to infer. The comparisons are educational. Each school sets its own requirements.

## 01 · [Orientation and body cavities](https://anaba5is.github.io/anatomy-studio/?course=1&track=all&block=foundations)

[Lab 1 · Cavities and thoracic landmarks](https://anaba5is.github.io/anatomy-studio/?practical=thoracic-map) · [Lab 2 · Pleural spaces, pericardium and cardiac septum](https://anaba5is.github.io/anatomy-studio/?practical=pericardium-pleural-spaces)

**On the model** — Start with the patient’s right and left. Locate the sternum, vertebral column and diaphragm. Rotate the view and describe the boundaries of the mediastinum. This establishes the coordinate system used throughout the course.

**Use the reading** — Compare the major body cavities in [OpenStax figures 1.15 and 1.17](https://openstax.org/books/anatomy-and-physiology-2e/pages/1-6-anatomical-terminology) with [Texas Tech’s pleura and pericardium guide](https://anatomy.ttuhscep.edu/cardiovascular_system/thorax_wall_ans.html). The model provides landmarks for the membranes. Use the diagrams to distinguish visceral and parietal layers and explain where air collects in a pneumothorax.

## 02 · [Back and spinal cord](https://anaba5is.github.io/anatomy-studio/?course=1&track=all&block=back)

[Lab 3 · Vertebral landmarks and curves](https://anaba5is.github.io/anatomy-studio/?practical=spinal-column) · [Lab 4 · Back muscles, suboccipital pivot and lumbar levels](https://anaba5is.github.io/anatomy-studio/?practical=back-muscles-spinal-cord) · [Lab 5 · Spinal cord lesion localization](https://anaba5is.github.io/anatomy-studio/?practical=cord-localization) · [Lab 6 · Lumbar puncture and root injury](https://anaba5is.github.io/anatomy-studio/?practical=lumbar-access) · [Lab 7 · Upper cervical trauma](https://anaba5is.github.io/anatomy-studio/?practical=cervical-trauma)

**On the model** — In Explore, open Deep back and spine and compare the paired female CT muscle groups with the individually labeled male muscles. Identify the atlas and axis, locate a rib articulation and distinguish the vertebral canal from an intervertebral foramen. Compare the usual five lumbar levels with the six labels in the [independent BoneHub reference](https://anaba5is.github.io/anatomy-studio/?body=female&model=bonehub).

**Use the reading** — Follow [Texas Tech’s spinal cord guide](https://anatomy.ttuhscep.edu/schemes/spinalcord_tables.html) from root to mixed spinal nerve. Use the [University at Buffalo disk herniation diagrams](https://ubneuro-ccohan.webapps.buffalo.edu/lectures/DiscHerniation2.pdf#page=2) to compare an exiting root with a traveling root. The skeletal lab tests bony landmarks. Root compression and meningeal layers require the accompanying sectional views.

## 03 · [Shoulder to hand](https://anaba5is.github.io/anatomy-studio/?course=1&track=all&block=upper-limb)

[Lab 8 · Rotator cuff and shoulder mechanics](https://anaba5is.github.io/anatomy-studio/?practical=rotator-cuff) · [Lab 9 · Brachial plexus and upper limb nerves](https://anaba5is.github.io/anatomy-studio/?practical=brachial-plexus-nerves) · [Lab 10 · Elbow, forearm compartments and arterial supply](https://anaba5is.github.io/anatomy-studio/?practical=forearm-elbow) · [Lab 11 · Wrist and carpal tunnel](https://anaba5is.github.io/anatomy-studio/?practical=wrist-hand) · [Lab 12 · Scapular winging and shoulder elevation](https://anaba5is.github.io/anatomy-studio/?practical=scapular-winging) · [Lab 13 · Axillary trauma and arm weakness](https://anaba5is.github.io/anatomy-studio/?practical=axillary-injury) · [Lab 14 · Median nerve compression sites](https://anaba5is.github.io/anatomy-studio/?practical=median-compression) · [Lab 15 · Upper limb pulse stations](https://anaba5is.github.io/anatomy-studio/?practical=arm-pulses)

**On the model** — Follow the cuff from scapula to humerus and relate each muscle’s position to rotation. At the wrist, use the thumb to find the radial side, then identify the carpal arch and its fibrous roof.

**Use the reading** — Trace the cord and branch relationships in [Michigan Medicine’s shoulder and brachial plexus objectives](https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/sequence-7-neuroanatomy/shoulder-brachial-plexus-arm-2021/shoulder-brachial-plexus-arm-2021-written-learning-objectives). Compare the tendons in [Texas Tech’s forearm and wrist guide](https://anatomy.ttuhscep.edu/musculoskeletal_system/forearm_ans.html) with the [American Academy of Family Physicians discussion of sensory sparing](https://www.aafp.org/pubs/afp/issues/2016/1215/p993.html). Explain why compression at the wrist can spare sensation over the base of the thumb. The complete plexus and every cutaneous territory need separate study.

## 04 · [Hip to foot](https://anaba5is.github.io/anatomy-studio/?course=1&track=all&block=lower-limb)

[Lab 16 · Hip stability and the thigh](https://anaba5is.github.io/anatomy-studio/?practical=hip-thigh) · [Lab 17 · Lumbosacral plexus and lower limb nerves](https://anaba5is.github.io/anatomy-studio/?practical=lower-limb-nerves) · [Lab 18 · Knee ligaments, menisci and instability](https://anaba5is.github.io/anatomy-studio/?practical=male-knee-stability) · [Lab 19 · Knee restraints and injury patterns](https://anaba5is.github.io/anatomy-studio/?practical=knee-stability) · [Lab 20 · Leg compartments, ankle mortise and pulses](https://anaba5is.github.io/anatomy-studio/?practical=leg-ankle-foot) · [Lab 21 · Hip mechanics and gait deficits](https://anaba5is.github.io/anatomy-studio/?practical=hip-gait) · [Lab 22 · Thigh compartments and nerve lesions](https://anaba5is.github.io/anatomy-studio/?practical=thigh-compartments) · [Lab 23 · Foot drop localization](https://anaba5is.github.io/anatomy-studio/?practical=foot-drop) · [Lab 24 · Ankle loading and tendon rupture](https://anaba5is.github.io/anatomy-studio/?practical=ankle-load)

**On the model** — Predict which side of the pelvis drops during single-leg stance, then follow muscles across the hip and knee. The female knee lab adds the meniscus, collateral restraints and the directions of tibial translation checked by the cruciate ligaments.

**Use the reading** — Pair [Texas Tech’s gluteal muscle and nerve relationships](https://anatomy.ttuhscep.edu/musculoskeletal_system/gluteal_ans.html) with [its lower-limb nerve tables](https://anatomy.ttuhscep.edu/anatomytables/nerves_lowerlimb.html). Then use [MedlinePlus on common fibular nerve dysfunction](https://medlineplus.gov/ency/article/000791.htm) to account for foot drop. The foot example extends the lesson through nerve function. There is no dedicated ankle or gait laboratory.

## 05 · [Lungs, heart and circulation](https://anaba5is.github.io/anatomy-studio/?course=1&track=all&block=thorax)

[Lab 25 · Trachea and bronchial branching](https://anaba5is.github.io/anatomy-studio/?practical=bronchial-tree) · [Lab 26 · Lung lobes, fissures and bronchopulmonary segments](https://anaba5is.github.io/anatomy-studio/?practical=male-lung-lobes) · [Lab 27 · Cardiac inflow and outflow](https://anaba5is.github.io/anatomy-studio/?practical=cardiac-flow) · [Lab 28 · Coronary branches and dominance](https://anaba5is.github.io/anatomy-studio/?practical=male-coronary-circulation) · [Lab 29 · Coronary circulation and ischemic territories](https://anaba5is.github.io/anatomy-studio/?practical=coronary-circulation) · [Lab 30 · Lobes, fissures and lung roots](https://anaba5is.github.io/anatomy-studio/?practical=lung-roots) · [Lab 31 · Diaphragmatic hiatuses and posterior mediastinum](https://anaba5is.github.io/anatomy-studio/?practical=posterior-mediastinum) · [Lab 32 · Mediastinal nerve injury](https://anaba5is.github.io/anatomy-studio/?practical=mediastinal-nerve-routes) · [Lab 33 · Caval obstruction and azygos collaterals](https://anaba5is.github.io/anatomy-studio/?practical=azygos-collaterals) · [Lab 34 · Arch branches and cerebral inflow](https://anaba5is.github.io/anatomy-studio/?practical=aortic-arch-branches)

**On the model** — Trace the trachea through successive bronchial branches, then follow inflow and outflow through the heart. The female lung lab adds the lobes and hilar relationships. In Explore, both models have lung surfaces. The male bronchial lab isolates the native branches for clarity. See the [fitted organ notes](organ-sources.md) before comparing donor anatomy.

**Use the reading** — Compare [Michigan Medicine’s ventilation pathway](https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/sequence-2-cardiology/pulmonary-anatomy-pleura-lungs-posterior-mediastinum/lungs-and-ventilation-pathway-written-learning-objectives) with [NHLBI’s blood-flow sequence](https://www.nhlbi.nih.gov/health/heart/blood-flow). Follow the path from one pulmonary capillary to the left ventricle. Use [Texas Tech’s thoracic lymphatic tables](https://anatomy.ttuhscep.edu/anatomytables/lymph_thorax.html) to distinguish hilar nodes from vascular structures. Gas exchange, pressure curves and lymph drainage require additional diagrams and physiology.

## 06 · [Gut, liver and kidneys](https://anaba5is.github.io/anatomy-studio/?course=1&track=all&block=abdomen)

[Lab 35 · Abdominal wall, inguinal canal and peritoneum](https://anaba5is.github.io/anatomy-studio/?practical=inguinal-abdominal-wall) · [Lab 36 · Pancreas and the portal confluence](https://anaba5is.github.io/anatomy-studio/?practical=pancreatic-relations) · [Lab 37 · Colonic blood supply and border zones](https://anaba5is.github.io/anatomy-studio/?practical=mesenteric-supply) · [Lab 38 · Abdominal aorta, kidneys and retroperitoneal relations](https://anaba5is.github.io/anatomy-studio/?practical=retroperitoneum-aorta) · [Lab 39 · From papilla to renal pelvis](https://anaba5is.github.io/anatomy-studio/?practical=renal-drainage) · [Lab 40 · Portal flow and collateral circulation](https://anaba5is.github.io/anatomy-studio/?practical=portal-return) · [Lab 41 · Biliary obstruction and pancreatic drainage](https://anaba5is.github.io/anatomy-studio/?practical=biliary-obstruction) · [Lab 42 · Gut territories and watershed injury](https://anaba5is.github.io/anatomy-studio/?practical=gut-territories) · [Lab 43 · Right renal hilum and urinary obstruction](https://anaba5is.github.io/anatomy-studio/?practical=renal-hilum)

**On the model** — Locate the pancreas behind the stomach, then trace the portal confluence. The female bowel lab adds colonic arterial territories and potential border zones. The kidney lab follows one pyramid into the collecting system and down to the ureter.

**Use the reading** — Compare the [Michigan Medicine pancreas objectives](https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/sequence-5-gastrointestinal/duodenum-pancreas-and-abdominal-aorta/s10-learning-objectives) with [Texas Tech’s abdominal arteries](https://anatomy.ttuhscep.edu/anatomytables/arteries_abdomen.html) and [OpenStax kidney anatomy](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-3-gross-anatomy-of-the-kidney). Explain how venous drainage, digestive secretions and urine follow three different paths. Nephron transport, liver histology and hormonal feedback require separate study.

## 07 · [Pelvis and perineum](https://anaba5is.github.io/anatomy-studio/?course=1&track=all&block=pelvis)

[Lab 44 · Bladder, prostate and seminal tract](https://anaba5is.github.io/anatomy-studio/?practical=male-pelvic-organs) · [Lab 45 · Pelvic spaces and the adnexa](https://anaba5is.github.io/anatomy-studio/?practical=pelvic-relations) · [Lab 46 · Sperm transport and accessory secretions](https://anaba5is.github.io/anatomy-studio/?practical=seminal-pathway) · [Lab 47 · Pelvic support and continence](https://anaba5is.github.io/anatomy-studio/?practical=pelvic-floor)

**On the model** — Trace the male bladder outlet and the relationship of the ductus deferens to the ureter. Reuse the bladder and rectum as landmarks on the female reference to orient the uterus, ovaries and uterine tubes.

**Use the reading** — Use [Michigan Medicine’s pelvic cavity objectives](https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/sequence-5-gastrointestinal/pelvic-cavity/learning-objectives) and [Texas Tech’s pelvic floor tables](https://anatomy.ttuhscep.edu/anatomytables/muscles_pelvis_perineum.html) to reconstruct the floor supporting these organs. Compare the [seminal tract](https://anatomy.ttuhscep.edu/schemes/malerepro_ans.html) with the [urinary tract](https://anatomy.ttuhscep.edu/schemes/urinary_tables.html). The labs use neighboring organs to infer peritoneal pouches. They do not display every fascial plane, autonomic pathway or perineal muscle.

## 08 · [Head, neck and brain](https://anaba5is.github.io/anatomy-studio/?course=1&track=all&block=head-neck)

[Lab 48 · Larynx and anterior neck](https://anaba5is.github.io/anatomy-studio/?practical=larynx-neck) · [Lab 49 · Thyroid, carotid sheath and anterior neck](https://anaba5is.github.io/anatomy-studio/?practical=thyroid-neck) · [Lab 50 · Ventricles and CSF flow](https://anaba5is.github.io/anatomy-studio/?practical=csf-pathways) · [Lab 51 · Circle of Willis and stroke territories](https://anaba5is.github.io/anatomy-studio/?practical=cerebral-arteries) · [Lab 52 · Left orbit and gaze palsies](https://anaba5is.github.io/anatomy-studio/?practical=male-orbital-motility) · [Lab 53 · Eye movements and cranial nerves](https://anaba5is.github.io/anatomy-studio/?practical=orbital-motility) · [Lab 54 · Brainstem, skull base and cranial nerves](https://anaba5is.github.io/anatomy-studio/?practical=cranial-nerves-brainstem) · [Lab 55 · Dural venous drainage](https://anaba5is.github.io/anatomy-studio/?practical=dural-drainage) · [Lab 56 · Cavernous sinus and ocular deficits](https://anaba5is.github.io/anatomy-studio/?practical=cavernous-sinus) · [Lab 57 · Optical media and visual loss](https://anaba5is.github.io/anatomy-studio/?practical=visual-media)

**On the model** — Reconstruct the laryngeal framework, then trace cerebrospinal fluid through the ventricular spaces. Compare left orbital gaze palsies in the male lab with right eye movements in the female lab.

**Use the reading** — Link [UAMS cranial nerve anatomy](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/nerve-tables/nerves-of-the-head-and-neck/) to the aortic arch from Block 05. Compare a blockage of one interventricular foramen with aqueductal obstruction in [UTHealth Houston’s ventricular system lab](https://nba.uth.tmc.edu/neuroanatomy/L4/Lab04p01_index.html). For eye movements, work through [the University of Utah motility examples](https://morancore.utah.edu/basic-ophthalmology-review/the-motility-exam/). Brainstem nuclei, long tracts and a full cranial nerve examination extend beyond these demonstrations.

## Check what transfers

Try the [cumulative practical](https://anaba5is.github.io/anatomy-studio/?practical=mixed&quiz=1&track=all) after a break. For any missed question, write down the landmark that would distinguish the correct answer from your choice. Return to the relevant lab, rotate the model and make the distinction again. A score measures this question set only.

For a different view of the same anatomy, use [Michigan Medicine’s practice practicals](https://sites.google.com/a/umich.edu/bluelink/resources/practice-practicals). These external resources may include real donor images. For microscopic structure use [Michigan Histology](https://histology.medicine.umich.edu/). For development start with [OpenStax on embryonic development](https://openstax.org/books/anatomy-and-physiology-2e/pages/28-2-embryonic-development). For additional nervous system anatomy use [UTHealth Houston’s Neuroanatomy Online](https://nba.uth.tmc.edu/neuroanatomy/).

## Thorax comparison

Use [male 3D diagrams](male-guides.md) to compare the left and right recurrent laryngeal nerve routes or trace lymphatic drainage. These illustrations are optional and are excluded from practicals.

Open the female thorax and advance from the breast through the rib cage and lungs to the great vessels. Trace the two brachiocephalic veins toward the superior vena cava. The diaphragm and cartilage are inferred surfaces. Pectoral and intercostal muscles remain absent on this reference.

## Verification and model limits

The [block definitions](../app/course-content.ts) contain 44 distinct reading links. Each of the 57 [practicals](../app/practicals.ts) appears in exactly one block in the [course sequence](../app/curriculum.ts). The mapping identifies source support and model coverage. It does not establish faculty review or medical school credit.

The two body references have different coverage and poses. Use the [source and adaptation record](../public/ATTRIBUTION.md) when interpreting a fitted structure. The separate [BoneHub dataset](https://huggingface.co/datasets/BoneHub/visible-human-3d-models/blob/main/README.md) has incomplete elbow coverage, grouped phalanges and no costal cartilage. The course covers selected regional anatomy. Cadaveric dissection, clinical imaging, normal variation, histology, embryology and comprehensive organ physiology require additional instruction.
