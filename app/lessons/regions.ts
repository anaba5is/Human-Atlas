import type { Practical, PracticalQuestion } from '../practicals.ts';

// BodyParts3D 4.0 mesh identifiers. The named concepts often extend into
// entire vascular trees, so each dissection has an explicit set of landmarks.
const bp = (...ids: number[]) => ids.map((id) => 'FJ' + id);
const series = (first: number, last: number) =>
  bp(...Array.from({ length: last - first + 1 }, (_, i) => first + i));
const texas = 'https://anatomy.ttuhscep.edu/';
const michigan = 'https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/';
const openstax = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/';
const reference = (title: string, url: string) => ({ title, url });

// Keep the visible answer and its zero-based index together for review.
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

const cervical = bp(3176, 3177, 3161, 3164, 3167, 3170, 3172);

const carpals = bp(3383, 3374, 3390, 3382, 3388, 3389, 3361, 3367);
const metacarpals = bp(3350, 3352, 3354, 3356, 3358);
const forearm = bp(3349, 3391);
const wrist = [...carpals, ...metacarpals, ...forearm];
const palmarArch = [...carpals, ...bp(1471)];

export const wristHand: Practical = {
  id: 'wrist-hand',
  title: 'Wrist and carpal tunnel',
  region: 'Upper limb',
  minutes: 9,
  sex: 'male',
  summary:
    'Reconstruct the right carpal arch and use the flexor retinaculum to distinguish structures inside and outside the tunnel.',
  objectives: [
    'Locate the radial and ulnar margins of the wrist from either surface.',
    'Identify the four bony attachments of the flexor retinaculum.',
    'Relate median nerve compression to the distribution of sensory loss.',
  ],
  steps: [
    {
      title: 'Orient by the thumb ray',
      text: 'The first metacarpal meets the trapezium at the thumb’s mobile saddle joint. This marks the radial side of the right hand. The distal radius contacts the scaphoid and lunate. A disc separates the ulna from the carpus.',
      cue: 'Trace the highlighted first metacarpal toward the radius. The articular disc is omitted.',
      only: wrist,
      highlight: bp(3350),
      focus: [...carpals, ...metacarpals],
      angle: 1,
    },
    {
      title: 'Find the proximal row',
      text: 'From the thumb side, the proximal row includes the scaphoid, lunate and triquetrum. The small pisiform sits on the palmar face of the triquetrum. Use it to tell the palm from the back of the hand.',
      cue: 'Rotate the highlighted row until the pisiform comes into view. Which two bones contact the radius?',
      only: wrist,
      highlight: bp(3383, 3374, 3390, 3382),
      focus: carpals,
      angle: 151,
      clinical:
        'A fall onto an outstretched hand can injure the scaphoid. Its position on the radial side makes it a landmark in the floor of the anatomical snuffbox.',
    },
    {
      title: 'Reconstruct the two columns',
      text: 'The scaphoid and trapezium anchor the flexor retinaculum on the radial side. Across the groove, the pisiform and the hook of the hamate form the ulnar attachment points.',
      cue: 'Follow the highlighted bones around the palmar concavity. Compare the hook with the rounded pisiform.',
      only: carpals,
      highlight: bp(3383, 3388, 3382, 3367),
      angle: -9,
    },
    {
      title: 'Close the carpal arch',
      text: 'The highlighted flexor retinaculum spans the groove to form the roof of the carpal tunnel. Deep to it pass the median nerve and nine tendons, four each from the superficial and deep finger flexors and one from the long thumb flexor.',
      cue: 'View the arch edge-on. Distinguish its soft-tissue roof from the bony floor.',
      only: palmarArch,
      highlight: bp(1471),
      angle: 20,
    },
    {
      title: 'Trace tendons into the palm',
      text: 'The retinaculum is hidden. The long thumb flexor runs toward the first ray, and the superficial and deep finger flexors continue toward digits two through five. Beside these tendons, the right median nerve passes through the carpal tunnel and divides into palmar digital branches to the thumb, index, middle, and radial half of the ring finger.',
      cue: 'Follow the highlighted thumb flexor past the radial side of the carpal arch alongside the median nerve.',
      only: [
        ...wrist,
        ...bp(1475, 1497, 1498),
        'ZA:nerve-median-r',
        'ZA:nerve-digital-thumb-r',
        'ZA:nerve-digital-index-r',
        'ZA:nerve-digital-middle-r',
        'ZA:nerve-digital-ring-r',
      ],
      highlight: bp(1498),
      focus: [...carpals, ...metacarpals],
      angle: 7,
      clinical:
        'The median nerve’s palmar cutaneous branch usually leaves above the tunnel. Compression within the tunnel can spare skin over the thenar eminence despite numb fingertips.',
    },
  ],
  questions: [
    {
      prompt:
        'Select the radial member of the proximal carpal row that contacts the radius and contributes to the floor of the anatomical snuffbox.',
      only: wrist,
      focus: carpals,
      correctIds: bp(3383),
      answer: 'Scaphoid',
      angle: 178,
      explanation:
        'The scaphoid lies on the thumb side of the lunate. The trapezium also contributes to the snuffbox floor but lies in the distal row.',
    },
    {
      prompt: 'Select the distal-row carpal that forms the saddle joint at the base of the thumb.',
      only: [...carpals, ...metacarpals],
      focus: [...carpals, ...bp(3350)],
      correctIds: bp(3388),
      answer: 'Trapezium',
      angle: 31,
      explanation:
        'The first metacarpal meets the trapezium. The nearby trapezoid lies closer to the second metacarpal.',
    },
    {
      prompt: 'Select the structure spanning the palmar carpal groove superficial to the median nerve.',
      only: palmarArch,
      correctIds: bp(1471),
      answer: 'Flexor retinaculum',
      angle: -25,
      explanation:
        'The retinaculum forms the roof. Its radial attachments are the scaphoid and trapezium, and its ulnar attachments are the pisiform and hamate hook.',
    },
    choice(
      'Which pair anchors the ulnar end of the carpal tunnel roof?',
      carpals,
      15,
      [
        'Scaphoid and trapezium',
        'Lunate and capitate',
        'Pisiform and hamate hook',
        'Triquetrum and trapezoid',
      ],
      2,
      'The pisiform projects from the palmar face of the triquetrum. The hook of the hamate projects from the distal row on the same side.',
    ),
    choice(
      'Median nerve compression in the tunnel affects the index fingertip. Why can sensation over the thenar eminence remain intact?',
      palmarArch,
      5,
      [
        'The palmar cutaneous branch leaves proximally',
        'The median nerve bypasses the tunnel',
        'The digital branches leave in the forearm',
        'The thenar muscles receive only ulnar fibers',
      ],
      0,
      'The palmar cutaneous branch usually travels superficial to the retinaculum. The digital sensory fibers pass through the tunnel.',
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · Forearm, wrist and hand',
      michigan +
        'sequence-7-neuroanatomy/forearm-wrist-hand-2021/forearm-wrist-hand-2021-written-learning-objectives',
    ),
    reference('OpenStax · Carpal bones and tunnel', openstax + '8-2-bones-of-the-upper-limb'),
    reference('Texas Tech · Hand anatomy', texas + 'musculoskeletal_system/hand_tables.html'),
  ],
};

