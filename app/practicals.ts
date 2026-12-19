import { BLOCKS } from './course-content.ts';
import { applied } from './lessons/applied.ts';
import { maleCoronary, maleKnee, maleOrbital } from './lessons/male-unlocked.ts';
import {
  thoracicMap,
  bronchialTree,
  spinalColumn,
  wristHand,
  hipThigh,
  larynxNeck,
  malePelvis,
} from './lessons/regions.ts';
import { coronaryCirculation, posteriorMediastinum, cerebralArteries } from './lessons/preclinical.ts';
import {
  forearmElbow,
  legAnkleFoot,
  retroperitoneumAorta,
  thyroidNeck,
  maleLungLobes,
  brachialPlexusNerves,
  lowerLimbNerves,
  inguinalAbdominalWall,
  cranialNervesBrainstem,
  pericardiumPleuralSpaces,
  backMusclesSpinalCord,
} from './lessons/male-preclinical.ts';

export type PracticalStep = {
  title: string;
  text: string;
  only: string[];
  highlight: string[];
  angle?: number;
  focus?: string[];
  focusBounds?: [number[], number[]];
  cue?: string;
  clinical?: string;
};

export type PracticalQuestion = {
  recallPrompt?: string;
  prompt: string;
  only: string[];
  correctIds?: string[];
  options?: string[];
  correctIndex?: number;
  explanation: string;
  answer: string;
  angle?: number;
  focus?: string[];
  focusBounds?: [number[], number[]];
};

export type Practical = {
  blockId?: string;
  id: string;
  title: string;
  region: string;
  minutes: number;
  summary: string;
  objectives: string[];
  sex: 'male' | 'female';
  steps: PracticalStep[];
  questions: PracticalQuestion[];
  sources: { title: string; url: string }[];
};

// Explicit selections from HRA female v1.10. Keep these tied to the manifest, not
// search results. For example, "Left lungs (left)" also contains hilar proxies.
const hra = (...ids: number[]) => ids.map((id) => 'HRAF' + String(id).padStart(4, '0'));
const michigan =
  'https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/sequence-2-cardiology/';
const texasTech = 'https://anatomy.ttuhscep.edu/cardiovascular_system/';

// Include parenchymal segments for the surface views. Hide all hilar proxies
// so they cannot mask an airway or count as a correct tap on a lobe.
const rightMiddle = hra(759, 760);
const rightLung = [...hra(762, 763, 764), ...rightMiddle, ...hra(753, 754, 755, 756, 757)];
const lingula = hra(741, 745);
const leftLung = [...hra(742, 743, 744), ...lingula, ...hra(746, 747, 748, 749, 750)];
const mainAirways = hra(773, 775, 776, 778);
const sternum = hra(823, 824);
const lobarBranches = hra(782, 783, 796, 797, 798);
const pulmonaryArteries = hra(726, 727, 728);
const lungRoots = [...mainAirways, ...lobarBranches, ...pulmonaryArteries];
const bifurcation = hra(775, 776, 778, 726, 727, 728);

const heart = hra(615, 616, 617, 618, 619, 620, 621, 622, 623, 624, 625, 626, 627, 628);

// The BP3D ventricles share a single wall mesh. Grade distinct cavity casts.
// Bind the two mitral leaflets explicitly to avoid the source group's aortic cusps.
const bp = (...ids: number[]) => ids.map((id) => 'FJ' + id);
const chambers = bp(2422, 2423, 2424, 2425);
const mitral = bp(2420, 2432);
const aortic = bp(2426, 2431, 2435);
const rightValves = bp(2421, 2433, 2436, 2417, 2427, 2434);
const valves = [...mitral, ...aortic, ...rightValves];
const pulmonaryVeins = bp(2925, 2933, 2944, 2950, 2955, 3020, 3040);
const cavalInflow = bp(3645, 3441);
const outflow = bp(2966, 2924, 3019, 3411, 3413);
const cardiacCasts = [...chambers, ...cavalInflow, ...outflow, ...pulmonaryVeins];

const lungPractical: Practical = {
  id: 'lung-roots',
  title: 'Lobes, fissures and lung roots',
  region: 'Thorax',
  objectives: [
    'Infer pleural reflections from the lung surface.',
    'Distinguish the right middle lobe from the left lingula.',
    'Orient each pulmonary artery relative to its bronchus.',
  ],
  minutes: 9,
  sex: 'female',
  summary:
    'Distinguish a lobe from a segment, then use the bronchi to orient the pulmonary arteries at each hilum.',
  steps: [
    {
      title: 'Map the pleural reflection',
      text: 'The heart lies in the middle mediastinum between two pleural sacs. Visceral pleura follows each lung into its fissures and reflects at the root to become parietal pleura. The model omits these thin membranes.',
      cue: 'Rotate behind the chest. Keep track of the patient’s right side.',
      only: [...rightLung, ...leftLung, ...heart, ...mainAirways, ...sternum],
      highlight: rightLung,
      angle: 0,
    },
    {
      title: 'Bracket the right middle lobe',
      text: 'The horizontal fissure separates this lobe from the upper lobe. The oblique fissure separates it from the lower lobe. The two highlighted pieces are the medial and lateral bronchopulmonary segments.',
      cue: 'Follow the wedge toward the sternum. Which fissure forms its upper edge?',
      only: [...rightLung, ...sternum],
      highlight: rightMiddle,
      angle: -64,
    },
    {
      title: 'Find the lingula',
      text: 'The left lung has only one major fissure. The highlighted tongue of tissue below the cardiac notch belongs to the upper lobe. Its superior and inferior segments together form the lingula.',
      cue: 'Look beside the heart. Trace the lingula back into the upper lobe.',
      only: [...leftLung, ...heart],
      highlight: lingula,
      angle: 39,
    },
    {
      title: 'Trace a bronchus past a branch point',
      clinical:
        'A lobar obstruction can affect several bronchopulmonary segments. A more distal obstruction may spare most of the same lobe.',
      text: 'The lung tissue is hidden. After the right upper lobar bronchus branches off, the airway continues as the bronchus intermedius. It divides into the highlighted middle and lower lobar bronchi.',
      cue: 'Follow the middle lobar bronchus to its two segmental branches.',
      only: [...mainAirways, ...lobarBranches, ...hra(801, 802)],
      highlight: hra(796, 798),
      focus: hra(775, 776, 796, 797, 798, 801, 802),
      angle: -22,
    },
    {
      title: 'Compare the two roots',
      text: 'The hilum is the gateway on the medial lung surface. The root is the bundle passing through it. At the root, the right pulmonary artery passes anterior to its bronchus. The left pulmonary artery arches above its bronchus.',
      cue: 'Follow the highlighted arteries out from the pulmonary trunk. Rotate to check depth.',
      only: lungRoots,
      highlight: hra(726, 728),
      focus: bifurcation,
      angle: 20,
    },
  ],
  questions: [
    {
      prompt: 'Select either segment of the lobe bounded by both a horizontal and an oblique fissure.',
      only: rightLung,
      correctIds: rightMiddle,
      recallPrompt: 'Name the lobe between the horizontal and oblique fissures.',
      answer: 'Right middle lobe',
      explanation:
        'The upper lobe sits above the horizontal fissure. The lower lobe lies across the oblique fissure. The wedge between the two is the middle lobe.',
      angle: -38,
    },
    {
      prompt: 'Select either segment that forms the lower lip of the left cardiac notch.',
      only: [...leftLung, ...heart],
      correctIds: lingula,
      recallPrompt: 'Name the projection that forms the lower lip of the left cardiac notch.',
      answer: 'Lingula of the left upper lobe',
      explanation:
        'The lingula projects from the left upper lobe. Its two segments sit beside the heart, anterior to the oblique fissure.',
      angle: 55,
    },
    {
      prompt: 'Which lobes lose their direct air supply if the bronchus intermedius is completely blocked?',
      only: [...mainAirways, ...lobarBranches],
      focus: hra(775, 776, 796, 797, 798),
      options: [
        'Right upper and middle',
        'Right lower only',
        'Right middle and lower',
        'All three right lobes',
      ],
      correctIndex: 2,
      answer: 'Right middle and lower',
      explanation:
        'The upper lobar bronchus has already left the right main bronchus. Both remaining lobar airways branch downstream from the obstruction.',
      angle: 154,
    },
    {
      prompt: 'Select the pulmonary artery that crosses anterior to its main bronchus at the root.',
      only: lungRoots,
      focus: bifurcation,
      correctIds: hra(728),
      answer: 'Right pulmonary artery',
      explanation:
        'Trace the pulmonary trunk to its split. The right branch passes in front of the bronchus. The left branch passes over its bronchus at the hilum.',
      angle: -8,
    },
    {
      prompt:
        'A section crosses the oblique fissure from one lobe to the next. Which layer covers both facing surfaces?',
      only: leftLung,
      options: ['Costal pleura', 'Visceral pleura', 'Mediastinal pleura', 'Fibrous pericardium'],
      correctIndex: 1,
      answer: 'Visceral pleura',
      explanation:
        'Visceral pleura follows the lung surface into each fissure. Costal and mediastinal pleura are regions of the parietal layer. The lung here shows the shape beneath the membrane.',
      angle: 96,
    },
  ],
  sources: [
    {
      title: 'Michigan Medicine · M1 lung anatomy',
      url:
        michigan +
        'pulmonary-anatomy-pleura-lungs-posterior-mediastinum/lungs-and-ventilation-pathway-written-learning-objectives',
    },
    { title: 'Texas Tech · Lung roots and hila', url: texasTech + 'sup_med_ans.html' },
    { title: 'NCBI Bookshelf · Lung segments', url: 'https://www.ncbi.nlm.nih.gov/sites/books/NBK470197/' },
  ],
};

