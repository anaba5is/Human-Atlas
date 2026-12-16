export type PracticalStep = {
  title: string;
  text: string;
  only: string[];
  highlight: string[];
  angle?: number;
  focus?: string[];
  cue?: string;
};

export type PracticalQuestion = {
  prompt: string;
  only: string[];
  correctIds?: string[];
  options?: string[];
  correctIndex?: number;
  explanation: string;
  answer: string;
  angle?: number;
  focus?: string[];
};

export type Practical = {
  id: string;
  title: string;
  region: string;
  minutes: number;
  summary: string;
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

const chambers = hra(616, 617, 618, 619);
const valves = hra(625, 626, 627, 628);
const heart = [...chambers, ...valves, ...hra(615, 620, 621, 622, 623, 624)];
const pulmonaryVeins = hra(702, 703, 704, 705);
const cavalInflow = hra(714, 715); // SVC and the thoracic portion of the IVC
const outflow = [...pulmonaryArteries, ...hra(729, 730)];
const surface = [...heart, ...cavalInflow, ...outflow, ...pulmonaryVeins];

const lungPractical: Practical = {
  id: 'lung-roots',
  title: 'Lobes, fissures and lung roots',
  region: 'Thorax',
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
      answer: 'Right middle lobe',
      explanation:
        'The upper lobe sits above the horizontal fissure. The lower lobe lies across the oblique fissure. The wedge between the two is the middle lobe.',
      angle: -38,
    },
    {
      prompt: 'Select either segment that forms the lower lip of the left cardiac notch.',
      only: [...leftLung, ...heart],
      correctIds: lingula,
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
  minutes: 10,
  sex: 'female',
  summary:
    'Read the heart from both surfaces, trace the four valves and work backward from a pressure change.',
  steps: [
    {
      title: 'Orient by the sternocostal surface',
      text: 'The right ventricle forms most of the surface facing the sternum. The right atrium forms most of the right border. Follow the left ventricle down to the apex, which projects toward the patient’s left.',
      cue: 'Turn the heart toward the patient’s left. Watch the apex come into profile.',
      only: [...surface, ...sternum],
      highlight: hra(619),
      angle: -9,
    },
    {
      title: 'Reconstruct the posterior base',
      text: 'From behind, the four pulmonary veins converge on the left atrium, which forms most of the base. The superior and inferior venae cavae enter the right atrium. The vessel colors distinguish veins from arteries regardless of oxygen content.',
      cue: 'Count the pulmonary veins. Trace one from each lung to the highlighted chamber.',
      only: surface,
      highlight: hra(616),
      angle: 178,
    },
    {
      title: 'Connect the right inlet to its outlet',
      text: 'The chamber walls are hidden. Blood enters the right ventricle through the tricuspid valve. During ejection it crosses the highlighted pulmonary valve into the pulmonary trunk, which divides toward the two lungs.',
      cue: 'Start at the fork of the pulmonary arteries and trace backward to the valve.',
      only: [...hra(628, 626), ...pulmonaryArteries],
      highlight: hra(626),
      angle: 15,
    },
    {
      title: 'Separate the two left-sided valves',
      text: 'The mitral valve admits blood from the left atrium during ventricular filling. The adjacent aortic valve opens during ejection into the ascending aorta. Both atrioventricular valves are closed while the ventricles eject.',
      cue: 'Locate the highlighted mitral valve. Find the aortic valve by tracing the aorta back.',
      only: [...valves, ...hra(730, 727)],
      highlight: hra(627),
      angle: 24,
    },
    {
      title: 'Work backward from the mitral valve',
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
      only: surface,
      correctIds: hra(619),
      answer: 'Right ventricle',
      explanation:
        'The vena cava empties into the right atrium. The tricuspid valve leads to the right ventricle, whose anterior wall faces the sternum. The pulmonary valve is next.',
      angle: -16,
    },
    {
      prompt: 'Select the chamber immediately upstream of a stenotic mitral valve.',
      only: [...chambers, ...pulmonaryVeins, ...cavalInflow],
      correctIds: hra(616),
      answer: 'Left atrium',
      explanation:
        'The left atrium receives pulmonary venous return at the base of the heart. A narrowed mitral valve impedes emptying from this chamber into the left ventricle.',
      angle: -159,
    },
    {
      prompt:
        'Select the valve that prevents blood from returning from the systemic arterial tree during diastole.',
      only: [...valves, ...hra(727, 730)],
      correctIds: hra(625),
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
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7526330/',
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

export const PRACTICALS: Practical[] = [lungPractical, cardiacPractical, kidneyPractical, pelvicPractical];