const hipBones = bp(3152, 3365, 3393);
const abductors = bp(1419, 1420);
const gluteal = [...hipBones, ...abductors, ...bp(1418, 1428)];
const hipFrame = bp(3152, 1419, 1420);
const quads = bp(1433, 1441, 1442, 1443);
const medialThigh = bp(1401, 1402, 1403, 1421);
const thigh = [...quads, ...medialThigh, ...bp(3152, 3365, 3381, 1434)];

export const hipThigh: Practical = {
  id: 'hip-thigh',
  title: 'Hip stability and the thigh',
  region: 'Lower limb',
  minutes: 10,
  sex: 'male',
  summary:
    'Predict pelvic motion during single-leg stance, then compare muscle actions across the anterior and medial thigh.',
  objectives: [
    'Identify the abductors beneath gluteus maximus.',
    'Localize a pelvic drop to the muscles on the stance side.',
    'Use attachments and nerve supply to separate thigh compartments.',
  ],
  steps: [
    {
      title: 'Find the posterior hip extensor',
      text: 'Gluteus maximus covers much of the posterior hip. It extends the thigh from a flexed position and helps rotate it laterally. The inferior gluteal nerve supplies it.',
      cue: 'Turn the right hip to profile. Imagine the force required to rise from a low chair.',
      only: gluteal,
      highlight: bp(1418),
      focus: [...hipFrame, ...bp(1418)],
      angle: -144,
    },
    {
      title: 'Uncover the abductors',
      text: 'With maximus removed, the fan-shaped gluteus medius extends from the outer ilium to the greater trochanter. Gluteus minimus lies deep to it. Both abduct the thigh and receive the superior gluteal nerve.',
      cue: 'Follow the highlighted medius down to the lateral prominence of the proximal femur.',
      only: [...hipBones, ...abductors, ...bp(1428)],
      highlight: bp(1419),
      focus: hipFrame,
      angle: -82,
    },
    {
      title: 'Fix the femur and move the pelvis',
      text: 'Gluteus medius is now hidden. With the right foot planted, medius and the highlighted minimus oppose the tendency of the unsupported left pelvis to drop. Their action changes when the femur is fixed.',
      clinical:
        'A left pelvic drop during right single-leg stance suggests weakness of the right abductor mechanism. A superior gluteal nerve lesion is one possible cause.',
      cue: 'Locate the stance hip below the highlighted muscle, then identify the unsupported side.',
      only: [...hipBones, ...bp(3288, 1420)],
      highlight: bp(1420),
      focus: bp(3152, 3288, 3393),
      angle: -24,
    },
    {
      title: 'Count the joints crossed',
      text: 'The quadriceps extend the knee through the patella. Rectus femoris also originates on the pelvis and can flex the hip. The three vasti originate on the femur and cross only the knee.',
      cue: 'Trace the highlighted rectus femoris to the pelvis. Compare its upper attachment with the vasti.',
      only: [...quads, ...bp(3152, 3365, 3381)],
      highlight: bp(1433),
      angle: -12,
    },
    {
      title: 'Cross the compartment boundary',
      text: 'Sartorius runs obliquely from the anterior superior iliac spine toward the medial knee. It receives the femoral nerve. The highlighted adductor longus lies medial to it and receives the obturator nerve.',
      cue: 'Follow sartorius diagonally across the thigh. Compare its course with the shorter adductor longus.',
      only: thigh,
      highlight: bp(1402),
      angle: 15,
    },
  ],
  questions: [
    {
      prompt:
        'Select the superficial hip extensor supplied by the inferior gluteal nerve that helps raise the trunk from a chair.',
      only: gluteal,
      focus: [...hipFrame, ...bp(1418)],
      correctIds: bp(1418),
      answer: 'Gluteus maximus',
      angle: 174,
      explanation:
        'Gluteus maximus produces powerful hip extension. Medius and minimus have a more prominent role in stabilizing the pelvis during stance.',
    },
    {
      prompt:
        'Maximus has been removed. Select the more superficial of the two fan-shaped abductors inserting on the greater trochanter.',
      only: [...hipBones, ...abductors, ...bp(1428)],
      focus: hipFrame,
      correctIds: bp(1419),
      answer: 'Gluteus medius',
      angle: -112,
      explanation:
        'Medius covers minimus along the lateral ilium. Both receive superior gluteal innervation and counter pelvic drop on the unsupported side.',
    },
    {
      prompt: 'Select the quadriceps component that can flex the hip as well as extend the knee.',
      only: [...quads, ...bp(3152, 3365, 3381)],
      focus: bp(1441),
      correctIds: bp(1433),
      answer: 'Rectus femoris',
      angle: 9,
      explanation:
        'Its pelvic origin lets rectus femoris cross the hip. The vasti arise on the femur and act across the knee alone.',
    },
    choice(
      'During right single-leg stance the left iliac crest falls. Which isolated nerve deficit best explains the pattern?',
      [...hipBones, ...abductors, ...bp(3288)],
      -14,
      ['Left superior gluteal', 'Right superior gluteal', 'Left inferior gluteal', 'Right obturator'],
      1,
      'The right abductors must stabilize the pelvis when the left foot is lifted. Loss of superior gluteal input weakens medius and minimus on that stance side.',
      bp(3152, 3288, 3393),
    ),
    choice(
      'Thigh adduction is weak while knee extension remains strong. Which muscle and nerve pairing best fits?',
      thigh,
      5,
      [
        'Rectus femoris · femoral',
        'Sartorius · femoral',
        'Gluteus medius · superior gluteal',
        'Adductor longus · obturator',
      ],
      3,
      'Adductor longus is an obturator-supplied medial compartment muscle. Intact knee extension supports preserved quadriceps function through the femoral nerve.',
    ),
  ],
  sources: [
    reference('Texas Tech · Hip and posterior thigh', texas + 'musculoskeletal_system/gluteal_ans.html'),
    reference('Texas Tech · Lower limb muscle actions', texas + 'anatomytables/muscles_lowerlimb.html'),
    reference('OpenStax · Femur and knee landmarks', openstax + '8-4-bones-of-the-lower-limb'),
  ],
};
const thoracic = bp(3158, 3160, 3163, 3166, 3169, 3171, 3173, 3174, 3175, 3154, 3155, 3156);

