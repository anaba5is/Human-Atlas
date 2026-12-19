import type { Practical, PracticalQuestion } from '../practicals.ts';

// Explicit HRA female v1.10 and BodyParts3D 4.0 mesh identifiers for high-yield
// preclinical (M1 / USMLE Step 1) labs.
const hra = (...ids: number[]) => ids.map((id) => 'HRAF' + String(id).padStart(4, '0'));
const bp = (...ids: number[]) => ids.map((id) => 'FJ' + id);
const michigan = 'https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/';
const texas = 'https://anatomy.ttuhscep.edu/';
const openstax = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/';
const reference = (title: string, url: string) => ({ title, url });

function choice(
  prompt: string,
  only: string[],
  angle: number,
  options: string[],
  correctIndex: number,
  explanation: string,
  focus?: string[],
): PracticalQuestion {
  return { prompt, only, angle, options, correctIndex, answer: options[correctIndex], explanation, focus };
}

// 1. Coronary circulation and ischemic territories (HRA Female v1.10)
// Note: This HRA specimen is left-dominant: HRAF0722 is a posterior descending
// branch arising from the left circumflex artery rather than the RCA.
const heartChambers = hra(615, 616, 617, 618, 619);
const greatVessels = hra(730, 729, 727);
const coronaryArteries = hra(720, 717, 719, 718, 721, 722, 723, 724, 725);
const cardiacVeins = hra(706, 707, 708, 713);
const heartArterial = [...heartChambers, ...greatVessels, ...coronaryArteries];
const heartVenous = [...heartChambers, ...cardiacVeins];

