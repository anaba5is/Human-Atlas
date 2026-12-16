import type { Practical, PracticalQuestion } from '../practicals.ts';

// Explicit BodyParts3D 4.0 male mesh identifiers for high-yield preclinical
// (M1 / USMLE Step 1) labs.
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

// 1. Elbow, forearm compartments and arterial supply (BodyParts3D Male)
const elbowBones = bp(3368, 3349, 3391);
const armFlexors = bp(1478, 1512, 1486);
const triceps = bp(1477, 1479, 1480);
const pronatorTeres = bp(1474, 1516);
const anteriorFlexors = [...pronatorTeres, ...bp(1503, 1496, 1473, 1518)];
const posteriorExtensors = bp(1487, 1490, 1489, 1472, 1505);
const elbowArteries = bp(2271, 2294, 2310);

export const forearmElbow: Practical = {
  id: 'forearm-elbow',
  title: 'Elbow, forearm compartments and arterial supply',
  region: 'Upper limb',
  minutes: 10,
  sex: 'male',
  summary:
    'Separate hinge flexion from radioulnar rotation, trace the brachial bifurcation through the cubital fossa and map anterior versus posterior forearm compartments.',
  objectives: [
    'Distinguish humeroulnar hinge flexion from radioulnar pronation and supination.',
    'Explain why biceps brachii supinates a flexed elbow while brachialis acts as a pure flexor.',
    'Relate the brachial bifurcation, anterior flexor compartment and posterior extensor compartment to nerve and vascular injuries.',
  ],
  steps: [
    {
      title: 'Separate hinge motion from forearm rotation',
      text: 'The elbow combines two distinct mechanical joints. The humeroulnar joint (trochlea gripping the ulna) forms a stable hinge for flexion and extension, whereas the radial head pivots at the proximal radioulnar joint so the highlighted radius swings anteriorly over the stationary ulna during pronation and returns parallel during supination.',
      cue: 'Trace the highlighted radius from its proximal head down to the broader distal wrist end on the thumb side.',
      only: elbowBones,
      highlight: bp(3349),
      angle: -20,
    },
    {
      title: 'Distinguish supination from pure flexion',
      text: 'Both biceps brachii and brachialis cross anterior to the elbow and receive motor supply from the musculocutaneous nerve. Because brachialis inserts onto the ulna, it is a pure elbow flexor regardless of forearm rotation. Because the highlighted biceps brachii inserts onto the radial tuberosity, it acts as the strongest supinator of a flexed elbow, while triceps brachii posteriorly extends the elbow via the radial nerve.',
      cue: 'Follow the highlighted biceps brachii anteriorly and compare its radial insertion with the deeper brachialis.',
      clinical:
        'Rupture of the distal biceps tendon ("Popeye" deformity) markedly weakens forceful supination (such as turning a screwdriver), whereas elbow flexion is partially preserved by the intact brachialis and brachioradialis.',
      only: [...elbowBones, ...armFlexors, ...triceps],
      highlight: bp(1478, 1512),
      angle: -25,
    },
    {
      title: 'Trace the brachial bifurcation in the cubital fossa',
      text: 'The highlighted brachial artery descends along the medial arm and enters the cubital fossa between pronator teres medially and brachioradialis laterally, lying medial to the biceps tendon and lateral to the median nerve. Near the neck of the radius, it bifurcates into the radial artery laterally and the ulnar artery medially.',
      cue: 'Follow the highlighted brachial artery down to its fork into the radial and ulnar branches.',
      clinical:
        'A displaced supracondylar humerus fracture (classically from a fall on an outstretched hand in children) can injure or compress the brachial artery (risking Volkmann ischemic contracture of the anterior flexors) and damage the adjacent median nerve.',
      only: [...elbowBones, ...pronatorTeres, ...bp(1487), ...elbowArteries],
      highlight: bp(2271),
      focus: bp(2271),
      angle: -15,
    },
    {
      title: 'Organize the anterior flexor-pronator compartment',
      text: 'Anterior forearm muscles arise largely from the medial epicondyle (common flexor origin) to flex the wrist and digits or pronate the radius across the ulna. Most (including the highlighted pronator teres and distal pronator quadratus plus flexor carpi radialis) are innervated by the median nerve; flexor carpi ulnaris and the ulnar half of flexor digitorum profundus are the key exceptions innervated by the ulnar nerve.',
      cue: 'Compare the proximal oblique pronator teres with the distal square pronator quadratus bridging radius and ulna.',
      clinical:
        'Repetitive wrist flexion and pronation inflames the common flexor origin at the medial epicondyle ("golfer’s elbow"), while median nerve entrapment between the two heads of pronator teres causes proximal forearm pain and palmar sensory loss.',
      only: [...elbowBones, ...anteriorFlexors],
      highlight: bp(1474, 1516, 1503),
      angle: 15,
    },
    {
      title: 'Map the posterior extensor-supinator compartment',
      text: 'Posterior forearm muscles arise largely from the lateral epicondyle (common extensor origin) and are innervated exclusively by the radial nerve and its deep branch (posterior interosseous nerve). Brachioradialis flexes the mid-pronated elbow despite its radial innervation; the highlighted extensor carpi radialis longus, brevis and extensor carpi ulnaris extend the wrist while the deep supinator wraps around the proximal radius.',
      cue: 'Rotate posteriorly to follow the highlighted wrist extensors from the lateral epicondyle toward the wrist.',
      clinical:
        'Overuse of the wrist extensors, especially extensor carpi radialis brevis, causes lateral epicondylitis ("tennis elbow"). A midshaft humerus fracture injuring the radial nerve paralyzes this entire compartment and produces wrist drop.',
      only: [...elbowBones, ...posteriorExtensors],
      highlight: bp(1490, 1489, 1472),
      angle: 160,
    },
  ],
  questions: [
    {
      prompt:
        'Select either head of the anterior arm muscle that inserts on the radial tuberosity and serves as the most powerful supinator of a flexed elbow.',
      only: [...elbowBones, ...armFlexors, ...triceps],
      focus: bp(1478, 1512),
      correctIds: bp(1478, 1512),
      answer: 'Right biceps brachii',
      angle: -15,
      explanation:
        'Both heads of biceps brachii insert via a common tendon on the radial tuberosity, giving the muscle powerful mechanical leverage to supinate the flexed forearm in addition to flexing the elbow.',
    },
    {
      prompt:
        'Select either head of the median-nerve-innervated muscle that forms the medial border of the cubital fossa and can entrap the median nerve between its humeral and ulnar heads.',
      only: [...elbowBones, ...pronatorTeres, ...bp(1487), ...elbowArteries],
      focus: pronatorTeres,
      correctIds: pronatorTeres,
      answer: 'Right pronator teres',
      angle: 0,
      explanation:
        'Pronator teres forms the medial boundary of the cubital fossa (with brachioradialis laterally). The median nerve passes directly between its humeral and ulnar heads before supplying most anterior forearm flexors.',
    },
    {
      prompt:
        'Select either head of the medial anterior forearm wrist flexor that is innervated by the ulnar nerve rather than the median nerve.',
      only: [...elbowBones, ...anteriorFlexors],
      focus: bp(1473, 1518),
      correctIds: bp(1473, 1518),
      answer: 'Right flexor carpi ulnaris',
      angle: 135,
      explanation:
        'While most anterior forearm muscles receive the median nerve, flexor carpi ulnaris (with its humeral and ulnar heads) is innervated by the ulnar nerve, which passes directly between its two heads.',
    },
    choice(
      'A 7-year-old boy falls onto an outstretched hand and sustains a displaced supracondylar fracture of the humerus. His hand is pale with a diminished radial pulse and severe pain on passive finger extension. Compression of which vessel in the cubital fossa risks Volkmann ischemic contracture?',
      [...elbowBones, ...pronatorTeres, ...bp(1487), ...elbowArteries],
      -15,
      ['Brachial artery', 'Profunda brachii artery', 'Posterior circumflex humeral artery', 'Subclavian artery'],
      0,
      'A supracondylar humerus fracture directly threatens the brachial artery as it crosses the anterior elbow into the cubital fossa; prolonged ischemia causes necrosis and fibrotic contracture of the anterior forearm flexors.',
      [...elbowArteries, ...pronatorTeres, ...bp(1487)],
    ),
    choice(
      'A 42-year-old recreational tennis player develops point tenderness over the lateral epicondyle that worsens with resisted wrist extension. Repetitive microtrauma at the origin of which muscle and nerve compartment best accounts for these findings?',
      [...elbowBones, ...posteriorExtensors],
      160,
      [
        'Pronator teres (median nerve)',
        'Extensor carpi radialis brevis (radial nerve)',
        'Flexor carpi ulnaris (ulnar nerve)',
        'Brachialis (musculocutaneous nerve)',
      ],
      1,
      'Lateral epicondylitis ("tennis elbow") reflects tendinopathy at the common extensor origin, most prominently extensor carpi radialis brevis in the radial-nerve-innervated posterior compartment.',
    ),
  ],
  sources: [
    reference('Texas Tech · Arm, cubital fossa and forearm', texas + 'musculoskeletal_system/forearm_ans.html'),
    reference('OpenStax · Appendicular muscles of the upper limb', openstax + '11-5-muscles-of-the-pectoral-girdle-and-upper-limbs'),
    reference('NCBI Bookshelf · Anatomy of the cubital fossa', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK459348/'),
  ],
};

// 2. Leg compartments, ankle mortise and pulses (BodyParts3D Male)
const legBones = bp(3387, 3366, 3385, 3360);
const anteriorComp = bp(1439, 1408);
const lateralComp = bp(1410, 1409);
const superficialPost = bp(1394, 1397, 1437);
const deepPost = bp(1440, 1415);
const posteriorComp = [...superficialPost, ...deepPost];
const legArteries = bp(2170, 2130, 2172);

export const legAnkleFoot: Practical = {
  id: 'leg-ankle-foot',
  title: 'Leg compartments, ankle mortise and pulses',
  region: 'Lower limb',
  minutes: 10,
  sex: 'male',
  summary:
    'Organize the three leg compartments by nerve and action, examine the ankle mortise and trace the popliteal bifurcation to clinical ankle pulses.',
  objectives: [
    'Contrast the weight-bearing role of the tibia with the lateral ankle mortise formed by the fibula.',
    'Map the anterior, lateral and posterior leg compartments to the deep fibular, superficial fibular and tibial nerves.',
    'Follow the anterior and posterior tibial arteries to the dorsalis pedis and tarsal tunnel pulse points.',
  ],
  steps: [
    {
      title: 'Frame the weight-bearing tibia and ankle mortise',
      text: 'The stout tibia transmits nearly all axial body weight from the knee directly onto the trochlea of the talus, which distributes load posteriorly to the calcaneus and anteriorly toward the forefoot. The highlighted fibula bears minimal weight; instead it anchors leg muscles and projects downward as the lateral malleolus to brace the talus within the ankle mortise.',
      cue: 'Trace the highlighted fibula down to the lateral side of the talus and compare it with the medial malleolus of the tibia.',
      only: legBones,
      highlight: bp(3366),
      angle: -20,
    },
    {
      title: 'Map the anterior dorsiflexor compartment',
      text: 'Enclosed tightly by the tibia, fibula, interosseous membrane and thick crural fascia, the anterior compartment houses the highlighted tibialis anterior (primary dorsiflexor and invertor) alongside extensor hallucis longus. Every muscle in this compartment is innervated by the deep fibular (peroneal) nerve and supplied by the anterior tibial artery.',
      cue: 'Follow the highlighted tibialis anterior along the lateral shaft of the tibia toward the medial border of the foot.',
      clinical:
        'Because the anterior compartment cannot expand, tibial shaft fractures can trigger anterior compartment syndrome: severe pain on passive toe flexion, paresthesia in the first dorsal web space (deep fibular nerve) and weak dorsiflexion.',
      only: [...legBones, ...anteriorComp],
      highlight: bp(1439),
      angle: -25,
    },
    {
      title: 'Isolate the lateral evertor compartment',
      text: 'The highlighted fibularis (peroneus) longus and brevis occupy the lateral compartment along the fibular shaft and course behind the lateral malleolus to evert the foot and weakly plantarflex the ankle. Both are innervated by the superficial fibular nerve. Just below the knee, the common fibular nerve wraps superficially around the fibular neck before dividing into its deep and superficial branches.',
      cue: 'Rotate laterally to trace both highlighted fibularis muscles passing posterior to the lateral malleolus.',
      clinical:
        'A fibular neck fracture or tight below-knee cast compresses the common fibular nerve, paralyzing both anterior and lateral compartments to produce foot drop (high-stepping gait) plus loss of eversion.',
      only: [...legBones, ...anteriorComp, ...lateralComp],
      highlight: lateralComp,
      angle: -80,
    },
    {
      title: 'Compare superficial and deep posterior compartments',
      text: 'The posterior leg is innervated by the tibial nerve. Superficially, the highlighted medial and lateral heads of gastrocnemius and the deeper soleus converge on the calcaneal (Achilles) tendon to insert on the calcaneus for powerful plantarflexion. Deeply, tibialis posterior (chief invertor and arch support) and flexor hallucis longus pass behind the medial malleolus through the tarsal tunnel.',
      cue: 'Rotate behind the calf to separate the two gastrocnemius heads and soleus from the deeper muscles against the tibia.',
      clinical:
        'Acute rupture of the Achilles tendon produces a palpable gap and absent plantarflexion when the calf is squeezed (positive Thompson test), while deep posterior muscles still allow weak voluntary plantarflexion.',
      only: [...legBones, ...posteriorComp],
      highlight: superficialPost,
      angle: 160,
    },
    {
      title: 'Trace the popliteal bifurcation to ankle pulses',
      text: 'Behind the knee, the popliteal artery divides into the two highlighted tibial branches. The anterior tibial artery pierces the interosseous membrane to descend anteriorly and continue onto the dorsum of the foot as the dorsalis pedis artery. The posterior tibial artery descends behind the tibia and passes posterior to the medial malleolus in the tarsal tunnel, where its pulse is palpated.',
      cue: 'Follow the popliteal fork posteriorly, watching the anterior tibial artery dive forward while the posterior tibial artery continues behind the medial malleolus.',
      only: [...legBones, ...legArteries],
      highlight: bp(2130, 2172),
      focus: bp(2130, 2172),
      angle: 135,
    },
  ],
  questions: [
    {
      prompt:
        'Select the tarsal bone gripped between the medial and lateral malleoli in the ankle mortise that receives axial load directly from the tibia.',
      only: legBones,
      focus: bp(3385),
      correctIds: bp(3385),
      answer: 'Right talus',
      angle: -30,
      explanation:
        'The trochlea of the talus articulates with the tibial plafond and both malleoli to form the talocrural (ankle) joint, transferring body weight downward to the calcaneus and forefoot.',
    },
    {
      prompt:
        'Select either head of the two-joint superficial posterior leg muscle that crosses both the knee and ankle to plantarflex the foot via the Achilles tendon.',
      only: [...legBones, ...posteriorComp],
      focus: bp(1394, 1397),
      correctIds: bp(1394, 1397),
      answer: 'Right gastrocnemius',
      angle: 150,
      explanation:
        'The medial and lateral heads of gastrocnemius arise from the femoral condyles and join the soleus in the calcaneal (Achilles) tendon under tibial nerve innervation.',
    },
    {
      prompt:
        'Select the posterior tarsal bone that receives the insertion of the calcaneal (Achilles) tendon and transmits weight to the heel.',
      only: [...legBones, ...posteriorComp],
      focus: bp(3360),
      correctIds: bp(3360),
      answer: 'Right calcaneus',
      angle: 150,
      explanation:
        'The calcaneus forms the heel and serves as the lever arm for the Achilles tendon; gastrocnemius and soleus pull upward on its posterior tuberosity to plantarflex the foot.',
    },
    choice(
      'A 28-year-old soccer player takes a lateral blow just below the knee that fractures the neck of the fibula. He develops a high-stepping gait with inability to dorsiflex or evert the foot, while plantarflexion remains intact. Injury to which nerve explains these deficits?',
      [...legBones, ...anteriorComp, ...lateralComp],
      -75,
      ['Tibial nerve', 'Common fibular nerve', 'Saphenous nerve', 'Obturator nerve'],
      1,
      'The common fibular nerve winds superficially around the fibular neck before dividing into the deep fibular (dorsiflexion) and superficial fibular (eversion) branches; the tibial nerve (plantarflexion) is spared.',
    ),
    choice(
      'Twelve hours after intramedullary nailing of a closed tibial shaft fracture, a patient develops escalating leg pain on passive toe flexion, a tense anterior leg and numbness confined to the dorsal web space between the first and second toes. Which nerve is compressed?',
      [...legBones, ...anteriorComp],
      -20,
      ['Superficial fibular nerve', 'Sural nerve', 'Deep fibular nerve', 'Posterior tibial nerve'],
      2,
      'The deep fibular nerve traverses the rigid anterior compartment alongside the anterior tibial vessels and provides cutaneous sensation exclusively to the first dorsal web space.',
    ),
  ],
  sources: [
    reference('Texas Tech · Leg compartments and ankle', texas + 'musculoskeletal_system/leg_ans.html'),
    reference('Texas Tech · Nerves of the lower limb', texas + 'anatomytables/nerves_lowerlimb.html'),
    reference('NCBI Bookshelf · Anterior compartment syndrome of the leg', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK448124/'),
  ],
};

// 3. Abdominal aorta, kidneys and retroperitoneal relations (BodyParts3D Male)
// Use single canonical meshes (FJ1928 for SMA, FJ2038/FJ2046 for renal arteries,
// FJ3477/FJ3577 for extrarenal renal veins) to avoid duplicate or intrarenal overlaps.
const aortaBranches = bp(1932, 3421, 1928, 3442);
const renalArteries = bp(2038, 2046);
const cavalRenalVeins = bp(3659, 3477, 3577);
const kidneysAdrenals = bp(3145, 3147, 3129, 3130);
const vesselsOnly = [...aortaBranches, ...renalArteries, ...cavalRenalVeins];
const retroAll = [...vesselsOnly, ...kidneysAdrenals];

export const retroperitoneumAorta: Practical = {
  id: 'retroperitoneum-aorta',
  title: 'Abdominal aorta, kidneys and retroperitoneal relations',
  region: 'Abdomen',
  minutes: 10,
  sex: 'male',
  summary:
    'Map the three unpaired visceral branches of the abdominal aorta, explain why the left renal vein crosses the aortomesenteric angle and orient the retroperitoneal kidneys and adrenals.',
  objectives: [
    'Match the celiac trunk, superior mesenteric artery and inferior mesenteric artery to their vertebral levels and gut territories.',
    'Explain how the right-sided inferior vena cava forces the left renal vein anterior to the aorta and beneath the SMA.',
    'Relate the aortomesenteric angle and asymmetric renal venous drainage to nutcracker syndrome, SMA syndrome and left-sided varicoceles.',
  ],
  steps: [
    {
      title: 'Orient the three unpaired midline aortic branches',
      text: 'The abdominal aorta descends slightly to the left of midline in the retroperitoneum and gives off three unpaired anterior visceral branches supplying the embryonic gut: the celiac trunk at T12 (foregut), the superior mesenteric artery at L1 (midgut) and the inferior mesenteric artery at L3 (hindgut).',
      cue: 'Trace the three highlighted anterior branches from superior to inferior down the front of the abdominal aorta.',
      only: vesselsOnly,
      highlight: bp(3421, 1928, 3442),
      angle: 25,
    },
    {
      title: 'Compare the paired renal arteries and retroperitoneal organs',
      text: 'Both kidneys and adrenal glands are primary retroperitoneal organs resting against the posterior abdominal wall, with the right kidney sitting slightly lower than the left beneath the liver. The highlighted paired renal arteries arise laterally from the aorta just below the SMA (L1–L2); because the aorta lies left of the IVC, the right renal artery is longer and passes posterior to the inferior vena cava.',
      cue: 'Trace the longer right renal artery passing behind the inferior vena cava toward the right renal hilum.',
      only: retroAll,
      highlight: renalArteries,
      focus: [...aortaBranches, ...renalArteries, ...kidneysAdrenals],
      angle: 15,
    },
    {
      title: 'Follow the left renal vein across the aorta',
      text: 'Because the inferior vena cava lies to the right of the abdominal aorta, the right renal vein is short and enters the IVC directly. In contrast, the highlighted left renal vein is much longer and must cross anterior to the abdominal aorta and directly inferior to the origin of the superior mesenteric artery to reach the IVC.',
      cue: 'Inspect the highlighted left renal vein passing directly in front of the aorta beneath the SMA origin.',
      clinical:
        'Entrapment of the left renal vein between the aorta and SMA causes nutcracker syndrome (hematuria and left flank pain). Because the left gonadal vein drains perpendicularly into the left renal vein (whereas the right drains directly into the IVC), elevated left renal venous pressure also explains why varicoceles predominate on the left and why a new left varicocele in an older man warrants evaluation for renal cell carcinoma.',
      only: vesselsOnly,
      highlight: bp(3477),
      focus: bp(1932, 1928, 3477, 3659),
      angle: -15,
    },
    {
      title: 'Examine the SMA clamp in profile',
      text: 'In lateral profile, the highlighted superior mesenteric artery descends steeply off the anterior aorta, forming an acute aortomesenteric angle. Two horizontal retroperitoneal structures pass through this vascular clamp: the left renal vein superiorly and the third (horizontal) part of the duodenum just inferior to it.',
      cue: 'Rotate to profile to see the narrow angle between the highlighted SMA anteriorly and the abdominal aorta posteriorly.',
      clinical:
        'Rapid weight loss depletes the retroperitoneal fat pad cushioning this angle, compressing the third part of the duodenum (SMA syndrome) and causing postprandial bilious vomiting relieved by lying prone or on the left side.',
      only: vesselsOnly,
      highlight: bp(1928),
      focus: bp(1932, 1928, 3477, 3421),
      angle: 75,
    },
    {
      title: 'Locate the adrenal glands atop each kidney',
      text: 'The highlighted right and left adrenal (suprarenal) glands cap the superomedial pole of each kidney inside the renal fascia, separated from the kidney by a thin fibrous septum. Their venous outflow mirrors the renal asymmetry: the short right adrenal vein empties directly into the IVC, whereas the longer left adrenal vein drains into the left renal vein.',
      cue: 'Compare the pyramidal right adrenal gland beside the IVC with the crescentic left adrenal gland above the left renal hilum.',
      only: retroAll,
      highlight: bp(3129, 3130),
      angle: 0,
    },
  ],
  questions: [
    {
      prompt:
        'Select the highest unpaired anterior branch of the abdominal aorta, arising at the T12 vertebral level to supply embryonic foregut derivatives.',
      only: vesselsOnly,
      focus: bp(3421),
      correctIds: bp(3421),
      answer: 'Celiac trunk',
      angle: 30,
      explanation:
        'The celiac trunk arises from the anterior abdominal aorta at T12 immediately below the aortic hiatus and supplies foregut organs (distal esophagus, stomach, proximal duodenum, liver, spleen and pancreas).',
    },
    {
      prompt:
        'Select the venous vessel that crosses anterior to the abdominal aorta and inferior to the superior mesenteric artery to enter the inferior vena cava.',
      only: vesselsOnly,
      focus: bp(3477),
      correctIds: bp(3477),
      answer: 'Left renal vein',
      angle: -15,
      explanation:
        'Because the IVC lies on the right side of the spine, the left renal vein must bridge across the front of the aorta beneath the SMA origin, making it vulnerable to nutcracker compression.',
    },
    {
      prompt:
        'Select either retroperitoneal endocrine gland capping the superomedial pole of a kidney.',
      only: retroAll,
      focus: bp(3129, 3130),
      correctIds: bp(3129, 3130),
      answer: 'Adrenal gland',
      angle: 0,
      explanation:
        'The right and left adrenal (suprarenal) glands sit superomedial to each kidney within the renal fascia; the right drains directly into the IVC and the left drains into the left renal vein.',
    },
    choice(
      'A 62-year-old man presents with painless hematuria, left flank pain and a newly palpable left-sided scrotal varicocele that does not decompress when supine. Tumor thrombus obstructing which vessel best explains this left-sided varicocele?',
      vesselsOnly,
      -15,
      ['Left renal vein', 'Right renal vein', 'Inferior mesenteric vein', 'Left common iliac vein'],
      0,
      'The left testicular (gonadal) vein drains directly into the left renal vein at a right angle; obstruction of the left renal vein by renal cell carcinoma increases backpressure into the left pampiniform plexus.',
      bp(1932, 1928, 3477, 3659),
    ),
    choice(
      'Following rapid weight loss after a prolonged illness, a 21-year-old woman develops postprandial epigastric pain and bilious vomiting relieved by lying prone. Compression of which retroperitoneal structure between the abdominal aorta and superior mesenteric artery accounts for her symptoms?',
      vesselsOnly,
      75,
      ['First part of the duodenum', 'Third part of the duodenum', 'Transverse colon', 'Right renal artery'],
      1,
      'In SMA syndrome, loss of retroperitoneal fat narrows the aortomesenteric angle and compresses the horizontal (third) part of the duodenum against the abdominal aorta.',
      bp(1932, 1928, 3477, 3421),
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · Posterior abdominal wall, kidneys and aorta',
      michigan + 'sequence-5-gastrointestinal/duodenum-pancreas-and-abdominal-aorta/s10-learning-objectives',
    ),
    reference('Texas Tech · Arterial territories of the abdomen', texas + 'anatomytables/arteries_abdomen.html'),
    reference('NCBI Bookshelf · Anatomy of the abdominal aorta', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK534242/'),
  ],
};

// 4. Thyroid, carotid sheath and anterior neck (CT-derived Male Thyroid + BodyParts3D Male)
const thyroidGland = ['FIT:thyroid-male'];
const neckAirway = bp(2541, 2808, 2769, 2789, 2772);
const commonCarotids = bp(3483, 3564);
const internalJugulars = bp(3485, 3585);
const inferiorThyroids = bp(2209, 2210);
const sternohyoids = bp(1574, 1596);
const neckCore = [...thyroidGland, ...neckAirway];
const neckCarotidSheath = [...neckCore, ...commonCarotids, ...internalJugulars];
const neckArterialBed = [...neckCore, ...commonCarotids, ...inferiorThyroids];
const neckWithStraps = [...neckCore, ...sternohyoids];

export const thyroidNeck: Practical = {
  id: 'thyroid-neck',
  title: 'Thyroid, carotid sheath and anterior neck',
  region: 'Head and neck',
  minutes: 9,
  sex: 'male',
  summary:
    'Anchor the thyroid gland over tracheal rings 2–4, locate the cricothyroid membrane for emergent airway access and orient the carotid sheath and inferior thyroid arteries.',
  objectives: [
    'Relate the thyroid isthmus and lateral lobes to the cricoid cartilage, tracheal rings 2–4 and overlying strap muscles.',
    'Locate the median cricothyroid ligament between the thyroid and cricoid cartilages as the landmark for emergent cricothyrotomy.',
    'Organize the carotid sheath vessels and explain why thyroidectomy threatens the recurrent laryngeal nerve and parathyroid glands.',
  ],
  steps: [
    {
      title: 'Anchor the thyroid gland over tracheal rings 2–4',
      text: 'The highlighted butterfly-shaped thyroid gland spans C5–T1 in the anterior neck. Its narrow midline isthmus bridges tracheal rings 2–4 immediately inferior to the cricoid cartilage, while its right and left lobes hug the anterolateral trachea and lower larynx. Because pretracheal fascia invests both the trachea and thyroid, the gland elevates during swallowing.',
      cue: 'Trace the highlighted thyroid isthmus below the cricoid arch and compare both lateral lobes flanking the trachea.',
      clinical:
        'A midline neck mass that elevates with swallowing or tongue protrusion suggests a thyroglossal duct cyst, a persistent tract along the thyroid’s embryonic descent from the foramen cecum of the tongue.',
      only: neckCore,
      highlight: thyroidGland,
      angle: 0,
    },
    {
      title: 'Locate the cricothyroid membrane for airway access',
      text: 'Immediately above the cricoid arch and below the inferior border of the thyroid cartilage lies the highlighted median cricothyroid ligament (cricothyroid membrane). Sitting just beneath the skin and superficial cervical fascia, it provides the fastest, most avascular entry into the subglottic airway, safely superior to the vascular thyroid isthmus.',
      cue: 'Find the laryngeal prominence of the thyroid cartilage, drop down to the cricoid arch and inspect the highlighted gap between them.',
      clinical:
        'In a "can’t intubate, can’t ventilate" upper airway emergency, an emergent cricothyrotomy pierces the lower half of the median cricothyroid ligament to bypass glottic obstruction while avoiding the small cricothyroid arteries superiorly and the thyroid isthmus inferiorly.',
      only: neckCore,
      highlight: bp(2789),
      focus: bp(2808, 2769, 2789),
      angle: 12,
    },
    {
      title: 'Map the carotid sheath laterally and medially',
      text: 'Flanking the thyroid lobes on each side, the carotid sheath bundles three structures: the highlighted internal jugular vein laterally, the common carotid artery medially and the vagus nerve (CN X) posteriorly between them. At C4 (upper border of the thyroid cartilage), each common carotid bifurcates into the internal and external carotid arteries.',
      cue: 'Compare the lateral highlighted internal jugular veins with the medial common carotid arteries hugging the thyroid lobes.',
      clinical:
        'For central venous cannulation, clinicians palpate the common carotid pulse medially and advance the needle just lateral to it into the internal jugular vein (preferring the right IJV for its straight path to the superior vena cava).',
      only: neckCarotidSheath,
      highlight: internalJugulars,
      focus: [...thyroidGland, ...commonCarotids, ...internalJugulars, ...bp(2808, 2769)],
      angle: 15,
    },
    {
      title: 'Trace the inferior thyroid artery near the RLN',
      text: 'The thyroid has a rich dual arterial supply: the superior thyroid artery (from the external carotid) approaches the upper pole alongside the external branch of the superior laryngeal nerve, while the highlighted inferior thyroid artery (from the thyrocervical trunk of the subclavian) arches behind the common carotid to reach the posterior inferior pole.',
      cue: 'Rotate posteriorly to follow both highlighted inferior thyroid arteries curving medially behind the common carotid arteries toward the lower thyroid poles.',
      clinical:
        'Near the inferior thyroid pole, the recurrent laryngeal nerve ascends in the tracheoesophageal groove in intimate contact with the inferior thyroid artery, and the four parathyroid glands rest on the posterior thyroid capsule. Ligation here risks vocal fold paralysis (hoarseness or bilateral stridor) and acute hypocalcemia.',
      only: neckArterialBed,
      highlight: inferiorThyroids,
      focus: inferiorThyroids,
      angle: 155,
    },
    {
      title: 'Orient the strap muscles and hyoid bone',
      text: 'Superficial to the thyroid gland, the paired infrahyoid (strap) muscles (represented here by the highlighted sternohyoid muscles) run vertically from the manubrium to the U-shaped hyoid bone at C3. Innervated by the ansa cervicalis (C1–C3), they depress and stabilize the hyoid and larynx during swallowing and speech.',
      cue: 'Trace the highlighted sternohyoid bands downward from the hyoid bone over the anterior surface of the thyroid gland.',
      only: neckWithStraps,
      highlight: sternohyoids,
      angle: -20,
    },
  ],
  questions: [
    {
      prompt:
        'Select the bilobed endocrine gland whose midline isthmus straddles tracheal rings 2–4 immediately inferior to the cricoid cartilage.',
      only: neckCore,
      focus: [...thyroidGland, ...bp(2808, 2769)],
      correctIds: thyroidGland,
      answer: 'Thyroid gland',
      angle: 15,
      explanation:
        'The thyroid gland wraps around the anterolateral trachea from C5 to T1, with its isthmus crossing tracheal rings 2–4 directly below the cricoid cartilage.',
    },
    {
      prompt:
        'Select the midline laryngeal membrane between the thyroid and cricoid cartilages incised during an emergent surgical cricothyrotomy.',
      only: neckCore,
      focus: bp(2789),
      correctIds: bp(2789),
      answer: 'Median cricothyroid ligament',
      angle: 0,
      explanation:
        'The median cricothyroid ligament spans the subcutaneous gap between the thyroid cartilage superiorly and the cricoid arch inferiorly, offering rapid airway access above the thyroid isthmus.',
    },
    {
      prompt:
        'Select either lateral venous vessel of the carotid sheath, positioned lateral to the common carotid artery and cannulated for central venous access.',
      only: neckCarotidSheath,
      focus: internalJugulars,
      correctIds: internalJugulars,
      answer: 'Internal jugular vein',
      angle: -15,
      explanation:
        'Inside the carotid sheath, the internal jugular vein sits lateral to the common carotid artery (with the vagus nerve posteriorly between them), making it accessible just lateral to the carotid pulse.',
    },
    choice(
      'Immediately after a total thyroidectomy for papillary thyroid carcinoma, a 45-year-old woman develops a breathy, hoarse voice with unilateral vocal fold paralysis on laryngoscopy. Injury to which nerve during ligation of the inferior thyroid artery best explains this complication?',
      neckArterialBed,
      155,
      [
        'External branch of the superior laryngeal nerve',
        'Recurrent laryngeal nerve',
        'Hypoglossal nerve (CN XII)',
        'Ansa cervicalis',
      ],
      1,
      'The recurrent laryngeal nerve ascends in the tracheoesophageal groove directly alongside the terminal branches of the inferior thyroid artery and innervates all intrinsic laryngeal muscles except cricothyroid.',
      [...thyroidGland, ...inferiorThyroids, ...bp(2541)],
    ),
    choice(
      'Thirty-six hours after total thyroidectomy, a patient develops perioral tingling, carpopedal spasm during blood pressure cuff inflation (Trousseau sign) and a prolonged QT interval. Inadvertent devascularization of which structures on the posterior thyroid capsule accounts for these findings?',
      neckArterialBed,
      165,
      ['Carotid bodies', 'Cervical sympathetic chain', 'Parathyroid glands', 'Submandibular glands'],
      2,
      'The four parathyroid glands lie along the posterior surface of the thyroid lobes and depend primarily on the inferior thyroid arteries; surgical trauma or devascularization causes acute hypoparathyroidism and hypocalcemia.',
      [...thyroidGland, ...inferiorThyroids, ...bp(2541)],
    ),
  ],
  sources: [
    reference('Texas Tech · Anterior neck, thyroid and carotid sheath', texas + 'nervous_system/deepneck_tables.html'),
    reference('OpenStax · The thyroid gland', openstax + '17-4-the-thyroid-gland'),
    reference('NCBI Bookshelf · Anatomy of the thyroid gland', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK470452/'),
  ],
};

// 5. Lung lobes, fissures and bronchopulmonary segments (HuBMAP Fitted Male Lungs)
// Separate parenchymal bronchopulmonary segments from hilar meshes (FIT:lung-00,
// 01, 07, 13, 16, 17, 26) so hilar pieces never mask airways or count as lobe taps.
const maleRightUpper = ['FIT:lung-23', 'FIT:lung-24', 'FIT:lung-25'];
const maleRightMiddle = ['FIT:lung-14', 'FIT:lung-15'];
const maleRightLower = ['FIT:lung-22', 'FIT:lung-18', 'FIT:lung-19', 'FIT:lung-20', 'FIT:lung-21'];
const maleRightLung = [...maleRightUpper, ...maleRightMiddle, ...maleRightLower];
const maleLeftUpperProper = ['FIT:lung-05', 'FIT:lung-03', 'FIT:lung-04'];
const maleLeftLingula = ['FIT:lung-02', 'FIT:lung-06'];
const maleLeftLower = ['FIT:lung-12', 'FIT:lung-08', 'FIT:lung-09', 'FIT:lung-10', 'FIT:lung-11'];
const maleLeftLung = [...maleLeftUpperProper, ...maleLeftLingula, ...maleLeftLower];
const maleCentralAirways = bp(2541, 2539, 2450);
const maleSternum = bp(3290, 3178, 3153);
const maleBothLungs = [...maleRightLung, ...maleLeftLung, ...maleCentralAirways];

export const maleLungLobes: Practical = {
  id: 'male-lung-lobes',
  title: 'Lung lobes, fissures and bronchopulmonary segments',
  region: 'Thorax',
  minutes: 9,
  sex: 'male',
  summary:
    'Contrast right three-lobed and left two-lobed male lung anatomy, isolate the right middle lobe and lingula and map bronchopulmonary segments for aspiration and surgical resection.',
  objectives: [
    'Distinguish the three lobes and two fissures of the right lung from the two lobes, cardiac notch and lingula of the left lung.',
    'Explain the pyramidal architecture of a bronchopulmonary segment with central bronchus/artery and intersegmental pulmonary veins.',
    'Localize posture-dependent aspiration pneumonia and radiographic silhouette signs to specific lobes and segments.',
  ],
  steps: [
    {
      title: 'Compare right three-lobed and left two-lobed lungs',
      text: 'The two lungs are asymmetric to accommodate the heart tilting leftward. The highlighted right lung is shorter, broader and divided by both a horizontal and an oblique fissure into upper, middle and lower lobes. The left lung has only an oblique fissure dividing it into upper and lower lobes, with an anterior cardiac notch indenting its upper lobe.',
      cue: 'Compare the anterior contour of the highlighted right lung with the cardiac notch indented into the left lung beside the sternum.',
      only: [...maleBothLungs, ...maleSternum],
      highlight: maleRightLung,
      angle: 0,
    },
    {
      title: 'Isolate the right middle lobe between its fissures',
      text: 'The highlighted right middle lobe forms an anterior wedge bounded superiorly by the horizontal fissure (near the 4th costal cartilage) and posteroinferiorly by the oblique fissure. It consists of two bronchopulmonary segments (lateral and medial) and sits directly adjacent to the right border of the heart.',
      cue: 'Rotate anterolaterally to trace the highlighted medial and lateral segments wedged beneath the right upper lobe.',
      clinical:
        'Consolidation of the right middle lobe obliterates the sharp right heart border on a PA chest radiograph (classic right-sided silhouette sign), whereas right lower lobe pneumonia spares the right heart border and blurs the right hemidiaphragm instead.',
      only: [...maleRightLung, ...maleSternum],
      highlight: maleRightMiddle,
      angle: -55,
    },
    {
      title: 'Locate the cardiac notch and lingula on the left',
      text: 'Instead of a separate middle lobe, the left upper lobe projects anteroinferiorly below the cardiac notch as the highlighted lingula, composed of superior and inferior lingular segments. Lying immediately anterior to the oblique fissure against the left ventricular border, the lingula is the functional homologue of the right middle lobe.',
      cue: 'Inspect the highlighted superior and inferior lingular segments curving forward below the left cardiac notch.',
      clinical:
        'Pneumonia or atelectasis in the lingula obscures the left heart border on a PA chest radiograph, mirroring the right middle lobe silhouette sign on the opposite side.',
      only: [...maleLeftLung, ...maleSternum],
      highlight: maleLeftLingula,
      angle: 45,
    },
    {
      title: 'Map a bronchopulmonary segment as a surgical unit',
      text: 'Each lung lobe is subdivided into pyramid-shaped bronchopulmonary segments (10 on the right, 8–10 on the left) separated by thin connective-tissue septa. Each segment, such as the highlighted superior segment of the right lower lobe, receives its own central segmental bronchus and pulmonary artery branch, while pulmonary veins course peripherally in the intersegmental planes.',
      cue: 'Rotate posteriorly to see how the highlighted superior segment caps the apex of the right lower lobe behind the oblique fissure.',
      clinical:
        'Because intersegmental pulmonary veins delineate the surgical boundary between adjacent segments, thoracic surgeons can resect a single diseased bronchopulmonary segment (segmentectomy) without compromising blood flow or ventilation to neighboring segments.',
      only: [...maleRightLung, ...maleCentralAirways],
      highlight: ['FIT:lung-22'],
      angle: -145,
    },
    {
      title: 'Localize aspiration by gravity and patient posture',
      text: 'Because the right main bronchus is wider, shorter and more vertical than the left, aspirated material enters the right lung preferentially. Patient posture determines which highlighted segment receives the bolus: in a supine patient, gravity directs aspirate into the superior segment of the right lower lobe (or posterior segment of the right upper lobe), whereas in an upright patient it settles in the posterior basal segment of the right lower lobe.',
      cue: 'Compare the upper highlighted superior segment with the dependent posterior basal segment at the bottom of the right lower lobe.',
      clinical:
        'An abscess or infiltrate in the superior segment of the right lower lobe in a bedridden or intoxicated patient is a classic USMLE Step 1 clue for supine aspiration pneumonia.',
      only: maleBothLungs,
      highlight: ['FIT:lung-22', 'FIT:lung-21'],
      angle: -155,
    },
  ],
  questions: [
    {
      prompt:
        'Select either bronchopulmonary segment of the right middle lobe, wedged anteriorly between the horizontal and oblique fissures.',
      only: [...maleRightLung, ...maleSternum],
      correctIds: maleRightMiddle,
      answer: 'Right middle lobe segments',
      angle: -50,
      explanation:
        'The right middle lobe consists of the medial and lateral bronchopulmonary segments bounded superiorly by the horizontal fissure and inferiorly by the oblique fissure.',
    },
    {
      prompt:
        'Select either segment of the tongue-like projection of the left upper lobe that borders the cardiac notch and blurs the left heart border when consolidated.',
      only: [...maleLeftLung, ...maleSternum],
      correctIds: maleLeftLingula,
      answer: 'Left lingula',
      angle: 50,
      explanation:
        'The superior and inferior lingular segments form the lingula of the left upper lobe, lying below the cardiac notch anterior to the oblique fissure.',
    },
    {
      prompt:
        'Select the highest posterior bronchopulmonary segment of the right lower lobe, the classic dependent site for aspiration pneumonia in a supine patient.',
      only: [...maleRightLung, ...maleCentralAirways],
      correctIds: ['FIT:lung-22'],
      answer: 'Right superior segment of lower lobe',
      angle: -145,
      explanation:
        'The superior segment caps the posterior aspect of the right lower lobe directly behind the right main bronchus, making it the most gravity-dependent airway target when lying flat on the back.',
    },
    choice(
      'During a surgical segmentectomy for a localized pulmonary lesion, the thoracic surgeon follows the connective-tissue septa between adjacent bronchopulmonary segments to preserve neighboring lung tissue. Which vessels travel within these intersegmental planes as anatomical landmarks?',
      [...maleRightLung, ...maleCentralAirways],
      -145,
      ['Segmental pulmonary arteries', 'Intersegmental pulmonary veins', 'Segmental bronchi', 'Bronchial arteries'],
      1,
      'Within each bronchopulmonary segment, the segmental bronchus and pulmonary artery branch travel centrally, whereas tributaries of the pulmonary veins run peripherally in the intersegmental septa between segments.',
    ),
    choice(
      'A 58-year-old man presents with fever, productive cough and right-sided crackles. His PA chest radiograph shows a dense opacity that completely obliterates the right heart border while leaving the right hemidiaphragm sharp. Consolidation of which lobe best explains this silhouette sign?',
      [...maleRightLung, ...maleSternum],
      -55,
      ['Right upper lobe', 'Right middle lobe', 'Right lower lobe', 'Left lingula'],
      1,
      'The medial segment of the right middle lobe sits directly against the right atrium; consolidation there effaces the right heart border (silhouette sign) while sparing the posterior diaphragm.',
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · Lungs and the ventilation pathway',
      michigan +
        'sequence-2-cardiology/pulmonary-anatomy-pleura-lungs-posterior-mediastinum/lungs-and-ventilation-pathway-written-learning-objectives',
    ),
    reference('Texas Tech · Lungs, pleura and lung roots', texas + 'cardiovascular_system/sup_med_ans.html'),
    reference('NCBI Bookshelf · Bronchopulmonary segments', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK470197/'),
  ],
};

// 6. Brachial plexus and upper limb peripheral nerves (Z-Anatomy Nerves + BodyParts3D Male Bones)
const upperLimbBones = bp(3362, 3384, 3368, 3349, 3391);
const shoulderBones = bp(3362, 3384, 3368);
const armForearmBones = bp(3368, 3349, 3391);
const plexusCore = [
  'ZA:nerve-brachial-plexus-r',
  'ZA:nerve-suprascapular-r',
  'ZA:nerve-long-thoracic-r',
  'ZA:nerve-axillary-r',
];
const terminalUpperNerves = [
  'ZA:nerve-musculocutaneous-r',
  'ZA:nerve-radial-r',
  'ZA:nerve-median-r',
  'ZA:nerve-ulnar-r',
];
const allUpperNerves = [...plexusCore, ...terminalUpperNerves];
const upperNerveScene = [...upperLimbBones, ...allUpperNerves];

export const brachialPlexusNerves: Practical = {
  id: 'brachial-plexus-nerves',
  title: 'Brachial plexus and upper limb nerves',
  region: 'Upper limb',
  minutes: 10,
  sex: 'male',
  summary:
    'Trace the C5-T1 brachial plexus beneath the clavicle into its shoulder and terminal arm branches, and localize classic upper limb nerve palsies to bony landmarks.',
  objectives: [
    'Distinguish upper trunk (Erb-Duchenne, C5-C6) from lower trunk (Klumpke, C8-T1) brachial plexus injuries beneath the clavicle.',
    'Relate the axillary, suprascapular and long thoracic nerves to the humeral surgical neck and scapula.',
    'Map the radial, musculocutaneous, median and ulnar nerves to humeral fracture sites and distal entrapment tunnels.',
  ],
  steps: [
    {
      title: 'Orient the brachial plexus beneath the clavicle',
      text: 'The ventral rami of C5 through T1 emerge between the anterior and middle scalene muscles to form the highlighted brachial plexus. Its trunks and divisions pass directly behind the clavicle above the first rib before regrouping into lateral, posterior and medial cords around the axillary artery.',
      cue: 'Inspect the highlighted plexus crossing behind the right clavicle toward the axilla.',
      clinical:
        'Downward traction on the shoulder stretches the upper trunk (C5-C6, Erb-Duchenne palsy), producing a waiter-tip limb (adducted, internally rotated, pronated). Upward traction on an abducted arm stretches the lower trunk (C8-T1, Klumpke palsy), causing intrinsic hand wasting and claw hand.',
      only: [...shoulderBones, ...plexusCore],
      highlight: ['ZA:nerve-brachial-plexus-r'],
      focus: ['ZA:nerve-brachial-plexus-r', ...bp(3362)],
      angle: 10,
    },
    {
      title: 'Trace the shoulder and scapular branches',
      text: 'Three proximal branches stabilize and elevate the shoulder girdle. The axillary nerve (posterior cord, C5-C6) wraps posteriorly around the surgical neck of the humerus to supply deltoid and teres minor. The suprascapular nerve (upper trunk) passes through the suprascapular notch to supply supraspinatus and infraspinatus, while the long thoracic nerve (C5-C7) descends along the medial thoracic wall to innervate serratus anterior.',
      cue: 'Rotate behind the highlighted right scapula to compare the suprascapular, axillary and long thoracic nerve courses.',
      clinical:
        'A humeral surgical neck fracture or inferior shoulder dislocation injures the axillary nerve, causing deltoid flattening and sensory loss over the lateral shoulder badge area. Injury to the long thoracic nerve during axillary lymph node dissection paralyzes serratus anterior and causes medial winging of the scapula.',
      only: [...shoulderBones, ...plexusCore],
      highlight: ['ZA:nerve-axillary-r', 'ZA:nerve-suprascapular-r', 'ZA:nerve-long-thoracic-r', ...bp(3384)],
      focus: ['ZA:nerve-axillary-r', 'ZA:nerve-suprascapular-r', 'ZA:nerve-long-thoracic-r', ...bp(3384)],
      angle: 160,
    },
    {
      title: 'Follow the radial nerve across the spiral groove',
      text: 'Continuing from the posterior cord (C5-T1), the radial nerve spirals obliquely across the posterior shaft of the highlighted humerus in the radial (spiral) groove alongside the profunda brachii artery. It innervates triceps brachii in the posterior arm and all wrist and finger extensors in the posterior forearm.',
      cue: 'Follow the radial nerve wrapping posteriorly around the midshaft of the highlighted right humerus toward the lateral epicondyle.',
      clinical:
        'A midshaft humeral fracture injures the radial nerve in the spiral groove, causing wrist drop (loss of wrist and finger extension) and dorsal first web space numbness while sparing elbow extension because the triceps branches arise proximally.',
      only: [...armForearmBones, 'ZA:nerve-radial-r', 'ZA:nerve-axillary-r'],
      highlight: ['ZA:nerve-radial-r', ...bp(3368)],
      focus: ['ZA:nerve-radial-r', ...bp(3368)],
      angle: -35,
    },
    {
      title: 'Compare the musculocutaneous and median nerves',
      text: 'The musculocutaneous nerve (lateral cord, C5-C7) pierces coracobrachialis to supply the anterior arm flexors (biceps brachii and brachialis) and terminates as the lateral cutaneous nerve of the forearm. The median nerve (lateral and medial cords, C6-T1) descends without arm branches into the cubital fossa, supplies most anterior forearm flexors along the highlighted radius, and enters the hand through the carpal tunnel.',
      cue: 'Trace the shorter musculocutaneous nerve in the anterior arm and follow the median nerve down into the anterior forearm.',
      clinical:
        'Compression of the median nerve beneath the flexor retinaculum causes carpal tunnel syndrome: numbness in the lateral three and a half digits and thenar muscle wasting, with spared sensation over the central palm via the superficial palmar cutaneous branch.',
      only: [...armForearmBones, 'ZA:nerve-musculocutaneous-r', 'ZA:nerve-median-r'],
      highlight: ['ZA:nerve-musculocutaneous-r', 'ZA:nerve-median-r', ...bp(3349)],
      focus: ['ZA:nerve-median-r', ...bp(3349)],
      angle: -15,
    },
    {
      title: 'Follow the ulnar nerve behind the medial epicondyle',
      text: 'Arising from the medial cord (C8-T1), the ulnar nerve descends medially without giving off arm branches, passes superficially behind the medial epicondyle of the humerus in the cubital tunnel, and runs along the highlighted ulna to enter the wrist through Guyon canal. It supplies flexor carpi ulnaris, the medial half of flexor digitorum profundus, and most intrinsic hand muscles.',
      cue: 'Follow the ulnar nerve medially behind the elbow and down the length of the highlighted right ulna toward the wrist.',
      clinical:
        'Entrapment at the cubital tunnel (medial epicondyle) or fracture of the hook of the hamate at Guyon canal weakens finger abduction and adduction (interossei), causes numbness in the medial one and a half digits, and produces ulnar clawing of the ring and little fingers.',
      only: [...armForearmBones, 'ZA:nerve-ulnar-r', 'ZA:nerve-median-r'],
      highlight: ['ZA:nerve-ulnar-r', ...bp(3391)],
      focus: ['ZA:nerve-ulnar-r', ...bp(3391)],
      angle: 135,
    },
  ],
  questions: [
    {
      prompt:
        'Select the collarbone that lies directly anterior and superior to the trunks and divisions of the brachial plexus as they pass into the axilla.',
      only: [...shoulderBones, ...plexusCore],
      focus: bp(3362),
      correctIds: bp(3362),
      answer: 'Right clavicle',
      angle: 10,
      explanation:
        'The trunks and divisions of the brachial plexus pass behind the middle third of the clavicle above the first rib; displaced clavicular fractures or shoulder traction can stretch these cords and trunks.',
    },
    {
      prompt:
        'Select the arm bone whose surgical neck is wrapped posteriorly by the axillary nerve and whose midshaft spiral groove carries the radial nerve.',
      only: upperNerveScene,
      focus: bp(3368),
      correctIds: bp(3368),
      answer: 'Right humerus',
      angle: -25,
      explanation:
        'Three nerves lie directly against the humerus at distinct levels: the axillary nerve at the surgical neck, the radial nerve in the midshaft spiral groove, and the ulnar nerve behind the medial epicondyle.',
    },
    {
      prompt:
        'Select the shoulder girdle bone stabilized against the rib cage by serratus anterior (long thoracic nerve) and crossed superiorly by the suprascapular nerve.',
      only: [...shoulderBones, ...plexusCore],
      focus: bp(3384),
      correctIds: bp(3384),
      answer: 'Right scapula',
      angle: 160,
      explanation:
        'Serratus anterior holds the medial border of the scapula flat against the thoracic wall; long thoracic nerve injury produces medial scapular winging when pushing against a wall.',
    },
    choice(
      'After a difficult delivery with excessive lateral traction on the head and neck, a newborn holds the right arm adducted, internally rotated at the shoulder, extended at the elbow, and pronated at the forearm (waiter-tip position) with an intact grasp reflex. Which part of the brachial plexus is injured?',
      [...shoulderBones, ...plexusCore],
      10,
      [
        'Upper trunk (C5-C6, Erb-Duchenne palsy)',
        'Lower trunk (C8-T1, Klumpke palsy)',
        'Long thoracic nerve (C5-C7)',
        'Ulnar nerve at Guyon canal',
      ],
      0,
      'Traction widening the neck-shoulder angle injures the C5-C6 upper trunk (Erb-Duchenne palsy), paralyzing shoulder abductors and external rotators (axillary, suprascapular) and elbow flexors/supinators (musculocutaneous) while sparing C8-T1 hand intrinsics.',
      ['ZA:nerve-brachial-plexus-r', ...bp(3362)],
    ),
    choice(
      'A 34-year-old cyclist falls and fractures the midshaft of the right humerus. On examination he cannot extend his right wrist or metacarpophalangeal joints and has numbness over the dorsal web space between the thumb and index finger, while elbow extension remains intact. Compression or laceration of which nerve explains this deficit?',
      [...armForearmBones, 'ZA:nerve-radial-r', 'ZA:nerve-median-r', 'ZA:nerve-ulnar-r'],
      -35,
      ['Axillary nerve', 'Radial nerve in the spiral groove', 'Median nerve in the carpal tunnel', 'Ulnar nerve in the cubital tunnel'],
      1,
      'The radial nerve runs directly in the midshaft spiral groove of the humerus; injury there paralyzes all forearm extensors (wrist drop) while preserving proximal triceps branches.',
      ['ZA:nerve-radial-r', ...bp(3368)],
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · Shoulder, brachial plexus and arm',
      michigan +
        'sequence-7-neuroanatomy/shoulder-brachial-plexus-arm-2021/shoulder-brachial-plexus-arm-2021-written-learning-objectives',
    ),
    reference('Texas Tech · Axilla and brachial plexus', texas + 'musculoskeletal_system/axilla_ans.html'),
    reference('NCBI Bookshelf · Anatomy of the brachial plexus', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK500016/'),
  ],
};

// 7. Lumbosacral plexus and lower limb peripheral nerves (Z-Anatomy Nerves + BodyParts3D Male Bones)
const pelvisThighBones = bp(3152, 3393, 3365);
const legContextBones = bp(3365, 3387, 3366);
const thighNerves = ['ZA:nerve-sciatic-r', 'ZA:nerve-femoral-r', 'ZA:nerve-obturator-r'];
const legNerves = [
  'ZA:nerve-tibial-r',
  'ZA:nerve-common-fibular-r',
  'ZA:nerve-deep-fibular-r',
  'ZA:nerve-superficial-fibular-r',
];

export const lowerLimbNerves: Practical = {
  id: 'lower-limb-nerves',
  title: 'Lumbosacral plexus and lower limb nerves',
  region: 'Lower limb',
  minutes: 10,
  sex: 'male',
  summary:
    'Trace the sciatic, femoral, obturator, tibial and fibular nerves from the pelvis to the ankle and correlate each pathway with classic gait and reflex deficits.',
  objectives: [
    'Trace the sciatic nerve through the greater sciatic foramen and explain its vulnerability in posterior hip dislocation and gluteal injections.',
    'Contrast femoral nerve (anterior thigh, knee extension) and obturator nerve (medial thigh, adduction) distributions.',
    'Separate common fibular nerve injury at the fibular neck (foot drop) from tibial nerve injury in the posterior leg and tarsal tunnel.',
  ],
  steps: [
    {
      title: 'Follow the sciatic nerve out of the greater sciatic notch',
      text: 'The highlighted sciatic nerve (L4-S3) is the largest nerve in the body, combining the tibial and common fibular divisions inside one epineurial sheath. It exits the pelvis through the greater sciatic foramen inferior to piriformis and descends deep in the posterior thigh toward the popliteal fossa.',
      cue: 'Inspect the highlighted right sciatic nerve descending behind the hip joint and posterior femoral shaft.',
      clinical:
        'Posterior hip dislocation or an intramuscular injection placed into the inferomedial gluteal quadrant can injure the sciatic nerve, causing hamstring weakness and paralysis of all muscles below the knee. Safe gluteal injections target the superolateral quadrant.',
      only: [...pelvisThighBones, ...thighNerves],
      highlight: ['ZA:nerve-sciatic-r'],
      focus: ['ZA:nerve-sciatic-r'],
      angle: 180,
    },
    {
      title: 'Trace the femoral nerve across the anterior thigh',
      text: 'Arising from the posterior divisions of L2-L4, the femoral nerve passes beneath the inguinal ligament lateral to the femoral artery to enter the anterior thigh along the highlighted femur. It supplies iliacus, pectineus, sartorius and the quadriceps femoris, and continues medially as the cutaneous saphenous nerve.',
      cue: 'Rotate anteriorly to trace the femoral nerve descending over the hip joint and down the front of the highlighted right femur.',
      clinical:
        'Pelvic surgery, femoral artery catheterization hematoma or retroperitoneal bleeding in the psoas sheath can compress the femoral nerve, causing weak hip flexion, inability to extend the knee, loss of the patellar tendon reflex (L3-L4), and medial leg numbness.',
      only: [...pelvisThighBones, 'ZA:nerve-femoral-r', 'ZA:nerve-obturator-r'],
      highlight: ['ZA:nerve-femoral-r', ...bp(3365)],
      focus: ['ZA:nerve-femoral-r', ...bp(3365)],
      angle: -15,
    },
    {
      title: 'Locate the obturator nerve through the obturator canal',
      text: 'Forming from the anterior divisions of L2-L4, the obturator nerve descends along the medial pelvic wall of the highlighted hip bone and exits through the obturator canal into the medial thigh. It innervates the hip adductor compartment (adductor longus, brevis, magnus adductor part, gracilis, obturator externus) and a small patch of medial thigh skin.',
      cue: 'Trace the obturator nerve exiting the obturator foramen of the highlighted right hip bone into the medial thigh.',
      clinical:
        'Pelvic fractures, anterior hip surgery or fetal head compression during difficult labor can injure the obturator nerve, resulting in weak thigh adduction (outward leg swing during gait) and sensory loss over the medial thigh.',
      only: [...pelvisThighBones, 'ZA:nerve-obturator-r', 'ZA:nerve-femoral-r'],
      highlight: ['ZA:nerve-obturator-r', ...bp(3152)],
      focus: ['ZA:nerve-obturator-r', ...bp(3152)],
      angle: 20,
    },
    {
      title: 'Trace the common fibular fork at the fibular neck',
      text: 'At the apex of the popliteal fossa, the sciatic nerve divides into the tibial and common fibular nerves. The common fibular nerve wraps superficially around the lateral neck of the fibula beside the highlighted tibia before splitting into the deep fibular nerve (anterior dorsiflexors, first dorsal web space) and the superficial fibular nerve (lateral evertors, dorsum of foot).',
      cue: 'Follow the common fibular nerve curving laterally below the knee into its anterior deep and lateral superficial branches.',
      clinical:
        'A fibular neck fracture, knee trauma or tight below-knee cast compresses the common fibular nerve, paralyzing dorsiflexion and eversion to produce foot drop and a high-stepping (steppage) gait.',
      only: [...legContextBones, ...legNerves],
      highlight: [
        'ZA:nerve-common-fibular-r',
        'ZA:nerve-deep-fibular-r',
        'ZA:nerve-superficial-fibular-r',
        ...bp(3387),
      ],
      focus: ['ZA:nerve-common-fibular-r', 'ZA:nerve-deep-fibular-r', ...bp(3387)],
      angle: -65,
    },
    {
      title: 'Follow the tibial nerve into the tarsal tunnel',
      text: 'The tibial nerve (L4-S3) descends straight through the middle of the popliteal fossa behind the highlighted tibia to supply all superficial and deep posterior leg muscles (gastrocnemius, soleus, tibialis posterior, long toe flexors). Behind the medial malleolus it passes through the tarsal tunnel before dividing into the medial and lateral plantar nerves.',
      cue: 'Rotate posteriorly to follow the tibial nerve behind the highlighted right tibia toward the medial side of the ankle.',
      clinical:
        'Proximal tibial nerve injury in the popliteal fossa abolishes plantarflexion and the Achilles reflex (S1), causing an unopposed dorsiflexed, everted foot posture (calcaneovalgus). Distal compression in the tarsal tunnel causes burning sole pain and plantar numbness.',
      only: [...legContextBones, 'ZA:nerve-tibial-r', 'ZA:nerve-common-fibular-r'],
      highlight: ['ZA:nerve-tibial-r', ...bp(3387)],
      focus: ['ZA:nerve-tibial-r', ...bp(3387)],
      angle: 160,
    },
  ],
  questions: [
    {
      prompt:
        'Select the pelvic bone containing both the greater sciatic notch (transmitting the sciatic nerve posteriorly) and the obturator foramen (transmitting the obturator nerve medially).',
      only: [...pelvisThighBones, ...thighNerves],
      focus: bp(3152),
      correctIds: bp(3152),
      answer: 'Right hip bone',
      angle: 155,
      explanation:
        'The hip bone (ilium, ischium and pubis) frames the greater sciatic notch posteriorly for the sciatic nerve and the obturator foramen anteroinferiorly for the obturator nerve.',
    },
    {
      prompt:
        'Select the thigh bone bordered anteriorly by the femoral nerve supplying the quadriceps and posteriorly by the sciatic nerve descending toward the popliteal fossa.',
      only: [...pelvisThighBones, ...thighNerves],
      focus: bp(3365),
      correctIds: bp(3365),
      answer: 'Right femur',
      angle: -15,
      explanation:
        'The femur forms the central skeletal axis separating the anterior femoral-innervated quadriceps compartment from the medial obturator adductors and posterior sciatic-innervated hamstrings.',
    },
    {
      prompt:
        'Select the weight-bearing leg bone behind which the tibial nerve descends through the posterior compartment toward the medial malleolus and tarsal tunnel.',
      only: [...legContextBones, ...legNerves],
      focus: bp(3387),
      correctIds: bp(3387),
      answer: 'Right tibia',
      angle: 160,
      explanation:
        'The tibial nerve runs posterior to the tibia alongside the posterior tibial vessels before curving behind the medial malleolus into the tarsal tunnel.',
    },
    choice(
      'After a high-speed dashboard collision causing a posterior hip dislocation, a 31-year-old man cannot flex his knee strongly or move his ankle and toes, with sensory loss across the lateral leg and entire foot except the medial malleolus. Which nerve was injured?',
      [...pelvisThighBones, ...thighNerves],
      180,
      ['Femoral nerve', 'Obturator nerve', 'Sciatic nerve', 'Superficial fibular nerve'],
      2,
      'A displaced femoral head during posterior hip dislocation directly stretches or compresses the sciatic nerve as it exits beneath piriformis, sparing only the femoral-derived saphenous territory on the medial leg.',
      ['ZA:nerve-sciatic-r', ...bp(3152)],
    ),
    choice(
      'A 49-year-old patient develops burning pain and paresthesias along the plantar surface of the foot that worsen when tapping behind the medial malleolus (positive Tinel sign). Entrapment of which nerve in the tarsal tunnel explains these symptoms?',
      [...legContextBones, 'ZA:nerve-tibial-r', 'ZA:nerve-deep-fibular-r', 'ZA:nerve-superficial-fibular-r'],
      160,
      ['Common fibular nerve', 'Deep fibular nerve', 'Tibial nerve', 'Obturator nerve'],
      2,
      'The tibial nerve passes behind the medial malleolus beneath the flexor retinaculum (tarsal tunnel) before dividing into the medial and lateral plantar nerves supplying the sole.',
      ['ZA:nerve-tibial-r', ...bp(3387)],
    ),
  ],
  sources: [
    reference('Texas Tech · Nerves of the lower limb', texas + 'anatomytables/nerves_lowerlimb.html'),
    reference('Texas Tech · Hip and posterior thigh', texas + 'musculoskeletal_system/gluteal_ans.html'),
    reference('NCBI Bookshelf · Anatomy of the sciatic nerve', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK482431/'),
  ],
};

// 8. Abdominal wall, inguinal canal and peritoneal reflections (Z-Anatomy + BodyParts3D Male)
const abdPelvisBones = bp(3152, 3288);
const abdLayersScene = [
  ...abdPelvisBones,
  'FJ1452',
  'ZA:abd-internal-oblique-l',
  'ZA:abd-transversus-abdominis-l',
  'ZA:abd-rectus-abdominis-r',
  'ZA:abd-rectus-abdominis-l',
  'ZA:abd-linea-alba',
];
const rectusSheathScene = [
  ...abdPelvisBones,
  'ZA:abd-rectus-abdominis-r',
  'ZA:abd-rectus-abdominis-l',
  'ZA:abd-pyramidalis-r',
  'ZA:abd-pyramidalis-l',
  'ZA:abd-linea-alba',
  'FJ3604',
  'FJ3511',
  'FJ3567',
  'FJ3466',
];
const inguinalCanalScene = [
  ...abdPelvisBones,
  'ZA:abd-inguinal-ligament-r',
  'ZA:abd-inguinal-ligament-l',
  'FJ3567',
  'FJ3568',
  'FJ3466',
  'FJ3484',
  'FJ2143',
  'FJ2144',
  'FJ2074',
  'FJ2102',
  'FJ3140',
  'FJ3135',
  'ZA:nerve-femoral-r',
  'ZA:nerve-femoral-l',
];
const hesselbachScene = [
  ...abdPelvisBones,
  'ZA:abd-rectus-abdominis-r',
  'ZA:abd-rectus-abdominis-l',
  'ZA:abd-linea-alba',
  'ZA:abd-inguinal-ligament-r',
  'ZA:abd-inguinal-ligament-l',
  'FJ3604',
  'FJ3605',
  'FJ3511',
  'FJ3512',
  'FJ3567',
  'FJ3466',
  'FJ3140',
  'FJ3135',
];
const peritoneumScene = [
  'FJ2564',
  'FJ2572',
  'FJ2573',
  'FJ2816',
  'FJ2817',
  'FJ1853',
  'FJ3081',
  'FJ3079',
  'ZA:abd-greater-omentum',
  'ZA:abd-lesser-omentum',
  'ZA:abd-mesocolon',
];

export const inguinalAbdominalWall: Practical = {
  id: 'inguinal-abdominal-wall',
  title: 'Abdominal wall, inguinal canal and peritoneum',
  region: 'Abdomen',
  minutes: 10,
  sex: 'male',
  summary:
    'Peel the three flat abdominal wall layers to the neurovascular plane, orient the rectus sheath and arcuate line, map Hesselbach triangle for inguinal hernias and trace peritoneal reflections.',
  objectives: [
    'Trace the three flat abdominal wall muscles and identify the neurovascular plane targeted by a transversus abdominis plane (TAP) block.',
    'Explain how the rectus sheath changes at the arcuate line and why inferior epigastric rupture causes a midline-confined hematoma.',
    'Use Hesselbach triangle and the inguinal ligament to distinguish direct inguinal, indirect inguinal and femoral hernias, and apply the Pringle maneuver to the lesser omentum.',
  ],
  steps: [
    {
      title: 'Peel the three flat layers to the TAP neurovascular plane',
      text: 'The anterolateral abdominal wall consists of three flat muscular sheets with crisscrossing fibers for strength: external oblique (superficial, fibers running inferomedially like hands in pockets, shown on the right), highlighted internal oblique (middle, fibers running superomedially, exposed on the left) and highlighted transversus abdominis (deepest, horizontal fibers). The thoracoabdominal (T7-T11), subcostal (T12) and ilioinguinal/iliohypogastric (L1) nerves travel in the fascial plane between internal oblique and transversus abdominis.',
      cue: 'Compare the intact right external oblique with the deeper highlighted left internal oblique and transversus abdominis.',
      clinical:
        'A transversus abdominis plane (TAP) block injects local anesthetic between the internal oblique and transversus abdominis under ultrasound guidance to anesthetize the anterior abdominal wall after laparotomy or cesarean delivery.',
      only: abdLayersScene,
      highlight: ['ZA:abd-internal-oblique-l', 'ZA:abd-transversus-abdominis-l'],
      angle: 20,
    },
    {
      title: 'Orient rectus abdominis, linea alba and the arcuate line',
      text: 'The highlighted paired rectus abdominis muscles run vertically from the pubic crest to the xiphoid and 5th-7th costal cartilages, joined at the midline by the highlighted fibrous linea alba (with small pyramidalis muscles tensing it inferiorly). Above the arcuate line (midway between umbilicus and pubis), aponeuroses split to enclose rectus abdominis anteriorly and posteriorly; below the arcuate line, all three aponeuroses pass anterior to rectus abdominis, leaving only transversalis fascia posteriorly.',
      cue: 'Trace the highlighted rectus abdominis muscles flanking the linea alba, and note the inferior epigastric arteries ascending behind their lower thirds.',
      clinical:
        'Rupture of the inferior epigastric artery below the arcuate line produces a rectus sheath hematoma that remains confined to one side by the linea alba and stays palpable when the patient tenses the abdominal wall (positive Fothergill sign), though blood can track posteriorly into the preperitoneal space of Retzius.',
      only: rectusSheathScene,
      highlight: ['ZA:abd-rectus-abdominis-r', 'ZA:abd-rectus-abdominis-l', 'ZA:abd-linea-alba'],
      angle: 0,
    },
    {
      title: 'Anchor the inguinal ligament and femoral canal',
      text: 'The highlighted inguinal ligament is the rolled, thickened inferior edge of the external oblique aponeurosis stretching from the anterior superior iliac spine (ASIS) to the pubic tubercle. It forms the floor of the inguinal canal, which transmits the spermatic cord (including the deferent duct) from the deep inguinal ring (in transversalis fascia) to the superficial inguinal ring (in external oblique aponeurosis). Immediately inferior to the ligament, the external iliac vessels become the femoral artery and vein.',
      cue: 'Trace the highlighted inguinal ligaments above the external iliac vessels continuing into the thigh as the femoral vessels beside the femoral nerve.',
      clinical:
        'Inguinal hernias emerge superior and medial to the pubic tubercle above the inguinal ligament, whereas femoral hernias protrude inferior and lateral to the pubic tubercle through the femoral ring medial to the femoral vein, carrying a high risk of incarceration and strangulation.',
      only: inguinalCanalScene,
      highlight: ['ZA:abd-inguinal-ligament-r', 'ZA:abd-inguinal-ligament-l'],
      focus: ['ZA:abd-inguinal-ligament-r', 'ZA:abd-inguinal-ligament-l', 'FJ3567', 'FJ3466', 'FJ2143', 'FJ2074'],
      angle: 0,
    },
    {
      title: 'Map Hesselbach triangle and the inferior epigastric vessels',
      text: 'Hesselbach (inguinal) triangle is bounded medially by the lateral border of rectus abdominis, superolaterally by the highlighted inferior epigastric vessels and inferiorly by the highlighted inguinal ligament. The deferent duct hooks laterally around the inferior epigastric vessels to enter the deep inguinal ring.',
      cue: 'Rotate slightly behind the lower abdominal wall to trace the highlighted inferior epigastric vessels separating the medial triangle from the lateral deep ring.',
      clinical:
        'Direct inguinal hernias protrude directly through weak transversalis fascia inside Hesselbach triangle, medial to the inferior epigastric vessels (acquired, typically in older men). Indirect inguinal hernias enter the deep ring lateral to the inferior epigastric vessels through a patent processus vaginalis (congenital) and can descend into the scrotum.',
      only: hesselbachScene,
      highlight: ['FJ3604', 'FJ3511', 'ZA:abd-inguinal-ligament-r', 'ZA:abd-inguinal-ligament-l'],
      focus: ['FJ3604', 'FJ3511', 'ZA:abd-inguinal-ligament-r', 'ZA:abd-inguinal-ligament-l'],
      angle: 0,
    },
    {
      title: 'Trace the greater omentum, lesser omentum and mesocolon',
      text: 'Double-layered peritoneal reflections suspend gut organs and carry their vessels. The highlighted greater omentum hangs like a four-layered fatty apron from the greater curvature of the stomach to the transverse colon (carrying gastroepiploic vessels). The highlighted lesser omentum links the lesser curvature and proximal duodenum to the liver, its free right border forming the hepatoduodenal ligament enclosing the portal triad (portal vein, hepatic artery proper, common bile duct). The highlighted transverse mesocolon suspends the transverse colon.',
      cue: 'Compare the broad anterior greater omentum below the stomach with the smaller lesser omentum bridging the stomach and liver.',
      clinical:
        'During hepatic trauma with massive bleeding, the Pringle maneuver compresses the free edge of the lesser omentum (hepatoduodenal ligament) through the epiploic foramen of Winslow to temporarily occlude the hepatic artery proper and portal vein. Persistent bleeding after clamping points to hepatic vein or IVC injury.',
      only: peritoneumScene,
      highlight: ['ZA:abd-greater-omentum', 'ZA:abd-lesser-omentum', 'ZA:abd-mesocolon'],
      angle: 15,
    },
  ],
  questions: [
    {
      prompt:
        'Select the middle flat abdominal wall muscle exposed on the left side, whose deep fascial plane with transversus abdominis carries the thoracoabdominal nerves targeted in a TAP block.',
      only: abdLayersScene,
      focus: ['ZA:abd-internal-oblique-l'],
      correctIds: ['ZA:abd-internal-oblique-l'],
      answer: 'Left internal abdominal oblique',
      angle: 35,
      explanation:
        'Internal oblique sits between external oblique and transversus abdominis. The segmental abdominal wall nerves (T7-L1) course in the plane immediately deep to internal oblique and superficial to transversus abdominis.',
    },
    {
      prompt:
        'Select either vertical midline abdominal wall muscle enclosed by the rectus sheath, where inferior epigastric artery rupture below the arcuate line causes a hematoma bounded medially by the linea alba.',
      only: rectusSheathScene,
      focus: ['ZA:abd-rectus-abdominis-r', 'ZA:abd-rectus-abdominis-l'],
      correctIds: ['ZA:abd-rectus-abdominis-r', 'ZA:abd-rectus-abdominis-l'],
      answer: 'Rectus abdominis',
      angle: 0,
      explanation:
        'Rectus abdominis sits inside the rectus sheath on either side of the linea alba. Below the arcuate line, the posterior sheath disappears, leaving only transversalis fascia behind the muscle and inferior epigastric vessels.',
    },
    {
      prompt:
        'Select the double-layered peritoneal fold linking the lesser curvature of the stomach to the liver, whose free right edge (hepatoduodenal ligament) is compressed during the Pringle maneuver to halt hepatic portal and arterial bleeding.',
      only: peritoneumScene,
      focus: ['ZA:abd-lesser-omentum'],
      correctIds: ['ZA:abd-lesser-omentum'],
      answer: 'Lesser omentum',
      angle: 15,
      explanation:
        'The lesser omentum spans the lesser curvature of the stomach and liver; its free right margin (hepatoduodenal ligament) encloses the portal vein, hepatic artery proper and common bile duct.',
    },
    choice(
      'A 66-year-old man with chronic obstructive pulmonary disease and persistent cough develops a reducible right groin bulge that protrudes through the abdominal wall medial to the inferior epigastric vessels and does not descend into the scrotum. Which diagnosis and mechanism best explain this finding?',
      hesselbachScene,
      0,
      [
        'Direct inguinal hernia due to acquired weakness of transversalis fascia in Hesselbach triangle',
        'Indirect inguinal hernia due to a congenital patent processus vaginalis',
        'Femoral hernia protruding inferior to the inguinal ligament through the femoral ring',
        'Spigelian hernia protruding along the semilunar line lateral to rectus abdominis',
      ],
      0,
      'A hernia protruding medial to the inferior epigastric vessels exits through Hesselbach triangle (bounded by rectus abdominis, inferior epigastric vessels and inguinal ligament) due to acquired transversalis fascia weakness, defining a direct inguinal hernia.',
      ['FJ3604', 'ZA:abd-inguinal-ligament-r', 'ZA:abd-rectus-abdominis-r'],
    ),
    choice(
      'A 58-year-old multiparous woman presents with acute right groin pain and a tender, non-reducible mass located inferior and lateral to the pubic tubercle, below the inguinal ligament and medial to the femoral pulse. Herniation through which opening explains this presentation?',
      inguinalCanalScene,
      0,
      [
        'Deep inguinal ring lateral to the inferior epigastric vessels',
        'Superficial inguinal ring superior and medial to the pubic tubercle',
        'Femoral ring into the femoral canal medial to the femoral vein',
        'Obturator canal beneath the superior pubic ramus',
      ],
      2,
      'A femoral hernia protrudes inferior to the inguinal ligament (inferior and lateral to the pubic tubercle) through the rigid femoral ring medial to the femoral vein, creating a high risk of incarceration and bowel strangulation.',
      ['ZA:abd-inguinal-ligament-r', 'FJ2143', 'FJ2144'],
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · Anterior abdominal wall and inguinal region',
      michigan +
        'sequence-5-gastrointestinal/abdominal-wall-peritoneum-and-intestines/abdominal-wall-peritoneum-and-intestines-written-learning-objectives',
    ),
    reference('Texas Tech · Abdominal wall and inguinal canal', texas + 'schemes/peritoneum_tables.html'),
    reference('NCBI Bookshelf · Anatomy of the inguinal canal', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK470204/'),
  ],
};