// The male manifest contains duplicate representations of the cricoid and
// hyoid. Use only one surface for each, with the laryngeal collection.
const larynx = bp(2772, 2808, 2769, 2770, 2775, 2792);
const phonation = bp(2769, 2775, 2792, 2787, 2805, 2782, 2800, 2778, 2796, 2809);
const tension = bp(2781, 2783, 2799, 2801);

export const larynxNeck: Practical = {
  id: 'larynx-neck',
  title: 'Larynx and anterior neck',
  region: 'Head and neck',
  minutes: 9,
  sex: 'male',
  summary:
    'Reconstruct the laryngeal framework, trace the vocal ligaments and distinguish the motor pathways for opening and tensioning the folds.',
  objectives: [
    'Orient the hyoid and laryngeal cartilages from either surface.',
    'Relate movement of the arytenoids to the vocal ligaments.',
    'Separate the motor roles of the recurrent and superior laryngeal nerves.',
  ],
  steps: [
    {
      title: 'Build the anterior framework',
      text: 'The hyoid lies above the larynx. Two plates of thyroid cartilage meet at the laryngeal prominence and anchor the vocal ligaments anteriorly. The cricoid forms a complete ring below.',
      cue: 'Trace the highlighted thyroid cartilage backward. Compare its open posterior border with the cricoid ring.',
      only: [...larynx, ...bp(2786, 2804, 2789, 2541)],
      highlight: bp(2808),
      focus: larynx,
      angle: 21,
    },
    {
      title: 'Find the inlet',
      text: 'The epiglottis projects superiorly behind the thyroid cartilage. Its upper edge helps define the anterior margin of the laryngeal inlet. The hyoid lies anterior to it.',
      cue: 'Rotate to the side and identify the highlighted epiglottis relative to the hyoid and cricoid.',
      only: larynx,
      highlight: bp(2770),
      angle: -98,
    },
    {
      title: 'Locate the movable anchors',
      text: 'The broad posterior lamina of the cricoid supports the two arytenoid cartilages. Each vocal ligament runs forward from an arytenoid to the inner surface of the thyroid cartilage.',
      cue: 'The thyroid cartilage has been removed. Follow the two slender ligaments forward from the highlighted arytenoids.',
      only: bp(2769, 2775, 2792, 2787, 2805),
      highlight: bp(2775, 2792),
      angle: 157,
    },
    {
      title: 'Open the glottis',
      text: 'The paired posterior cricoarytenoids rotate the arytenoids to move the vocal folds apart during inspiration. The lateral cricoarytenoids help bring the folds together. The recurrent laryngeal nerve supplies both pairs.',
      cue: 'Follow the highlighted abductors from the posterior cricoid to the arytenoids. The model shows their attachments in a fixed pose.',
      only: phonation,
      highlight: bp(2782, 2800),
      angle: 175,
      clinical:
        'Each posterior cricoarytenoid is the sole abductor on its side. Loss of motor input on both sides can severely limit opening of the glottis.',
    },
    {
      title: 'Change vocal fold tension',
      text: 'Cricothyroid draws the thyroid cartilage forward relative to the cricoid. This lengthens and tensions the vocal ligaments, helping raise pitch. The external branch of the superior laryngeal nerve supplies this muscle.',
      cue: 'Compare the highlighted anterior muscles with the posterior abductors. Which nerve supplies each group?',
      only: [...larynx, ...tension, ...bp(2789)],
      highlight: tension,
      focus: bp(2769, 2808),
      angle: -23,
    },
  ],
  questions: [
    {
      prompt: 'Select the complete cartilaginous ring whose broad posterior plate supports the arytenoids.',
      only: larynx,
      correctIds: bp(2769),
      answer: 'Cricoid cartilage',
      angle: 146,
      explanation:
        'The cricoid has a narrow arch anteriorly and a broad lamina posteriorly. The arytenoids articulate with its upper posterior surface.',
    },
    {
      prompt: 'Select the shield-shaped cartilage that anchors the anterior ends of the vocal ligaments.',
      only: [...larynx, ...tension],
      correctIds: bp(2808),
      answer: 'Thyroid cartilage',
      angle: -40,
      explanation:
        'The thyroid laminae meet anteriorly. The vocal ligaments attach internally near their junction and extend posteriorly to the arytenoids.',
    },
    {
      prompt: 'Select the structure behind the hyoid that forms the anterior margin of the laryngeal inlet.',
      only: larynx,
      correctIds: bp(2770),
      answer: 'Epiglottis',
      angle: 150,
      explanation:
        'The epiglottis projects upward behind the hyoid and thyroid cartilage. It helps protect the laryngeal inlet during swallowing.',
    },
    choice(
      'Which muscle must contract to abduct the vocal fold during inspiration?',
      phonation,
      -161,
      ['Lateral cricoarytenoid', 'Cricothyroid', 'Posterior cricoarytenoid', 'Transverse arytenoid'],
      2,
      'Posterior cricoarytenoid rotates the vocal process laterally. The lateral cricoarytenoid and transverse arytenoid contribute to closure.',
    ),
    choice(
      'Vocal fold opening is preserved, but increasing pitch is difficult after isolated cricothyroid weakness. Which nerve branch best fits?',
      [...larynx, ...tension],
      26,
      [
        'External superior laryngeal branch',
        'Internal superior laryngeal branch',
        'Recurrent laryngeal nerve',
        'Hypoglossal nerve',
      ],
      0,
      'The external branch supplies cricothyroid. The internal branch carries sensation above the vocal folds. The recurrent laryngeal nerve supplies the posterior cricoarytenoid.',
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · Larynx and pharynx',
      michigan +
        'foundations-of-medicine-ii/Larynx-Pharynx-Cervical-Sympathetic-Trunk/larynx-pharynx-and-cervical-sympathetic-trunk-written-learning-objective',
    ),
    reference('Texas Tech · Larynx and neck anatomy', texas + 'schemes/larynx_tables.html'),
  ],
};