const cardiacPractical: Practical = {
  id: 'cardiac-flow',
  title: 'Cardiac inflow and outflow',
  region: 'Heart',
  objectives: [
    'Orient the chambers by the cardiac base, apex and sternum.',
    'Distinguish inflow from outflow at each valve.',
    'Predict the effects of valvular narrowing and backward flow.',
  ],
  minutes: 10,
  sex: 'male',
  summary: 'Use chamber casts to trace the four valves and work backward from a pressure change.',
  steps: [
    {
      title: 'Orient by the sternocostal surface',
      text: 'Each cast shows the space blood fills. Blood crosses the tricuspid valve into the highlighted right ventricle, which forms most of the surface facing the sternum. The left ventricle forms the apex.',
      cue: 'Turn the heart toward the patient’s left. Watch the apex come into profile.',
      only: [...cardiacCasts, ...bp(3290, 3178, 3153)],
      highlight: bp(2423),
      angle: -9,
    },
    {
      title: 'Reconstruct the posterior base',
      text: 'From behind, the four pulmonary veins converge on the left atrium, which forms most of the base. The superior and inferior venae cavae enter the right atrium. The vessel colors distinguish veins from arteries regardless of oxygen content.',
      cue: 'Count the pulmonary veins. Trace one from each lung to the highlighted chamber.',
      only: cardiacCasts,
      highlight: bp(2425),
      angle: 178,
    },
    {
      title: 'Connect the right inlet to its outlet',
      text: 'The chamber walls are hidden. Blood enters the right ventricle through the tricuspid valve. During ejection it crosses the highlighted pulmonary valve into the pulmonary trunk, which divides toward the two lungs.',
      cue: 'Start at the fork of the pulmonary arteries and trace backward to the valve.',
      only: [...rightValves, ...bp(2966, 2924, 3019)],
      highlight: bp(2417, 2427, 2434),
      angle: 15,
    },
    {
      title: 'Separate the two left-sided valves',
      text: 'During filling, the mitral valve admits blood from the left atrium. The aortic valve closes in diastole to prevent backflow. During ejection, the aortic and pulmonary valves open while both atrioventricular valves stay closed.',
      cue: 'Locate the highlighted mitral valve. Find the aortic valve by tracing the aorta back.',
      only: [...valves, ...bp(3413, 2966)],
      highlight: mitral,
      angle: 24,
    },
    {
      title: 'Work backward from the mitral valve',
      clinical:
        'Narrowing restricts forward flow during filling. An incomplete seal allows backward flow when the ventricle contracts. Both can raise left atrial pressure.',
      text: 'A narrowed mitral opening impedes filling of the left ventricle. Pressure can rise first in the left atrium and then in the pulmonary veins. These highlighted vessels show the upstream route in a normal heart.',
      cue: 'Predict the direction of a leak through the same valve during ventricular contraction.',
      only: [...chambers, ...pulmonaryVeins, ...cavalInflow],
      highlight: pulmonaryVeins,
      angle: 144,
    },
  ],
  questions: [
    {
      prompt: 'A red blood cell has just crossed the tricuspid valve. Select the chamber it enters.',
      only: cardiacCasts,
      correctIds: bp(2423),
      answer: 'Right ventricle',
      explanation:
        'The vena cava empties into the right atrium. The tricuspid valve leads to the right ventricle, whose anterior wall faces the sternum. The pulmonary valve is next.',
      angle: -16,
    },
    {
      prompt: 'Select the chamber immediately upstream of a stenotic mitral valve.',
      only: [...chambers, ...pulmonaryVeins, ...cavalInflow],
      correctIds: bp(2425),
      answer: 'Left atrium',
      explanation:
        'The left atrium receives pulmonary venous return at the base of the heart. A narrowed mitral valve impedes emptying from this chamber into the left ventricle.',
      angle: -159,
    },
    {
      prompt:
        'Select the valve that prevents blood from returning from the systemic arterial tree during diastole.',
      only: [...valves, ...bp(3413, 2966)],
      correctIds: aortic,
      recallPrompt: 'Name the valve whose cusps prevent blood from flowing back into the left ventricle during diastole.',
      answer: 'Aortic valve',
      explanation:
        'The ascending aorta begins at the aortic valve. When left ventricular pressure falls below aortic pressure, this semilunar valve closes.',
      angle: 54,
    },
    {
      prompt: 'During normal ventricular ejection, which pair of valves is open?',
      only: valves,
      options: [
        'Mitral and aortic',
        'Tricuspid and mitral',
        'Tricuspid and pulmonary',
        'Pulmonary and aortic',
      ],
      correctIndex: 3,
      answer: 'Pulmonary and aortic',
      explanation:
        'Pressure in each ventricle has exceeded the pressure in its outflow artery. Both semilunar valves open for ejection while the atrioventricular valves stay closed.',
      angle: 65,
    },
    {
      prompt:
        'A systolic jet enters the chamber forming most of the cardiac base. Which abnormal route explains it?',
      only: [...chambers, ...pulmonaryVeins, ...outflow],
      options: [
        'Right ventricle to right atrium',
        'Left ventricle to left atrium',
        'Aorta to left ventricle',
        'Pulmonary trunk to right ventricle',
      ],
      correctIndex: 1,
      answer: 'Left ventricle to left atrium',
      explanation:
        'The left atrium forms most of the base. A leaking mitral valve allows backward flow into it during systole. Aortic regurgitation occurs during diastole.',
      angle: 162,
    },
  ],
  sources: [
    {
      title: 'Michigan Medicine · M1 heart anatomy',
      url: michigan + 'heart/heart-written-learning-objectives',
    },
    { title: 'Texas Tech · Heart dissection', url: texasTech + 'heart_ans.html' },
    {
      title: 'American Heart Association · Mitral stenosis',
      url: 'https://www.heart.org/en/health-topics/heart-valve-problems-and-disease/heart-valve-problems-and-causes/problem-mitral-valve-stenosis/',
    },
    {
      title: 'American Heart Association · Mitral regurgitation',
      url: 'https://www.heart.org/en/health-topics/heart-valve-problems-and-disease/heart-valve-problems-and-causes/problem-mitral-valve-regurgitation',
    },
  ],
};

// The right kidney has a fully segmented collecting system. The example
// lower branch is a spatially matched pyramid, papilla, minor and major calyx.
const pyramids = hra(568, 569, 570, 571, 572, 573, 574, 575, 576, 577);
const papillae = hra(558, 559, 560, 561, 562, 563, 564, 565, 566, 567);
const minorCalyces = hra(578, 579, 580, 581, 582, 583, 584, 585, 586, 587);
const majorCalyces = hra(588, 589, 590);
const collectingTree = [...minorCalyces, ...majorCalyces, ...hra(591)];
const pyramidView = [...pyramids, ...papillae, ...hra(557)];

