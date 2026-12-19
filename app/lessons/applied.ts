import type { Practical } from "../practicals.ts";
import { BLOCKS } from "../course-content.ts";

type Station = [id: string, label: string, question: string, explanation: string, feedback?: string];
type Case = {
  id: string;
  block: string;
  title: string;
  aim: string;
  source: number;
  reading?: string;
  stations: [Station, Station, Station, Station, Station];
};

const cases: Case[] = [
  {
    id: "cord-localization",
    block: "back",
    title: "Spinal cord lesion localization",
    aim: "Trace the cord from the skull base and distinguish loss of a motor neuron from loss of a sensory relay.",
    source: 1,
    reading: "https://teachmeanatomy.info/back/nerves/spinal-cord/",
    stations: [
      [
        "FJ3309",
        "Occipital bone",
        "Select the bone around the opening where the medulla continues as spinal cord.",
        "The foramen magnum in the occipital bone marks the transition from the medulla to the spinal cord.",
        "The opening is the foramen magnum, which lies in the occipital bone at the medulla–spinal cord transition.",
      ],
      [
        "ZA:cns-cord-white",
        "White matter of spinal cord",
        "Which compartment contains ascending and descending axon tracts?",
        "White matter surrounds the gray horns. A long tract lesion can affect levels far below the injury.",
      ],
      [
        "ZA:cns-cord-anterior-horns",
        "Anterior horn of spinal cord",
        "A segmental lesion causes flaccid weakness and fasciculations. Which region contains the affected motor neuron bodies?",
        "Anterior horn cells supply skeletal muscle through ventral roots. Compare these paired projections with the posterior horns.",
      ],
      [
        "ZA:cns-cord-posterior-horns",
        "Posterior horn of spinal cord",
        "Which gray projections receive incoming pain and temperature signals?",
        "Primary sensory fibers enter dorsally and synapse in the posterior horn before second-order neurons cross.",
      ],
      [
        "ZA:cns-cauda-equina",
        "Cauda equina (lumbar portion)",
        "Which structure can produce asymmetric root deficits below the conus?",
        "The cauda equina contains descending nerve roots. Only the lumbar portion is represented here.",
      ],
    ],
  },
  {
    id: "lumbar-access",
    block: "back",
    title: "Lumbar puncture and root injury",
    aim: "Compare the cord tip with the lower lumbar access levels and explain the safety margin.",
    source: 1,
    reading: "https://teachmeanatomy.info/back/nerves/spinal-cord/",
    stations: [
      [
        "FJ3393",
        "Sacrum",
        "Identify the fused bone immediately below the last mobile lumbar vertebra.",
        "The sacrum lies immediately below L5, providing a starting point for counting upward along the mobile lumbar column.",
        "The sacrum is the fused bone below L5. Use this junction to orient the mobile lumbar column.",
      ],
      [
        "FJ3168",
        "Fifth lumbar vertebra",
        "Which mobile lumbar vertebra lies directly above the lumbosacral junction?",
        "L5 lies just above the lumbosacral junction. Its superior border helps locate the L4–L5 interval.",
      ],
      [
        "FJ3165",
        "Fourth lumbar vertebra",
        "Which vertebra is near the traditional intercristal line and immediately above L5?",
        "The iliac crest line often approximates L4 or the adjacent interval. Its level varies among individuals.",
      ],
      [
        "ZA:cns-cord-white",
        "White matter of spinal cord",
        "Which tissue tapers toward the conus above the usual adult lumbar puncture levels?",
        "The adult cord usually ends around L1–L2. Its modeled taper is a fitted reference and varies between people.",
      ],
      [
        "ZA:cns-cauda-equina",
        "Cauda equina (lumbar portion)",
        "What mobile neural structures occupy the lumbar cistern below the cord?",
        "Descending roots travel in cerebrospinal fluid. The lumbar root model omits distal sacral courses and the dural sac.",
      ],
    ],
  },
  {
    id: "cervical-trauma",
    block: "back",
    title: "Upper cervical trauma",
    aim: "Orient the atlas and dens, then predict vascular or cord injury near the craniovertebral junction.",
    source: 0,
    stations: [
      [
        "FJ3177",
        "Axis",
        "Select the vertebra whose superior projection pivots inside the ring above it.",
        "The axis bears the dens. Locate the dens before comparing rotation with nodding.",
      ],
      [
        "FJ3176",
        "Atlas",
        "Which ring carries the occipital condyles?",
        "The atlas transmits skull weight and rotates about the dens. A burst fracture can spread its lateral masses.",
      ],
      [
        "FJ3309",
        "Occipital bone",
        "Which bone articulates with the superior facets of C1 to permit nodding?",
        "The occipital condyles articulate with the superior facets of C1 and permit nodding.",
      ],
      [
        "FJ1725",
        "Right vertebral artery",
        "Which vessel may be injured as it curves over the posterior arch of C1?",
        "The vertebral artery turns medially over the atlas before entering the skull. Follow its change of direction.",
      ],
      [
        "ZA:cns-cord-white",
        "White matter of spinal cord",
        "Which tract-bearing compartment is threatened by severe posterior displacement of the dens?",
        "Posterior displacement narrows the canal and threatens the upper cervical cord. The displayed cord is registered to the bony canal.",
      ],
    ],
  },
  {
    id: "scapular-winging",
    block: "upper-limb",
    title: "Scapular winging and shoulder elevation",
    aim: "Differentiate loss of scapular fixation from loss of shoulder abduction by tracing the responsible nerves.",
    source: 0,
    stations: [
      [
        "FJ3384",
        "Right scapula",
        "Identify the triangular bone whose medial border lifts away from the chest during winging.",
        "Use the scapular spine to identify the posterior surface. Trace the medial border toward the inferior angle.",
      ],
      [
        "FJ1459",
        "Right serratus anterior",
        "Which muscle holds the medial scapular border against the ribs during a wall push?",
        "Serratus anterior protracts and upwardly rotates the scapula. Its loss produces medial winging.",
      ],
      [
        "ZA:nerve-long-thoracic-r",
        "Right long thoracic nerve",
        "Which nerve can be injured during axillary surgery with subsequent medial winging?",
        "The long thoracic nerve runs on the superficial face of serratus anterior and supplies it.",
      ],
      [
        "FJ1536",
        "Right rhomboid major",
        "Which retractor runs to the medial scapular border below the spine?",
        "Rhomboid major retracts the scapula and helps rotate the glenoid downward. Its motor supply comes from the dorsal scapular nerve.",
      ],
      [
        "ZA:nerve-accessory-r",
        "Right accessory nerve (XI)",
        "Which nerve injury after posterior triangle surgery can cause shoulder droop and a weak shrug?",
        "The spinal accessory nerve supplies trapezius. Loss of trapezius impairs upward rotation and shrugging.",
      ],
    ],
  },
  {
    id: "axillary-injury",
    block: "upper-limb",
    title: "Axillary trauma and arm weakness",
    aim: "Use fracture location and the lost movement to localize a peripheral nerve lesion.",
    source: 1,
    stations: [
      [
        "FJ3368",
        "Right humerus",
        "Locate the long bone with a surgical neck and a posterior radial groove.",
        "Use the humeral head to find the surgical neck and then turn the shaft posteriorly.",
      ],
      [
        "ZA:nerve-axillary-r",
        "Right axillary nerve",
        "A surgical neck fracture weakens shoulder abduction. Which nerve is vulnerable?",
        "The axillary nerve winds around the surgical neck with the posterior circumflex humeral artery and supplies deltoid.",
      ],
      [
        "ZA:nerve-radial-r",
        "Right radial nerve",
        "A shaft fracture produces wrist drop. Which nerve follows the groove on the posterior shaft?",
        "The radial nerve travels with the deep artery of the arm. A shaft-level injury often spares much elbow extension.",
      ],
      [
        "ZA:nerve-musculocutaneous-r",
        "Right musculocutaneous nerve",
        "Weak elbow flexion and reduced lateral forearm sensation suggest which lesion?",
        "The musculocutaneous nerve supplies the anterior arm and continues as the lateral cutaneous nerve of the forearm.",
      ],
      [
        "ZA:nerve-ulnar-r",
        "Right ulnar nerve",
        "Which nerve is vulnerable to impact just posterior to the medial epicondyle?",
        "The ulnar nerve passes behind the medial epicondyle before entering the forearm between the heads of flexor carpi ulnaris.",
      ],
    ],
  },
  {
    id: "median-compression",
    block: "upper-limb",
    title: "Median nerve compression sites",
    aim: "Distinguish carpal tunnel sensory symptoms from isolated anterior interosseous weakness.",
    source: 4,
    stations: [
      [
        "FJ1471",
        "Flexor retinaculum",
        "Select the fibrous roof of the carpal tunnel.",
        "The flexor retinaculum bridges the carpal arch. Reduced space beneath it can compress the median nerve.",
      ],
      [
        "ZA:nerve-median-r",
        "Right median nerve",
        "Which mixed nerve travels deep to the retinaculum and can cause nocturnal thumb paresthesia?",
        "The median nerve enters the tunnel with the long flexor tendons. Its palmar cutaneous branch usually bypasses the tunnel.",
      ],
      [
        "ZA:nerve-ain-r",
        "Right anterior interosseous nerve",
        "Which branch can produce a flattened pinch without cutaneous sensory loss?",
        "The anterior interosseous nerve carries motor fibers to deep forearm muscles and has no cutaneous territory.",
      ],
      [
        "FJ1498",
        "Right flexor pollicis longus",
        "Which muscle fails to bend the thumb interphalangeal joint in an anterior interosseous lesion?",
        "Flexor pollicis longus inserts on the distal phalanx of the thumb. Compare thumb-tip flexion with opposition.",
      ],
      [
        "FJ1503",
        "Right pronator quadratus",
        "Which deep muscle connects the distal ulna and radius and is supplied by the anterior interosseous nerve?",
        "Pronator quadratus connects the distal ulna and radius. Its contribution is easier to isolate with the elbow flexed.",
      ],
    ],
  },
  {
    id: "arm-pulses",
    block: "upper-limb",
    title: "Upper limb pulse stations",
    aim: "Trace arterial continuity across the elbow and distinguish the two distal pulse sites.",
    source: 2,
    stations: [
      [
        "FJ3362",
        "Right clavicle",
        "Select the strut that overlies the passage of the subclavian vessels into the upper limb.",
        "The clavicle bridges the sternum and shoulder. The underlying artery changes name at the lateral edge of the first rib.",
      ],
      [
        "FJ2268",
        "Right axillary artery",
        "Which artery becomes the brachial artery at the inferior border of teres major?",
        "The axillary artery continues as the brachial artery at the lower border of teres major.",
        "The axillary artery is the upstream segment; it becomes the brachial artery at the lower border of teres major.",
      ],
      [
        "FJ2271",
        "Right brachial artery",
        "Which artery is threatened by a displaced supracondylar fracture?",
        "The brachial artery lies anterior to the elbow and normally divides in the cubital fossa.",
      ],
      [
        "FJ2294",
        "Right radial artery",
        "Which vessel provides the usual palpable wrist pulse on the thumb side?",
        "The radial artery courses along the lateral forearm and becomes superficial near the distal radius.",
      ],
      [
        "FJ2310",
        "Right ulnar artery",
        "Which artery passes superficial to the flexor retinaculum on the little-finger side?",
        "The ulnar artery enters the hand near the pisiform and usually supplies most of the superficial palmar arch.",
      ],
    ],
  },
  {
    id: "hip-gait",
    block: "lower-limb",
    title: "Hip mechanics and gait deficits",
    aim: "Use the phase of gait and the observed pelvic movement to identify a weak muscle.",
    source: 1,
    stations: [
      [
        "FJ3152",
        "Right hip bone",
        "Select the bone carrying the socket that supports the femoral head during stance.",
        "The acetabulum is formed by the ilium, ischium and pubis. Follow the iliac wing superiorly.",
      ],
      [
        "FJ1419",
        "Right gluteus medius",
        "Which large lateral abductor supports the opposite side of the pelvis during single-leg stance?",
        "Gluteus medius on the stance side limits contralateral pelvic drop. The superior gluteal nerve supplies it.",
      ],
      [
        "FJ1418",
        "Right gluteus maximus",
        "Which powerful extensor is especially important when rising from a low chair?",
        "Gluteus maximus extends the flexed hip and is supplied by the inferior gluteal nerve.",
      ],
      [
        "FJ1431",
        "Right psoas major",
        "Which lumbar muscle joins iliacus to flex the hip during swing?",
        "Psoas major descends from the lumbar spine to the lesser trochanter with iliacus.",
      ],
      [
        "FJ1434",
        "Right sartorius",
        "Which long strap flexes the hip and crosses toward the medial knee?",
        "Sartorius runs obliquely from the anterior superior iliac spine to the pes anserinus.",
      ],
    ],
  },
  {
    id: "thigh-compartments",
    block: "lower-limb",
    title: "Thigh compartments and nerve lesions",
    aim: "Predict changes in knee extension, adduction and flexion from the injured compartment.",
    source: 2,
    stations: [
      [
        "FJ3365",
        "Right femur",
        "Identify the long bone surrounded by the three major thigh compartments.",
        "The femur is the central landmark. Rotate around its shaft to separate anterior, medial and posterior groups.",
      ],
      [
        "ZA:nerve-femoral-r",
        "Right femoral nerve",
        "Which nerve injury reduces knee extension and the patellar reflex?",
        "The femoral nerve supplies quadriceps. The patellar reflex tests mainly L3–L4.",
      ],
      [
        "ZA:nerve-obturator-r",
        "Right obturator nerve",
        "Which nerve injury after pelvic surgery can weaken thigh adduction?",
        "The obturator nerve emerges through the obturator canal to supply most medial thigh muscles.",
      ],
      [
        "ZA:nerve-sciatic-r",
        "Right sciatic nerve",
        "Which major nerve runs posteriorly and supplies the hamstrings through its divisions?",
        "The sciatic nerve passes deep to gluteus maximus. Most hamstrings receive its tibial division.",
      ],
      [
        "FJ1421",
        "Right gracilis",
        "Which medial strap crosses both hip and knee and contributes to the pes anserinus?",
        "Gracilis adducts the thigh and assists knee flexion. Follow its tendon beyond the knee.",
      ],
    ],
  },
  {
    id: "foot-drop",
    block: "lower-limb",
    title: "Foot drop localization",
    aim: "Compare dorsiflexion, eversion and plantarflexion to localize a lesion near the fibular neck.",
    source: 4,
    stations: [
      [
        "FJ3366",
        "Right fibula",
        "Identify the lateral leg bone whose neck is a common compression site.",
        "The fibular head and neck are superficial on the lateral side of the knee.",
      ],
      [
        "ZA:nerve-common-fibular-r",
        "Right common fibular nerve",
        "Compression causes both foot drop and weak eversion. Which parent nerve is involved?",
        "The common fibular nerve winds around the fibular neck before dividing into deep and superficial branches.",
      ],
      [
        "ZA:nerve-deep-fibular-r",
        "Right deep fibular nerve",
        "Which terminal nerve supplies dorsiflexors and sensation in the first dorsal web space?",
        "The deep fibular nerve travels in the anterior compartment. A proximal lesion can impair toe extension.",
      ],
      [
        "ZA:nerve-superficial-fibular-r",
        "Right superficial fibular nerve",
        "Which terminal nerve supplies the evertors and most skin on the dorsum of the foot?",
        "The superficial fibular nerve supplies fibularis longus and brevis in the lateral compartment.",
      ],
      [
        "ZA:nerve-tibial-r",
        "Right tibial nerve",
        "Which nerve is tested by standing on tiptoe and remains intact in isolated fibular neuropathy?",
        "The tibial nerve supplies the posterior compartment including the plantarflexors. Its sensory branches supply the sole.",
      ],
    ],
  },
  {
    id: "ankle-load",
    block: "lower-limb",
    title: "Ankle loading and tendon rupture",
    aim: "Trace weight transfer through the hindfoot and predict the movement lost after tendon rupture.",
    source: 2,
    stations: [
      [
        "FJ3360",
        "Right calcaneus",
        "Select the heel bone that receives the common tendon of the superficial calf muscles.",
        "The calcaneal tuberosity gives the posterior calf a lever for plantarflexion.",
      ],
      [
        "FJ3385",
        "Right talus",
        "Which bone receives the tibial load directly at the ankle mortise?",
        "The talus transmits load to the calcaneus and navicular and has no muscular attachments.",
      ],
      [
        "FJ1405",
        "Right calcaneal tendon",
        "Which tendon may rupture during abrupt push-off and abolish the usual calf-squeeze response?",
        "The calcaneal tendon transmits gastrocnemius and soleus force to the heel.",
      ],
      [
        "FJ1437",
        "Right soleus",
        "Which broad plantarflexor remains effective with the knee flexed because it does not cross the knee?",
        "Soleus acts across the ankle and helps maintain upright stance.",
      ],
      [
        "FJ1439",
        "Right tibialis anterior",
        "Which anterior muscle dorsiflexes and inverts the foot and controls foot lowering after heel strike?",
        "Tibialis anterior works eccentrically after heel contact. Weakness can produce a foot slap.",
      ],
    ],
  },
  {
    id: "mediastinal-nerve-routes",
    block: "thorax",
    title: "Mediastinal nerve injury",
    aim: "Distinguish the vagal and phrenic courses and explain how an aortic lesion can affect phonation.",
    source: 1,
    reading: "https://teachmeanatomy.info/neck/nerves/phrenic/",
    stations: [
      [
        "FJ3131",
        "Diaphragm",
        "Select the respiratory muscle that can become elevated after unilateral phrenic injury.",
        "Contraction of the diaphragm lowers its domes. Compare the two domes before following the estimated nerves.",
      ],
      [
        "FIT:phrenic-r",
        "Right phrenic nerve (estimated course)",
        "Which estimated course runs anterior to the right lung root toward the right dome?",
        "Use the right main bronchus to locate the lung root. The estimated phrenic nerve passes in front of the root and supplies the right half of the diaphragm.",
      ],
      [
        "ZA:vagus-r",
        "Right vagus nerve",
        "Which nerve passes posterior to the right lung root and contributes to the esophageal plexus?",
        "The vagus passes behind the lung root. Compare it with the phrenic nerve in front of the root in the previous step. Higher up, the fitted vagus crosses the bronchial surface because the two models do not align exactly.",
      ],
      [
        "FIT:recurrent-laryngeal-l",
        "Left recurrent laryngeal nerve (estimated course)",
        "Which branch is vulnerable near the arterial ligament when the aortic arch enlarges?",
        "The left recurrent laryngeal nerve loops under the aortic arch behind the ligamentum arteriosum. Trace the ligament from the left pulmonary artery to the arch. Both the ligament and the nerve course are reconstructed here.",
      ],
      [
        "FIT:recurrent-laryngeal-r",
        "Right recurrent laryngeal nerve (estimated course)",
        "Which estimated branch turns at the root of the neck beneath the right subclavian artery?",
        "The right recurrent laryngeal nerve turns at the root of the neck. Compare its shorter course with the left thoracic loop.",
      ],
    ],
  },
  {
    id: "azygos-collaterals",
    block: "thorax",
    title: "Caval obstruction and azygos collaterals",
    aim: "Trace posterior thoracic venous return and predict a collateral route when a caval channel is obstructed.",
    source: 1,
    stations: [
      [
        "FJ3645",
        "Superior vena cava",
        "Select the large vessel that receives the azygos arch before entering the right atrium.",
        "The superior vena cava normally carries blood from above the diaphragm. Identify where collateral blood can rejoin this channel.",
      ],
      [
        "FJ3416",
        "Azygos vein",
        "Which posterior thoracic vein arches over the right lung root?",
        "The azygos vein ascends on the right and links thoracic wall tributaries with the superior vena cava.",
      ],
      [
        "FJ3434",
        "Hemiazygos vein",
        "Which left-sided channel drains lower posterior intercostal spaces before crossing to the right?",
        "The hemiazygos vein typically crosses posterior to the aorta and esophagus to reach the azygos vein.",
      ],
      [
        "FJ1981",
        "Accessory hemiazygos vein",
        "Which left-sided vein usually receives the middle posterior intercostal veins and descends toward the azygos system?",
        "The accessory hemiazygos vein descends on the left before crossing toward the azygos system. Its connections vary.",
        "The accessory hemiazygos vein usually receives the middle left posterior intercostal veins and descends toward the azygos system. Its connections vary.",
      ],
      [
        "FJ3583",
        "Right brachiocephalic vein",
        "Which short right-sided vein forms at the junction of the internal jugular and subclavian veins?",
        "The right brachiocephalic vein joins its longer left counterpart to form the superior vena cava.",
      ],
    ],
  },
  {
    id: "aortic-arch-branches",
    block: "thorax",
    title: "Arch branches and cerebral inflow",
    aim: "Trace the route from the ascending aorta to the right side of the neck and upper limb.",
    source: 1,
    stations: [
      [
        "FJ2541",
        "Trachea",
        "Select the airway that can be compressed by an expanding adjacent aortic arch.",
        "The trachea lies near the arch. Follow its descent to the carina to orient the vessels above it.",
      ],
      [
        "FJ3413",
        "Ascending aorta",
        "Which segment directly above the aortic valve gives rise to the coronary arteries?",
        "The ascending aorta begins at the left ventricular outflow and continues into the arch.",
      ],
      [
        "FJ3411",
        "Arch of aorta",
        "Which segment curves over the left main bronchus and gives off three major branches in the usual pattern?",
        "The arch turns posteriorly to the left of the trachea and continues into the descending thoracic aorta.",
      ],
      [
        "FJ3417",
        "Brachiocephalic artery",
        "Which first arch branch normally supplies both the right upper limb and the right side of the neck?",
        "The brachiocephalic trunk divides into the right common carotid and right subclavian arteries.",
      ],
      [
        "FJ3579",
        "Right subclavian artery",
        "Which artery supplies the right upper limb and gives rise to the right vertebral artery?",
        "The right subclavian artery runs over the first rib and becomes the axillary artery at its lateral border.",
      ],
    ],
  },
  {
    id: "portal-return",
    block: "abdomen",
    title: "Portal flow and collateral circulation",
    aim: "Follow digestive venous return toward the liver and distinguish portal from systemic drainage.",
    source: 3,
    reading: "https://teachmeanatomy.info/abdomen/vasculature/venous-drainage/",
    stations: [
      [
        "FJ2561",
        "Spleen",
        "Select the left upper quadrant organ that may enlarge when portal venous pressure rises.",
        "The spleen drains into the splenic vein. Raised portal pressure can impede this outflow.",
      ],
      [
        "FJ3641",
        "Splenic vein",
        "Which vein travels posterior to the pancreas from the splenic hilum?",
        "The splenic vein courses rightward to join the superior mesenteric vein behind the pancreatic neck.",
      ],
      [
        "FJ3647",
        "Superior mesenteric vein",
        "Which tributary brings blood from most of the small intestine into the portal confluence?",
        "The superior mesenteric vein drains midgut structures. Locate it as it approaches the splenic vein.",
      ],
      [
        "FJ1853",
        "Hepatic portal vein",
        "Which trunk carries combined intestinal and splenic venous return toward the liver?",
        "The hepatic portal vein delivers nutrient-rich blood to liver sinusoids. Portal obstruction can enlarge portosystemic collateral channels.",
      ],
      [
        "FJ3443",
        "Inferior mesenteric vein",
        "Which vein drains the descending colon and usually joins the splenic vein?",
        "The inferior mesenteric vein drains the hindgut. Its termination varies and may be at the confluence.",
      ],
    ],
  },
  {
    id: "biliary-obstruction",
    block: "abdomen",
    title: "Biliary obstruction and pancreatic drainage",
    aim: "Locate the junction of hepatic and cystic drainage and reason through different sites of obstruction.",
    source: 1,
    stations: [
      [
        "FJ2573",
        "Duodenum",
        "Select the intestinal segment that curves around the head of the pancreas.",
        "The descending duodenum receives bile and pancreatic secretion at the major papilla in the usual arrangement.",
      ],
      [
        "FJ2817",
        "Gallbladder",
        "Which organ concentrates bile between meals?",
        "The gallbladder stores bile produced by hepatocytes and contracts in response to cholecystokinin.",
      ],
      [
        "FJ3080",
        "Cystic duct",
        "Which duct can be obstructed in isolated gallbladder inflammation without blocking hepatic outflow?",
        "The cystic duct connects the gallbladder with the extrahepatic biliary tree. An isolated obstruction can spare bile flow from the liver.",
      ],
      [
        "FJ3079",
        "Common hepatic duct",
        "Which duct carries bile from the union of the right and left hepatic ducts to the cystic duct junction?",
        "The common hepatic duct carries hepatic bile before the cystic duct joins it to form the common bile duct.",
      ],
      [
        "FJ1896",
        "Pancreatic duct",
        "Which duct can be blocked together with the distal bile duct by an impacted ampullary stone?",
        "The main pancreatic duct often shares a terminal channel with the common bile duct. Obstruction may trigger pancreatitis.",
      ],
    ],
  },
  {
    id: "gut-territories",
    block: "abdomen",
    title: "Gut territories and watershed injury",
    aim: "Match colonic segments to arterial territories and identify why the splenic flexure is vulnerable to low flow.",
    source: 2,
    stations: [
      [
        "FJ2566",
        "Ascending colon",
        "Select the segment that ascends from the cecum toward the hepatic flexure.",
        "The ascending colon is a midgut derivative on the right. It normally receives branches of the superior mesenteric artery.",
      ],
      [
        "FJ2572",
        "Transverse colon",
        "Which mobile colonic segment spans the transition from midgut to hindgut?",
        "The proximal two thirds of the transverse colon belong to the midgut and the distal third to the hindgut.",
      ],
      [
        "FJ2567",
        "Descending colon",
        "Which left-sided segment continues inferiorly from the splenic flexure?",
        "The descending colon receives hindgut supply. Near its upper end the two major arterial territories meet.",
      ],
      [
        "FJ1928",
        "Superior mesenteric artery",
        "Which artery gives rise to the middle colic artery?",
        "The superior mesenteric artery supplies midgut derivatives. Its middle colic branch approaches the splenic flexure.",
      ],
      [
        "FJ3442",
        "Inferior mesenteric artery",
        "Which artery supplies the hindgut and gives rise to the left colic branch?",
        "The inferior mesenteric artery supplies hindgut derivatives. Collateral flow at the flexure can be inadequate in systemic hypoperfusion.",
      ],
    ],
  },
  {
    id: "renal-hilum",
    block: "abdomen",
    title: "Right renal hilum and urinary obstruction",
    aim: "Identify retroperitoneal neighbors and distinguish renal arterial inflow, venous outflow and urine transport.",
    source: 5,
    stations: [
      [
        "FJ3147",
        "Right kidney",
        "Select the retroperitoneal organ whose collecting system expands with sustained downstream urinary obstruction.",
        "The renal hilum faces medially. Turn the right kidney to compare the structures approaching it.",
      ],
      [
        "FJ3130",
        "Right adrenal gland",
        "Which endocrine organ lies superomedial to the kidney and can release catecholamines?",
        "The adrenal medulla secretes catecholamines. Its surrounding cortex produces steroid hormones.",
      ],
      [
        "FJ3577",
        "Right renal vein",
        "Which short vessel drains the right kidney into the inferior vena cava?",
        "The right renal vein lies anterior to the renal artery at the hilum. Compare its length with the course of the artery.",
      ],
      [
        "FJ3576",
        "Trunk of right renal artery",
        "Which artery crosses posterior to the inferior vena cava on its route to the right kidney?",
        "The right renal artery travels from the abdominal aorta toward the right hilum and normally lies posterior to the renal vein.",
      ],
      [
        "FJ3146",
        "Right ureter",
        "Which muscular conduit can obstruct at the pelvic brim or bladder wall?",
        "The ureter conveys urine by peristalsis. A distal obstruction can dilate the upstream ureter and renal collecting system.",
      ],
    ],
  },
  {
    id: "seminal-pathway",
    block: "pelvis",
    title: "Sperm transport and accessory secretions",
    aim: "Trace sperm from production to ejaculation and predict what changes after interruption of the deferent duct.",
    source: 3,
    stations: [
      [
        "FJ3139",
        "Prostate",
        "Locate the gland surrounding the proximal urethra just inferior to the bladder.",
        "The prostate receives the ejaculatory ducts. Enlargement near the urethra may obstruct urinary flow.",
      ],
      [
        "FJ3142",
        "Right testis",
        "Where are sperm produced within seminiferous tubules?",
        "The testis produces sperm and testosterone. Trace the route from its posterior surface to the epididymis.",
      ],
      [
        "FJ3141",
        "Right epididymis",
        "Which coiled structure supports sperm maturation before transport into the deferent duct?",
        "The epididymis follows the posterior testicular border. Its tail continues as the deferent duct.",
      ],
      [
        "FJ3140",
        "Right deferent duct",
        "Which paired muscular tube is interrupted in vasectomy?",
        "The deferent duct transports sperm from the epididymis. Accessory gland secretions still reach the urethra after vasectomy.",
      ],
      [
        "FJ3143",
        "Right seminal vesicle",
        "Which paired gland contributes fructose-rich fluid and joins the deferent duct to form an ejaculatory duct?",
        "The seminal vesicle lies posterior to the bladder. Its duct joins the terminal deferent duct.",
      ],
    ],
  },
  {
    id: "pelvic-floor",
    block: "pelvis",
    title: "Pelvic support and continence",
    aim: "Compare the anterior and posterior pelvic organs and identify the muscular sling that preserves the anorectal angle.",
    source: 2,
    stations: [
      [
        "FJ3149",
        "Urinary bladder",
        "Select the hollow pelvic reservoir whose neck lies above the prostate.",
        "The bladder stores urine. Its position changes as it fills and rises out of the lesser pelvis.",
      ],
      [
        "FJ3148",
        "Urethra",
        "Which passage traverses the prostate and the perineum to reach the external opening?",
        "The male urethra carries urine and semen at different times. Compare its course with the rectum behind it.",
      ],
      [
        "FJ2571",
        "Rectum",
        "Which distal gastrointestinal reservoir lies anterior to the sacrum?",
        "The rectum follows the sacral curvature before the pelvic floor redirects it into the anal canal.",
      ],
      [
        "FJ2551",
        "Right puborectalis",
        "Which part of levator ani forms the sling at the anorectal junction?",
        "Puborectalis maintains the anorectal angle at rest. Relaxation helps straighten the passage during defecation.",
      ],
      [
        "FJ2547",
        "Right coccygeus",
        "Which muscle contributes to the posterior pelvic diaphragm and runs from the ischial spine to the sacrum and coccyx?",
        "Coccygeus contributes to the posterior pelvic diaphragm. Follow it medially toward the coccyx.",
      ],
    ],
  },
  {
    id: "dural-drainage",
    block: "head-neck",
    title: "Dural venous drainage",
    aim: "Trace superficial and deep cranial venous pathways toward the jugular foramen.",
    source: 2,
    reading: "https://teachmeanatomy.info/neuroanatomy/vessels/dural-venous-sinuses/",
    stations: [
      [
        "FJ3386",
        "Right temporal bone",
        "Select the right skull bone with a groove for the sigmoid sinus in its mastoid portion.",
        "The temporal bone forms one margin of the jugular foramen. Use it to orient the terminal sinus.",
      ],
      [
        "ZA:cns-superior-sagittal-sinus",
        "Superior sagittal sinus",
        "Which dural venous channel receives cerebral bridging veins and cerebrospinal fluid via arachnoid granulations?",
        "The superior sagittal sinus runs along the attached margin of the falx cerebri toward the confluence.",
      ],
      [
        "ZA:cns-straight-sinus",
        "Straight sinus",
        "Which channel receives the inferior sagittal sinus and great cerebral vein?",
        "The straight sinus lies at the union of the falx and tentorium. Its inflow includes deep cerebral venous blood.",
      ],
      [
        "ZA:cns-transverse-sinus-r",
        "Right transverse sinus",
        "Which sinus travels laterally from the confluence before curving into the sigmoid sinus?",
        "The transverse sinus follows the tentorial attachment. Side dominance varies and junctions are approximate here.",
      ],
      [
        "ZA:cns-sigmoid-sinus-r",
        "Right sigmoid sinus",
        "Which dural venous sinus exits at the jugular foramen to continue as the internal jugular vein?",
        "The sigmoid sinus exits at the jugular foramen. The full jugular connection is not modeled continuously.",
        "The sigmoid sinus continues as the internal jugular vein at the jugular foramen; that full connection is not modeled continuously.",
      ],
    ],
  },
  {
    id: "cavernous-sinus",
    block: "head-neck",
    title: "Cavernous sinus and ocular deficits",
    aim: "Localize a combination of diplopia and facial sensory loss to the parasellar region.",
    source: 1,
    reading: "https://teachmeanatomy.info/neuroanatomy/vessels/dural-venous-sinuses/",
    stations: [
      [
        "FJ3394",
        "Sphenoid bone",
        "Identify the bone whose sella turcica supports the pituitary gland.",
        "The sphenoid body lies beneath the pituitary. Compare the central saddle with the paired venous channels lateral to it.",
      ],
      [
        "FJ1796",
        "Pituitary gland",
        "Which endocrine organ can compress the optic chiasm when it enlarges superiorly?",
        "The pituitary occupies the sella. Suprasellar extension may produce bitemporal visual field loss.",
      ],
      [
        "ZA:cns-cavernous-sinus-r",
        "Right cavernous sinus",
        "Which venous space beside the sella is implicated in painful ophthalmoplegia with V1 and V2 sensory loss?",
        "The cavernous sinus has several cranial nerves in its lateral wall. The internal carotid and abducens nerve pass within it.",
      ],
      [
        "FJ1682",
        "Right internal carotid artery",
        "Which artery courses through the cavernous sinus and can form a fistula into it?",
        "The internal carotid artery traverses the cavernous sinus. Arterial flow into this space can cause pulsatile proptosis.",
      ],
      [
        "BP43:FJ3891",
        "Right abducens nerve",
        "Which cranial nerve can cause isolated abduction failure when injured beside the cavernous carotid?",
        "The abducens nerve supplies lateral rectus. Its position within the sinus makes it vulnerable to local disease.",
      ],
    ],
  },
  {
    id: "visual-media",
    block: "head-neck",
    title: "Optical media and visual loss",
    aim: "Follow light toward the retina and distinguish optical obstruction from damage to neural transmission.",
    source: 4,
    stations: [
      [
        "FJ1340",
        "Right cornea",
        "Identify the transparent anterior surface that supplies most of the refractive power of the eye.",
        "The cornea bends incoming light at the air–tissue interface. Scarring can impair this first refractive surface.",
      ],
      [
        "FJ1348",
        "Right iris",
        "Which colored diaphragm regulates the aperture through which light passes?",
        "The iris controls pupil diameter through sphincter and dilator muscles.",
      ],
      [
        "FJ1356",
        "Right lens",
        "Which structure changes curvature during accommodation and becomes opaque in cataract?",
        "The lens rounds for near vision when ciliary muscle contraction reduces zonular tension.",
      ],
      [
        "FJ1382",
        "Right vitreous body",
        "Which transparent gel fills the large chamber behind the lens?",
        "The vitreous body transmits light toward the retina. Traction during its separation can tear the retina.",
      ],
      [
        "FJ1364",
        "Right optic nerve",
        "Which structure conveys retinal ganglion cell axons toward the chiasm?",
        "The optic nerve transmits visual signals from one eye. Complete interruption before the chiasm causes ipsilateral monocular vision loss.",
      ],
    ],
  },
];
// Local detail views use millimeter centers and half-widths. Keep the landmark
// in the scene while peeling away tissue that would hide the target.
type WindowSpec = [x: number, y: number, z: number, r: number, yaw: number, peel?: string[]];
const closeups: Record<string, WindowSpec> = {
  "ZA:cns-cord-anterior-horns": [0, 1334, -68, 14, 0, ["ZA:cns-cord-white"]],
  "ZA:cns-cord-posterior-horns": [0, 1334, -72, 14, 180, ["ZA:cns-cord-white"]],
  "ZA:cns-cauda-equina": [0, 1061, -31, 13, 10, ["FJ3165", "FJ3168", "FJ3393"]],
  "ZA:nerve-long-thoracic-r": [-119, 1361, -13, 19, -80],
  "ZA:nerve-accessory-r": [-38, 1442, -66, 14, 180],
  "ZA:nerve-axillary-r": [-166, 1354, -41, 32, -120],
  "ZA:nerve-radial-r": [-207, 1200, -20, 19, 180],
  "ZA:nerve-musculocutaneous-r": [-212, 1130, -17, 19, 90],
  "ZA:nerve-ulnar-r": [-185, 1067, -25, 34, 150],
  "ZA:nerve-median-r": [-247, 883, 22, 32, 0, ["FJ1471"]],
  "ZA:nerve-ain-r": [-233, 1012, -11, 18, 0],
  FJ2294: [-258, 983, -10, 35, 0],
  FJ2310: [-219, 985, 3, 35, 0],
  "ZA:nerve-femoral-r": [-50, 835, 25, 39, 0],
  "ZA:nerve-obturator-r": [-46, 838, 20, 19, 0],
  FJ3366: [-103, 420, -36, 40, -45],
  "ZA:nerve-common-fibular-r": [-105, 427, -40, 28, -100],
  "ZA:nerve-deep-fibular-r": [-92, 250, -20, 19, 60, ["FJ3387"]],
  "ZA:nerve-superficial-fibular-r": [-106, 245, -32, 19, -135],
  "ZA:nerve-tibial-r": [-88, 329, -39, 19, 180],
  "FIT:phrenic-r": [-32, 1349, -4, 22, -90],
  "ZA:vagus-r": [-6, 1335, -36, 12, -90, ["FJ2450", "FJ3579", "FJ3411", "FJ2541"]],
  "FIT:recurrent-laryngeal-l": [24, 1373, -14, 13, 100],
  "FIT:recurrent-laryngeal-r": [-18, 1419, 0, 12, -135],
  FJ3443: [23, 1066, 20, 29, 0],
  FJ3148: [-1, 848, 26, 21, 90],
  "ZA:cns-sigmoid-sinus-r": [-52, 1587, -45, 16, 120, ["FJ3386"]],
  FJ1796: [0, 1610, 6, 14, 0, ["FJ3394"]],
  FJ1348: [-32, 1595, 62, 11, 0, ["FJ1340"]],
  FJ1356: [-31, 1596, 62, 10, 0, ["FJ1340", "FJ1348"]],
};
function detail(key: string, ids: string[]) {
  const spec = closeups[key];
  if (!spec) return { only: ids, focus: [key] };
  const [x, y, z, r, angle, peel = []] = spec;
  const center = [x, y, z];
  const focusBounds: [number[], number[]] = [
    center.map((v) => (v - r) / 1000),
    center.map((v) => (v + r) / 1000),
  ];
  return { only: ids.filter((id) => !peel.includes(id)), focus: [key], angle, focusBounds };
}