const seminal = bp(3137, 3143);
const pelvicCore = [...seminal, ...bp(3139, 3149)];
const pelvicProfile = [...pelvicCore, ...bp(2571, 3148)];
const bladderInlets = [...pelvicCore, ...bp(3144, 3146, 3135, 3140)];

export const malePelvis: Practical = {
  id: 'male-pelvic-organs',
  title: 'Bladder, prostate and seminal tract',
  region: 'Male pelvis',
  minutes: 9,
  sex: 'male',
  summary:
    'Orient the bladder outlet, compare the ureter with the ductus deferens and reconstruct where two transport systems meet.',
  objectives: [
    'Reconstruct the relationships of bladder, prostate and rectum.',
    'Trace the ureter and ductus deferens across the bladder base.',
    'Predict where prostatic enlargement can impede urinary outflow.',
  ],
  steps: [
    {
      title: 'Read the pelvic profile',
      text: 'The bladder lies anterior to the rectum. The prostate sits below the bladder neck, immediately anterior to the rectum. The urethra leaves the bladder and passes through the prostate.',
      cue: 'Use the highlighted bladder to locate the prostate beneath it. Turn the pelvis to confirm the position of the rectum.',
      only: pelvicProfile,
      highlight: bp(3149),
      focus: [...pelvicCore, ...bp(2571)],
      angle: 89,
    },
    {
      title: 'Inspect the bladder outlet',
      text: 'The broad base of the prostate faces the bladder. Its apex points inferiorly. The transition zone surrounds the proximal prostatic urethra. This model shows the gland as one surface without separate zones.',
      clinical:
        'Benign prostatic hyperplasia usually develops in the transition zone. Its proximity to the urethra explains how enlargement can impede bladder emptying.',
      cue: 'Trace the urethra below the highlighted prostate. Infer its covered segment inside the gland.',
      only: [...pelvicCore, ...bp(3148)],
      highlight: bp(3139),
      focus: pelvicCore,
      angle: -36,
    },
    {
      title: 'Separate two crossing tubes',
      text: 'The rectum is removed. Each ureter approaches the bladder from above and behind. Near the bladder the ductus deferens crosses superior to the ureter and turns medially toward the prostate.',
      cue: 'Follow the highlighted ureters down to the bladder. Compare them with the ducts approaching from the sides.',
      only: bladderInlets,
      highlight: bp(3144, 3146),
      focus: pelvicCore,
      angle: -174,
    },
    {
      title: 'Identify the seminal glands',
      text: 'The paired seminal vesicles lie behind the bladder and above the prostate. Each lies lateral to the terminal expansion of the corresponding ductus deferens, called its ampulla.',
      cue: 'Trace the ducts toward the midline. Locate the two highlighted glands on either side.',
      only: [...pelvicCore, ...bp(3135, 3140)],
      highlight: seminal,
      focus: pelvicCore,
      angle: 155,
    },
    {
      title: 'Reconstruct the final junction',
      text: 'The duct of each seminal vesicle joins the ductus deferens to form an ejaculatory duct. Both ejaculatory ducts pass through the prostate and open into the prostatic urethra. Their fine channels are omitted here.',
      cue: 'Use the paired glands and the highlighted prostate to predict where the reproductive and urinary paths converge.',
      only: pelvicCore,
      highlight: bp(3139),
      angle: -142,
    },
  ],
  questions: [
    {
      prompt:
        'Select the gland with its base against the bladder neck and its posterior surface facing the rectum.',
      only: pelvicProfile,
      focus: pelvicCore,
      correctIds: bp(3139),
      answer: 'Prostate',
      angle: -75,
      explanation:
        'The bladder rests on the prostate. Its posterior surface lies just in front of the rectum. The urethra traverses the gland.',
    },
    {
      prompt:
        'Select either paired gland that contributes a duct to the ejaculatory pathway behind the bladder.',
      only: pelvicCore,
      correctIds: seminal,
      recallPrompt: 'Name the paired glands behind the bladder that contribute ducts to the ejaculatory pathway.',
      answer: 'Seminal vesicles',
      angle: 178,
      explanation:
        'Each seminal vesicle lies lateral to the ampulla of its ductus deferens. Their ducts unite to form an ejaculatory duct.',
    },
    {
      prompt: 'Select the hollow organ whose neck opens directly into the prostatic urethra.',
      only: pelvicProfile,
      focus: pelvicCore,
      correctIds: bp(3149),
      answer: 'Urinary bladder',
      angle: 57,
      explanation:
        'Urine reaches the bladder through the two ureters. The single urethra begins at the bladder neck and continues through the prostate.',
    },
    choice(
      'At the posterior bladder wall, which structure crosses superior to the ureter before turning toward the midline?',
      bladderInlets,
      142,
      ['Urethra', 'Ductus deferens', 'Ejaculatory duct', 'Rectum'],
      1,
      'The ductus deferens crosses above the ureter and expands into the ampulla medial to the seminal vesicle. The ejaculatory duct forms farther downstream.',
      pelvicCore,
    ),
    choice(
      'Which arrangement explains why transition-zone enlargement can impair emptying of the bladder?',
      pelvicCore,
      -40,
      [
        'The zone surrounds both ureters',
        'The zone compresses the rectal lumen',
        'The zone surrounds the proximal urethra',
        'The zone encloses both seminal vesicles',
      ],
      2,
      'The transition zone lies around the proximal prostatic urethra. Expansion there can narrow the channel carrying urine from the bladder.',
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · Pelvic cavity',
      michigan + 'sequence-5-gastrointestinal/pelvic-cavity/learning-objectives',
    ),
    reference('Texas Tech · Male reproductive anatomy', texas + 'schemes/malerepro_ans.html'),
  ],
};
const lumbar = bp(3157, 3159, 3162, 3165, 3168);
const sternum = bp(3290, 3178, 3153);
const ribs = [
  ...series(3225, 3236),
  ...bp(3334, 3336, 3338, 3340, 3342, 3344, 3346, 3347, 3348, 3330, 3331, 3332),
];
const cardia = bp(2428, 2438, 2439, 3411, 3413, 2966, 3645);
const midline = [...thoracic, ...sternum, ...cardia, ...bp(2541, 2563, 3131)];
const angleLandmarks = [
  ...sternum,
  ...bp(3228, 3229, 3230, 3334, 3336, 3338, 3239, 3242, 3245, 3333, 3335, 3337),
];