export const coronaryCirculation: Practical = {
  id: 'coronary-circulation',
  title: 'Coronary circulation and ischemic territories',
  region: 'Heart',
  minutes: 10,
  sex: 'female',
  summary:
    'Trace the left and right coronary trees, determine dominance from the posterior descending artery and map myocardial venous return.',
  objectives: [
    'Follow the left main bifurcation into the anterior descending and circumflex territories.',
    'Distinguish right-dominant from left-dominant posterior descending circulation.',
    'Relate epicardial coronary vessels and the coronary sinus to ischemic ECG territories.',
  ],
  steps: [
    {
      title: 'Trace the left main bifurcation',
      text: 'The short left coronary artery arises from the left aortic sinus of the ascending aorta and divides into two major branches. The highlighted left anterior descending (LAD) artery and its diagonal branch descend in the anterior interventricular sulcus toward the apex, supplying the anterior left ventricular wall and anterior two-thirds of the interventricular septum.',
      cue: 'Follow the highlighted LAD back to the short left main stem beneath the pulmonary trunk.',
      clinical:
        'Proximal LAD occlusion ("widow-maker") threatens the anterior left ventricle and anterior septum, producing ST-segment elevations in precordial leads V1–V4.',
      only: heartArterial,
      highlight: hra(717, 719),
      focus: hra(717, 719, 720, 718),
      angle: 30,
    },
    {
      title: 'Follow the circumflex to the lateral wall',
      text: 'The highlighted left circumflex artery turns posteriorly in the left atrioventricular groove between the left atrium and left ventricle. Its left (obtuse) marginal branch descends across the lateral left ventricular wall, which corresponds to lateral ECG leads I, aVL, V5 and V6.',
      cue: 'Rotate around the left margin of the heart to trace the circumflex toward its posterior branches.',
      only: [...heartChambers, ...hra(730), ...coronaryArteries],
      highlight: hra(718, 721),
      focus: hra(718, 721, 723),
      angle: 105,
    },
    {
      title: 'Course of the right coronary artery',
      text: 'The highlighted right coronary artery (RCA) leaves the right aortic sinus and runs in the right atrioventricular groove between the right atrium and right ventricle. Its right marginal branch courses along the acute inferior border of the right ventricle. The RCA supplies the sinoatrial node in roughly 60% of hearts and the atrioventricular node in most right-dominant hearts.',
      cue: 'Trace the RCA around the right border toward the inferior surface of the heart.',
      only: heartArterial,
      highlight: hra(724, 725),
      focus: hra(724, 725),
      angle: -30,
    },
    {
      title: 'Determine coronary dominance',
      text: 'Coronary dominance is defined by which artery supplies the posterior descending artery (PDA) in the posterior interventricular sulcus. Roughly 85% of hearts are right-dominant (PDA from the RCA), ~8% are left-dominant (PDA from the LCx) and ~7% are codominant. This HRA specimen is left-dominant: the highlighted posterior descending branch arises from the left circumflex system.',
      cue: 'Inspect the inferior aspect of the heart and trace the highlighted PDA back toward the left atrioventricular groove.',
      clinical:
        'Because the PDA supplies the inferior wall and posterior third of the septum, occlusion of the dominant artery causes inferior MI (leads II, III, aVF) and can impair AV nodal conduction.',
      only: [...heartChambers, ...coronaryArteries],
      highlight: hra(722),
      focus: hra(722, 723, 718),
      angle: -150,
    },
    {
      title: 'Drain myocardium through the coronary sinus',
      text: 'Most myocardial venous blood returns through epicardial veins that run alongside the arteries: the great cardiac vein with the LAD, the middle cardiac vein with the PDA and the small cardiac vein along the right margin. They converge on the highlighted coronary sinus in the posterior atrioventricular groove, which empties directly into the right atrium.',
      cue: 'Follow the great and middle cardiac veins into the wide posterior coronary sinus.',
      only: heartVenous,
      highlight: hra(706),
      focus: hra(706, 707, 708, 713),
      angle: -150,
    },
  ],
  questions: [
    {
      prompt:
        'With the pulmonary trunk removed, select the short main arterial stem that arises from the left aortic sinus before bifurcating into the anterior descending and circumflex arteries.',
      only: [...heartChambers, ...hra(730), ...coronaryArteries],
      focus: hra(720),
      correctIds: hra(720),
      answer: 'Left coronary artery',
      angle: 75,
      explanation:
        'The left coronary artery (left main) leaves the left aortic sinus and rapidly splits into the LAD and left circumflex branches.',
    },
    {
      prompt:
        'Select the coronary branch that wraps posteriorly in the left atrioventricular groove to supply the lateral left ventricular wall.',
      only: [...heartChambers, ...hra(730), ...coronaryArteries],
      focus: hra(718),
      correctIds: hra(718),
      answer: 'Left circumflex artery',
      angle: -150,
      explanation:
        'The left circumflex artery courses in the left atrioventricular groove and gives off the left marginal branch to the lateral left ventricle.',
    },
    {
      prompt:
        'Select the wide venous channel in the posterior atrioventricular groove that collects most myocardial venous return and empties into the right atrium.',
      only: heartVenous,
      focus: hra(706, 708, 713),
      correctIds: hra(706),
      answer: 'Coronary sinus',
      angle: -165,
      explanation:
        'The coronary sinus receives the great, middle and small cardiac veins on the posterior heart and opens directly into the right atrium.',
    },
    choice(
      'A 64-year-old man has acute ST-segment elevations in leads II, III and aVF accompanied by new second-degree AV block. In a typical right-dominant heart, occlusion of which vessel best explains both findings?',
      heartArterial,
      -45,
      [
        'Left anterior descending artery',
        'Right coronary artery',
        'Left circumflex artery',
        'Great cardiac vein',
      ],
      1,
      'In a right-dominant heart (~85% of people), the right coronary artery supplies both the posterior descending artery (inferior wall, leads II/III/aVF) and the AV nodal artery.',
    ),
    choice(
      'Angiography of this specimen shows the posterior descending artery arising from the left circumflex artery rather than the right coronary artery. Which statement best characterizes this anatomy?',
      [...heartChambers, ...coronaryArteries],
      -150,
      [
        'Left-dominant circulation, seen in a minority of people',
        'Right-dominant circulation, the most common human pattern',
        'Codominant circulation with no circumflex supply to the septum',
        'Anomalous drainage of the coronary sinus into the left atrium',
      ],
      0,
      'Dominance is defined by the parent vessel of the posterior descending artery. A PDA arising from the left circumflex indicates left-dominant circulation (~8% of hearts).',
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · M1 heart and coronary vessels',
      michigan + 'sequence-2-cardiology/heart/heart-written-learning-objectives',
    ),
    reference('Texas Tech · Heart surfaces and coronary vessels', texas + 'cardiovascular_system/heart_ans.html'),
    reference('NCBI Bookshelf · Anatomy of the coronary arteries', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK534790/'),
  ],
};

// 2. Diaphragmatic hiatuses and posterior mediastinum (BodyParts3D Male)
const lowerThoracic = bp(3174, 3175, 3154, 3155, 3156); // T8–T12
const azygosSystem = bp(3416, 3434, 1981);
const mediastinalAll = [...lowerThoracic, ...bp(3131, 2563, 3427, 3441, 3659, 3645), ...azygosSystem];
const venousBypass = [...lowerThoracic, ...bp(3645, 3441, 3427, 2563), ...azygosSystem];

export const posteriorMediastinum: Practical = {
  id: 'posterior-mediastinum',
  title: 'Diaphragmatic hiatuses and posterior mediastinum',
  region: 'Thorax',
  minutes: 9,
  sex: 'male',
  summary:
    'Locate the T8, T10 and T12 diaphragmatic openings against the thoracic spine, then trace the azygos venous bypass.',
  objectives: [
    'Match the caval, esophageal and aortic openings to their vertebral levels and diaphragmatic boundaries.',
    'Trace the descending aorta, esophagus and venae cavae across the posterior mediastinum.',
    'Explain how the azygos and hemiazygos veins form a collateral route between the venae cavae.',
  ],
  steps: [
    {
      title: 'Frame the diaphragmatic partition',
      text: 'The highlighted diaphragm separates the thoracic cavity from the abdomen. Three major conduits cross this partition in a staggered anterior-to-posterior and superior-to-inferior sequence: the inferior vena cava at T8, the esophagus at T10 and the descending aorta at T12.',
      cue: 'Rotate to profile and compare the height of the caval, esophageal and aortic crossings against T8 through T12.',
      only: mediastinalAll,
      highlight: bp(3131),
      angle: 24,
    },
    {
      title: 'Locate the caval opening at T8',
      text: 'The highlighted inferior vena cava pierces the central tendon of the diaphragm at the T8 vertebral level, slightly to the right of midline, accompanied by the right phrenic nerve. Because the foramen lies in noncontractile tendon, diaphragmatic contraction during inspiration pulls the caval wall open and enhances venous return.',
      cue: 'Trace the inferior vena cava upward through the right side of the diaphragmatic dome.',
      only: mediastinalAll,
      highlight: bp(3441),
      focus: bp(3441, 3659, 3174, 3131),
      angle: 15,
    },
    {
      title: 'Follow the esophageal hiatus at T10',
      text: 'Posterior and to the left of the caval opening, the highlighted esophagus pierces the muscular right crus of the diaphragm at the T10 vertebral level, accompanied by the anterior and posterior vagal trunks. The surrounding muscular sling acts as an external pinchcock reinforcing the lower esophageal sphincter.',
      cue: 'Follow the esophagus behind the dome down to the T10 level in front of the aorta.',
      clinical:
        'Weakening of the phrenoesophageal ligament around the T10 hiatus allows the gastroesophageal junction or gastric fundus to herniate into the posterior mediastinum (hiatal hernia).',
      only: mediastinalAll,
      highlight: bp(2563),
      focus: bp(2563, 3154, 3131),
      angle: 60,
    },
    {
      title: 'Trace the aortic hiatus at T12',
      text: 'The highlighted descending aorta does not pierce the diaphragm directly; it passes posterior to the median arcuate ligament between the right and left crura at the T12 vertebral level, accompanied by the thoracic duct and azygos vein. This retrocrural path prevents diaphragmatic contraction from compressing systolic aortic flow.',
      cue: 'Look just anterior to T12 to see the descending aorta enter the abdomen behind the diaphragm.',
      only: mediastinalAll,
      highlight: bp(3427),
      focus: bp(3427, 3156, 3131),
      angle: 135,
    },
    {
      title: 'Trace the azygos collateral bridge',
      text: 'With the diaphragm hidden, follow the highlighted azygos vein ascending along the right side of the thoracic vertebral bodies before arching forward into the superior vena cava. On the left, the hemiazygos and accessory hemiazygos veins drain posterior intercostal territories and cross the midline to join the azygos.',
      cue: 'Trace the azygos arch superiorly into the superior vena cava and locate the left-sided hemiazygos tributaries.',
      clinical:
        'Because the azygos system links the inferior and superior venae cavae, it provides a critical cavocaval collateral route in IVC or SVC obstruction; SVC obstruction proximal to the azygos arch still permits drainage into the SVC via the arch.',
      only: venousBypass,
      highlight: bp(3416),
      focus: bp(3416, 3434, 1981, 3645),
      angle: -45,
    },
  ],
  questions: [
    {
      prompt:
        'Select the great vein that pierces the central tendon of the diaphragm at the T8 vertebral level alongside the right phrenic nerve.',
      only: mediastinalAll,
      focus: bp(3441),
      correctIds: bp(3441),
      answer: 'Inferior vena cava',
      angle: 15,
      explanation:
        'The inferior vena cava traverses the caval opening in the central tendon at T8, the highest and most anterior of the three major diaphragmatic openings.',
    },
    {
      prompt:
        'Select the vertebral level at which the descending aorta passes posterior to the median arcuate ligament alongside the thoracic duct and azygos vein.',
      only: mediastinalAll,
      focus: bp(3154, 3155, 3156),
      correctIds: bp(3156),
      answer: 'Twelfth thoracic vertebra',
      angle: -150,
      explanation:
        'The aortic hiatus lies at T12 posterior to the median arcuate ligament, transmitting the aorta, thoracic duct and azygos vein.',
    },
    {
      prompt:
        'Select the great vein that directly receives the arch of the azygos vein in the superior posterior mediastinum.',
      only: venousBypass,
      focus: bp(3645),
      correctIds: bp(3645),
      answer: 'Superior vena cava',
      angle: -30,
      explanation:
        'The azygos vein ascends along the right vertebral bodies and arches over the right lung root to empty directly into the posterior aspect of the superior vena cava.',
    },
    choice(
      'During surgical repair of a sliding hiatal hernia at the T10 diaphragmatic opening, which paired neural structures accompany the esophagus through the muscular right crus and are at greatest risk of injury?',
      mediastinalAll,
      45,
      [
        'Anterior and posterior vagal trunks',
        'Right and left phrenic nerves',
        'Greater and lesser splanchnic nerves',
        'Thoracic sympathetic trunks',
      ],
      0,
      'The esophageal hiatus at T10 transmits the esophagus together with the anterior and posterior vagal trunks. The right phrenic nerve traverses the T8 caval opening.',
    ),
    choice(
      'Why does deep inspiration facilitate venous return through the T8 caval opening without compressing the descending aorta at T12?',
      mediastinalAll,
      150,
      [
        'The caval opening lies in the central tendon, whereas the aorta passes behind the median arcuate ligament',
        'Both vessels traverse the muscular left crus, which relaxes during inspiration',
        'The aortic hiatus lies in the central tendon, whereas the inferior vena cava passes behind the crura',
        'The inferior vena cava is shielded by the right crus, whereas the aorta pierces the esophageal hiatus',
      ],
      0,
      'Tension on the central tendon widens the T8 caval foramen during inspiration, while the retrocrural T12 aortic hiatus lies behind the muscular diaphragm.',
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · Posterior mediastinum and diaphragm',
      michigan +
        'sequence-2-cardiology/pulmonary-anatomy-pleura-lungs-posterior-mediastinum/lungs-and-ventilation-pathway-written-learning-objectives',
    ),
    reference('Texas Tech · Posterior mediastinum', texas + 'cardiovascular_system/post_med_ans.html'),
    reference('NCBI Bookshelf · Diaphragm anatomy and hiatuses', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK519558/'),
  ],
};

// 3. Circle of Willis and stroke territories (BodyParts3D Male)
// Include only FJ1672 for the basilar artery (FJ1844 is a duplicate mesh).
const posteriorCirc = ['FJ1725', 'FJ1725M', 'FJ1672', 'FJ1723', 'FJ1723M', 'FJ1714', 'FJ1714M'];
const anteriorCirc = ['FJ1682', 'FJ1682M', 'FJ1654', 'FJ1654M', 'FJ1655', 'FJ1692', 'FJ1692M', 'FJ1660', 'FJ1660M'];
const pcom = ['FJ1713', 'FJ1713M'];
const circleOfWillis = [...posteriorCirc, ...anteriorCirc, ...pcom];
const brainstem = ['FJ1775', 'FJ1822', 'FJ1769', 'FJ1831'];

export const cerebralArteries: Practical = {
  id: 'cerebral-arteries',
  title: 'Circle of Willis and stroke territories',
  region: 'Neuroanatomy',
  minutes: 10,
  sex: 'male',
  summary:
    'Connect the vertebrobasilar and carotid circuits at the skull base, locate berry aneurysm sites and map cortical stroke deficits.',
  objectives: [
    'Distinguish anterior carotid circulation from posterior vertebrobasilar circulation.',
    'Identify the communicating arteries and high-risk saccular aneurysm junctions.',
    'Localize contralateral motor, sensory, language and visual field deficits to ACA, MCA or PCA occlusion.',
  ],
  steps: [
    {
      title: 'Build the vertebrobasilar trunk',
      text: 'The paired vertebral arteries ascend along the ventral medulla and unite at the pontomedullary junction to form the highlighted midline basilar artery on the ventral pons. At the upper border of the pons, the basilar artery bifurcates into the right and left posterior cerebral arteries.',
      cue: 'Trace both vertebral arteries up into the highlighted basilar trunk along the front of the pons.',
      only: [...circleOfWillis, ...brainstem],
      highlight: ['FJ1672'],
      focus: ['FJ1725', 'FJ1725M', 'FJ1672', 'FJ1723', 'FJ1723M'],
      angle: -45,
    },
    {
      title: 'Follow the carotid and middle cerebral arteries',
      text: 'The brainstem is hidden to expose the full arterial ring. Each internal carotid artery ascends to divide into an anterior cerebral artery medially and the highlighted middle cerebral artery (MCA) laterally. The MCA supplies the lateral cerebral convexity, including motor and sensory cortex for the face and arm plus Broca and Wernicke language areas in the dominant hemisphere.',
      cue: 'Follow each internal carotid artery outward into its horizontal M1 and vertical insular M2 segments.',
      only: circleOfWillis,
      highlight: ['FJ1692', 'FJ1692M', 'FJ1660', 'FJ1660M'],
      focus: ['FJ1682', 'FJ1682M', 'FJ1692', 'FJ1692M', 'FJ1660', 'FJ1660M'],
      angle: 15,
    },
    {
      title: 'Close the anterior communicating junction',
      text: 'The paired anterior cerebral arteries course forward and medially to supply the medial frontal and parietal cortex, where the lower-limb motor and sensory strip resides. The highlighted anterior communicating artery bridges the two ACAs across the midline to complete the front of the circle.',
      cue: 'Inspect the short midline bridge joining the right and left anterior cerebral arteries.',
      clinical:
        'The junction of the anterior cerebral and anterior communicating arteries is the most common site of saccular (berry) aneurysms; rupture causes subarachnoid hemorrhage, and compression of the adjacent optic chiasm can produce bitemporal hemianopsia.',
      only: circleOfWillis,
      highlight: ['FJ1655'],
      focus: ['FJ1654', 'FJ1654M', 'FJ1655'],
      angle: 0,
    },
    {
      title: 'Link anterior and posterior circuits',
      text: 'The highlighted posterior communicating arteries connect each internal carotid artery to the ipsilateral posterior cerebral artery, separating the precommunicating (P1) and postcommunicating (P2) segments. Together with the anterior communicating artery, they form an anastomotic ring around the optic chiasm and pituitary stalk.',
      cue: 'Rotate in profile to see each posterior communicating artery bridge the carotid and posterior cerebral systems.',
      clinical:
        'An expanding posterior communicating artery aneurysm classically compresses cranial nerve III (oculomotor), causing ptosis, a down-and-out eye and a dilated, unreactive pupil from loss of superficial parasympathetic fibers.',
      only: circleOfWillis,
      highlight: ['FJ1713', 'FJ1713M'],
      focus: ['FJ1713', 'FJ1713M'],
      angle: 90,
    },
    {
      title: 'Map the posterior cerebral territory',
      text: 'The highlighted posterior cerebral arteries sweep backward around the midbrain to supply the medial occipital visual cortex and inferior temporal lobe. Compare the three cortical territories: ACA occlusion produces contralateral leg > arm weakness, MCA occlusion produces contralateral face/arm weakness and aphasia, and PCA occlusion produces contralateral homonymous hemianopsia with macular sparing.',
      cue: 'Trace the P1 and P2 segments backward from the basilar tip toward the occipital pole.',
      only: circleOfWillis,
      highlight: ['FJ1723', 'FJ1723M', 'FJ1714', 'FJ1714M'],
      focus: ['FJ1723', 'FJ1723M', 'FJ1714', 'FJ1714M', 'FJ1672'],
      angle: 150,
    },
  ],
  questions: [
    {
      prompt:
        'Select either artery of the anterior circulation that courses medially to supply the leg and foot cortex and is bridged across the midline by the anterior communicating artery.',
      only: circleOfWillis,
      focus: ['FJ1654', 'FJ1654M', 'FJ1655'],
      correctIds: ['FJ1654', 'FJ1654M'],
      recallPrompt: 'Name the paired artery that supplies the medial cortex representing the leg and foot.',
      answer: 'Anterior cerebral artery',
      angle: 30,
      explanation:
        'The paired anterior cerebral arteries supply the medial frontal and parietal lobes (contralateral lower-limb motor and sensory cortex) and are linked by the anterior communicating artery.',
    },
    {
      prompt:
        'Select either segment of the left-sided artery whose occlusion produces right face and arm weakness together with aphasia in a left-dominant hemisphere.',
      only: circleOfWillis,
      focus: ['FJ1692M', 'FJ1660M'],
      correctIds: ['FJ1692M', 'FJ1660M'],
      recallPrompt: 'Name the highlighted artery whose occlusion can cause aphasia and right face and arm weakness in a left-dominant hemisphere.',
      answer: 'Left middle cerebral artery',
      angle: 30,
      explanation:
        'The left middle cerebral artery supplies the lateral convexity of the left hemisphere, including the face/arm motor-sensory strip and dominant-hemisphere language cortex.',
    },
    {
      prompt:
        'Select either anastomotic vessel connecting the internal carotid artery to the posterior cerebral artery, where an expanding berry aneurysm classically compresses cranial nerve III.',
      only: circleOfWillis,
      focus: ['FJ1713', 'FJ1713M'],
      correctIds: ['FJ1713', 'FJ1713M'],
      recallPrompt: 'Name the vessel linking the internal carotid and posterior cerebral arteries on each side.',
      answer: 'Posterior communicating artery',
      angle: 75,
      explanation:
        'Each posterior communicating artery bridges the internal carotid and posterior cerebral arteries right beside the course of the oculomotor nerve (CN III).',
    },
    choice(
      'A 58-year-old woman develops sudden right-sided ptosis, a dilated nonreactive right pupil and a right eye deviated down and out. A saccular aneurysm of which vessel most likely accounts for this cranial nerve III palsy?',
      circleOfWillis,
      -60,
      [
        'Anterior communicating artery',
        'Right posterior communicating artery',
        'Left anterior cerebral artery',
        'Basilar artery',
      ],
      1,
      'A right posterior communicating artery aneurysm compresses the ipsilateral oculomotor nerve, affecting superficial parasympathetic fibers (dilated pupil) as well as somatic motor fibers (ptosis and down-and-out gaze).',
    ),
    choice(
      'A patient presents with acute contralateral homonymous hemianopsia with macular sparing and no limb weakness. Occlusion of which vessel best explains this visual field deficit?',
      circleOfWillis,
      150,
      [
        'Anterior cerebral artery',
        'Middle cerebral artery',
        'Posterior cerebral artery',
        'Anterior communicating artery',
      ],
      2,
      'The posterior cerebral artery supplies the primary visual cortex along the calcarine sulcus; macular vision is often spared because the occipital pole receives dual collateral supply from the MCA.',
    ),
  ],
  sources: [
    reference(
      'UTHealth Houston · Blood supply of the brain',
      'https://nba.uth.tmc.edu/neuroanatomy/L1/Lab01p05_index.html',
    ),
    reference('OpenStax · Circulation and the central nervous system', openstax + '13-3-circulation-and-the-central-nervous-system'),
    reference('NCBI Bookshelf · Circle of Willis anatomy', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK534861/'),
  ],
};