// One location question followed by four comparisons. Use the same small
// set for all five stations so learners can build a stable spatial map.
export const applied: Practical[] = cases.map(
  ({ id, block, title, aim, source, reading, stations }) => {
    const region = BLOCKS.find((b) => b.id === block)!;
    const only = stations.map(([key]) => key);
    if (id === "mediastinal-nerve-routes")
      only.push("FJ2539", "FJ2450", "FJ3579", "FJ3411", "FJ2541");
    if (id === "foot-drop") only.push("FJ3387");
    const sources = [region.sources[source]];
    if (id === "mediastinal-nerve-routes") {
      sources.push({ title: "NCBI Bookshelf · Vagus nerve", url: "https://www.ncbi.nlm.nih.gov/sites/books/NBK537171/" });
    }
    if (reading) sources.push({ title: "TeachMeAnatomy · " + title, url: reading });
    return {
      id,
      title,
      region: region.title,
      summary: aim,
      objectives: [aim, "Identify each of the five structures from its relationships or function."],
      minutes: 8,
      sex: "male",
      sources,
      steps: stations.map(([key, label, question, text], i) => ({
        title: label,
        text,
        highlight: [key],
        ...detail(key, key === "FIT:recurrent-laryngeal-l" ? [...only, "FIT:ligamentum-arteriosum", "FJ2924"] : only),
        cue: i ? question : "Rotate to orient the region. " + question,
      })),
      questions: stations.map(([key, label, prompt, text, feedback], i) => {
        const explanation = feedback ?? text;
        if (i === 0)
          return { prompt, explanation, ...detail(key, only), answer: label, correctIds: [key] };
        // Keep each comparison stable across reloads, mixed rounds and
        // curriculum reordering without revealing the sequence of answers.
        const options = stations.slice(1).map((s) => s[1]);
        let seed = 2166136261;
        for (const c of id + key) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
        for (let j = options.length - 1; j > 0; j--) {
          seed = Math.imul(seed, 1664525) + 1013904223;
          const pick = (seed >>> 0) % (j + 1);
          [options[j], options[pick]] = [options[pick], options[j]];
        }
        return {
          prompt,
          explanation,
          only,
          options,
          correctIndex: options.indexOf(label),
          answer: label,
        };
      }),
    };
  },
);