export const thoracicMap: Practical = {
  id: 'thoracic-map',
  title: 'Cavities and thoracic landmarks',
  region: 'Foundations',
  minutes: 9,
  sex: 'male',
  summary:
    'Build a frame of reference from the sternum and spine. Use it to reason about compartments, membranes and depth.',
  objectives: [
    'Orient a rotated thorax from anterior and posterior landmarks.',
    'Use the sternal angle to divide the mediastinum.',
    'Distinguish an organ, its serous covering and the space between layers.',
  ],
  steps: [
    {
      title: 'Establish the patient’s axes',
      text: 'The sternum marks anterior and the vertebral bodies lie posteriorly. With the patient facing you, the highlighted right first rib appears to your left. The side belongs to the patient as the view rotates.',
      cue: 'Rotate to the back. Follow the same rib from the spine toward the sternum. Most costal cartilages are hidden.',
      only: [...thoracic, ...sternum, ...ribs],
      highlight: bp(3334),
      angle: 4,
    },
    {
      title: 'Set a transverse plane',
      text: 'The manubrium joins the sternal body at the sternal angle, level with the second costal cartilage. A plane from this angle to the T4–T5 disc separates superior from inferior mediastinum.',
      cue: 'Follow the highlighted second costal cartilages to the ridge at the manubriosternal joint.',
      only: angleLandmarks,
      highlight: bp(3242, 3335),
      angle: -18,
    },
    {
      title: 'Infer the mediastinum',
      text: 'The mediastinum is the central region between the pleural sacs. The heart and its pericardium occupy the middle subdivision of the inferior mediastinum. The esophagus passes behind the heart toward the diaphragm.',
      cue: 'In profile, use the highlighted esophagus to distinguish the heart from the spine.',
      only: midline,
      highlight: bp(2563),
      angle: 90,
    },
    {
      title: 'Follow the lower boundary',
      text: 'The diaphragm forms a domed partition between the thorax and abdomen. Its central tendon attaches to the fibrous pericardium. The lower ribs therefore overlap part of the abdominal cavity.',
      cue: 'Trace the dome beneath the heart. Compare its height with the lowest rib margins.',
      only: [...midline, ...bp(3225, 3226, 3227, 3330, 3331, 3332)],
      highlight: bp(3131),
      angle: 22,
    },
    {
      title: 'Separate a membrane from its cavity',
      text: 'The visceral serous pericardium adheres to the heart. The parietal layer lines the fibrous sac. A thin film of fluid separates them. The highlighted heart is shown without these coverings.',
      clinical:
        'An expanding pericardial effusion occupies the space between the serous layers. A sufficiently large rise in pressure can restrict chamber filling.',
      cue: 'Imagine moving from the ventricular surface outward. Which serous layer would you meet first?',
      only: [...cardia, ...sternum, ...bp(3131)],
      highlight: bp(2428, 2438, 2439),
      angle: -42,
    },
  ],
  questions: [
    {
      prompt: 'Select the superior component of the sternum whose inferior border forms the sternal angle.',
      only: angleLandmarks,
      focus: sternum,
      correctIds: bp(3290),
      answer: 'Manubrium',
      angle: 26,
      explanation:
        'The manubrium meets the sternal body beside the second costal cartilage. The much smaller xiphoid process lies at the opposite end.',
    },
    {
      prompt:
        'Select the muscular partition that separates the cavity containing the heart from the abdominal cavity.',
      only: midline,
      correctIds: bp(3131),
      answer: 'Diaphragm',
      angle: -58,
      explanation:
        'The diaphragm curves superiorly beneath the heart. The lower thoracic wall extends below the dome, so rib level alone does not identify a cavity.',
    },
    {
      prompt:
        'Select the tube that passes behind the heart through the posterior mediastinum and continues to the stomach.',
      only: [...cardia, ...bp(2541, 2563, 2450, 2539)],
      focus: bp(2438, 3411),
      correctIds: bp(2563),
      answer: 'Esophagus',
      angle: -153,
      explanation:
        'The esophagus lies behind the trachea superiorly and behind the heart farther down. The trachea divides into the main bronchi.',
    },
    choice(
      'A transverse section passes through the second costal cartilage at the sternum. Which posterior level approximates that plane?',
      angleLandmarks,
      -38,
      ['C7–T1 disc', 'T2–T3 disc', 'T4–T5 disc', 'T8–T9 disc'],
      2,
      'The second costal cartilage marks the sternal angle. The conventional boundary of the superior mediastinum extends posteriorly to the T4–T5 disc.',
    ),
    choice(
      'An effusion surrounds the heart inside the pericardial sac. Which two surfaces are separated by the excess fluid?',
      cardia,
      30,
      [
        'Visceral and parietal serous pericardium',
        'Fibrous pericardium and diaphragm',
        'Visceral and parietal pleura',
        'Myocardium and endocardium',
      ],
      0,
      'The fluid lies within the pericardial cavity. The visceral layer covers the heart and the parietal layer lines the fibrous sac.',
    ),
  ],
  sources: [
    reference('OpenStax · Body cavities and membranes', openstax + '1-6-anatomical-terminology'),
    reference(
      'Texas Tech · Thoracic wall and pericardium',
      texas + 'cardiovascular_system/thorax_wall_ans.html',
    ),
    reference(
      'Michigan Medicine · Pericardium and heart',
      michigan + 'sequence-2-cardiology/heart/heart-written-learning-objectives',
    ),
  ],
};

