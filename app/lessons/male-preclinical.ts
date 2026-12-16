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
        'A displaced supracondylar humerus fracture (classically from a fall on an outstretched hand in children) can injure or compress the brachial artery—risking Volkmann ischemic contracture of the anterior flexors—and damage the adjacent median nerve.',
      only: [...elbowBones, ...pronatorTeres, ...bp(1487), ...elbowArteries],
      highlight: bp(2271),
      focus: bp(2271),
      angle: -15,
    },
    {
      title: 'Organize the anterior flexor-pronator compartment',
      text: 'Anterior forearm muscles arise largely from the medial epicondyle (common flexor origin) to flex the wrist and digits or pronate the radius across the ulna. Most—including the highlighted pronator teres and distal pronator quadratus plus flexor carpi radialis—are innervated by the median nerve; flexor carpi ulnaris and the ulnar half of flexor digitorum profundus are the key exceptions innervated by the ulnar nerve.',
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
        'Overuse of the wrist extensors—especially extensor carpi radialis brevis—causes lateral epicondylitis ("tennis elbow"). A midshaft humerus fracture injuring the radial nerve paralyzes this entire compartment and produces wrist drop.',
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
      'Lateral epicondylitis ("tennis elbow") reflects tendinopathy at the common extensor origin—most prominently extensor carpi radialis brevis in the radial-nerve-innervated posterior compartment.',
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
        'Entrapment of the left renal vein between the aorta and SMA causes nutcracker syndrome (hematuria and left flank pain). Because the left gonadal vein drains perpendicularly into the left renal vein—whereas the right drains directly into the IVC—elevated left renal venous pressure also explains why varicoceles predominate on the left and why a new left varicocele in an older man warrants evaluation for renal cell carcinoma.',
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