const kidneyPractical: Practical = {
  id: 'renal-drainage',
  title: 'From papilla to renal pelvis',
  region: 'Kidney',
  objectives: [
    'Identify cortical tissue between the medullary pyramids.',
    'Trace urine from a papilla through the collecting system.',
    'Localize an obstruction from the pattern of dilation.',
  ],
  minutes: 8,
  sex: 'female',
  summary:
    'Uncover the right renal medulla, trace a single collecting branch and localize an obstruction from its upstream effects.',
  steps: [
    {
      title: 'Look into the renal sinus',
      text: 'The capsule has been removed from the right kidney. The outer cortex surrounds the medulla. The indentation on the medial border is the hilum, an opening into the renal sinus where the collecting branches converge.',
      cue: 'Find the medial opening and follow the ureter back toward it.',
      only: [...collectingTree, ...hra(556, 592)],
      highlight: hra(556),
      focus: hra(556),
      angle: 56,
    },
    {
      title: 'Identify the cortical extensions',
      text: 'With the outer cortex removed, its deeper extensions remain. These renal columns pass between the medullary pyramids. One pyramid together with its surrounding cortex constitutes a renal lobe.',
      cue: 'Trace a highlighted column between two adjacent pyramids.',
      only: pyramidView,
      highlight: hra(557),
      angle: -28,
    },
    {
      title: 'Follow a single pyramid to its tip',
      text: 'The broad base of this pyramid faces the cortex. Its apex forms the renal papilla, highlighted here. Collecting ducts open at the papilla and deliver urine to the minor calyx that normally cups it.',
      cue: 'Turn the pyramid to see its apex. The calyx has been lifted away.',
      only: hra(574, 564),
      highlight: hra(564),
      angle: 84,
    },
    {
      title: 'Reassemble one collecting branch',
      text: 'The highlighted minor calyx cups the papilla you just saw. Follow its narrow outlet to a major calyx, where several small cups drain together. The larger branch empties into the renal pelvis.',
      cue: 'Trace the branch from the highlighted cup toward the central funnel.',
      only: hra(584, 585, 586, 587, 590, 591),
      highlight: hra(584),
      angle: -100,
    },
    {
      title: 'Locate the transition to the ureter',
      clinical:
        'On imaging, compare the width of the calyces and pelvis with the ureter below. The transition from dilation to normal caliber can help localize an obstruction.',
      text: 'All three major calyces in this kidney converge on the highlighted renal pelvis. Its taper into the ureter marks the ureteropelvic junction (UPJ). A blockage here can distend the spaces upstream.',
      cue: 'Predict which branches could widen if only one major calyx were blocked.',
      only: [...collectingTree, ...hra(592)],
      highlight: hra(591),
      focus: collectingTree,
      angle: 33,
    },
  ],
  questions: [
    {
      prompt: 'The outer cortex is hidden. Select cortical tissue that still extends between the pyramids.',
      only: pyramidView,
      correctIds: hra(557),
      answer: 'Renal columns',
      explanation:
        'Columns are continuous with the cortex. They extend inward on either side of medullary pyramids and help define the boundaries of adjacent renal lobes.',
      angle: -128,
    },
    {
      prompt:
        'A specimen contains one medullary pyramid and the cortex over its base and along its sides. What unit is preserved?',
      only: [...pyramids, ...papillae],
      options: ['Renal lobe', 'Renal lobule', 'Medullary ray', 'Renal sinus'],
      correctIndex: 0,
      answer: 'Renal lobe',
      explanation:
        'A lobe includes an entire pyramid and the associated cortex. A lobule is smaller and centers on a medullary ray within the cortex.',
      angle: 9,
    },
    {
      prompt: 'Working backward from the pelvis, select any cup that receives urine directly from a papilla.',
      only: collectingTree,
      correctIds: minorCalyces,
      recallPrompt: 'Name the type of cup that receives urine directly from a renal papilla.',
      answer: 'Minor calyx',
      explanation:
        'The minor calyces are the terminal cups at the outer ends of this tree. Several of them join to form each larger branch, a major calyx.',
      angle: 144,
    },
    {
      prompt: 'Select the common collecting space immediately upstream of the ureteropelvic junction.',
      only: [...collectingTree, ...hra(592)],
      focus: collectingTree,
      correctIds: hra(591),
      answer: 'Renal pelvis',
      explanation:
        'Trace the ureter upward to the expanded funnel where major calyces converge. The transition from this funnel to the ureter is the UPJ.',
      angle: 7,
    },
    {
      prompt:
        'The right pelvis and all its calyces are dilated. The ureter below is normal in caliber. Which single obstruction best fits?',
      only: [...collectingTree, ...hra(592)],
      focus: collectingTree,
      options: [
        'One minor calyx',
        'One major calyx',
        'Ureteropelvic junction',
        'Ureter entering the bladder',
      ],
      correctIndex: 2,
      answer: 'Ureteropelvic junction',
      explanation:
        'A UPJ obstruction affects every branch above it while sparing the ureter below. An isolated calyceal blockage would affect only the branch upstream of that site.',
      angle: -24,
    },
  ],
  sources: [
    {
      title: 'Michigan Medicine · M1 urinary anatomy',
      url: michigan + 'kidneys-and-urinary-system/kidneys-and-urinary-system-written-learning-objectives',
    },
    {
      title: 'OpenStax · Gross anatomy of the kidney',
      url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/25-3-gross-anatomy-of-the-kidney',
    },
    { title: 'MedlinePlus · UPJ obstruction', url: 'https://medlineplus.gov/ency/article/001267.htm' },
    {
      title: 'Frontiers in Pediatrics · Imaging of UPJ obstruction',
      url: 'https://www.frontiersin.org/articles/10.3389/fped.2020.00546/full',
    },
  ],
};

// Keep the midline organs separate from the adnexa. The HRA has a solid
// proxy for the anterior pouch but no corresponding posterior one. Teach
// the boundaries of both recesses without asking for a tap on empty space.
const uterus = hra(435, 436, 437, 438, 441);
const bladder = hra(609, 610, 611, 612, 613, 614);
const midline = [...uterus, ...bladder, ...hra(406, 407, 524)];
const distalUreter = [...uterus, ...bladder, ...hra(406, 608, 629)];
const ureterFocus = hra(441, 629, 435, 609, 611);
const leftAdnexa = hra(412, 413, 414, 415, 424, 425, 432);
const rightAdnexa = hra(408, 409, 410, 411, 423, 426, 433);

