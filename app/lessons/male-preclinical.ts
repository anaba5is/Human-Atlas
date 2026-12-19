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
      text: 'Anterior forearm muscles arise largely from the medial epicondyle (common flexor origin) to flex the wrist and digits or pronate the radius across the ulna. Most (including the highlighted pronator teres and distal pronator quadratus plus flexor carpi radialis) are innervated by the median nerve; the highlighted flexor carpi ulnaris and the ulnar half of flexor digitorum profundus are the key exceptions innervated by the ulnar nerve.',
      cue: 'Compare the proximal oblique pronator teres with the distal square pronator quadratus bridging radius and ulna.',
      clinical:
        'Repetitive wrist flexion and pronation inflames the common flexor origin at the medial epicondyle ("golfer’s elbow"), while median nerve entrapment between the two heads of pronator teres causes proximal forearm pain and palmar sensory loss.',
      only: [...elbowBones, ...anteriorFlexors],
      highlight: bp(1474, 1516, 1503, 1473, 1518),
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
      recallPrompt: 'Name the muscle whose two heads share an insertion on the radial tuberosity.',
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
      recallPrompt: 'Name the muscle that forms the medial border of the cubital fossa. The median nerve passes between its two heads.',
      answer: 'Right pronator teres',
      angle: 15,
      explanation:
        'Pronator teres forms the medial boundary of the cubital fossa (with brachioradialis laterally). The median nerve passes directly between its humeral and ulnar heads before supplying most anterior forearm flexors.',
    },
    {
      prompt:
        'Select either head of the medial anterior forearm wrist flexor that is innervated by the ulnar nerve rather than the median nerve.',
      only: [...elbowBones, ...anteriorFlexors],
      focus: bp(1473, 1518),
      correctIds: bp(1473, 1518),
      recallPrompt: 'Name the highlighted wrist flexor supplied by the ulnar nerve.',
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
      recallPrompt: 'Name the highlighted muscle that crosses the knee and plantarflexes the ankle through the Achilles tendon.',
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
      recallPrompt: 'Name the endocrine gland at the superomedial pole of each kidney.',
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
const neckSheathNerves = ['ZA:vagus-r', 'ZA:vagus-l'];
const neckArterialBed = [...neckCore, ...commonCarotids, ...inferiorThyroids];
const neckWithStraps = [...neckCore, ...sternohyoids, ...bp(3290)];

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
      title: 'Orient the thyroid gland below the cricoid cartilage',
      text: 'The butterfly-shaped thyroid gland typically spans C5–T1 in the anterior neck. Its narrow midline isthmus typically crosses the second to fourth tracheal rings below the cricoid cartilage, while its right and left lobes hug the anterolateral trachea and lower larynx. Because pretracheal fascia invests both the trachea and thyroid, the gland elevates during swallowing.',
      cue: 'Find the isthmus on the highlighted gland and compare the lateral lobes. The thyroid and trachea come from different references, so use the rings for general orientation.',
      clinical:
        'A midline neck mass that elevates with swallowing or tongue protrusion suggests a thyroglossal duct cyst, a persistent tract along the thyroid’s embryonic descent from the foramen cecum of the tongue.',
      only: neckCore,
      highlight: thyroidGland,
      angle: 0,
    },
    {
      title: 'Locate the cricothyroid membrane for airway access',
      text: 'The median cricothyroid ligament is the thickened central part of the cricothyroid membrane. It spans the interval between the lower border of the thyroid cartilage and the cricoid arch. The thyroid cartilage and thyroid gland are separate structures.',
      cue: 'Find the laryngeal prominence of the thyroid cartilage, drop down to the cricoid arch and inspect the highlighted gap between them.',
      clinical:
        'The membrane is an emergency airway landmark. Blood vessels can cross its anterior surface, and this view does not depict every vessel or determine a safe access site.',
      only: neckCore,
      highlight: bp(2789),
      focus: bp(2808, 2769, 2789),
      angle: 12,
    },
    {
      title: 'Map the carotid sheath laterally and medially',
      text: 'In the lower neck, the carotid sheath contains the common carotid artery, the usually more lateral internal jugular vein and the vagus nerve posteriorly between them. This view shows short vessel segments and longer fitted vagus nerves. The sheath and carotid bifurcations are not shown.',
      cue: 'Compare each highlighted vein with the nearby artery. Rotate to inspect the two vagus nerves. The surfaces are aligned from different references, so their exact spacing is approximate.',
      clinical:
        'The jugular vein can overlap the carotid artery. The degree of overlap varies with head position, so this model cannot predict the vessel relationship in a patient.',
      only: [...neckCarotidSheath, ...neckSheathNerves],
      highlight: internalJugulars,
      focus: [...thyroidGland, ...commonCarotids, ...internalJugulars, ...bp(2808, 2769)],
      angle: 15,
    },
    {
      title: 'Trace the inferior thyroid arteries and infer the nerve at risk',
      text: 'The thyroid has a rich dual arterial supply: the superior thyroid artery (from the external carotid) approaches the upper pole alongside the external branch of the superior laryngeal nerve, while the highlighted inferior thyroid artery (from the thyrocervical trunk of the subclavian) arches behind the common carotid to reach the posterior inferior pole.',
      cue: 'Rotate posteriorly to follow both highlighted inferior thyroid arteries curving medially behind the common carotid arteries toward the lower thyroid poles.',
      clinical:
        'The recurrent laryngeal nerve may pass in front of, behind or between branches of the inferior thyroid artery. Injury may affect the voice. Disruption of the parathyroid blood supply can cause hypocalcemia. The two nerve courses are estimates. Parathyroid glands are omitted.',
      only: [...neckArterialBed, 'FIT:recurrent-laryngeal-l', 'FIT:recurrent-laryngeal-r'],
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
        'Select the bilobed endocrine gland whose midline isthmus usually crosses the second to fourth tracheal rings below the cricoid cartilage.',
      only: neckCore,
      focus: [...thyroidGland, ...bp(2808, 2769)],
      correctIds: thyroidGland,
      answer: 'Thyroid gland',
      angle: 15,
      explanation:
        'The thyroid gland wraps around the anterolateral trachea from C5 to T1, with its isthmus typically crossing tracheal rings 2–4 below the cricoid cartilage.',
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
      recallPrompt: 'Name the vein that runs lateral to the common carotid artery in each carotid sheath.',
      answer: 'Internal jugular vein',
      angle: -15,
      explanation:
        'The internal jugular vein usually lies lateral or anterolateral to the common carotid artery in the lower neck. Their positions can overlap.',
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
      'The recurrent laryngeal nerve is at risk where it crosses the inferior thyroid artery or its branches. It supplies the intrinsic laryngeal muscles except cricothyroid.',
      [...thyroidGland, ...inferiorThyroids, ...bp(2541)],
    ),
    choice(
      'Thirty-six hours after total thyroidectomy, a patient develops perioral tingling, carpopedal spasm during blood pressure cuff inflation (Trousseau sign) and a prolonged QT interval. Inadvertent devascularization of which structures on the posterior thyroid capsule accounts for these findings?',
      neckArterialBed,
      165,
      ['Carotid bodies', 'Cervical sympathetic chain', 'Parathyroid glands', 'Submandibular glands'],
      2,
      'The parathyroid glands, usually four, lie along the posterior surface of the thyroid lobes and depend primarily on the inferior thyroid arteries; surgical trauma or devascularization causes acute hypoparathyroidism and hypocalcemia.',
      [...thyroidGland, ...inferiorThyroids, ...bp(2541)],
    ),
  ],
  sources: [
    reference('Recurrent laryngeal nerve variations during thyroidectomy', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10645854/'),
    reference('Ultrasound study of jugular and carotid overlap', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7047683/'),
    reference('Cadaver study of vessels crossing the cricothyroid membrane', 'https://pubmed.ncbi.nlm.nih.gov/3729102/'),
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
        'Select either bronchopulmonary segment of the lobe bounded by the horizontal and oblique fissures.',
      only: [...maleRightLung, ...maleSternum],
      correctIds: maleRightMiddle,
      recallPrompt: 'Which lobe contains both highlighted segments between the horizontal and oblique fissures?',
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
      recallPrompt: 'Name the tongue-like projection along the cardiac notch formed by the highlighted segments.',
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
  'ZA:nerve-ain-r',
  'ZA:nerve-digital-thumb-r',
  'ZA:nerve-digital-index-r',
  'ZA:nerve-digital-middle-r',
  'ZA:nerve-digital-ring-r',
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
      only: [...armForearmBones, 'ZA:nerve-musculocutaneous-r', 'ZA:nerve-median-r', 'ZA:nerve-ain-r'],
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
        'Posterior hip dislocation or an intramuscular injection placed into the inferomedial gluteal quadrant can injure the sciatic nerve, causing hamstring weakness and weakness or paralysis below the knee. The position of the nerve relative to piriformis can vary.',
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
      text: 'The sciatic nerve typically divides into the tibial and common fibular nerves near the apex of the popliteal fossa. The common fibular nerve wraps around the neck of the highlighted fibula before splitting into the deep fibular nerve (anterior dorsiflexors, first dorsal web space) and the superficial fibular nerve (lateral evertors, dorsum of foot).',
      cue: 'Follow the common fibular nerve curving laterally below the knee into its anterior deep and lateral superficial branches.',
      clinical:
        'A fibular neck fracture, knee trauma or tight below-knee cast compresses the common fibular nerve, paralyzing dorsiflexion and eversion to produce foot drop and a high-stepping (steppage) gait.',
      only: [...legContextBones, ...legNerves],
      highlight: [
        'ZA:nerve-common-fibular-r',
        'ZA:nerve-deep-fibular-r',
        'ZA:nerve-superficial-fibular-r',
        ...bp(3366),
      ],
      focus: ['ZA:nerve-common-fibular-r', ...bp(3366)],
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
      recallPrompt: 'Name the paired vertical muscle on either side of the linea alba.',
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

// 9. Brainstem, skull base and cranial nerves (Z-Anatomy Cranial Nerves + BodyParts3D Male)
const cnMidbrain = bp(1770, 1817);
const cnPons = bp(1775, 1822);
const cnMedulla = bp(1769, 1831);
const cnBrainstem = [...cnMidbrain, ...cnPons, ...cnMedulla];
const cnOpticOculomotor = [...bp(1819, 1772, 1344, 1372), 'BP43:FJ3968', 'BP43:FJ4033'];
const cnSkullBase = bp(3394, 3386, 3309);

export const cranialNervesBrainstem: Practical = {
  id: 'cranial-nerves-brainstem',
  title: 'Brainstem, skull base and cranial nerves',
  region: 'Head and neck',
  minutes: 10,
  sex: 'male',
  summary:
    'Trace cranial nerves from the midbrain, pons and medulla through skull base foramina and localize trigeminal, facial, jugular foramen and hypoglossal lesions.',
  objectives: [
    'Map cranial nerve exits from the midbrain (CN III), pons (CN V), pontomedullary junction (CN VI-VIII) and medulla (CN IX-XII).',
    'Distinguish trigeminal sensory divisions (V1-V3) and lower versus upper motor neuron facial nerve (CN VII) weakness.',
    'Localize jugular foramen syndrome (CN IX, X, XI) and hypoglossal palsy (CN XII) from skull base anatomy and cranial nerve exam findings.',
  ],
  steps: [
    {
      title: 'Orient the brainstem levels and optic-oculomotor exit',
      text: 'Cranial nerves attach along a predictable vertical axis. The optic nerves (CN II) enter the cranial cavity through the optic canals of the sphenoid bone. Below the forebrain, the highlighted midbrain gives rise to CN III (oculomotor, emerging anteriorly in the interpeduncular fossa toward the superior orbital fissure) and CN IV (trochlear, the only cranial nerve exiting dorsally).',
      cue: 'Trace the paired optic nerves above the sphenoid bone and follow the highlighted midbrain down to the pons and medulla.',
      clinical:
        'Uncal herniation or a posterior communicating artery aneurysm compresses CN III as it leaves the midbrain, producing a "down and out" eye with ptosis and a dilated, unreactive pupil.',
      only: [...cnBrainstem, ...cnOpticOculomotor, ...bp(3394)],
      highlight: cnMidbrain,
      focus: [...cnBrainstem, ...cnOpticOculomotor],
      angle: -25,
    },
    {
      title: 'Trace the trigeminal nerve (CN V) across the pons and sphenoid',
      text: 'The highlighted trigeminal nerve (CN V) emerges from the lateral aspect of the highlighted pons as a large sensory root and smaller motor root. After forming the trigeminal ganglion in Meckel cave, it divides across the sphenoid bone into ophthalmic (V1, superior orbital fissure), maxillary (V2, foramen rotundum) and mandibular (V3, foramen ovale, carrying motor fibers to the muscles of mastication along the mandible).',
      cue: 'Follow the highlighted right trigeminal nerve forward from the lateral pons across the sphenoid bone toward the orbit, maxilla and mandible.',
      clinical:
        'Trigeminal neuralgia causes brief, electric-shock facial pain along V2 or V3, commonly from vascular compression at the pontine root entry zone. The corneal blink reflex relies on V1 (nasociliary branch) as its afferent limb and CN VII as its efferent limb.',
      only: [...cnBrainstem, ...bp(3394, 3289), 'ZA:nerve-trigeminal-r'],
      highlight: ['ZA:nerve-trigeminal-r', ...cnPons],
      focus: [...cnPons, ...bp(3394), 'ZA:nerve-trigeminal-r'],
      angle: -45,
    },
    {
      title: 'Follow the facial nerve (CN VII) through the temporal bone',
      text: 'Emerging at the pontomedullary junction between CN VI and CN VIII, the highlighted facial nerve (CN VII) enters the internal acoustic meatus of the highlighted temporal bone. Inside the facial canal it gives off the greater petrosal nerve (lacrimation), nerve to stapedius (sound dampening) and chorda tympani (anterior two-thirds tongue taste) before exiting the stylomastoid foramen to supply the muscles of facial expression.',
      cue: 'Rotate laterally to trace the highlighted right facial nerve passing through the temporal bone and branching across the face.',
      clinical:
        'A lower motor neuron (LMN) facial nerve lesion such as Bell palsy paralyzes both the upper and lower ipsilateral face (inability to wrinkle the forehead or close the eye). An upper motor neuron (UMN) cortical stroke spares the forehead because the upper facial nucleus receives bilateral corticobulbar input.',
      only: [...cnBrainstem, ...bp(3386, 3289), 'ZA:nerve-facial-r', 'ZA:nerve-trigeminal-r', 'BP43:FJ3891', 'BP43:FJ3894'],
      highlight: ['ZA:nerve-facial-r', ...bp(3386)],
      focus: [...cnPons, ...bp(3386), 'ZA:nerve-facial-r'],
      angle: -70,
    },
    {
      title: 'Map the jugular foramen nerves (CN IX, X and XI)',
      text: 'CN IX and X emerge from the lateral medulla. The spinal root of CN XI arises in the upper cervical cord and enters the skull through the foramen magnum. All three nerves leave through the jugular foramen between the temporal and occipital bones. The cervical spinal rootlets are not individually shown.',
      cue: 'Rotate posterolaterally and find the three highlighted nerve paths near the right jugular foramen. Contrast this shared exit with the separate hypoglossal canal in the next step.',
      clinical:
        'A glomus jugulare tumor or skull base fracture causing jugular foramen syndrome impairs CN IX, X and XI simultaneously: absent gag reflex, hoarseness, deviation of the uvula away from the side of the lesion (toward the intact palate), and ipsilateral shoulder droop with weak head rotation to the contralateral side.',
      only: [
        ...cnBrainstem,
        ...bp(3309, 3386),
        'ZA:nerve-glossopharyngeal-r',
        'ZA:vagus-r',
        'ZA:nerve-accessory-r',
      ],
      highlight: ['ZA:nerve-glossopharyngeal-r', 'ZA:vagus-r', 'ZA:nerve-accessory-r', ...cnMedulla],
      focus: [...cnBrainstem, ...bp(3309, 3386)],
      angle: -125,
    },
    {
      title: 'Trace the hypoglossal nerve (CN XII) from the anterior medulla',
      text: 'The highlighted hypoglossal nerve (CN XII) arises anteriorly from the preolivary sulcus of the medulla, exits the posterior cranial fossa through the hypoglossal canal of the highlighted occipital bone, and sweeps forward beneath the mandible to innervate all intrinsic and extrinsic muscles of the tongue except palatoglossus (CN X).',
      cue: 'Follow the highlighted right hypoglossal nerve leaving the occipital bone and curving anteriorly beneath the mandible.',
      clinical:
        'Because genioglossus protrudes the tongue forward and slightly toward the opposite side, a lower motor neuron lesion of CN XII (as in medial medullary syndrome or carotid endarterectomy injury) causes the protruded tongue to deviate toward the side of the lesion with ipsilateral atrophy and fasciculations.',
      only: [...cnBrainstem, ...bp(3309, 3289), 'ZA:nerve-hypoglossal-r', 'ZA:nerve-glossopharyngeal-r'],
      highlight: ['ZA:nerve-hypoglossal-r', ...bp(3309)],
      focus: [...cnMedulla, ...bp(3309, 3289), 'ZA:nerve-hypoglossal-r'],
      angle: -50,
    },
  ],
  questions: [
    {
      prompt:
        'Select either half of the brainstem segment from whose lateral surface the trigeminal nerve (CN V) emerges and whose inferior border gives rise to CN VI, VII and VIII.',
      only: [...cnBrainstem, ...cnOpticOculomotor, 'ZA:nerve-trigeminal-r'],
      focus: cnBrainstem,
      correctIds: cnPons,
      recallPrompt: 'Name the brainstem region from whose lateral surface the trigeminal nerve emerges.',
      answer: 'Pons',
      angle: -25,
      explanation:
        'The pons sits between the midbrain and medulla; CN V emerges from its lateral aspect, while CN VI, VII and VIII exit along the pontomedullary junction.',
    },
    {
      prompt:
        'Select the skull base bone housing the internal acoustic meatus, facial canal and stylomastoid foramen traversed by the facial nerve (CN VII).',
      only: [...cnBrainstem, ...cnSkullBase, 'ZA:nerve-facial-r'],
      focus: [...cnBrainstem, ...cnSkullBase],
      correctIds: bp(3386),
      answer: 'Right temporal bone',
      angle: -85,
      explanation:
        'The petrous part of the temporal bone encloses the internal acoustic meatus and facial canal; fractures of the temporal bone frequently injure CN VII and CN VIII.',
    },
    {
      prompt:
        'Select the posterior skull base bone that forms the posterior margin of the jugular foramen (CN IX, X, XI) and contains the hypoglossal canal (CN XII).',
      only: [...cnBrainstem, ...cnSkullBase, 'ZA:nerve-hypoglossal-r', 'ZA:nerve-glossopharyngeal-r'],
      focus: [...cnBrainstem, ...cnSkullBase],
      correctIds: bp(3309),
      answer: 'Occipital bone',
      angle: -135,
      explanation:
        'The occipital bone borders the jugular foramen posteriorly and contains the paired hypoglossal canals flanking the foramen magnum for CN XII.',
    },
    choice(
      'A 34-year-old woman wakes up unable to close her right eye, raise her right eyebrow or smile on the right side, with hyperacusis and lost taste on the anterior two-thirds of the right tongue. Touching the right cornea fails to elicit a right blink, though the left eye blinks normally. Which lesion best explains these findings?',
      [...cnBrainstem, ...bp(3386, 3289), 'ZA:nerve-facial-r', 'ZA:nerve-trigeminal-r', 'BP43:FJ3891', 'BP43:FJ3894'],
      -70,
      [
        'Right lower motor neuron facial nerve (CN VII) lesion proximal to the nerve to stapedius and chorda tympani',
        'Left upper motor neuron corticobulbar stroke sparing the forehead',
        'Right ophthalmic trigeminal (CN V1) afferent lesion',
        'Right hypoglossal nerve (CN XII) lesion in the hypoglossal canal',
      ],
      0,
      'Paralysis of both upper and lower ipsilateral face identifies a lower motor neuron CN VII lesion (Bell palsy). Preserved consensual blinking of the left eye proves the right CN V1 afferent limb is intact, while hyperacusis and taste loss localize the injury inside the temporal bone proximal to the stapedius and chorda tympani branches.',
      [...cnPons, ...bp(3386), 'ZA:nerve-facial-r'],
    ),
    choice(
      'A 58-year-old man with a right skull base tumor develops hoarseness, an absent right gag reflex, uvular deviation to the left on phonation and right shoulder droop, while his protruded tongue remains strictly midline. Compression of which cranial nerves in the jugular foramen accounts for this syndrome?',
      [
        ...cnBrainstem,
        ...bp(3309, 3386),
        'ZA:nerve-glossopharyngeal-r',
        'ZA:vagus-r',
        'ZA:nerve-accessory-r',
      ],
      -125,
      ['CN V, VII and VIII', 'CN IX, X and XI', 'CN X, XI and XII', 'CN III, IV and VI'],
      1,
      'The jugular foramen transmits CN IX (afferent gag), CN X (efferent gag, vocal folds, palate elevation so the uvula deviates away from the lesion) and CN XI (trapezius and sternocleidomastoid). CN XII exits separately through the hypoglossal canal, so tongue protrusion stays midline.',
      [...cnBrainstem, ...bp(3309, 3386)],
    ),
  ],
  sources: [
    reference(
      'Michigan Medicine · Cranial nerves and skull base',
      michigan + 'sequence-7-neuroanatomy/cranial-nerves/cranial-nerves-written-learning-objectives',
    ),
    reference('NCBI Bookshelf · Foramen magnum and accessory nerve', 'https://www.ncbi.nlm.nih.gov/books/NBK526041/'),
    reference('Texas Tech · Cranial nerve summary table', texas + 'anatomytables/cranial_nerves.html'),
    reference('NCBI Bookshelf · Neuroanatomy of the cranial nerves', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK534828/'),
  ],
};

// 10. Pleural spaces, pericardium and cardiac septum (Z-Anatomy + Fitted Male Meshes + BodyParts3D)
const thoraxSternum = bp(3290, 3178, 3153);
const thoraxRightRibs = bp(3334, 3336, 3338, 3340, 3342, 3344, 3346, 3347, 3348, 3330);
const thoraxDiaphragm = bp(3131);
const thoraxChambers = bp(2422, 2423, 2424, 2425);
const thoraxPleuraScene = [
  'ZA:pleura',
  'FIT:visceral-pleura-r',
  'FIT:visceral-pleura-l',
  ...thoraxSternum,
  ...thoraxDiaphragm,
];
const thoraxVisceralScene = [
  ...thoraxRightRibs,
  'FIT:visceral-pleura-r',
  'FIT:visceral-pleura-l',
  'FIT:fibrous-pericardium',
  ...thoraxSternum,
  ...thoraxDiaphragm,
];
const thoraxCostalScene = [
  'FIT:visceral-pleura-r',
  'ZA:intercostal-nerves-r',
  'ZA:sympathetic-trunk-r',
  ...thoraxRightRibs,
  ...thoraxDiaphragm,
];
const thoraxPericardiumScene = [
  'FIT:fibrous-pericardium',
  'FIT:visceral-pleura-r',
  'FIT:visceral-pleura-l',
  ...thoraxDiaphragm,
  ...thoraxSternum,
  'ZA:vagus-r',
];
const thoraxSeptumScene = ['FIT:interventricular-septum', ...thoraxChambers];

export const pericardiumPleuralSpaces: Practical = {
  id: 'pericardium-pleural-spaces',
  title: 'Pleural spaces, pericardium and cardiac septum',
  region: 'Thorax',
  minutes: 10,
  sex: 'male',
  summary:
    'Separate parietal and visceral pleura for pneumothorax and thoracentesis mechanics, wrap the heart in its inelastic fibrous pericardium and inspect the interventricular septum.',
  objectives: [
    'Distinguish somatic pain-sensitive parietal pleura from visceral pleura and explain how air in the pleural cavity causes lung collapse.',
    'Relate the main intercostal neurovascular bundle to the costal groove and explain why rib position alone cannot establish a safe pleural access site.',
    'Relate the non-compliant fibrous pericardium to cardiac tamponade (Beck triad) and distinguish membranous from muscular ventricular septal defects.',
  ],
  steps: [
    {
      title: 'Separate parietal pleura from visceral pleura',
      text: 'Each lung occupies a closed serous sac. The highlighted outer parietal pleura lines the ribs, diaphragm and mediastinum and receives somatic pain innervation from the intercostal and phrenic nerves. Inside it, the visceral pleura adheres tightly to the lung surface and dips into the fissures, receiving only autonomic innervation (insensitive to sharp pain). A thin serous film in the potential pleural space couples the lung to the chest wall.',
      cue: 'Inspect the highlighted parietal pleura draping over both lungs and curving down toward the diaphragm.',
      clinical:
        'In a pneumothorax, air enters the potential pleural cavity between parietal and visceral pleura, breaking surface tension so the elastic lung recoils inward toward the hilum. A tension pneumothorax acts as a one-way valve that compresses the venae cavae and shifts the mediastinum to the contralateral side.',
      only: thoraxPleuraScene,
      highlight: ['ZA:pleura'],
      angle: 15,
    },
    {
      title: 'Use the visceral pleura to infer the costodiaphragmatic recess',
      text: 'The highlighted visceral pleurae follow the lungs. During quiet breathing, the lower lung border typically lies near ribs 6, 8 and 10 at the midclavicular, midaxillary and posterior lines respectively. The parietal pleura extends farther inferiorly, creating the costodiaphragmatic recess. The model shows fitted surfaces without a separate mesh for this potential space.',
      cue: 'Use the right ribs to orient the lower lung margin. Compare the margin with the diaphragm and predict where fluid could collect.',
      clinical:
        'Pleural fluid can collect in the dependent recess and blunt the costophrenic angle on an upright chest radiograph. Ultrasound shows how fluid, lung and diaphragm relate in an individual patient.',
      only: thoraxVisceralScene,
      highlight: ['FIT:visceral-pleura-r', 'FIT:visceral-pleura-l'],
      angle: -20,
    },
    {
      title: 'Locate the main intercostal bundle relative to a rib',
      text: 'Between each pair of ribs, the intercostal vein, artery and highlighted intercostal nerve (ordered VAN from superior to inferior) run sheltered inside the costal groove along the inferior border of the upper rib, between the internal and innermost intercostal muscles. Posteriorly along the vertebral bodies, the sympathetic trunk gives off rami communicantes and thoracic splanchnic nerves.',
      cue: 'Rotate laterally to trace the highlighted intercostal nerves running beneath each rib above the highlighted diaphragm.',
      clinical:
        'The costal groove protects the main bundle, but collateral vessels may lie outside it. Ultrasound is used to identify a suitable fluid pocket and nearby structures before pleural fluid procedures.',
      only: thoraxCostalScene,
      highlight: ['ZA:intercostal-nerves-r', ...thoraxDiaphragm],
      focus: ['ZA:intercostal-nerves-r', ...thoraxRightRibs, ...thoraxDiaphragm],
      angle: -65,
    },
    {
      title: 'Enclose the heart in the inelastic fibrous pericardium',
      text: 'Occupying the middle mediastinum between the two pleural sacs, the highlighted tough fibrous pericardium fuses inferiorly with the central tendon of the diaphragm and blends superiorly with the great vessel adventitia. Internally it is lined by the parietal layer of serous pericardium, which reflects onto the heart as epicardium (visceral serous pericardium), leaving the pericardial cavity between them. The phrenic nerves descend along its lateral flanks while the vagus nerves pass posteriorly behind the lung roots.',
      cue: 'Find the highlighted fibrous pericardium between the two pleural surfaces. The sac is reconstructed from the heart contour. Compare the estimated phrenic courses against the sac. Individual serous layers are omitted.',
      clinical:
        'Because the fibrous pericardium is dense and non-compliant, rapid accumulation of blood or fluid in the pericardial cavity compresses all four chambers (cardiac tamponade), impairing diastolic filling and producing Beck triad: hypotension, distended neck veins (elevated JVP) and muffled heart sounds, along with pulsus paradoxus.',
      only: [...thoraxPericardiumScene, 'FIT:phrenic-l', 'FIT:phrenic-r'],
      highlight: ['FIT:fibrous-pericardium'],
      focus: ['FIT:fibrous-pericardium', ...thoraxSternum, ...thoraxDiaphragm],
      angle: 15,
    },
    {
      title: 'Inspect the interventricular septum between the ventricles',
      text: 'Stripping away the pericardium and outer ventricular wall exposes the highlighted interventricular septum separating the right and left ventricular cavities. Its thick inferior muscular portion forms the bulk of the partition, while its thin superior membranous portion sits just below the aortic valve and houses the penetrating atrioventricular bundle (bundle of His) before it divides into right and left bundle branches.',
      cue: 'Rotate to find the fitted septum between the two ventricular casts. The muscular and membranous portions are not separately selectable.',
      clinical:
        'Ventricular septal defect (VSD) is the most common congenital heart anomaly, occurring most often in the thin membranous septum and producing a harsh holosystolic murmur at the left lower sternal border. Left-to-right shunting increases pulmonary blood flow and, if uncorrected, can drive pulmonary hypertension and shunt reversal (Eisenmenger syndrome).',
      only: thoraxSeptumScene,
      highlight: ['FIT:interventricular-septum'],
      focus: thoraxSeptumScene,
      angle: -25,
    },
  ],
  questions: [
    {
      prompt:
        'Select the outer somatic pain-sensitive serous membrane lining the thoracic wall and diaphragm that forms the external boundary of the pleural cavity.',
      only: thoraxPleuraScene,
      focus: ['ZA:pleura', ...thoraxDiaphragm],
      correctIds: ['ZA:pleura'],
      answer: 'Parietal pleura',
      angle: 15,
      explanation:
        'The parietal pleura lines the rib cage, diaphragm and mediastinum and receives somatic sensory fibers from the intercostal and phrenic nerves; sharp pleuritic chest pain originates from this layer.',
    },
    {
      prompt:
        'Select the tough, inelastic connective-tissue sac in the middle mediastinum whose inability to expand rapidly drives cardiac tamponade when pericardial fluid accumulates.',
      only: ['FIT:fibrous-pericardium', 'FIT:visceral-pleura-r', 'FIT:visceral-pleura-l', ...thoraxDiaphragm],
      focus: ['FIT:fibrous-pericardium'],
      correctIds: ['FIT:fibrous-pericardium'],
      answer: 'Fibrous pericardium',
      angle: 10,
      explanation:
        'The fibrous pericardium fuses with the central tendon of the diaphragm and resists acute stretching, so rapid bleeding or effusion into the pericardial cavity compresses all cardiac chambers.',
    },
    {
      prompt:
        'With the right ventricular cast removed, select the muscular and membranous partition separating the two ventricles, whose thin superior membranous part is the most common site of a congenital VSD.',
      only: ['FIT:interventricular-septum', ...bp(2422, 2424, 2425)],
      focus: ['FIT:interventricular-septum', ...bp(2422, 2424, 2425)],
      correctIds: ['FIT:interventricular-septum'],
      answer: 'Interventricular septum',
      angle: -25,
      explanation:
        'The interventricular septum divides the right and left ventricles; its thin superior membranous segment lies directly below the aortic valve and is the classic site of membranous VSDs.',
    },
    choice(
      'In a patient with a right pleural effusion, ultrasound identifies fluid at the eighth intercostal space. Which landmark lies farther from the main intercostal neurovascular bundle while remaining in that space?',
      thoraxCostalScene,
      -65,
      [
        'Immediately inferior to the lower border of the 8th rib',
        'Immediately superior to the upper border of the 9th rib',
        'Directly through the costal groove along the 8th rib',
        'Below the 11th rib along the midaxillary line',
      ],
      1,
      'The main intercostal bundle follows the inferior border of rib 8. The superior border of rib 9 lies across the same space, farther from that bundle. Collateral vessels and the position of the diaphragm still matter.',
      ['ZA:intercostal-nerves-r', ...thoraxRightRibs, ...thoraxDiaphragm],
    ),
    choice(
      'After a stab wound to the anterior chest, a 29-year-old man develops hypotension (BP 78/54 mm Hg), distended jugular veins, muffled heart sounds and a 16 mm Hg drop in systolic blood pressure on inspiration (pulsus paradoxus). Rapid blood accumulation inside which compartment is restricting ventricular filling?',
      thoraxPericardiumScene,
      15,
      [
        'Pericardial cavity between the parietal and visceral layers of serous pericardium',
        'Right pleural cavity between costal and visceral pleura',
        'Posterior mediastinum behind the pericardial sac',
        'Costodiaphragmatic recess above the right hemidiaphragm',
      ],
      0,
      'Acute hemopericardium fills the pericardial cavity faster than the dense, non-compliant fibrous pericardium can stretch, equalizing diastolic pressures across all four chambers and producing Beck triad and pulsus paradoxus.',
      ['FIT:fibrous-pericardium', ...thoraxSternum, ...thoraxDiaphragm],
    ),
  ],
  sources: [
    reference('British Thoracic Society · Clinical statement on pleural procedures', 'https://thorax.bmj.com/content/78/Suppl_3/s43'),
    reference('Texas Tech · Thoracic wall, pleura and pericardium', texas + 'cardiovascular_system/thorax_wall_ans.html'),
    reference('OpenStax · Body cavities and serous membranes', openstax + '1-6-anatomical-terminology'),
    reference('NCBI Bookshelf · Anatomy of the pericardium', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK482256/'),
  ],
};

// 11. Back muscles, suboccipital pivot and lumbar levels (BodyParts3D Male + Z-Anatomy nerves)
const backCervical = bp(3176, 3177, 3161, 3164, 3167, 3170, 3172);
const backThoracic = bp(3158, 3160, 3163, 3166, 3169, 3171, 3173, 3174, 3175, 3154, 3155, 3156);
const backLumbar = bp(3157, 3159, 3162, 3165, 3168);
const backLumbarDiscs = bp(3210, 3211, 3212, 3214, 3215, 3216, 3217);
const backRightTrapezius = bp(1521, 1554, 1520);
const backExtrinsicMuscles = [...backRightTrapezius, ...bp(1536, 1537, 1532)];
const backExtrinsicScene = [
  ...backExtrinsicMuscles,
  'ZA:nerve-accessory-r',
  ...bp(3384, 3362, 3309),
  ...backCervical,
  ...backThoracic,
];
const backRightErectorSpinae = bp(1527, 1528, 1535, 1544);
const backIntrinsicMuscles = [...backRightErectorSpinae, ...bp(1526, 1534, 1533, 1545, 1538)];
const backIntrinsicScene = [
  ...backIntrinsicMuscles,
  ...backCervical,
  ...backThoracic,
  ...backLumbar,
  ...bp(3393, 3152),
];
const backSuboccipitalMuscles = bp(1589, 1590, 1585, 1584, 1567, 1568, 1564, 1563);
const backSuboccipitalScene = [
  ...bp(3309, 3176, 3177, 3161, 3164),
  ...backSuboccipitalMuscles,
  'FJ1725',
  'FJ1725M',
];
const backLumbarPunctureScene = [
  ...bp(3155, 3156),
  ...backLumbar,
  ...backLumbarDiscs,
  ...bp(3393, 3152, 3288),
];
const backDiscHerniationScene = [
  ...backLumbar,
  ...bp(3212, 3214, 3215, 3216, 3217),
  ...bp(3393, 3152, 3288),
  'ZA:nerve-sciatic-r',
  'ZA:nerve-sciatic-l',
];

export const backMusclesSpinalCord: Practical = {
  id: 'back-muscles-spinal-cord',
  title: 'Back muscles, suboccipital pivot and lumbar levels',
  region: 'Back',
  minutes: 10,
  sex: 'male',
  summary:
    'Separate ventral-ramus extrinsic back muscles from dorsal-ramus intrinsic extensors, trace the atlanto-axial pivot and vertebral artery, and relate lumbar landmarks to lumbar puncture and disc herniation levels.',
  objectives: [
    'Distinguish extrinsic back muscles supplied by CN XI or ventral rami from true intrinsic back muscles supplied by dorsal rami.',
    'Relate the atlas (C1), axis (C2) dens and suboccipital triangle to head rotation and the vertebral artery course.',
    'Use vertebral landmarks to estimate the usual conus level and predict which nerve root a lumbar disc herniation may affect.',
  ],
  steps: [
    {
      title: 'Separate extrinsic back muscles by nerve supply',
      text: 'Superficial extrinsic back muscles move the pectoral girdle and upper limb, so they receive CN XI or ventral rami of spinal nerves despite lying on the dorsum of the trunk. The highlighted right trapezius elevates, retracts and rotates the scapula under control of the highlighted spinal accessory nerve (CN XI). Deep to it, rhomboid major, rhomboid minor and levator scapulae receive the dorsal scapular nerve (C5); latissimus dorsi (omitted from this mesh set) receives the thoracodorsal nerve (C6-C8).',
      cue: 'Trace the highlighted descending, transverse and ascending parts of trapezius from the occiput and spine to the scapula alongside CN XI.',
      clinical:
        'Injury to CN XI in the posterior cervical triangle (such as during lymph node biopsy or radical neck dissection) causes shoulder droop, weak shoulder shrug and inability to abduct the arm fully above 90 degrees.',
      only: backExtrinsicScene,
      highlight: [...backRightTrapezius, 'ZA:nerve-accessory-r'],
      focus: [...backRightTrapezius, 'ZA:nerve-accessory-r', ...bp(3384)],
      angle: 165,
    },
    {
      title: 'Isolate the intrinsic back muscles',
      text: 'Stripping away the extrinsic layer exposes the true intrinsic (deep) back muscles, which develop in situ to maintain posture and extend the spine and are innervated exclusively by dorsal rami of spinal nerves. From lateral to medial, the highlighted erector spinae comprises iliocostalis, longissimus and spinalis. Superiorly, splenius capitis and semispinalis capitis extend and rotate the head and neck.',
      cue: 'Follow the highlighted erector spinae columns upward from the sacrum and iliac crest alongside the thoracic and lumbar spinous processes.',
      clinical:
        'Because dorsal rami supply both the intrinsic back muscles and the overlying midline skin, paraspinal muscle spasm and facet-joint pain localize close to the vertebral column without following a limb myotome.',
      only: backIntrinsicScene,
      highlight: backRightErectorSpinae,
      focus: [...backRightErectorSpinae, ...backThoracic, ...backLumbar],
      angle: 165,
    },
    {
      title: 'Inspect the cervical pivot and suboccipital triangle',
      text: 'Beneath the occiput, the ring-shaped atlas (C1) pivots around the odontoid process (dens) of the axis (C2) to generate most axial head rotation, stabilized against the anterior arch of C1 by the transverse ligament. Deep to semispinalis capitis, the suboccipital triangle (bounded by rectus capitis posterior major, obliquus capitis superior and obliquus capitis inferior) frames the highlighted vertebral artery as it loops over the posterior arch of C1 before piercing the dura to enter the foramen magnum.',
      cue: 'Zoom into the posterior arch of C1 to see the highlighted vertebral arteries curving medially above the suboccipital muscles.',
      clinical:
        'Rheumatoid arthritis pannus or high-energy cervical trauma can weaken the transverse ligament or fracture the dens, risking atlanto-axial subluxation and lethal compression of the cervicomedullary junction.',
      only: backSuboccipitalScene,
      highlight: [...bp(3176, 3177), 'FJ1725', 'FJ1725M'],
      focus: [...bp(3176, 3177), 'FJ1725', 'FJ1725M', ...bp(1589, 1585, 1584)],
      angle: 165,
    },
    {
      title: 'Estimate the conus level using lumbar landmarks',
      text: 'The adult spinal cord usually ends near L1–L2, while the dural sac extends to approximately S2. The line between the highest points of the iliac crests is a traditional estimate of the L4 level or L4–L5 interspace. Its level varies. The fitted cord tapers above the displayed lumbar roots. The dural sac and distal sacral roots are omitted.',
      cue: 'Compare the highlighted L1-L2 levels with the highlighted L4 vertebra sitting directly between the tops of the two iliac crests.',
      clinical:
        'A midline lumbar puncture at L3-L4 or L4-L5 traverses skin, subcutaneous tissue, supraspinous ligament, interspinous ligament, ligamentum flavum, epidural space, dura mater and arachnoid mater to sample CSF while avoiding the conus medullaris.',
      only: [...backLumbarPunctureScene, 'ZA:cns-cord-white', 'ZA:cns-cauda-equina'],
      highlight: bp(3157, 3159, 3165),
      focus: [...backLumbar, ...bp(3393, 3152, 3288)],
      angle: 175,
    },
    {
      title: 'Predict nerve root compression from lumbar disc herniation',
      text: 'Lumbar spinal nerves exit below their same-numbered vertebra, so the upper root clears the intervertebral foramen above the disc while the next lower root descends across the posterolateral disc margin. Consequently, a typical posterolateral herniation of the highlighted L4-L5 disc compresses the traversing L5 root, whereas herniation of the highlighted L5-S1 disc compresses the traversing S1 root. Fibers from these levels contribute to the sciatic nerve via the sacral plexus. The traversing roots are not individually modeled.',
      cue: 'Follow the highlighted L4-L5 and L5-S1 intervertebral discs down toward the sacrum and the emerging sciatic nerves.',
      clinical:
        'L5 radiculopathy (from an L4-L5 disc herniation) causes weak dorsiflexion and great toe extension (extensor hallucis longus) with dorsal foot numbness and intact reflexes; S1 radiculopathy (from an L5-S1 disc herniation) causes weak plantarflexion, lateral foot numbness and a diminished Achilles reflex.',
      only: backDiscHerniationScene,
      highlight: [...bp(3216, 3217), 'ZA:nerve-sciatic-r'],
      focus: bp(3162, 3165, 3168, 3215, 3216, 3217, 3393),
      angle: 115,
    },
  ],
  questions: [
    {
      prompt:
        'Select any part of the superficial extrinsic back muscle that shrugs and retracts the scapula and is innervated by the spinal accessory nerve (CN XI).',
      only: backExtrinsicScene,
      focus: [...backRightTrapezius, 'ZA:nerve-accessory-r', ...bp(3384)],
      correctIds: backRightTrapezius,
      recallPrompt: 'Name the highlighted superficial back muscle that elevates and retracts the scapula and receives motor supply from CN XI.',
      answer: 'Right trapezius',
      angle: 165,
      explanation:
        'The descending, transverse and ascending parts of trapezius are innervated by CN XI (spinal accessory nerve); despite its posterior location on the back, it is an extrinsic limb-girdle muscle rather than a dorsal-ramus intrinsic muscle.',
    },
    {
      prompt:
        'With the superficial extrinsic muscles removed, select any thoracic or lumbar column of the deep intrinsic back extensor group supplied by dorsal rami.',
      only: backIntrinsicScene,
      focus: [...backRightErectorSpinae, ...backThoracic, ...backLumbar],
      correctIds: backRightErectorSpinae,
      recallPrompt: 'Name the highlighted intrinsic back extensor group arranged in longitudinal columns alongside the spine.',
      answer: 'Right erector spinae',
      angle: 165,
      explanation:
        'Iliocostalis, longissimus and spinalis form the erector spinae group. As true intrinsic back muscles, they extend and stabilize the vertebral column and receive motor supply strictly from dorsal rami of spinal nerves.',
    },
    {
      prompt:
        'In this reference, select the lumbar vertebra intersected by a horizontal line across the highest points of the iliac crests.',
      only: backLumbarPunctureScene,
      focus: bp(3162, 3165, 3168, 3152, 3288),
      correctIds: bp(3165),
      answer: 'Fourth lumbar vertebra',
      angle: 180,
      explanation:
        'In this model the supracristal line crosses L4. Its position varies among individuals, so it cannot establish an exact interspace on its own.',
    },
    choice(
      'A 26-year-old woman undergoes a diagnostic lumbar puncture at the L4–L5 interspace. Which anatomical relationship normally reduces the risk of direct spinal cord injury at this level?',
      backLumbarPunctureScene,
      175,
      [
        'The spinal cord terminates at the conus medullaris near L1-L2, leaving mobile cauda equina roots below it in the lumbar cistern',
        'The dural sac ends at L2, so the needle enters only the epidural fat space',
        'The subarachnoid space terminates above L4, preventing cerebrospinal fluid leakage',
        'The dorsal root ganglia shield the anterior spinal cord throughout the lumbar canal',
      ],
      0,
      'In adults, the spinal cord ends at the conus medullaris near L1-L2 while the subarachnoid space extends to S2, so a needle inserted at L3-L4 or L4-L5 enters the CSF-filled lumbar cistern among mobile cauda equina nerve roots.',
      [...backLumbar, ...bp(3393, 3152, 3288)],
    ),
    choice(
      'A 45-year-old mover develops acute low back pain radiating down the posterolateral thigh and lateral leg to the dorsum of the foot, with weak great toe extension (extensor hallucis longus) and ankle dorsiflexion but preserved patellar and Achilles reflexes. Posterolateral herniation of which intervertebral disc compresses the traversing nerve root responsible for this deficit?',
      backDiscHerniationScene,
      150,
      [
        'L2-L3 disc compressing the L3 nerve root',
        'L3-L4 disc compressing the L4 nerve root',
        'L4-L5 disc compressing the L5 nerve root',
        'L5-S1 disc compressing the S1 nerve root',
      ],
      2,
      'Because the L4 nerve root exits above the L4-L5 disc, a posterolateral L4-L5 disc herniation compresses the traversing L5 nerve root, producing weak dorsiflexion and great toe extension with dorsal foot numbness while sparing the L4 patellar and S1 Achilles reflexes.',
      [...bp(3162, 3165, 3168, 3215, 3216, 3217, 3393), 'ZA:nerve-sciatic-r'],
    ),
  ],
  sources: [
    reference('Society of Hospital Medicine · Lumbar landmarks and ultrasound', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6817310/'),
    reference('Texas Tech · Deep back and spinal cord', texas + 'schemes/spinalcord_tables.html'),
    reference('OpenStax · Vertebral column and spinal cord', openstax + '7-3-the-vertebral-column'),
    reference('NCBI Bookshelf · Anatomy of the back and erector spinae', 'https://www.ncbi.nlm.nih.gov/sites/books/NBK539746/'),
  ],
};