const centralAirway = bp(2541, 2539, 2450);
const airways = series(2441, 2541);
const airwayFrame = bp(2539, 2450);
const upperRight = bp(2453, 2454, 2458);
const middleRight = bp(2449, 2451);
const lowerRight = bp(2452, 2455, 2456, 2457, 2459);
const rightTree = [...centralAirway, ...upperRight, ...middleRight, ...lowerRight];

export const bronchialTree: Practical = {
  id: 'bronchial-tree',
  title: 'Trachea and bronchial branching',
  region: 'Thorax',
  minutes: 8,
  sex: 'male',
  summary:
    'Follow a column of air from the larynx to a bronchopulmonary segment and predict which branches a blockage would spare.',
  objectives: [
    'Distinguish the trachea from the esophagus in profile.',
    'Relate the main bronchi to the aortic arch and lung roots.',
    'Predict the distribution of an airway obstruction from its level.',
  ],
  steps: [
    {
      title: 'Identify the conducting airway',
      text: 'The trachea begins below the cricoid cartilage and descends in front of the esophagus. At its bifurcation an internal ridge, the carina, separates the main bronchi. The ridge is part of the airway here.',
      cue: 'Follow the highlighted trachea down until it splits. The esophagus continues behind that split.',
      only: [...centralAirway, ...bp(2769, 2563)],
      highlight: bp(2541),
      angle: 62,
    },
    {
      title: 'Compare the main bronchi',
      text: 'The right main bronchus usually follows a more vertical route. The longer left main bronchus passes beneath the aortic arch. In this model the main airway pieces extend into first-order branches.',
      clinical:
        'The relatively direct right-sided route helps explain why aspirated material often enters the right bronchial tree. Posture also affects the destination.',
      cue: 'Trace the highlighted left bronchus under the arch. Turn the tree to confirm patient laterality.',
      only: [...centralAirway, ...bp(3411, 3413)],
      highlight: bp(2450),
      angle: 18,
    },
    {
      title: 'Locate the first right-sided branch',
      text: 'On the right, the upper lobar bronchus leaves before the continuing airway divides for the middle and lower lobes. The continuation is the bronchus intermedius. It shares geometry with the main bronchus here.',
      cue: 'Follow the three highlighted upper-lobe segmental trees back toward their common origin.',
      only: rightTree,
      highlight: upperRight,
      angle: -31,
    },
    {
      title: 'Separate a lobe from a segment',
      text: 'A lobar bronchus supplies a lobe. Its segmental branches supply smaller territories. The highlighted medial and lateral branches together supply the right middle lobe.',
      cue: 'Compare these two anterior branches with the basal branches descending toward the diaphragm.',
      only: rightTree,
      highlight: middleRight,
      angle: -8,
    },
    {
      title: 'Reconstruct the bronchial tree',
      text: 'The left lung usually has upper and lower lobar bronchi. Its lingular branches arise from the upper lobe. This view shows the branching airways without lung tissue or pleural surfaces.',
      cue: 'Follow the highlighted lingular branches proximally, then compare them with the right middle-lobe branches.',
      only: airways,
      highlight: bp(2441, 2475, 2476, 2477, 2478, 2540),
      angle: 12,
    },
  ],
  questions: [
    {
      prompt: 'Select the conducting airway immediately above the bifurcation that contains the carina.',
      only: [...centralAirway, ...bp(2563, 3411)],
      focus: bp(2541, 3411),
      correctIds: bp(2541),
      answer: 'Trachea',
      angle: -29,
      explanation:
        'The carina lies at the lower end of the trachea. The esophagus passes posterior to this fork and continues toward the abdomen.',
    },
    {
      prompt: 'Select the main bronchus that passes inferior to the aortic arch on its way to the lung root.',
      only: [...centralAirway, ...bp(3411, 3413)],
      focus: airwayFrame,
      correctIds: bp(2450),
      answer: 'Left main bronchus',
      angle: 158,
      explanation:
        'The arch curves over the left main bronchus. This posterior view reverses the screen positions seen from the front.',
    },
    {
      prompt:
        'Select the main bronchial tree that gives rise to a separate upper lobar branch before continuing as the bronchus intermedius.',
      only: centralAirway,
      focus: airwayFrame,
      correctIds: bp(2539),
      answer: 'Right main bronchus',
      angle: -11,
      explanation:
        'The right main bronchus gives off the upper lobar bronchus first. Its continuation divides to supply the middle and lower lobes.',
    },
    choice(
      'A plug obstructs the bronchus intermedius just beyond the first lobar branch. Which right-sided territory retains its direct airway?',
      rightTree,
      26,
      ['Middle lobe', 'Lower lobe', 'Upper lobe', 'Middle and lower lobes'],
      2,
      'The upper lobar branch has already separated. The remaining two lobes depend on the bronchus intermedius.',
    ),
    choice(
      'Only the medial segmental bronchus of the right middle lobe is occluded. Which neighboring territory still has its own branch from the same lobar bronchus?',
      rightTree,
      -65,
      [
        'Right apical segment',
        'Right superior lower-lobe segment',
        'Left inferior lingular segment',
        'Right lateral middle-lobe segment',
      ],
      3,
      'The middle lobar bronchus divides into medial and lateral branches. A plug distal to that division can spare the lateral segment.',
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · Ventilation pathway',
      michigan +
        'sequence-2-cardiology/pulmonary-anatomy-pleura-lungs-posterior-mediastinum/lungs-and-ventilation-pathway-written-learning-objectives',
    ),
    reference(
      'Texas Tech · Superior mediastinum and lungs',
      texas + 'cardiovascular_system/sup_med_tables.html',
    ),
    reference(
      'NCBI Bookshelf · Bronchopulmonary segments',
      'https://www.ncbi.nlm.nih.gov/sites/books/NBK470197/',
    ),
  ],
};