const pelvicPractical: Practical = {
  id: 'pelvic-relations',
  title: 'Pelvic spaces and the adnexa',
  region: 'Female pelvis',
  objectives: [
    'Map the peritoneal recesses on either side of the uterus.',
    'Relate the pelvic ureter to the cervix and uterine artery.',
    'Distinguish the ovarian attachments and segments of the uterine tube.',
  ],
  minutes: 10,
  sex: 'female',
  summary:
    'Map the peritoneal recesses, follow the pelvic ureter and distinguish the two attachments of the ovary.',
  steps: [
    {
      title: 'Read the pelvis in profile',
      text: 'The bladder lies anterior to the vagina and the rectum lies posterior to it. The highlighted cervix projects into the upper vagina. Its canal opens into the uterine cavity at the internal os and into the vagina at the external os.',
      cue: 'Rotate to the opposite side. Use the bladder to find the anterior surface again.',
      only: midline,
      highlight: hra(441),
      angle: 92,
    },
    {
      title: 'Infer the peritoneal recesses',
      text: 'The peritoneum reflects from bladder to uterus at the vesicouterine pouch. Behind the uterus it forms the rectouterine pouch, or pouch of Douglas. This second recess lies near the posterior vaginal fornix.',
      cue: 'Use the highlighted uterus to locate both spaces. This view omits the peritoneal sheet.',
      only: midline,
      highlight: hra(435, 436, 438),
      angle: -87,
    },
    {
      title: 'Follow the distal ureter',
      text: 'The left ureter approaches the bladder lateral to the cervix. It passes inferior to the uterine artery as the artery travels medially toward the uterus. The ureter continues forward into the bladder base.',
      cue: 'Trace the highlighted ureter to the bladder. Rotate to separate it from the arterial branch.',
      only: distalUreter,
      highlight: hra(608),
      focus: ureterFocus,
      angle: 61,
    },
    {
      title: 'Distinguish two ovarian attachments',
      text: 'The ovarian ligament connects the ovary to the uterus just below the tube. The highlighted suspensory ligament runs toward the pelvic wall and carries the ovarian vessels. It is also called the infundibulopelvic ligament.',
      cue: 'Find the left ovary and follow each attachment away from it. The ovarian vessels are omitted.',
      only: [...uterus, ...leftAdnexa, ...rightAdnexa],
      highlight: hra(423, 424),
      angle: 18,
    },
    {
      title: 'Trace the uterine tube inward',
      clinical:
        'The ampulla is the usual site of fertilization and a common site of ectopic implantation. Normal implantation occurs later in the uterine lining.',
      text: 'Fimbriae at the infundibulum lie close to the ovary. Follow the tube into the highlighted ampulla, the usual site of fertilization. The narrower isthmus leads to the intramural segment within the uterine wall.',
      cue: 'Follow the left tube back to the uterine horn. Its intramural course is hidden.',
      only: [...uterus, ...leftAdnexa],
      highlight: hra(415),
      angle: -18,
    },
  ],
  questions: [
    {
      prompt:
        'Select the organ forming the posterior boundary of the recess next to the posterior vaginal fornix.',
      only: midline,
      correctIds: hra(524),
      answer: 'Rectum',
      explanation:
        'The rectouterine pouch lies between the uterus and the rectum, close to the posterior fornix. The vesicouterine pouch is on the opposite side of the uterus.',
      angle: -116,
    },
    {
      prompt:
        'With the rectum removed, select the part of the uterus whose canal connects the internal and external openings.',
      only: [...uterus, ...bladder, ...hra(406)],
      correctIds: hra(441),
      answer: 'Cervix',
      explanation:
        'The internal os connects the cervical canal to the uterine cavity. The external os opens into the vagina at the projecting end of the cervix.',
      angle: 132,
    },
    {
      prompt:
        'As the uterine artery approaches the cervix from the pelvic wall, which structure passes directly beneath it?',
      only: distalUreter,
      focus: ureterFocus,
      options: ['Ovarian ligament', 'Ureter', 'Uterine tube', 'Ovarian artery'],
      correctIndex: 1,
      answer: 'Ureter',
      explanation:
        'The ureter passes under the uterine artery on its way to the bladder. The ovarian artery instead reaches the ovary through the suspensory ligament.',
      angle: 118,
    },
    {
      prompt:
        'Select the organ attached to the uterus by a short ligament and to the pelvic wall by a vascular fold.',
      only: [...uterus, ...leftAdnexa],
      focus: hra(432, 412, 413, 414, 415, 425),
      correctIds: hra(432),
      answer: 'Left ovary',
      explanation:
        'The ovarian ligament runs medially toward the uterus. The suspensory ligament carries vessels from the pelvic wall. The nearby fimbriae belong to the uterine tube.',
      angle: 142,
    },
    {
      prompt:
        'An embryo moves toward the uterus from the usual site of fertilization. Which tubal segment does it enter next?',
      only: [...uterus, ...rightAdnexa],
      options: ['Infundibulum', 'Intramural segment', 'Ampulla', 'Isthmus'],
      correctIndex: 3,
      answer: 'Isthmus',
      explanation:
        'Fertilization usually occurs in the ampulla. The isthmus is the next segment toward the uterus, followed by the intramural part that traverses the uterine wall.',
      angle: 28,
    },
  ],
  sources: [
    {
      title: 'Michigan Medicine · M1 pelvic cavity',
      url: 'https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/sequence-5-gastrointestinal/pelvic-cavity/learning-objectives',
    },
    {
      title: 'Texas Tech · Pelvic viscera and recesses',
      url: 'https://anatomy.ttuhscep.edu/reproductive_system/pelvicvisc_ans.html',
    },
    {
      title: 'Texas Tech · Female reproductive anatomy',
      url: 'https://anatomy.ttuhscep.edu/schemes/femalerepro_ans.html',
    },
  ],
};

// BodyParts3D stores several midline brain structures as two halves and
// represents both foramina of Monro with one mesh. Never grade a side of it.
const lateralVentricles = bp(1767, 1814);
const csfPath = bp(1752, 1730, 1738, 1731);
const ventricles = [...lateralVentricles, ...csfPath];
const thalami = bp(1782, 1827);
const stem = bp(1770, 1817, 1775, 1822, 1769, 1831);
const leftStem = bp(1770, 1775, 1769);
const leftSection = [...leftStem, ...csfPath, ...bp(1781)];
const neuroSources =
  'https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/sequence-7-neuroanatomy/';

const csfPractical: Practical = {
  id: 'csf-pathways',
  title: 'Ventricles and CSF flow',
  region: 'Neuroanatomy',
  minutes: 10,
  sex: 'male',
  summary:
    'Use the thalami and brainstem to orient the ventricles, then infer the level of obstruction from a pattern of enlargement.',
  objectives: [
    'Reconstruct the ventricular route of cerebrospinal fluid (CSF).',
    'Identify the walls and neighbors of the third and fourth ventricles.',
    'Distinguish a unilateral outlet obstruction from aqueductal stenosis.',
  ],
  steps: [
    {
      title: 'Read a cast of the ventricles',
      text: 'The solid shapes represent fluid spaces. Each hemisphere contains a C-shaped lateral ventricle. The body sits beneath the corpus callosum, with the thalamus forming part of its floor.',
      cue: 'Follow the right lateral ventricle from the frontal horn back to the atrium and down into the temporal horn.',
      only: [...ventricles, ...thalami, ...bp(1742)],
      highlight: bp(1814),
      angle: -68,
    },
    {
      title: 'Find the paired outlets',
      text: 'Each lateral ventricle drains through its own interventricular foramen of Monro. Both open into the third ventricle. The model groups the paired openings into one highlighted structure.',
      cue: 'Look for the short connections near the front of the midline cavity.',
      only: ventricles,
      highlight: bp(1752),
      focus: bp(1752, 1730),
      angle: -106,
      clinical:
        'An obstruction confined to one foramen can enlarge the lateral ventricle on that side while the other side continues to drain.',
    },
    {
      title: 'Locate the third ventricle',
      text: 'The medial surfaces of the thalami form much of the upper side walls of the third ventricle. The hypothalamus contributes below. The narrow median space continues posteriorly into the cerebral aqueduct.',
      cue: 'Rotate the paired thalami into a frontal view. Find the highlighted slit between them.',
      only: [...thalami, ...csfPath, ...bp(1760, 1808)],
      highlight: bp(1730),
      angle: 0,
    },
    {
      title: 'Follow the aqueduct through the midbrain',
      text: 'One half of the brainstem is hidden to expose the cerebral aqueduct. This single channel carries CSF from the third ventricle into the fourth. Its narrow course makes it a potential bottleneck.',
      cue: 'Trace the highlighted channel downward. Which cavities share this outlet?',
      only: leftSection,
      highlight: bp(1738),
      focus: csfPath,
      angle: -87,
    },
    {
      title: 'Rebuild the posterior fossa',
      text: 'The fourth ventricle sits behind the pons and upper medulla, in front of the cerebellum. CSF reaches the subarachnoid space through one median and two lateral apertures. These openings are omitted here.',
      cue: 'Trace the floor along the brainstem. Then follow the cavity back up to the aqueduct.',
      only: leftSection,
      highlight: bp(1731),
      angle: -99,
      clinical:
        'If both lateral ventricles and the third enlarge while the fourth stays normal in size, inspect the intervening aqueduct.',
    },
  ],
  questions: [
    {
      prompt: 'The right foramen of Monro is obstructed. Select the cavity most directly affected.',
      only: [...ventricles, ...thalami],
      correctIds: bp(1814),
      answer: 'Right lateral ventricle',
      explanation:
        'Each lateral ventricle has its own outlet to the third. An isolated right-sided block traps CSF upstream on the right.',
      angle: 151,
    },
    {
      prompt:
        'Select the ventricular space whose upper lateral walls face the medial surfaces of both thalami.',
      only: [...csfPath, ...bp(1782, 1760)],
      correctIds: bp(1730),
      answer: 'Third ventricle',
      explanation:
        'One thalamus is removed here. The remaining thalamus borders the thin midline cavity that receives CSF from both lateral ventricles.',
      angle: -68,
    },
    {
      prompt: 'Select the cavity whose floor is formed by the dorsal pons and upper medulla.',
      only: leftSection,
      focus: [...csfPath, ...bp(1775)],
      correctIds: bp(1731),
      answer: 'Fourth ventricle',
      explanation:
        'The fourth ventricle opens out below the aqueduct between the brainstem and cerebellum. The dorsal brainstem forms its floor.',
      angle: -75,
    },
    {
      prompt:
        'Imaging shows enlarged lateral and third ventricles with a normal fourth ventricle. Which site best localizes the block?',
      only: ventricles,
      options: [
        'Left foramen of Monro',
        'Cerebral aqueduct',
        'Fourth ventricular outlets',
        'Right foramen of Monro',
      ],
      correctIndex: 1,
      answer: 'Cerebral aqueduct',
      explanation:
        'The aqueduct lies between the last enlarged cavity and the first spared one. A single foraminal obstruction would usually isolate just one lateral ventricle.',
      angle: 78,
    },
    {
      prompt: 'The aqueduct is patent. Which route must CSF take next to enter the subarachnoid space?',
      only: [...stem, ...csfPath],
      options: [
        'Foramina of Monro',
        'Choroid plexus',
        'Arachnoid granulations',
        'Median and lateral apertures',
      ],
      correctIndex: 3,
      answer: 'Median and lateral apertures',
      explanation:
        'CSF exits the fourth ventricle via the median aperture of Magendie and the two lateral apertures of Luschka. Arachnoid granulations participate later in CSF absorption.',
      angle: 178,
    },
  ],
  sources: [
    {
      title: 'UTHealth Houston · Ventricular anatomy lab',
      url: 'https://nba.uth.tmc.edu/neuroanatomy/L4/Lab04p01_index.html',
    },
    {
      title: 'Case Western Reserve · Aqueductal stenosis on MRI',
      url: 'https://case.edu/med/neurology/NR/NonCommunicatingas44.htm',
    },
    {
      title: 'Surgical Neurology International · Unilateral obstruction',
      url: 'https://pubmed.ncbi.nlm.nih.gov/27274402/',
    },
  ],
};

