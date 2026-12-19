import { applied } from './lessons/applied.ts';

// One-based review steps in the original question order. Use the source
// question index for retries and mixed rounds, never the displayed ordinal.
// Model reviews show a valid target. Renal step 4 isolates one collecting
// branch and highlights an example of the ten acceptable minor calyces.
export const reviewMap: Record<string, number[]> = {
  ...Object.fromEntries(applied.map(lab=>[lab.id,[1,2,3,4,5]])),
  'thoracic-map': [2, 4, 3, 2, 5],
  'pericardium-pleural-spaces': [1, 4, 5, 3, 4],
  'spinal-column': [2, 2, 5, 3, 1],
  'back-muscles-spinal-cord': [1, 2, 4, 4, 5],
  'rotator-cuff': [3, 4, 5, 4, 4],
  'brachial-plexus-nerves': [1, 3, 2, 1, 3],
  'forearm-elbow': [2, 3, 4, 3, 5],
  'wrist-hand': [2, 1, 4, 3, 5],
  'hip-thigh': [1, 2, 4, 3, 5],
  'lower-limb-nerves': [3, 2, 5, 1, 5],
  'male-knee-stability': [2, 3, 4, 5, 5],
  'knee-stability': [4, 5, 2, 3, 2],
  'leg-ankle-foot': [1, 4, 4, 3, 2],
  'bronchial-tree': [1, 2, 3, 3, 4],
  'male-lung-lobes': [2, 3, 5, 4, 2],
  'cardiac-flow': [1, 5, 4, 4, 5],
  'male-coronary-circulation': [2, 4, 5, 3, 4],
  'male-orbital-motility': [2, 4, 3, 4, 5],
  'coronary-circulation': [1, 2, 5, 4, 4],
  'lung-roots': [2, 3, 4, 5, 1],
  'posterior-mediastinum': [2, 4, 5, 3, 2],
  'inguinal-abdominal-wall': [1, 2, 5, 4, 3],
  'pancreatic-relations': [2, 5, 2, 4, 5],
  'mesenteric-supply': [1, 3, 3, 4, 5],
  'retroperitoneum-aorta': [1, 3, 5, 3, 4],
  'renal-drainage': [2, 2, 4, 5, 5],
  'pelvic-relations': [2, 1, 3, 4, 5],
  'male-pelvic-organs': [2, 4, 1, 3, 2],
  'csf-pathways': [2, 3, 5, 4, 5],
  'cerebral-arteries': [3, 2, 4, 4, 5],
  'orbital-motility': [2, 3, 4, 5, 4],
  'larynx-neck': [3, 1, 2, 4, 5],
  'thyroid-neck': [1, 2, 3, 4, 4],
  'cranial-nerves-brainstem': [2, 3, 5, 3, 4],
};