const discs = series(3202, 3224);
const vertebralColumn = [...cervical, ...thoracic, ...lumbar, ...discs, ...bp(3393)];
const upperNeck = bp(3176, 3177, 3161, 3164, 3202, 3213);
const lumbosacral = [...lumbar, ...bp(3156, 3211, 3212, 3214, 3215, 3216, 3217, 3393)];
const ribJoint = bp(3166, 3169, 3171, 3203, 3204, 3232, 3342);

export const spinalColumn: Practical = {
  id: 'spinal-column',
  title: 'Vertebral landmarks and curves',
  region: 'Back',
  minutes: 9,
  sex: 'male',
  summary:
    'Read the spine from its curves and joint surfaces, then use the dens, ribs and sacrum to determine a vertebral level.',
  objectives: [
    'Separate primary spinal curves from those that develop after birth.',
    'Compare the atlas and axis with a typical cervical vertebra.',
    'Localize rib joints and the lumbosacral junction.',
  ],
  steps: [
    {
      title: 'Read the column in profile',
      text: 'The thoracic and sacral curves retain their posterior convexity from fetal life. The cervical and lumbar curves develop an anterior convexity as the head is raised and upright posture develops.',
      cue: 'The lumbar region is highlighted. Find the large bodies anteriorly and the spinous processes posteriorly.',
      only: vertebralColumn,
      highlight: lumbar,
      angle: 90,
    },
    {
      title: 'Compare the ring and the pivot',
      text: 'C1, the atlas, has no vertebral body. It supports the occipital condyles during nodding. The dens rises from C2, the axis, just behind the anterior arch of C1. The atlas and skull rotate around it.',
      cue: 'Rotate around the highlighted atlas. Find the first disc below C2. There is no disc between C1 and C2.',
      only: upperNeck,
      highlight: bp(3176),
      angle: 42,
    },
    {
      title: 'Find a rib’s two posterior joints',
      text: 'The fifth rib head typically meets the bodies of T4 and T5. Its tubercle meets the transverse process of T5. This arrangement distinguishes a typical thoracic level from the cervical and lumbar regions.',
      cue: 'Follow the highlighted ribs back to the fifth thoracic vertebra. Rotate to separate the two joints.',
      only: ribJoint,
      highlight: bp(3232, 3342),
      focus: bp(3166, 3169, 3171),
      angle: -128,
    },
    {
      title: 'Identify the exit between pedicles',
      text: 'The central vertebral foramina align to form the spinal canal. Adjacent pedicles bound a smaller opening on either side, the intervertebral foramen, where a spinal nerve exits. Nerves are omitted.',
      cue: 'Inspect the gap beside the highlighted L3 body from the side. Compare it with the central canal.',
      only: lumbosacral,
      highlight: bp(3162),
      focus: bp(3159, 3162, 3165),
      angle: -89,
      clinical:
        'Loss of disc height can narrow the opening between adjacent pedicles and reduce the space available to an exiting nerve.',
    },
    {
      title: 'Count from the last rib-bearing level',
      text: 'This male reference has five lumbar vertebrae. Below L5 a disc separates the mobile lumbar column from the fused sacrum. The sacrum distributes load to the hip bones through the sacroiliac joints.',
      cue: 'Count down from T12. In the separate BoneHub female skeleton, the source identifies six lumbar levels.',
      only: [...lumbosacral, ...bp(3227, 3332, 3152, 3288)],
      highlight: bp(3393),
      angle: 161,
    },
  ],
  questions: [
    {
      prompt: 'Select the ring-shaped vertebra that directly supports the occipital condyles.',
      only: upperNeck,
      correctIds: bp(3176),
      answer: 'Atlas',
      angle: -45,
      explanation:
        'The atlas is C1. Its paired superior facets support the skull, while its anterior arch lies in front of the dens.',
    },
    {
      prompt:
        'Select the vertebra whose body gives rise to the pivot for rotation of the head and atlas together.',
      only: upperNeck,
      correctIds: bp(3177),
      answer: 'Axis',
      angle: 93,
      explanation:
        'The dens ascends from C2. Rotation occurs chiefly at the atlantoaxial joints, while nodding occurs chiefly between the skull and atlas.',
    },
    {
      prompt: 'Select the fused bone that receives lumbar load and transfers it to the two hip bones.',
      only: [...bp(3165, 3168, 3216, 3217, 3393, 3152, 3288)],
      correctIds: bp(3393),
      answer: 'Sacrum',
      angle: -153,
      explanation:
        'The sacrum articulates with the ilia on either side. Its broad base supports the lowest lumbar segment across the lumbosacral disc.',
    },
    choice(
      'The head of a typical fifth rib reaches two vertebral bodies. Where does its tubercle articulate?',
      ribJoint,
      142,
      ['T4 transverse process', 'T5 transverse process', 'T5 spinous process', 'T6 vertebral body'],
      1,
      'The costotransverse joint uses the transverse process of the same-numbered vertebra. The rib head has a separate articulation at the vertebral bodies.',
      bp(3166, 3169, 3171),
    ),
    choice(
      'Which pair of curves develops an anterior convexity after birth?',
      vertebralColumn,
      -85,
      ['Thoracic and sacral', 'Cervical and thoracic', 'Lumbar and sacral', 'Cervical and lumbar'],
      3,
      'Raising the head develops the cervical curve. Standing and walking develop the lumbar curve. The thoracic and sacral regions retain their primary curvature.',
    ),
  ],
  sources: [
    reference('Texas Tech · Back and spinal cord', texas + 'schemes/back_ans.html'),
    reference('OpenStax · Vertebral column', openstax + '7-3-the-vertebral-column'),
    reference('OpenStax · Thoracic cage', openstax + '7-4-the-thoracic-cage'),
    reference(
      'BoneHub · Documented vertebral variation',
      'https://huggingface.co/datasets/BoneHub/visible-human-3d-models',
    ),
  ],
};