// Use the native HRA right orbit. Its globe is separately selectable, and
// rotating the camera never changes the patient's direction of gaze.
const globe = hra(26, 41);
const recti = hra(388, 389, 390, 392);
const obliques = hra(391, 393);
const orbit = [...globe, ...recti, ...obliques, ...hra(67)];

const orbitalPractical: Practical = {
  id: 'orbital-motility',
  title: 'Eye movements and cranial nerves',
  region: 'Head and neck',
  minutes: 9,
  sex: 'female',
  summary:
    'Read the lines of pull around the right globe and use the starting position of gaze to localize a weak muscle.',
  objectives: [
    'Distinguish the four recti from the two oblique muscles.',
    'Predict which elevator or depressor dominates in each gaze position.',
    'Localize a motor deficit to cranial nerve III, IV or VI.',
  ],
  steps: [
    {
      title: 'Orient the right orbit',
      text: 'The cornea marks the front of the globe. Behind it, four rectus muscles surround the optic nerve as they run from the orbital apex to the sclera. The two obliques take different paths around the eye.',
      cue: 'Follow the highlighted optic nerve toward the apex. Rotating the model changes your viewpoint while the eye remains still.',
      only: orbit,
      highlight: hra(67),
      angle: -130,
    },
    {
      title: 'Compare horizontal movements',
      text: 'The highlighted lateral rectus draws the right eye toward the temple. Cranial nerve VI, the abducens nerve, supplies it. The medial rectus draws the eye toward the nose and receives fibers from nerve III.',
      cue: 'Rotate to the nasal side to locate the opposing muscle.',
      only: [...globe, ...recti, ...hra(67)],
      highlight: hra(392),
      angle: -71,
      clinical:
        'A right abducens palsy weakens right eye abduction. The other eye can still turn inward on attempted right gaze.',
    },
    {
      title: 'Compare the vertical recti',
      text: 'When the eye is abducted, the superior rectus is the main elevator and the inferior rectus the main depressor. Both receive motor fibers from the oculomotor nerve, cranial nerve III.',
      cue: 'With the horizontal recti hidden, compare the two highlighted muscles above and below the globe.',
      only: [...globe, ...hra(67, 389, 390)],
      highlight: hra(389, 390),
      angle: 79,
    },
    {
      title: 'Trace the superior oblique',
      text: 'The superior oblique tendon changes direction at a pulley near the superomedial orbit. Its pull intorts the eye and helps depress it in adduction. The trochlear nerve, cranial nerve IV, supplies this muscle.',
      cue: 'Compare superior oblique (IV) with lateral rectus (VI). Which movements could persist without nerve III? The pulley itself is omitted.',
      only: [...globe, ...obliques, ...hra(67, 390)],
      highlight: hra(393),
      angle: 56,
    },
    {
      title: 'Reverse the vertical task',
      text: 'The inferior oblique begins near the front of the orbital floor and runs beneath the globe. It elevates an adducted eye and contributes to extorsion. Its motor supply comes from cranial nerve III.',
      cue: 'Compare the highlighted muscle with the inferior rectus. Predict which one lifts an eye already turned toward the nose.',
      only: [...globe, ...obliques, ...hra(67, 389)],
      highlight: hra(391),
      angle: -47,
    },
  ],
  questions: [
    {
      prompt:
        'The right eye fails to move toward the temple on right gaze. Select the muscle most directly responsible.',
      only: orbit,
      correctIds: hra(392),
      answer: 'Right lateral rectus',
      explanation:
        'The lateral rectus pulls the globe outward. Weakness of that movement can follow loss of the ipsilateral abducens nerve.',
      angle: -104,
    },
    {
      prompt: 'The eye is abducted. Select the muscle that now contributes most to downward gaze.',
      only: [...globe, ...hra(389, 390, 391, 393, 67)],
      focus: globe,
      correctIds: hra(389),
      answer: 'Right inferior rectus',
      explanation:
        'In abduction, the inferior rectus pulls nearly in the vertical plane. The superior oblique becomes the stronger depressor in adduction.',
      angle: 149,
    },
    {
      prompt:
        'Select the muscle supplied by the trochlear nerve. Its tendon turns around a pulley before reaching the globe.',
      only: [...globe, ...hra(389, 390, 391, 393)],
      focus: globe,
      correctIds: hra(393),
      answer: 'Right superior oblique',
      explanation:
        'The superior oblique receives cranial nerve IV. Its reflected tendon changes the direction of pull, enabling depression in adduction and intorsion.',
      angle: 98,
    },
    {
      prompt:
        'The right eye is turned toward the nose. Which muscle and nerve now provide its strongest upward pull?',
      only: orbit,
      options: [
        'Superior rectus · III',
        'Superior oblique · IV',
        'Inferior oblique · III',
        'Inferior rectus · III',
      ],
      correctIndex: 2,
      answer: 'Inferior oblique · III',
      explanation:
        'Turning toward the nose adducts the eye. The inferior oblique is the principal elevator in that position. In abduction the superior rectus takes that role.',
      angle: -42,
    },
    {
      prompt:
        'Which movement pair can remain active after complete loss of oculomotor input to the right eye?',
      only: [...globe, ...recti, ...obliques],
      options: [
        'Abduction and intorsion',
        'Adduction and elevation',
        'Adduction and extorsion',
        'Elevation and extorsion',
      ],
      correctIndex: 0,
      answer: 'Abduction and intorsion',
      explanation:
        'The lateral rectus can still abduct via VI. The superior oblique can still intort via IV. The other four globe movers depend on III.',
      angle: -133,
    },
  ],
  sources: [
    {
      title: 'Michigan Medicine · Orbit and eye',
      url: neuroSources + 'orbit-eye/orbit-eye-2021-written-learning-objectives',
    },
    {
      title: 'University of Utah · Motility exam',
      url: 'https://morancore.utah.edu/basic-ophthalmology-review/the-motility-exam/',
    },
    {
      title: 'UTHealth Houston · Extraocular muscles',
      url: 'https://nba.uth.tmc.edu/neuroanatomy/L8/Lab08p17_index.html',
    },
  ],
};