// Each prompt draws on the corresponding lab and its linked course reading.
export const connections: Record<string, string> = {
  ...Object.fromEntries(applied.map(lab=>[lab.id,lab.summary])),
  'thoracic-map':
    'In a right pneumothorax, trace a path from a rib to the lung surface and infer where air separates the two pleural layers.',
  'pericardium-pleural-spaces':
    'Where does pleural fluid collect in an upright patient? Compare this recess with the pericardial cavity and explain why a rapid pericardial effusion can impair cardiac filling.',
  'spinal-column':
    'On a scan showing loss of disc height, compare adjacent intervertebral foramina to explain how an exiting nerve can lose space.',
  'back-muscles-spinal-cord':
    'Use the iliac crests to estimate the lumbar level. Which nerve root would a typical posterolateral disc herniation affect at L4–L5, and how would that differ at L5–S1?',
  'rotator-cuff':
    'After a fracture at the surgical neck of the humerus, use the axillary nerve’s course to predict which shoulder movements could weaken together.',
  'brachial-plexus-nerves':
    'Compare a surgical neck fracture with a midshaft humeral spiral groove fracture to separate axillary nerve deltoid weakness from radial nerve wrist drop.',
  'forearm-elbow':
    'Compare the insertions of biceps brachii on the radius and brachialis on the ulna to explain why a distal biceps rupture weakens supination more than flexion.',
  'wrist-hand':
    'If the index fingertip and the skin over the thumb base are both numb, explain why compression may lie proximal to the carpal tunnel.',
  'hip-thigh':
    'When the right side of the pelvis drops as the left foot bears weight, identify the muscles that normally keep the pelvis level.',
  'lower-limb-nerves':
    'Contrast a posterior hip dislocation compressing the sciatic nerve with a fibular neck fracture compressing the common fibular nerve to explain which ankle movements remain intact.',
  'male-knee-stability':
    'Contrast a valgus blow stressing the deep MCL and medial meniscus with a varus blow stressing the LCL beside the common fibular nerve to predict which joint line opens and which distal deficit can follow.',
  'knee-stability':
    'If a direct blow drives the upper tibia backward, trace the ligament that normally resists that shift from its tibial attachment to the femur.',
  'leg-ankle-foot':
    'Trace the common fibular nerve around the fibular neck into its deep and superficial branches to explain why a single injury causes both foot drop and lost eversion.',
  'bronchial-tree':
    'Move an imagined mucus plug from a segmental bronchus to its parent lobar bronchus and predict which additional territories lose their direct air supply.',
  'male-lung-lobes':
    'Compare the horizontal and oblique fissures on the right with the single oblique fissure and lingula on the left to explain why right middle lobe and lingular consolidations obscure opposite heart borders.',
  'cardiac-flow':
    'Trace pressure backward from a narrowed mitral valve to the lung capillaries to explain why a person might become short of breath during exertion.',
  'male-coronary-circulation':
    'Follow the posterior interventricular branch to its origin, then predict which territories share that supply.',
  'male-orbital-motility':
    'Use the trochlea to orient the eye and predict which vertical movement reveals a fourth nerve lesion.',
  'coronary-circulation':
    'Compare right-dominant and left-dominant coronary trees to predict which proximal occlusion puts both the inferior wall and the AV node at risk.',
  'lung-roots':
    'On an isolated lung, use the cardiac notch and the projection below it to work out which side of the chest it occupied.',
  'posterior-mediastinum':
    'Trace venous blood from the lower body when the inferior vena cava is obstructed to explain how the azygos and hemiazygos veins restore return to the heart.',
  'inguinal-abdominal-wall':
    'Use the inferior epigastric vessels and the inguinal ligament to separate a direct inguinal hernia inside Hesselbach triangle from an indirect inguinal hernia entering the deep ring or a femoral hernia below the ligament.',
  'pancreatic-relations':
    'Compare equally sized masses in the pancreatic head and tail to explain which is more likely to obstruct bile flow and cause jaundice.',
  'mesenteric-supply':
    'Trace a route around a blocked colic branch, then explain why that route may offer less protection when blood flow falls in both mesenteric arteries.',
  'retroperitoneum-aorta':
    'Use the right-sided position of the inferior vena cava to explain why the left renal vein is vulnerable beneath the superior mesenteric artery and why varicoceles favor the left side.',
  'renal-drainage':
    'If a stone blocks one major calyx, trace the smaller cups that drain into it and predict which spaces could enlarge upstream.',
  'pelvic-relations':
    'Follow the ureter from the pelvic wall to the bladder to explain why surgery near the uterine artery can affect urine drainage.',
  'male-pelvic-organs':
    'Trace urine from the bladder neck through the prostate to explain how an enlarging gland can weaken the urinary stream.',
  'csf-pathways':
    'If only the left lateral ventricle is enlarged, explain why a blocked left interventricular foramen could spare the right lateral ventricle.',
  'cerebral-arteries':
    'Use the homunculus along the medial and lateral cerebral cortex to explain why an anterior cerebral artery stroke spares language and face strength.',
  'orbital-motility':
    'Compare looking down and in with looking down and out to distinguish superior oblique weakness from inferior rectus weakness.',
  'larynx-neck':
    'Trace the left recurrent laryngeal nerve from the aortic arch to the vocal folds to explain how a problem in the chest can cause hoarseness.',
  'thyroid-neck':
    'Follow the inferior thyroid artery behind the common carotid to the lower thyroid pole to explain why thyroidectomy puts both the recurrent laryngeal nerve and parathyroid glands at risk.',
  'cranial-nerves-brainstem':
    'Follow CN VII through the temporal bone and CN IX, X and XI through the jugular foramen to separate lower motor neuron Bell palsy from jugular foramen syndrome and hypoglossal tongue deviation.',
};