// The humerus is a single long mesh. Frame the right shoulder by the scapula
// and cuff so the joint stays legible while the shaft continues off screen.
const shoulderBones = bp(3362, 3368, 3384);
const deltoid = bp(1467, 1468, 1513);
const posteriorCuff = bp(1506, 1500, 1508);
const shoulder = [...shoulderBones, ...posteriorCuff, ...bp(1504, 1507)];
const shoulderFrame = bp(3384, 1506, 1500, 1504);
const cuffPractical: Practical = {
  id: 'rotator-cuff',
  title: 'Rotator cuff and shoulder mechanics',
  region: 'Upper limb',
  minutes: 10,
  sex: 'male',
  summary:
    'Remove the deltoid, trace the cuff to the humeral tubercles and distinguish two nerve lesions by their motor patterns.',
  objectives: [
    'Orient the scapula from its spine, acromion and costal surface.',
    'Use cuff attachments to predict abduction and axial rotation.',
    'Distinguish suprascapular from axillary nerve deficits.',
  ],
  steps: [
    {
      title: 'Read the bony roof',
      text: 'Follow the spine of the right scapula laterally into the acromion. The acromion forms a roof over the humeral head. Above the spine lies the supraspinous fossa, with the larger infraspinous fossa below.',
      cue: 'Turn the highlighted scapula until the glenoid faces you. Compare the size of its socket with the humeral head.',
      only: shoulderBones,
      highlight: bp(3384),
      focus: bp(3384, 3362),
      angle: -148,
    },
    {
      title: 'See how the deltoid wraps the joint',
      text: 'The deltoid takes origin from the clavicle, acromion and scapular spine. Its middle fibers supply much of the torque for arm abduction. Deeper cuff muscles keep the humeral head centered on the glenoid.',
      cue: 'Follow the highlighted fibers to the humerus. Predict which muscle will appear just beneath the acromion.',
      only: [...shoulder, ...deltoid],
      highlight: deltoid,
      focus: [...shoulderFrame, ...deltoid],
      angle: -66,
    },
    {
      title: 'Expose the superior cuff',
      text: 'With the deltoid removed, supraspinatus passes from the fossa above the scapular spine under the acromion to the greater tubercle. It contributes to the start of abduction. Its motor supply is the suprascapular nerve.',
      cue: 'Trace the highlighted muscle over the superior aspect of the joint.',
      only: shoulder,
      highlight: bp(1506),
      focus: shoulderFrame,
      angle: -154,
      clinical:
        'The supraspinatus tendon occupies a narrow passage under the acromion. This relationship helps explain why elevation can provoke pain in an irritated tendon.',
    },
    {
      title: 'Separate the two external rotators',
      text: 'Infraspinatus fills the fossa below the spine. Teres minor runs along its inferior edge. Both reach the greater tubercle and rotate the arm externally. The broader teres major below them rotates it internally.',
      cue: 'Locate the highlighted external rotators. Which one shares its nerve with supraspinatus?',
      only: shoulder,
      highlight: bp(1500, 1508),
      focus: shoulderFrame,
      angle: 169,
      clinical:
        'The suprascapular nerve supplies infraspinatus. The axillary nerve supplies teres minor and deltoid. A nerve lesion can therefore weaken muscles with different actions.',
    },
    {
      title: 'Turn to the costal surface',
      text: 'Subscapularis covers the anterior face of the scapula. It crosses the front of the joint to the lesser tubercle and internally rotates the arm. Together the four cuff muscles reinforce the joint superiorly, anteriorly and posteriorly.',
      cue: 'Rotate from front to back. Use the scapular spine to distinguish subscapularis from infraspinatus.',
      only: shoulder,
      highlight: bp(1504),
      focus: shoulderFrame,
      angle: 15,
    },
  ],
  questions: [
    {
      prompt:
        'Select the cuff muscle whose tendon passes beneath the acromion and helps initiate arm abduction.',
      only: shoulder,
      focus: bp(1506, 1500),
      correctIds: bp(1506),
      answer: 'Supraspinatus',
      explanation:
        'The scapular spine separates its origin from that of infraspinatus. Supraspinatus reaches the superior part of the greater tubercle beneath the acromial roof.',
      angle: 147,
    },
    {
      prompt:
        'Select the external rotator that loses its motor supply with a proximal suprascapular nerve injury.',
      only: shoulder,
      focus: shoulderFrame,
      correctIds: bp(1500),
      answer: 'Infraspinatus',
      explanation:
        'Infraspinatus and supraspinatus share the suprascapular nerve. The other cuff external rotator, teres minor, receives the axillary nerve.',
      angle: -137,
    },
    {
      prompt:
        'Select the cuff muscle whose insertion on the lesser tubercle lets it pull the humerus into internal rotation.',
      only: shoulder,
      focus: shoulderFrame,
      correctIds: bp(1504),
      answer: 'Subscapularis',
      explanation:
        'The broad muscle on the costal surface reaches the lesser tubercle. Teres major also rotates the arm internally, but its tendon lies outside the cuff.',
      angle: -20,
    },
    {
      prompt:
        'After a shoulder injury, deltoid and teres minor are weak while infraspinatus remains strong. Which nerve best fits?',
      only: [...shoulder, ...deltoid],
      focus: [...shoulderFrame, ...deltoid],
      options: ['Suprascapular', 'Upper subscapular', 'Axillary', 'Lower subscapular'],
      correctIndex: 2,
      answer: 'Axillary',
      explanation:
        'Deltoid and teres minor share the axillary nerve. Preserved infraspinatus function supports an intact suprascapular nerve despite weakness of external rotation.',
      angle: -113,
    },
    {
      prompt:
        'Which pair lies adjacent along the lateral scapular border but produces opposite directions of axial rotation?',
      only: shoulder,
      focus: shoulderFrame,
      options: [
        'Teres minor and teres major',
        'Infraspinatus and teres minor',
        'Subscapularis and teres major',
        'Supraspinatus and deltoid',
      ],
      correctIndex: 0,
      answer: 'Teres minor and teres major',
      explanation:
        'Teres minor contributes to external rotation through the cuff. Teres major passes to the anterior humerus and contributes to internal rotation and adduction.',
      angle: -109,
    },
  ],
  sources: [
    {
      title: 'Michigan Medicine · Shoulder, brachial plexus and arm',
      url:
        neuroSources +
        'shoulder-brachial-plexus-arm-2021/shoulder-brachial-plexus-arm-2021-written-learning-objectives',
    },
    {
      title: 'Texas Tech · Axillary nerve and cuff anatomy',
      url: 'https://anatomy.ttuhscep.edu/musculoskeletal_system/axilla_ans.html',
    },
    {
      title: 'Texas Tech · Shoulder attachments and actions',
      url: 'https://anatomy.ttuhscep.edu/musculoskeletal_system/axilla_tables.html',
    },
  ],
};

// Native HRA knee, without the fitted donor muscles. The two menisci form
// one selectable object, so questions about a particular meniscus use text.
// The HRA femur includes distinct condylar, cartilage and attachment
// surfaces. Using only the shaft mesh leaves holes in the distal femur.
const kneeBones = hra(
  911,
  912,
  913,
  914,
  915,
  916,
  917,
  918,
  919,
  920,
  921,
  922,
  923,
  924,
  925,
  926,
  927,
  928,
);
const cruciates = hra(905, 906);
const collaterals = hra(904, 908);
const kneeJoint = [...kneeBones, ...cruciates, ...collaterals, ...hra(910)];
const anteriorKnee = [...kneeJoint, ...hra(929, 909, 397)];
const kneeFrame = [...collaterals, ...hra(910, 929)];
const plateau = [...cruciates, ...collaterals, ...hra(910, 927, 928)];
const kneePractical: Practical = {
  id: 'knee-stability',
  title: 'Knee restraints and injury patterns',
  region: 'Lower limb',
  minutes: 9,
  sex: 'female',
  summary:
    'Separate joint-line opening from tibial translation and work out which restraints oppose each displacement.',
  objectives: [
    'Orient the knee by the fibular head and extensor mechanism.',
    'Compare the attachments of the collateral and cruciate ligaments.',
    'Predict which restraint fails when a joint opens or the tibia translates.',
  ],
  steps: [
    {
      title: 'Establish the reference frame',
      text: 'The patella marks the front of this right knee. The fibular head marks the lateral side. The quadriceps tendon reaches the patella from above, and the highlighted patellar ligament continues to the tibial tuberosity.',
      cue: 'Rotate to the lateral side. Keep the tibia as the moving bone for the next comparisons.',
      only: anteriorKnee,
      highlight: hra(909),
      focus: kneeFrame,
      angle: -26,
    },
    {
      title: 'Compare side-to-side restraints',
      text: 'The broad medial collateral ligament (MCL) connects femur to tibia. The narrower lateral collateral ligament (LCL) reaches the fibular head. Valgus loading tends to open the medial side. Varus loading opens the lateral side.',
      cue: 'Follow the two highlighted bands to their lower attachments. Find the one that bypasses the tibia.',
      only: kneeJoint,
      highlight: collaterals,
      focus: [...collaterals, ...hra(910)],
      angle: 19,
    },
    {
      title: 'Expose the tibial plateau',
      text: 'The femur is hidden. The menisci deepen the articular surfaces and distribute load. The medial meniscus attaches to the deep MCL, limiting its mobility. The two menisci share one selectable model here.',
      cue: 'Find the fibula again. Which meniscus lies on the opposite side?',
      only: plateau,
      highlight: hra(910),
      focus: [...collaterals, ...hra(910)],
      angle: 122,
      clinical: 'A valgus injury that strains the MCL can also involve the tethered medial meniscus.',
    },
    {
      title: 'Trace the anterior cruciate ligament',
      text: 'The ACL runs from the anterior intercondylar area of the tibia toward the medial surface of the lateral femoral condyle. It limits forward translation of the tibia relative to the femur.',
      cue: 'Use the menisci as a horizontal reference. Follow the highlighted ACL upward and backward.',
      only: [...cruciates, ...hra(910)],
      highlight: hra(905),
      angle: -46,
    },
    {
      title: 'Reverse the direction of force',
      text: 'The PCL runs from the posterior tibia toward the lateral face of the medial femoral condyle. It checks backward movement of the tibia. If the foot is fixed, the equivalent motion is forward movement of the femur.',
      cue: 'Compare the crossed paths. With the foot planted, which direction of femoral motion also tensions the PCL?',
      only: [...cruciates, ...hra(910)],
      highlight: hra(906),
      angle: 137,
      clinical:
        'An anterior drawer describes excess forward tibial motion. A posterior drawer describes excess backward motion. Always name the moving bone.',
    },
  ],
  questions: [
    {
      prompt:
        'With the femur fixed, the tibia translates too far forward. Select the primary restraint to this movement.',
      only: [...cruciates, ...hra(910, 927)],
      focus: cruciates,
      correctIds: hra(905),
      answer: 'Anterior cruciate ligament',
      explanation:
        'The ACL checks anterior translation of the tibia. With the tibia held fixed, the equivalent displacement is posterior motion of the femur.',
      angle: -47,
    },
    {
      prompt:
        'The tibia stays fixed while the femur moves excessively forward. Select the ligament normally resisting that displacement.',
      only: [...cruciates, ...hra(910)],
      correctIds: hra(906),
      answer: 'Posterior cruciate ligament',
      explanation:
        'Anterior motion of the femur relative to the tibia is equivalent to posterior motion of the tibia relative to the femur. Both load the PCL.',
      angle: -152,
    },
    {
      prompt:
        'Select the femur-to-tibia ligament that resists medial joint-line opening under a valgus load.',
      only: kneeJoint,
      focus: [...collaterals, ...hra(910)],
      correctIds: hra(904),
      answer: 'Medial collateral ligament',
      explanation:
        'The MCL spans the medial joint line and attaches to the tibia. The lateral collateral ligament instead descends to the fibular head.',
      angle: 71,
    },
    {
      prompt:
        'A medial collateral ligament injury can directly strain which attached fibrocartilaginous structure?',
      only: plateau,
      focus: [...collaterals, ...hra(910)],
      options: ['Lateral meniscus', 'Medial meniscus', 'Patellar ligament', 'Quadriceps tendon'],
      correctIndex: 1,
      answer: 'Medial meniscus',
      explanation:
        'Deep fibers of the MCL attach to the medial meniscus. The lateral meniscus has greater freedom of movement relative to its collateral ligament.',
      angle: 45,
    },
    {
      prompt:
        'Which combination best fits excessive lateral joint-line opening with normal anterior and posterior drawer findings?',
      only: kneeJoint,
      focus: [...collaterals, ...hra(910)],
      options: [
        'Valgus load · MCL',
        'Anterior translation · ACL',
        'Posterior translation · PCL',
        'Varus load · LCL',
      ],
      correctIndex: 3,
      answer: 'Varus load · LCL',
      explanation:
        'A varus load opens the lateral joint line, stressing the band from the femur to the fibular head. The drawer findings concern translation in a different plane.',
      angle: -62,
    },
  ],
  sources: [
    {
      title: 'Michigan Medicine · Knee and distal lower limb',
      url: neuroSources + 'knee-distal-lower-limb-2021/knee-distal-lower-limb-written-los',
    },
    {
      title: 'Texas Tech · Knee joint attachments',
      url: 'https://anatomy.ttuhscep.edu/musculoskeletal_system/joints_lower_tables.html',
    },
    {
      title: 'Johns Hopkins Medicine · Knee ligament injuries',
      url: 'https://www.hopkinsmedicine.org/health/conditions-and-diseases/ligament-injuries-to-the-knee',
    },
  ],
};

// The BodyParts3D pancreas and portal trunk each have coincident alternatives.
// Use one surface per organ, then exchange the pancreatic surface for its duct.
const pancreaticBed = bp(1895, 2573, 2561);
const portalConfluence = bp(3641, 3647, 1853);
const foregutVessels = [...portalConfluence, ...bp(3421, 3640, 3078)];
const giSources =
  'https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/sequence-5-gastrointestinal/';

const pancreasPractical: Practical = {
  id: 'pancreatic-relations',
  title: 'Pancreas and the portal confluence',
  region: 'Upper abdomen',
  minutes: 10,
  sex: 'male',
  summary:
    'Work from the stomach toward the posterior abdominal wall. Separate venous return from pancreatic drainage.',
  objectives: [
    'Orient the pancreatic head and tail by their neighboring organs.',
    'Reconstruct the portal confluence behind the pancreatic neck.',
    'Explain why a single lesion can obstruct two ducts.',
  ],
  steps: [
    {
      title: 'Look behind the stomach',
      text: 'The posterior wall of the stomach faces the lesser sac. Across this peritoneal space lies the pancreatic body. The spleen lies farther to the patient’s left, beside the pancreatic tail.',
      cue: 'Follow the highlighted stomach toward its pyloric end. Rotate behind it to find the pancreas.',
      only: [...pancreaticBed, ...bp(2564)],
      highlight: bp(2564),
      angle: 19,
    },
    {
      title: 'Use the duodenum as a landmark',
      text: 'The duodenal loop frames the pancreatic head on the patient’s right. The pancreatic neck lies just anterior to the junction of veins forming the portal vein. Follow the body to the tail at the splenic hilum.',
      cue: 'Trace the gland from the duodenal curve to the point where it meets the spleen.',
      only: pancreaticBed,
      highlight: bp(1895),
      angle: -12,
      clinical:
        'The pancreatic tail and splenic hilum are close neighbors. A process centered at the hilum can also involve the distal pancreas.',
    },
    {
      title: 'Separate artery from vein',
      text: 'Follow the splenic artery from the celiac trunk along the upper margin of the pancreas. The highlighted splenic vein takes a more direct route across the posterior surface of the gland.',
      cue: 'From this posterior view, follow the vein away from the spleen toward the midline.',
      only: [...pancreaticBed, ...foregutVessels],
      highlight: bp(3641),
      focus: pancreaticBed,
      angle: 169,
    },
    {
      title: 'Reconstruct the portal vein',
      text: 'The pancreas is hidden. The superior mesenteric vein (SMV) ascends from the bowel and meets the splenic vein behind the pancreatic neck. The resulting hepatic portal vein carries blood toward the liver.',
      cue: 'Identify both tributaries before following the highlighted portal vein away from their junction.',
      only: [...portalConfluence, ...bp(2561, 2573)],
      highlight: bp(1853),
      angle: 5,
    },
    {
      title: 'Trace the exocrine outlet',
      text: 'The main pancreatic duct runs toward the head and usually joins the common bile duct before opening into the descending duodenum. Only the pancreatic duct is shown here. Separate openings are possible.',
      cue: 'Follow the highlighted duct from the splenic side toward the inner margin of the duodenum.',
      only: bp(1896, 2573, 2561),
      highlight: bp(1896),
      angle: 27,
      clinical:
        'A mass in the pancreatic head can impede both pancreatic secretion and bile drainage. Obstructed bile flow can produce jaundice.',
    },
  ],
  questions: [
    {
      prompt:
        'Select the gland whose neck lies anterior to the junction of the splenic and superior mesenteric veins.',
      only: [...pancreaticBed, ...portalConfluence],
      focus: pancreaticBed,
      correctIds: bp(1895),
      answer: 'Pancreas',
      explanation:
        'The portal vein forms behind the pancreatic neck. The duodenum frames the head, while the opposite end of the gland approaches the spleen.',
      angle: -20,
    },
    {
      prompt:
        'Select the bowel segment that normally receives both bile and pancreatic secretions through its major papilla.',
      only: [...pancreaticBed, ...bp(2564)],
      correctIds: bp(2573),
      answer: 'Duodenum',
      explanation:
        'The major papilla lies on the medial wall of the descending duodenum beside the pancreatic head. The selected model includes the entire duodenum.',
      angle: -67,
    },
    {
      prompt: 'Select the organ whose hilum lies closest to the distal end of the pancreatic tail.',
      only: [...pancreaticBed, ...bp(2564, 3641, 3640)],
      correctIds: bp(2561),
      answer: 'Spleen',
      explanation:
        'The tail reaches toward the splenic hilum. The splenic vessels provide a second landmark for identifying this end of the gland.',
      angle: 134,
    },
    {
      prompt:
        'A mass lies immediately behind the pancreatic neck. Which venous junction occupies this plane?',
      only: [...pancreaticBed, ...portalConfluence],
      focus: pancreaticBed,
      options: [
        'Hepatic veins and inferior vena cava',
        'Splenic vein and SMV',
        'Splenic vein and left renal vein',
        'SMV and inferior vena cava',
      ],
      correctIndex: 1,
      answer: 'Splenic vein and SMV',
      explanation:
        'The splenic vein travels behind the pancreatic body and joins the SMV behind the neck. Their common outflow is the hepatic portal vein.',
      angle: -161,
    },
    {
      prompt:
        'Both the main pancreatic duct and common bile duct are dilated upstream of one lesion. Which location best explains the pattern?',
      only: bp(1896, 2573, 2561, 3641),
      options: [
        'Splenic hilum',
        'Pancreatic tail',
        'Midpoint of the pancreatic body',
        'Pancreatic head near the major papilla',
      ],
      correctIndex: 3,
      answer: 'Pancreatic head near the major papilla',
      explanation:
        'The ducts approach each other in the head before entering the duodenum. A lesion in the tail is distant from the distal bile duct.',
      angle: -10,
    },
  ],
  sources: [
    {
      title: 'Michigan Medicine · Duodenum and pancreas',
      url: giSources + 'duodenum-pancreas-and-abdominal-aorta/s10-learning-objectives',
    },
    {
      title: 'Texas Tech · Pancreatic relations and the portal vein',
      url: 'https://anatomy.ttuhscep.edu/gastrointestinal_system/duodenum_tables.html',
    },
    {
      title: 'Texas Tech · Stomach and lesser sac',
      url: 'https://anatomy.ttuhscep.edu/schemes/celiac_ans.html',
    },
    {
      title: 'Johns Hopkins Medicine · Biliary obstruction',
      url: 'https://www.hopkinsmedicine.org/health/conditions-and-diseases/pancreatic-cancer/pancreatic-cancer-symptoms',
    },
  ],
};

// The HRA has one transverse-colon mesh. Teach the supply transition without
// pretending that an embryologic boundary is a selectable surface.
const rightBowel = hra(514, 520, 522, 523, 519, 517);
const leftBowel = hra(526, 521, 525);
const colon = [...rightBowel, ...hra(518), ...leftBowel];
const sma = hra(679, 675, 674, 676);
const ima = hra(680, 673, 682, 683, 684, 678);
const intestinalArteries = [...sma, ...ima, ...hra(681)];
const colonPractical: Practical = {
  id: 'mesenteric-supply',
  title: 'Colonic blood supply and border zones',
  region: 'Abdomen',
  minutes: 10,
  sex: 'female',
  summary:
    'Follow the colon across the midgut–hindgut transition and identify where collateral flow becomes decisive.',
  objectives: [
    'Distinguish the two colic flexures from anterior and posterior views.',
    'Assign bowel segments to their usual mesenteric arterial supply.',
    'Explain the vulnerability of a watershed region during low flow.',
  ],
  steps: [
    {
      title: 'Start at the ileocecal junction',
      text: 'The terminal ileum enters the cecum, a blind pouch below the ascending colon. Follow the colon up to the right colic or hepatic flexure. The transverse colon then crosses to the left colic or splenic flexure.',
      cue: 'Find the appendix on the highlighted cecum. Trace both turns before rotating to the posterior view.',
      only: colon,
      highlight: hra(523),
      angle: -9,
    },
    {
      title: 'Trace the midgut branches',
      text: 'The superior mesenteric artery (SMA) supplies the cecum through the ileocolic artery. Right colic branches supply the ascending colon. The middle colic artery usually supplies the proximal two thirds of the transverse colon.',
      cue: 'From behind the bowel, trace the highlighted branches outward from their common trunk.',
      only: [...rightBowel, ...hra(518), ...sma],
      highlight: sma,
      angle: 171,
    },
    {
      title: 'Cross into the hindgut',
      text: 'The inferior mesenteric artery (IMA) supplies the distal third of the transverse colon and the descending colon through the left colic artery. Sigmoid branches continue distally. The IMA ends as the superior rectal artery.',
      cue: 'Follow the highlighted arteries toward the descending and sigmoid colon. The transverse colon is one continuous piece here.',
      only: [...leftBowel, ...hra(518, 524), ...ima],
      highlight: ima,
      angle: -163,
    },
    {
      title: 'Expose the marginal artery',
      text: 'With the bowel removed, the marginal artery of Drummond follows the colonic margin. It links branches from the two mesenteric systems. Small vessels from this arcade supply the bowel wall.',
      cue: 'Trace the highlighted arcade between the middle and left colic branches. Individual terminal vessels are omitted.',
      only: intestinalArteries,
      highlight: hra(681),
      angle: 6,
    },
    {
      title: 'Localize a watershed',
      text: 'Near the splenic flexure, the middle and left colic territories meet. Collateral channels vary in caliber and continuity. This makes the region vulnerable when perfusion falls.',
      cue: 'Find the highlighted flexure. Name one arterial route that could supply it from each direction.',
      only: [...colon, ...intestinalArteries],
      highlight: hra(526),
      angle: 24,
      clinical:
        'The name Griffith’s point refers to this arterial border zone. A drawing of a continuous marginal arcade cannot establish how much blood it can carry in an individual.',
    },
  ],
  questions: [
    {
      prompt: 'Select the blind pouch supplied by the ileocolic artery and receiving the terminal ileum.',
      only: colon,
      correctIds: hra(523),
      answer: 'Cecum',
      explanation:
        'The ileum enters the cecum near the junction with the ascending colon. The appendix arises from the cecum and has its own appendicular branch.',
      angle: -35,
    },
    {
      prompt: 'Select the segment of colon that spans both midgut and hindgut arterial territories.',
      only: [...colon, ...intestinalArteries],
      correctIds: hra(518),
      answer: 'Transverse colon',
      explanation:
        'The proximal two thirds usually receive branches of the SMA. The distal third belongs to the IMA territory. The transition lies within this segment.',
      angle: -18,
    },
    {
      prompt:
        'Select the segment between the left colic flexure and the sigmoid colon, usually supplied by the left colic artery.',
      only: [...colon, ...hra(524)],
      correctIds: hra(521),
      answer: 'Descending colon',
      explanation:
        'The descending colon is a hindgut derivative. It runs inferiorly from the splenic flexure toward the sigmoid loop.',
      angle: 31,
    },
    {
      prompt:
        'Which vessel provides a potential collateral route along the bowel margin from SMA to IMA branches?',
      only: intestinalArteries,
      options: [
        'Marginal artery of Drummond',
        'Superior rectal artery',
        'Ileocolic artery',
        'Splenic artery',
      ],
      correctIndex: 0,
      answer: 'Marginal artery of Drummond',
      explanation:
        'The marginal artery links successive colic branches. The ileocolic and superior rectal arteries each belong to only one of the two parent systems.',
      angle: -19,
    },
    {
      prompt:
        'After a fall in perfusion, a focal injury appears at Griffith’s point. Which pair of branches normally meets there?',
      only: [...colon, ...intestinalArteries],
      options: [
        'Ileocolic and right colic',
        'Right colic and middle colic',
        'Middle colic and left colic',
        'Sigmoid and superior rectal',
      ],
      correctIndex: 2,
      answer: 'Middle colic and left colic',
      explanation:
        'At this watershed, the middle colic comes from the SMA and the left colic from the IMA. Incomplete collateral flow can leave the intervening bowel vulnerable.',
      angle: -148,
    },
  ],
  sources: [
    {
      title: 'Michigan Medicine · Peritoneum and intestines',
      url:
        giSources +
        'abdominal-wall-peritoneum-and-intestines/abdominal-wall-peritoneum-and-intestines-written-learning-objectives',
    },
    {
      title: 'Texas Tech · Intestinal anatomy tables',
      url: 'https://anatomy.ttuhscep.edu/schemes/peritoneum_tables.html',
    },
    {
      title: 'NCBI Bookshelf · Inferior mesenteric artery and collaterals',
      url: 'https://www.ncbi.nlm.nih.gov/sites/books/NBK482156/',
    },
  ],
};

export const PRACTICALS: Practical[] = [
  thoracicMap,
  pericardiumPleuralSpaces,
  spinalColumn,
  backMusclesSpinalCord,
  cuffPractical,
  brachialPlexusNerves,
  forearmElbow,
  wristHand,
  hipThigh,
  lowerLimbNerves,
  maleKnee,
  kneePractical,
  legAnkleFoot,
  bronchialTree,
  maleLungLobes,
  cardiacPractical,
  maleCoronary,
  coronaryCirculation,
  lungPractical,
  posteriorMediastinum,
  inguinalAbdominalWall,
  pancreasPractical,
  colonPractical,
  retroperitoneumAorta,
  kidneyPractical,
  malePelvis,
  pelvicPractical,
  larynxNeck,
  thyroidNeck,
  csfPractical,
  cerebralArteries,
  maleOrbital,
  orbitalPractical,
  cranialNervesBrainstem,
  ...applied,
].map(lesson => ({ ...lesson, blockId: BLOCKS.find(block => block.lessons.includes(lesson.id))?.id }));
