import { labLandmarks } from './lab-landmarks.ts';

export type MedicalCard = {
  summary: string;
  reading?: { title: string; url: string };
  explore?: string;
  attachments?: string;
  innervation?: string;
  bloodSupply?: string;
  function?: string;
  clinical?: string;
};

const openStax = (title: string, page: string) => ({
  title, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/' + page,
});
const centralNervousSystem = openStax('The central nervous system', '13-2-the-central-nervous-system');
const statPearls = (title: string, id: number) => ({
  title: 'StatPearls · ' + title, url: 'https://www.ncbi.nlm.nih.gov/books/NBK' + id + '/',
});
const CARDS: Record<string, MedicalCard> = {
  ...labLandmarks,
  'abdominal aorta': {
    summary: 'The abdominal aorta begins at the aortic hiatus of the diaphragm and ends at its division into the common iliac arteries, typically at L4.',
    attachments: 'Descends retroperitoneally slightly left of midline anterior to T12–L4, giving off unpaired visceral (celiac, SMA, IMA), paired visceral (renal, gonadal, suprarenal), and parietal branches.',
    function: 'Its branches supply the abdominal organs and body wall. The common iliac arteries continue toward the pelvis and lower limbs.',
    clinical: 'Infrarenal abdominal aortic aneurysms (AAA, classically below the renal arteries) carry high rupture risk once >5.5 cm, presenting with tearing flank/back pain, hypotension, and a pulsatile abdominal mass. Aortoiliac atherosclerosis causes Leriche syndrome (buttock/thigh claudication, impotence, absent femoral pulses).',
    explore: 'Trace the abdominal aorta from the diaphragm to its bifurcation. Locate the celiac trunk and the superior and inferior mesenteric arteries along the way.',
    reading: statPearls('Aorta', 537319),
  },
  'descending aorta': {
    summary: 'The descending aorta continues from the aortic arch through the chest and abdomen. Its thoracic portion passes through the aortic hiatus of the diaphragm at T12 and continues as the abdominal aorta.',
    attachments: 'Descends in the posterior mediastinum to the left of T5–T12 before traversing the aortic hiatus at T12 with the thoracic duct and azygos vein.',
    function: 'Carries blood toward the trunk and lower limbs before dividing into the common iliac arteries, usually at L4.',
    clinical: 'Blunt deceleration trauma classically shears the proximal descending aorta at the aortic isthmus just distal to the left subclavian artery. Stanford Type B dissections involve only the descending aorta and are typically managed medically with impulse (blood pressure and heart rate) control.',
    explore: 'Find the diaphragm and follow the aorta below it. Where does the name of the vessel change?',
    reading: statPearls('Aorta', 537319),
  },
  'segmental bronchial tree': {
    summary: 'A segmental bronchus branches from a lobar bronchus and divides into smaller airways within a bronchopulmonary segment. The highlighted branches represent the airway inside that region of lung tissue.',
    bloodSupply: 'Bronchial arteries supply the airway walls; paired segmental pulmonary arteries run alongside each segmental bronchus.',
    function: 'Ventilates an individual bronchopulmonary segment, the smallest anatomically and functionally independent surgical unit of the lung.',
    clinical: 'Because each bronchopulmonary segment has its own tertiary bronchus and pulmonary artery branch while veins run in intersegmental septa, surgeons can perform segmentectomy without disrupting adjacent segments. Supine aspiration preferentially enters the superior segment of the right lower lobe or posterior segment of the right upper lobe.',
    explore: 'Follow the small airways back toward the hilum. Compare their branching pattern with the surrounding lung segment.',
    reading: statPearls('Lungs', 470197),
  },
  'lingular bronchial tree': {
    summary: 'The superior and inferior lingular bronchi supply the lingula of the left upper lobe. Each branching airway serves its corresponding bronchopulmonary segment.',
    bloodSupply: 'Left bronchial arteries and corresponding branches of the left pulmonary artery.',
    function: 'Ventilates the superior and inferior lingular segments, the left-sided anatomical analogue of the right middle lobe.',
    clinical: 'Because the lingula abuts the left cardiac border, lingular pneumonia or atelectasis obscures the left heart border on a frontal chest radiograph (positive silhouette sign).',
    explore: 'Locate the superior and inferior lingular airways, then trace them back toward the left upper lobar bronchus.',
    reading: statPearls('Lungs', 470197),
  },
  'intrahepatic biliary tree': {
    summary: 'Small ducts inside the liver collect bile and converge into larger branches. These tributaries usually drain toward the right or left hepatic duct. Their branching patterns vary.',
    bloodSupply: 'Peribiliary arterial plexus derived exclusively from the hepatic artery.',
    function: 'Conveys bile secreted by hepatocytes from canaliculi and interlobular ducts toward the extrahepatic biliary tree.',
    clinical: 'Because bile ducts depend solely on hepatic arterial flow, hepatic artery thrombosis (e.g., post-transplant) causes ischemic cholangiopathy and strictures. Obstruction with bacterial infection produces ascending cholangitis (Charcot triad: fever, jaundice, right upper quadrant pain).',
    explore: 'Follow a tributary toward the porta hepatis. Which larger duct receives it before the two hepatic ducts meet?',
    reading: statPearls('Biliary ducts', 459246),
  },
  'left hepatic duct': {
    summary: 'The left hepatic duct collects bile from the left side of the liver. It usually joins the right hepatic duct at the liver hilum to form the common hepatic duct.',
    attachments: 'Drains Couinaud segments II–IV (and variably segment I) with a longer, more horizontal extrahepatic course than the right hepatic duct.',
    bloodSupply: 'Peribiliary plexus from the left hepatic artery.',
    clinical: 'Hilar cholangiocarcinoma (Klatskin tumor) arises at the confluence of the right and left hepatic ducts, causing painless obstructive jaundice and bilateral intrahepatic biliary dilation.',
    explore: 'Start at the junction of the hepatic ducts and trace the left duct back toward its tributaries.',
    reading: statPearls('Biliary ducts', 459246),
  },
  'right hepatic duct': {
    summary: 'The right hepatic duct usually receives bile from the right anterior and posterior sectoral ducts. Its union with the left hepatic duct forms the common hepatic duct.',
    attachments: 'Drains Couinaud segments V–VIII via a short extrahepatic segment at the porta hepatis.',
    bloodSupply: 'Peribiliary plexus from the right hepatic artery.',
    clinical: 'Frequent anatomic variants—such as an aberrant right posterior sectoral duct draining directly into the common hepatic or cystic duct—create a major risk of iatrogenic bile duct injury during cholecystectomy.',
    explore: 'Follow the right duct toward the liver hilum. Which duct continues below the junction?',
    reading: statPearls('Biliary ducts', 459246),
  },
  mesoappendix: {
    summary: 'The mesoappendix is a peritoneal fold that connects the appendix to the mesentery of the terminal ileum.',
    attachments: 'Suspends the vermiform appendix from the posterior aspect of the terminal ileal mesentery and carries vessels, lymphatics, and autonomic nerves.',
    bloodSupply: 'The appendicular artery travels in this fold to reach the appendix.',
    clinical: 'The appendicular artery (from the ileocolic artery) is a functional end artery within the mesoappendix; thrombosis during acute appendicitis accelerates transmural ischemia and perforation, and the mesoappendix is ligated during appendectomy.',
    explore: 'Find the appendix at the cecum, then trace its mesenteric attachment toward the terminal ileum.',
    reading: statPearls('Appendectomy', 580514),
  },
  'thoracic duct': {
    summary: 'The thoracic duct carries lymph from the lower body and the upper left quadrant toward the venous system. This reconstruction shows a common course. Individual routes vary.',
    explore: 'Follow the duct upward between the azygos vein and descending aorta, behind the esophagus. Find its turn toward the left venous angle.',
    function: 'Returns lymph and absorbed dietary fats to the bloodstream. The usual drainage territory excludes the right upper limb and right side of the head, neck and chest.',
    clinical: 'Leakage of chyle into the pleural space after damage to the duct can cause chylothorax.',
    reading: statPearls('Thoracic duct', 513227),
  },
  'cisterna chyli': {
    summary: 'This variable lymphatic reservoir receives lymph from the lumbar and intestinal trunks. Some people have a network of channels instead of a discrete sac.',
    attachments: 'Lies retroperitoneally anterior to L1–L2, immediately to the right of the abdominal aorta and posterior to the right crus of the diaphragm.',
    function: 'Collects lipid-rich chyle from the gut and lymph from the pelvis and lower limbs before channeling it superiorly into the thoracic duct.',
    clinical: 'Iatrogenic injury during retroperitoneal lymph node dissection or abdominal aortic surgery can cause milky, triglyceride-rich chylous ascites.',
    explore: 'Find the modeled reservoir beside the abdominal aorta at L1 and follow its superior outlet into the thoracic duct.',
    reading: { title: 'Central lymphatics on CT', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3587101/' },
  },
  'ligamentum arteriosum': {
    summary: 'This fibrous remnant of the fetal ductus arteriosus joins the left pulmonary artery to the aortic arch.',
    attachments: 'Tethers the proximal left pulmonary artery to the inferior concavity of the aortic arch just distal to the origin of the left subclavian artery.',
    clinical: 'The left recurrent laryngeal nerve hooks directly beneath the aortic arch lateral to this ligament. Failure of fetal closure leaves a patent ductus arteriosus (continuous "machine-like" murmur, responsive to indomethacin); its tethering also predisposes the adjacent aortic isthmus to coarctation and deceleration shear injury.',
    explore: 'Identify the attachment beneath the arch. Use the recurrent laryngeal diagram to see the nearby loop of the left nerve.',
    reading: statPearls('Aortic arch development', 553173),
  },
  'oculomotor nerve': {
    summary: 'CN III leaves the midbrain and enters the orbit through the superior orbital fissure. Its branches move the eye, raise the upper eyelid and carry fibers that constrict the pupil.',
    function: 'Somatic motor to levator palpebrae superioris and all extraocular muscles except lateral rectus (CN VI) and superior oblique (CN IV); preganglionic parasympathetic (Edinger-Westphal) fibers to sphincter pupillae and ciliary muscle.',
    clinical: 'Complete CN III palsy produces ptosis and a "down and out" eye. A dilated, unreactive pupil ("blown pupil") signals external compression of superficial parasympathetic fibers (e.g., posterior communicating artery aneurysm or uncal herniation), whereas diabetic microvascular ischemia typically spares the pupil.',
    explore: 'Trace the trunk toward the orbit. Which eye movements would still be possible if only CN IV and VI were working?',
    reading: statPearls('Oculomotor nerve', 537126),
  },
  'abducens nerve': {
    summary: 'CN VI emerges near the midline at the junction of the pons and medulla. It runs to the lateral rectus, which turns the eye outward.',
    clinical: 'Loss of abduction can produce horizontal double vision that worsens when looking toward the affected side.',
    explore: 'Find the lateral rectus on the same side and compare the path of CN VI with CN VIII.',
    reading: statPearls('Abducens nerve', 430711),
  },
  'vestibulocochlear nerve': {
    summary: 'CN VIII carries sensory signals from the inner ear to the brainstem. The cochlear division conveys sound and the vestibular division conveys head motion and position.',
    attachments: 'Emerges at the cerebellopontine angle lateral to CN VII and enters the internal acoustic meatus of the petrous temporal bone.',
    clinical: 'Vestibular schwannoma (acoustic neuroma) at the cerebellopontine angle classically causes progressive unilateral sensorineural hearing loss, tinnitus, and disequilibrium; bilateral schwannomas are hallmark of neurofibromatosis type 2 (NF2).',
    explore: 'Start at the lateral border of the brainstem. Which paired nerve in this view travels toward the ear instead of the orbit?',
    reading: statPearls('Neuroanatomy of the ear', 551658),
  },
  'maxillary nerve': {
    summary: 'The second trigeminal division (V2) carries sensation from the midface. It passes through the foramen rotundum to the pterygopalatine fossa.',
    attachments: 'Purely sensory division exiting the middle cranial fossa via the foramen rotundum and continuing into the orbit and cheek as the infraorbital nerve.',
    clinical: 'Trigeminal neuralgia causes paroxysmal, electric-shock facial pain most commonly along V2 or V3. Orbital floor blowout fractures can entrap or injure the infraorbital branch, producing anesthesia of the cheek, upper lip, and maxillary gingiva.',
    explore: 'Locate the superior alveolar branches along the upper jaw. Which division supplies the lower teeth?',
    reading: statPearls('Permanent dentition', 570590),
  },
  'mandibular nerve': {
    summary: 'The third trigeminal division (V3) passes through the foramen ovale. It carries sensation from the lower face and motor fibers to the muscles of mastication.',
    attachments: 'Only mixed motor-sensory branch of CN V; descends into the infratemporal fossa to supply temporalis, masseter, pterygoids, mylohyoid, anterior digastric, tensor tympani, and tensor veli palatini.',
    clinical: 'A V3 lesion causes lower-jaw sensory loss, an absent jaw-jerk reflex, and deviation of the opened jaw toward the ipsilateral (weak) side due to unopposed action of the contralateral lateral pterygoid.',
    explore: 'Compare the lingual and inferior alveolar nerves. Which one enters the mandible?',
    reading: statPearls('Mandibular nerve', 507820),
  },
  'inferior alveolar nerve': {
    summary: 'This branch of V3 enters the mandibular foramen and travels in the mandibular canal. Its dental branches supply the lower teeth.',
    attachments: 'Gives off the nerve to mylohyoid just before entering the mandibular foramen on the medial surface of the ramus and terminates anteriorly as the mental and incisive nerves.',
    clinical: 'Targeted near the mandibular lingula for dental inferior alveolar nerve blocks; vulnerable during impacted mandibular third-molar extraction or mandibular body fractures, causing numbness of the ipsilateral lower teeth, lip, and chin.',
    explore: 'Hide the mandible and follow the course toward the mental nerve. Restore the bone to see which segment it encloses.',
    reading: statPearls('Inferior alveolar and lingual nerves', 589668),
  },
  'lingual nerve': {
    summary: 'This V3 branch carries general sensation from the anterior two-thirds of the tongue. Taste fibers from the chorda tympani join it along its course.',
    attachments: 'Descends anterior to the inferior alveolar nerve, lies immediately medial to the mandibular third molar, and loops inferior to the submandibular (Wharton) duct.',
    clinical: 'At high risk during mandibular third-molar surgery or submandibular gland excision; injury distal to the chorda tympani junction causes ipsilateral loss of both general sensation and taste on the anterior two-thirds of the tongue.',
    explore: 'Compare the paths of the lingual and inferior alveolar nerves near the inner surface of the jaw.',
    reading: statPearls('Inferior alveolar and lingual nerves', 589668),
  },
  'mental nerve': {
    summary: 'The mental nerve branches from the inferior alveolar nerve. It emerges through the mental foramen and supplies sensation to the lower lip and chin.',
    attachments: 'Exits the anterior mandibular body below the second premolar to innervate the skin and mucosa of the lower lip and chin.',
    clinical: 'Isolated unilateral chin and lower-lip numbness ("numb chin syndrome") without trauma or dental surgery is a classic red flag for mandibular bone metastasis, lymphoma, or perineural malignancy.',
    explore: 'Locate its exit on the front of the mandible and trace the parent nerve back toward the ramus.',
    reading: statPearls('Inferior alveolar and lingual nerves', 589668),
  },
  'superior subscapular nerve': {
    summary: 'The superior (upper) subscapular nerve branches from the posterior cord of the brachial plexus and supplies subscapularis.',
    function: 'Carries C5–C6 motor fibers to the superior portion of subscapularis, assisting shoulder internal rotation and anterior glenohumeral stabilization.',
    clinical: 'Rarely injured in isolation, but affected in upper trunk (Erb-Duchenne, C5–C6) or posterior cord brachial plexus injuries, contributing to weakened internal rotation.',
    explore: 'Find the upper branch on the anterior surface of the scapula, then compare its course with the inferior branch.',
    reading: statPearls('Brachial plexus', 500016),
  },
  'inferior subscapular nerve': {
    summary: 'The inferior (lower) subscapular nerve leaves the posterior cord to supply subscapularis and teres major.',
    function: 'Carries C5–C6 motor fibers for shoulder internal rotation, adduction, and extension via the inferior subscapularis and teres major.',
    clinical: 'Injury in posterior cord lesions weakens shoulder adduction and internal rotation alongside axillary and radial nerve deficits.',
    explore: 'Which of the two subscapular nerves supplies a second muscle beyond subscapularis?',
    reading: statPearls('Brachial plexus', 500016),
  },
  'dorsal scapular nerve': {
    summary: 'The dorsal scapular nerve usually arises from C5 and supplies the rhomboids. It may also supply levator scapulae.',
    function: 'Provides C5 motor innervation for scapular retraction, elevation, and downward rotation along the medial scapular border.',
    clinical: 'Pierces the middle scalene muscle, where entrapment or C5 root injury causes interscapular pain and mild lateral scapular winging with weakened retraction.',
    explore: 'Rotate to a posterior view and trace the branch toward the medial border of the scapula.',
    reading: statPearls('Brachial plexus', 500016),
  },
  'thoracodorsal nerve': {
    summary: 'The thoracodorsal nerve carries motor fibers from the posterior cord to latissimus dorsi.',
    function: 'Supplies C6–C8 motor fibers to latissimus dorsi for forceful shoulder adduction, extension, and internal rotation.',
    clinical: 'Travels along the posterior axillary wall with the thoracodorsal artery; vulnerable during axillary lymph node dissection or mastectomy, causing weakness when climbing, swimming, or using crutches.',
    explore: 'Compare its descent with the shorter subscapular branches. Which nerve would you follow toward latissimus dorsi?',
    reading: statPearls('Brachial plexus', 500016),
  },
  'subclavian nerve': {
    summary: 'The nerve to subclavius travels from the superior trunk of the brachial plexus toward the muscle beneath the clavicle.',
    function: 'Supplies C5–C6 motor fibers to subclavius, which depresses and stabilizes the clavicle at the sternoclavicular joint.',
    clinical: 'Frequently gives rise to an accessory phrenic nerve (C5) that joins the main phrenic nerve in the thorax; clavicular fractures can injure it alongside the underlying subclavian vessels.',
    explore: 'Locate the clavicle. Hide it to inspect the nearby course of this short branch.',
    reading: statPearls('Shoulder and upper limb', 532942),
  },
  'medial pectoral nerve': {
    summary: 'The medial pectoral nerve arises from the medial cord and supplies pectoralis minor and pectoralis major.',
    function: 'Carries C8–T1 motor fibers piercing pectoralis minor to reach the lower sternocostal head of pectoralis major.',
    clinical: 'Vulnerable during axillary lymph node dissection or breast surgery; injury leads to atrophy of pectoralis minor and the inferior sternocostal border of pectoralis major.',
    explore: 'Use pectoralis minor as a landmark. Which pectoral nerve supplies both pectoral muscles?',
    reading: statPearls('Brachial plexus', 500016),
  },
  'lateral pectoral nerve': {
    summary: 'The lateral pectoral nerve arises from the lateral cord of the brachial plexus and supplies pectoralis major.',
    function: 'Carries C5–C7 motor fibers piercing the clavipectoral fascia to innervate primarily the clavicular head of pectoralis major.',
    clinical: 'Injury during infraclavicular surgery or brachial plexus trauma weakens shoulder flexion and horizontal adduction.',
    explore: 'Trace this branch from the plexus and compare it with the medial pectoral nerve.',
    reading: statPearls('Brachial plexus', 500016),
  },
  'median palmar digital branches': {
    summary: 'The median nerve supplies the palmar surfaces of the thumb, index and middle fingers and the thumb-facing half of the ring finger through digital branches.',
    function: 'Convey cutaneous sensation from the palmar lateral 3½ digits (and their dorsal distal phalanges) while motor fibers to the lateral two lumbricals branch nearby.',
    clinical: 'Compressed distally in carpal tunnel syndrome, producing nocturnal paresthesias and numbness over the lateral 3½ fingertips while sparing the central palm/thenar skin innervated by the superficial palmar cutaneous branch.',
    explore: 'Compare the number of branches reaching the middle and ring fingers. Which side of the ring finger has a different nerve supply?',
    reading: { title: 'Palmar digital nerve anatomy and variation', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6637065/' },
  },
  'anterior interosseous nerve': {
    summary: 'This deep branch of the median nerve supplies flexor pollicis longus, pronator quadratus and part of flexor digitorum profundus. The left model shows a proximal segment. The right model extends toward pronator quadratus.',
    function: 'Purely motor branch (C8–T1) of the median nerve driving thumb IP flexion, index/middle DIP flexion, and forearm pronation.',
    clinical: 'Anterior interosseous nerve syndrome (Kiloh-Nevin syndrome) causes a pure motor deficit with no sensory loss: patients cannot make a round "OK" sign because the thumb IP and index DIP joints fail to flex, yielding a flat pinch.',
    explore: 'Locate the nerve between the radius and ulna. Compare how far each side extends toward pronator quadratus.',
    reading: statPearls('Anterior interosseous nerve', 532280),
  },
  heart: {
    summary: 'The heart lies between the lungs, behind the sternum and above the diaphragm. The right ventricle forms much of the anterior surface. The left ventricle forms the apex.',
    innervation: 'Cardiac plexus (sympathetic T1–T4 increases heart rate/contractility; parasympathetic vagus CN X slows SA/AV nodal conduction).',
    function: 'The right ventricle pumps blood through the pulmonary trunk toward the lungs. The left ventricle pumps through the aorta into the systemic circulation.',
    bloodSupply: 'The right and left coronary arteries arise from the ascending aorta near the aortic valve.',
    clinical: 'Left-sided heart failure causes pulmonary venous congestion (dyspnea, orthopnea, crackles), whereas right-sided failure causes JVD, hepatomegaly, and peripheral edema. Rapid pericardial fluid accumulation produces cardiac tamponade (Beck triad: hypotension, JVD, muffled heart sounds).',
    explore: 'Start anteriorly. Rotate toward the back and identify the pulmonary veins entering the left atrium. Which chamber would you encounter first from the sternum?',
    reading: openStax('Heart anatomy', '19-1-heart-anatomy'),
  },
  brain: {
    summary: 'Use the cerebral hemispheres, cerebellum and brainstem to orient yourself. The diencephalon lies deep between the hemispheres.',
    bloodSupply: 'Internal carotid (anterior circulation) and vertebrobasilar (posterior circulation) systems anastomosing at the circle of Willis.',
    function: 'The cerebrum integrates sensory information and plans voluntary actions. The cerebellum helps correct movements. The brainstem links these regions with the spinal cord.',
    clinical: 'Mass lesions or edema within the rigid cranial vault elevate intracranial pressure, risking subfalcine, uncal (transtentorial), or cerebellar tonsillar herniation and Cushing triad (hypertension, bradycardia, irregular respirations).',
    explore: 'Rotate to the inferior surface. Find the brainstem in front of the cerebellum, then follow it toward the spinal cord.',
    reading: centralNervousSystem,
  },
  brainstem: {
    summary: 'From superior to inferior, the brainstem consists of the midbrain, pons and medulla. The medulla continues into the spinal cord.',
    bloodSupply: 'Vertebrobasilar system (vertebral, basilar, PICA, AICA, SCA, and paramedian pontine/medullary perforators).',
    function: 'Ascending and descending pathways travel alongside cranial nerve nuclei and circuits involved in breathing and arousal.',
    clinical: 'Unilateral brainstem strokes classically produce crossed neurological deficits—ipsilateral cranial nerve palsy paired with contralateral hemiparesis or hemisensory loss—because cranial nerve nuclei act ipsilaterally while long tracts decussate.',
    explore: 'Locate the bulge of the pons. Turn to a lateral view and predict where the fourth ventricle lies between the brainstem and cerebellum.',
    reading: centralNervousSystem,
  },
  'spinal cord': {
    summary: 'The cord occupies the vertebral canal. Its segments give rise to spinal nerve roots. Lower roots descend within the canal before reaching their exit levels.',
    bloodSupply: 'Single anterior spinal artery (anterior two-thirds) and paired posterior spinal arteries (dorsal columns), reinforced by segmental radicular arteries including the artery of Adamkiewicz (T9–T12).',
    function: 'Ascending tracts relay sensory signals and descending tracts carry motor commands. Local spinal circuits also mediate reflexes.',
    clinical: 'Terminates at the conus medullaris around L1–L2 in adults, making L3–L4 or L4–L5 safe for lumbar puncture. Hemisection produces Brown-Séquard syndrome (ipsilateral UMN weakness and vibration/proprioception loss; contralateral pain/temperature loss below the lesion).',
    explore: 'Compare the lower end of the cord with the lower end of the vertebral column. Why does a lumbar cord segment differ in height from the vertebra of the same number?',
    reading: centralNervousSystem,
  },
  'ventricular system of brain': {
    summary: 'The paired lateral ventricles communicate with the third ventricle through the interventricular foramina. The cerebral aqueduct connects the third ventricle to the fourth.',
    function: 'Cerebrospinal fluid circulates through these cavities before leaving the fourth ventricle for the subarachnoid space.',
    clinical: 'Obstruction within the ventricles (e.g., aqueductal stenosis) causes non-communicating hydrocephalus with upstream dilation, while impaired arachnoid granulation resorption causes communicating hydrocephalus. Normal pressure hydrocephalus presents with gait apraxia, urinary incontinence, and dementia ("wet, wobbly, wacky").',
    explore: 'Trace the route from one lateral ventricle. If the aqueduct were blocked, which cavities would lie upstream?',
    reading: openStax('Cerebrospinal fluid circulation', '13-3-circulation-and-the-central-nervous-system'),
  },
  'small intestine': {
    summary: 'Follow the digestive tract from the pylorus through the duodenum, jejunum and ileum to the cecum. The duodenum curves around the pancreatic head.',
    bloodSupply: 'Celiac trunk (proximal duodenum) and superior mesenteric artery (distal duodenum, jejunum, and ileum) via vasa recta and arterial arcades.',
    function: 'The duodenum receives bile and pancreatic secretions. Folds, villi and microvilli increase the area available for absorption.',
    clinical: 'Acute SMA thromboembolism causes acute mesenteric ischemia with severe abdominal pain out of proportion to physical exam. Postsurgical adhesions are the leading cause of small bowel obstruction, and terminal ileal disease (e.g., Crohn disease) causes vitamin B12 and bile acid malabsorption.',
    explore: 'Find the short curve beside the pancreas and the terminal loop near the cecum. Use these two landmarks to orient the intervening coils.',
    reading: openStax('The small and large intestines', '23-5-the-small-and-large-intestines'),
  },
  'visceral pleura': {
    summary: 'The visceral pleura covers the lung surface and extends into the fissures. At the lung root it reflects to become continuous with the parietal pleura.',
    innervation: 'Autonomic fibers from the pulmonary plexus only (insensitive to sharp somatic pain, unlike the somatically innervated parietal pleura).',
    function: 'A thin film of fluid between the layers lets the lung slide against the chest wall as the thorax moves.',
    clinical: 'Because it lacks somatic pain fibers, pure visceral pleural irritation is painless until inflammation involves the adjacent parietal pleura (pleuritic chest pain). Rupture of a subpleural apical bleb through the visceral pleura causes primary spontaneous pneumothorax.',
    explore: 'In the male thorax, compare stages three and four. Which layer would follow the lung as it moves? The reconstructed shells illustrate location. Their thickness and fissure detail are approximate.',
    reading: openStax('The lungs and pleura', '22-2-the-lungs'),
  },
  // ── Thorax & Heart ──────────────────────────────────────────────────────────
  sternum: {
    summary:
      'Flat midline bone of the anterior thoracic wall composed of the manubrium, body (gladiolus), and xiphoid process.',
    attachments:
      'Articulates with clavicles (sternoclavicular joints) and costal cartilages 1–7; anchors pectoralis major, sternocleidomastoid, and rectus abdominis.',
    bloodSupply: 'Internal thoracic (mammary) artery via sternal and perforating branches.',
    function: 'Protects the heart, great vessels, and thymus; anchors the anterior rib cage.',
    clinical:
      'The sternal angle (angle of Louis, manubriosternal joint) marks the 2nd costal cartilage, T4–T5 disc, tracheal bifurcation (carina), and aortic arch boundaries. Median sternotomy provides primary surgical access to the heart.',
  },
  manubrium: {
    summary:
      'Broad, trapezoidal superior segment of the sternum lying anterior to the superior mediastinum at T3–T4.',
    attachments:
      'Clavicular notches (SC joints), 1st costal cartilages, upper half of 2nd costal cartilages; origin of sternocleidomastoid, sternohyoid, and sternothyroid.',
    bloodSupply: 'Internal thoracic artery.',
    function: 'Transfers upper-limb axial loads from the clavicle to the thoracic skeleton and shields the aortic arch branches.',
    clinical:
      'The jugular (suprasternal) notch sits at T2–T3. Posteriorly lie the left brachiocephalic vein and thymus, which are at risk during sternal bone marrow aspiration or high sternotomy.',
  },
  diaphragm: {
    summary:
      'Dome-shaped musculotendinous partition separating the thoracic and abdominal cavities, inserting into a central tendon.',
    attachments:
      'Sternal (xiphoid process), costal (ribs 7–12), and lumbar (L1–L3 via right and left crura and arcuate ligaments) origins; central tendon insertion.',
    innervation: 'Phrenic nerve (C3–C5, motor and central sensory); lower intercostal and subcostal nerves (T6–T12, peripheral sensory).',
    bloodSupply: 'Pericardiacophrenic, musculophrenic, superior phrenic, and inferior phrenic arteries.',
    function: 'Primary muscle of inspiration; contraction flattens the domes, increasing vertical thoracic volume and creating negative intrathoracic pressure.',
    clinical:
      'Caval hiatus at T8 (IVC, right phrenic), esophageal hiatus at T10 (esophagus, vagal trunks), aortic hiatus at T12 (aorta, thoracic duct, azygos). Phrenic nerve injury causes paradoxical upward movement of the paralyzed hemidiaphragm on sniff test; irritation refers pain to the C3–C5 shoulder tip (Kehr sign).',
  },
  trachea: {
    summary:
      'Fibrocartilaginous airway extending from the cricoid cartilage (C6) to the carina (T4–T5), supported anteriorly by 16–20 C-shaped hyaline cartilage rings.',
    attachments:
      'Superiorly continuous with the larynx at C6; posteriorly bounded by the trachealis muscle abutting the esophagus; bifurcates into main bronchi at T4–T5.',
    innervation: 'Vagus nerve (CN X, recurrent laryngeal branches) for parasympathetic/sensory supply; sympathetic trunk for bronchodilation.',
    bloodSupply: 'Inferior thyroid arteries (cervical) and bronchial arteries (thoracic).',
    function: 'Conducts inspired and expired air while preventing collapse under negative intrathoracic pressure.',
    clinical:
      'Tracheostomy is performed at the 2nd–4th tracheal rings to avoid the thyroid ima artery and left brachiocephalic vein. Deviation of the trachea away from a hemithorax suggests tension pneumothorax or large pleural effusion.',
  },
  'main bronchus': {
    summary:
      'Primary airway branch arising at the carina (T4–T5) and entering the pulmonary hilum.',
    attachments:
      'Right main bronchus is wider, shorter, and more vertical (~25°); left main bronchus is narrower, longer, and more horizontal (~45°), passing beneath the aortic arch and anterior to the esophagus.',
    innervation: 'Pulmonary plexus (parasympathetic vagal bronchoconstriction; sympathetic bronchodilation).',
    bloodSupply: 'Bronchial arteries (from descending thoracic aorta) and bronchial veins (to azygos/hemiazygos).',
    function: 'Each main bronchus carries air to the lung on its own side. The right upper lobar bronchus lies above the pulmonary artery (eparterial). The left upper lobar bronchus lies below it (hyparterial).',
    clinical:
      'Aspirated foreign bodies lodge preferentially in the right main bronchus (and right lower lobe in upright patients) because of its wider caliber and steeper vertical angle.',
  },
  esophagus: {
    summary:
      'Muscular food conduit (~25 cm) descending from the cricopharyngeus (C6) through the posterior mediastinum and diaphragm (T10) to the gastric cardia.',
    attachments:
      'Upper third skeletal muscle, middle third mixed, lower third smooth muscle; four anatomical constrictions (UES at C6, aortic arch, left main bronchus, diaphragmatic hiatus at T10).',
    innervation: 'Recurrent laryngeal nerves (upper third) and esophageal plexus (vagal trunks and sympathetic T5–T9) for lower two-thirds.',
    bloodSupply: 'Inferior thyroid (cervical), thoracic aortic esophageal branches (thoracic), and left gastric/left inferior phrenic arteries (abdominal).',
    function: 'Propels swallowed boluses to the stomach via coordinated peristalsis while the lower esophageal sphincter prevents reflux.',
    clinical:
      'Submucosal veins of the distal esophagus form a portacaval anastomosis (left gastric vein to azygos system) that dilates into esophageal varices in portal hypertension. Left atrial enlargement can compress the mid-esophagus causing dysphagia.',
  },
  aorta: {
    summary:
      'Principal systemic elastic artery arising from the left ventricle and giving rise to the systemic arterial tree.',
    attachments:
      'Divided into ascending aorta (pericardial), aortic arch (superior mediastinum), descending thoracic aorta (posterior mediastinum), and abdominal aorta (retroperitoneum, T12–L4).',
    bloodSupply: 'Vasa vasorum supplying the tunica adventitia and outer media.',
    function: 'Distributes oxygenated blood to the entire systemic circulation and buffers systolic pulse pressure via elastic recoil (Windkessel effect).',
    clinical:
      'Aortic dissection (intimal tear propagating through the media) presents with sudden, tearing chest/back pain and blood-pressure asymmetry; Stanford Type A (ascending) requires emergent surgery, while Type B is typically managed medically.',
  },
  'ascending aorta': {
    summary:
      'Intrapericardial initial segment (~5 cm) extending from the aortic valve annulus at the left 3rd costal cartilage to the sternal angle (T4–T5).',
    attachments:
      'Enclosed with the pulmonary trunk inside the serous pericardium; its root forms three aortic sinuses (of Valsalva).',
    bloodSupply: 'Gives rise to only two branches: the right and left coronary arteries from the right and left aortic sinuses.',
    function: 'Receives high-pressure left ventricular ejection and perfuses the myocardium during diastole via the coronary ostia.',
    clinical:
      'Aneurysms or Type A dissections of the ascending aorta can extend proximally to cause acute aortic regurgitation, coronary ostial occlusion, or rupture into the pericardial sac causing lethal cardiac tamponade.',
  },
  'aortic arch': {
    summary:
      'Curved continuation of the ascending aorta in the superior mediastinum, arching posteriorly and to the left over the left main bronchus from T4–T5 anteriorly to T4–T5 posteriorly.',
    attachments:
      'Gives off three classic branches: brachiocephalic trunk, left common carotid artery, and left subclavian artery; tethered to the left pulmonary artery by the ligamentum arteriosum.',
    function: 'Directs high-pressure systemic flow to the head, neck, and upper limbs before continuing as the descending aorta.',
    clinical:
      'The left recurrent laryngeal nerve loops beneath the aortic arch just lateral to the ligamentum arteriosum; arch aneurysms can compress it, causing hoarseness (Ortner syndrome). Coarctation commonly occurs near the ligamentum arteriosum.',
  },
  'descending thoracic aorta': {
    summary:
      'Continuation of the aortic arch running in the posterior mediastinum from the lower border of T4 to the aortic hiatus of the diaphragm at T12.',
    attachments:
      'Begins to the left of the vertebral column and shifts toward the midline anteriorly by T12, lying posterior to the esophagus and left atrium.',
    bloodSupply: 'Gives rise to posterior intercostal (3rd–11th), subcostal, bronchial, esophageal, mediastinal, and superior phrenic arteries.',
    function: 'Perfuses the thoracic wall, posterior mediastinal viscera, and spinal cord (including via the artery of Adamkiewicz, typically T9–T12 on the left).',
    clinical:
      'Blunt deceleration trauma classically shears the aorta at the aortic isthmus just distal to the left subclavian artery where the mobile arch meets the fixed descending aorta. Surgical cross-clamping risks spinal cord ischemia.',
  },
  'pulmonary trunk': {
    summary:
      'Short (~5 cm) intrapericardial great vessel emerging from the right ventricular conus arteriosus and bifurcating into the right and left pulmonary arteries.',
    attachments:
      'Arises anterior and to the left of the ascending aorta, then passes posteriorly under the aortic arch to divide at the level of T4–T5.',
    function: 'Carries deoxygenated venous blood from the right ventricle into the low-resistance pulmonary circulation.',
    clinical:
      'Saddle pulmonary embolus lodges at the bifurcation of the pulmonary trunk, causing abrupt right ventricular strain, obstructive shock, and acute dyspnea.',
  },
  'pulmonary artery': {
    summary:
      'Paired vessels (right and left) branching from the pulmonary trunk to deliver deoxygenated blood to each lung.',
    attachments:
      'Right pulmonary artery passes posteriorly behind the ascending aorta and SVC; left pulmonary artery is shorter and arches over the left main bronchus, linked to the aortic arch by the ligamentum arteriosum.',
    function: 'Delivers deoxygenated mixed venous blood to the alveolar capillary beds for oxygenation.',
    clinical:
      'Mean pulmonary artery pressure ≥20 mmHg defines pulmonary hypertension, which increases right ventricular afterload and leads to cor pulmonale.',
  },
  'pulmonary vein': {
    summary:
      'Typically four valveless veins (right and left superior and inferior) returning oxygenated blood from the lungs to the posterior wall of the left atrium.',
    attachments:
      'Form the most anterior and inferior structures at the pulmonary hila; enter the smooth posterior left atrial wall.',
    function: 'Completes the pulmonary circuit by delivering freshly oxygenated blood to the left heart.',
    clinical:
      'Myocardial sleeves extending into the pulmonary vein ostia are the most common ectopic trigger site for atrial fibrillation, targeted by catheter pulmonary vein isolation (ablation).',
  },
  'superior vena cava': {
    summary:
      'Large valveless vein formed at the right 1st costal cartilage by the union of the right and left brachiocephalic veins, draining into the superior right atrium at the 3rd costal cartilage.',
    attachments:
      'Descends to the right of the ascending aorta; receives the azygos vein posteriorly just before entering the pericardium.',
    function: 'Returns venous blood from the head, neck, upper limbs, and thoracic wall to the right atrium.',
    clinical:
      'Compression by bronchogenic carcinoma (especially right upper lobe) or mediastinal lymphoma causes SVC syndrome: facial/upper-limb edema, plethora, and dilated chest wall collaterals.',
  },
  'inferior vena cava': {
    summary:
      'Largest vein in the body, formed at L5 by the common iliac veins and ascending retroperitoneally to the right of the abdominal aorta to enter the right atrium.',
    attachments:
      'Grooves the posterior surface of the liver (receiving hepatic veins), pierces the central tendon of the diaphragm at T8, and enters the inferior right atrium.',
    function: 'Returns venous blood from the lower limbs, pelvis, abdominal wall, kidneys, and liver (via hepatic veins) to the right heart.',
    clinical:
      'IVC filters are placed infrarenally to prevent lower-extremity DVT from embolizing to the lungs. Renal cell carcinoma has a classic propensity to invade the renal vein and extend into the IVC.',
  },
  'azygos vein': {
    summary:
      'Unpaired paravertebral vein ascending on the right side of the thoracic vertebral bodies (T12–T4) to arch over the right lung root and drain into the SVC.',
    attachments:
      'Formed by the right ascending lumbar and subcostal veins; receives right posterior intercostal veins, hemiazygos, accessory hemiazygos, and esophageal/bronchial veins.',
    function: 'Drains the posterior thoracic wall and provides a major collateral bypass connecting the IVC and SVC.',
    clinical:
      'In SVC or IVC obstruction, the azygos system dilates markedly to shunt blood around the blockage; an enlarged azygos arch can mimic a right paratracheal mass on chest radiograph.',
  },
  'hemiazygos vein': {
    summary:
      'Left-sided paravertebral vein ascending along the lower thoracic vertebrae (T12–T9) before crossing midline posterior to the aorta to join the azygos vein.',
    attachments:
      'Formed by the left ascending lumbar and subcostal veins; drains the left 9th–11th posterior intercostal veins and lower esophageal veins.',
    function: 'Drains the lower left posterior thoracic wall into the azygos system.',
    clinical:
      'Forms part of the left-sided collateral venous pathway connecting the left renal vein and inferior vena cava to the superior vena cava.',
  },
  'right atrium': {
    summary:
      'Right-most cardiac chamber forming the right heart border; composed of a smooth posterior sinus venarum and a rough anterior wall lined by pectinate muscles.',
    attachments:
      'Receives the SVC, IVC, and coronary sinus; separated internally by the crista terminalis and from the left atrium by the interatrial septum bearing the fossa ovalis.',
    innervation: 'SA node (at the superior crista terminalis) and AV node (in the triangle of Koch) regulated by cardiac plexus.',
    bloodSupply: 'Right coronary artery (SA nodal branch in ~60%, AV nodal branch in ~85%).',
    function: 'Receives systemic venous return and delivers it across the tricuspid valve into the right ventricle.',
    clinical:
      'A patent foramen ovale (incomplete fusion of septum primum and secundum at the fossa ovalis) occurs in ~25% of adults and can allow paradoxical emboli from venous thrombosis to reach the systemic circulation.',
  },
  'left atrium': {
    summary:
      'Posterior-most cardiac chamber forming the base of the heart, receiving oxygenated blood from four pulmonary veins.',
    attachments:
      'Lies directly anterior to the esophagus and tracheal bifurcation (carina); opens anteriorly into the left ventricle via the mitral valve.',
    bloodSupply: 'Left circumflex artery.',
    function: 'Collects pulmonary venous return and provides atrial kick (~20% of left ventricular filling) during late diastole.',
    clinical:
      'Left atrial enlargement (e.g., mitral stenosis) can splay the carina on chest X-ray, compress the esophagus (dysphagia), or compress the left recurrent laryngeal nerve (hoarseness). Stasis in the left atrial appendage promotes thromboembolism in atrial fibrillation.',
  },
  'right ventricle': {
    summary:
      'Crescent-shaped, thin-walled anterior cardiac chamber forming most of the sternocostal (anterior) surface of the heart.',
    attachments:
      'Contains trabeculae carneae, three papillary muscles, the moderator band (septomarginal trabecula carrying the right bundle branch), and the smooth conus arteriosus leading to the pulmonary valve.',
    bloodSupply: 'Right coronary artery (right marginal branch) and anterior interventricular (LAD) branches anteriorly.',
    function: 'Pumps deoxygenated blood into the low-pressure pulmonary circuit (~25/5 mmHg).',
    clinical:
      'Because it lies directly behind the sternum, the right ventricle is the chamber most frequently injured in penetrating anterior chest trauma.',
  },
  'left ventricle': {
    summary:
      'Conical, thick-walled (~3× thicker than RV) cardiac chamber forming the apex and most of the left and diaphragmatic surfaces of the heart.',
    attachments:
      'Contains fine trabeculae carneae, two large papillary muscles (anterolateral and posteromedial), and the smooth aortic vestibule leading to the aortic valve.',
    bloodSupply: 'LAD (anterior wall, apex, anterior two-thirds of septum), LCx (lateral wall), and PDA (inferior wall, posterior one-third of septum).',
    function: 'Generates high systemic pressure (~120/80 mmHg) to perfuse the entire systemic circulation.',
    clinical:
      'The posteromedial papillary muscle has a single blood supply (PDA), making it far more vulnerable to ischemic rupture and acute severe mitral regurgitation after inferior MI than the dual-supplied anterolateral muscle (LAD + LCx).',
  },
  'mitral valve': {
    summary:
      'Left atrioventricular (bicuspid) valve positioned between the left atrium and left ventricle, comprising anterior and posterior leaflets anchored by chordae tendineae.',
    attachments:
      'Anchored to the fibrous mitral annulus; leaflets tethered to both anterolateral and posteromedial papillary muscles.',
    function: 'Permits unimpeded left ventricular filling in diastole and prevents retrograde flow into the left atrium during ventricular systole.',
    clinical:
      'Best auscultated at the cardiac apex (left 5th intercostal space, midclavicular line). Rheumatic heart disease classically causes mitral stenosis (opening snap + diastolic rumble); papillary muscle rupture or myxomatous degeneration causes holosystolic mitral regurgitation.',
  },
  'tricuspid valve': {
    summary:
      'Right atrioventricular valve separating the right atrium and right ventricle, consisting of anterior, posterior, and septal leaflets.',
    attachments:
      'Anchored to the right fibrous ring with chordae tendineae attached to the anterior, posterior, and septal papillary muscles.',
    function: 'Ensures unidirectional flow from the right atrium to the right ventricle and prevents systolic backflow.',
    clinical:
      'Best auscultated at the left lower sternal border (4th–5th ICS). Tricuspid valve endocarditis (often Staphylococcus aureus) is classically associated with intravenous drug use and causes septic pulmonary emboli.',
  },
  'aortic valve': {
    summary:
      'Semilunar valve at the left ventricular outflow tract consisting of right, left, and posterior (non-coronary) cusps.',
    attachments:
      'Forms the aortic root at the level of the left 3rd costal cartilage; coronary arteries arise immediately above the right and left cusps.',
    function: 'Opens during ventricular systole and snaps shut in diastole (S2, A2 component) to maintain systemic diastolic pressure and coronary perfusion.',
    clinical:
      'Best auscultated at the right 2nd intercostal space at the sternal border. Calcific aortic stenosis (or early degeneration of a bicuspid aortic valve) produces a crescendo-decrescendo systolic murmur radiating to the carotids and the triad of angina, syncope, and dyspnea.',
  },
  'pulmonary valve': {
    summary:
      'Semilunar valve at the apex of the right ventricular conus arteriosus with anterior, left, and right cusps.',
    attachments:
      'Lies anterior and superior to the aortic valve at the left 3rd costal cartilage.',
    function: 'Opens in right ventricular systole and closes in diastole (P2 component of S2) to prevent pulmonary regurgitation.',
    clinical:
      'Best auscultated at the left 2nd intercostal space at the sternal border. Physiologic splitting of S2 (A2 before P2) widens on inspiration as increased venous return delays pulmonary valve closure.',
  },
  'coronary sinus': {
    summary:
      'Wide venous channel (~2–3 cm) running in the posterior atrioventricular (coronary) sulcus and draining most of the myocardium into the right atrium.',
    attachments:
      'Receives the great, middle, and small cardiac veins; opens into the right atrium between the IVC orifice and tricuspid valve, guarded by the Thebesian valve.',
    function: 'Collects ~75% of cardiac venous return and delivers it to the right atrium.',
    clinical:
      'Cannulated via the right atrium for biventricular pacemaker (CRT) left ventricular lead placement and retrograde cardioplegia during cardiac surgery.',
  },
  'left coronary artery': {
    summary:
      'Short main stem (~1–2 cm) arising from the left aortic sinus, passing between the pulmonary trunk and left auricle before bifurcating into the LAD and LCx.',
    bloodSupply: 'Supplies the anterior and lateral left ventricle, apex, left atrium, and anterior two-thirds of the interventricular septum.',
    function: 'Provides the majority of arterial perfusion to the left ventricular myocardium.',
    clinical:
      'Occlusion of the left main coronary artery ("widow-maker") compromises both LAD and LCx territories, often causing massive anterior/lateral MI and cardiogenic shock.',
  },
  'right coronary artery': {
    summary:
      'Major coronary artery arising from the right aortic sinus and coursing along the right atrioventricular groove to the posterior crux of the heart.',
    bloodSupply: 'Gives off SA nodal (~60%), right marginal, AV nodal (~85%), and posterior descending (PDA, in ~85% right-dominant hearts) branches.',
    function: 'Perfuses the right atrium, right ventricle, conduction nodes, and usually the inferior LV wall and posterior third of the interventricular septum.',
    clinical:
      'RCA occlusion causes inferior wall MI (ST elevation in leads II, III, aVF), frequently complicated by bradycardia or AV block due to SA/AV nodal ischemia and right ventricular infarction.',
  },
  'left anterior descending artery': {
    summary:
      'Anterior interventricular branch of the left coronary artery descending in the anterior interventricular sulcus toward the cardiac apex.',
    bloodSupply: 'Gives off diagonal branches to the anterior LV wall and septal perforators to the anterior two-thirds of the interventricular septum and bundle branches.',
    function: 'Perfuses the largest territory of left ventricular myocardium, including the anterior wall, apex, and anterior septum.',
    clinical:
      'Most commonly occluded coronary artery in myocardial infarction; occlusion causes anterior/anteroseptal STEMI (leads V1–V4) and risks ventricular septal rupture or left anterior aneurysm.',
  },
  'left circumflex artery': {
    summary:
      'Branch of the left coronary artery curving posteriorly in the left atrioventricular sulcus around the left border of the heart.',
    bloodSupply: 'Gives off obtuse marginal branches supplying the lateral and posterior-lateral left ventricle, left atrium, and PDA in ~8–10% (left-dominant) hearts.',
    function: 'Perfuses the lateral wall of the left ventricle and the left atrium.',
    clinical:
      'LCx occlusion produces lateral wall MI (ST elevation in leads I, aVL, V5–V6) and may cause anterolateral papillary muscle dysfunction.',
  },
  lungs: {
    summary:
      'Paired spongy respiratory organs occupying the pleural cavities; the right lung has 3 lobes (horizontal and oblique fissures) and the left lung has 2 lobes (oblique fissure) plus the cardiac notch and lingula.',
    attachments:
      'Invested in visceral pleura; anchored medially at the hilum by the pulmonary root (bronchus, pulmonary artery, pulmonary veins, lymphatics) and inferiorly by the pulmonary ligament.',
    innervation: 'Pulmonary plexus (parasympathetic vagal afferents/efferents; sympathetic T1–T4). Visceral pleura is insensitive to pain; parietal pleura is pain-sensitive.',
    bloodSupply: 'Dual circulation: pulmonary arteries/veins (gas exchange) and bronchial arteries/veins (systemic nutrition of airways).',
    function: 'Performs alveolar–capillary gas exchange (O₂ uptake and CO₂ elimination) across an ~70 m² blood–air barrier.',
    clinical:
      'Thoracentesis is performed along the superior border of a rib (typically 7th–9th ICS, midaxillary/posterior axillary line) to avoid the neurovascular bundle (VAN) in the costal groove.',
  },
  'costal cartilage': {
    summary:
      'Bars of hyaline cartilage connecting the anterior ends of ribs 1–7 directly to the sternum (true ribs) and ribs 8–10 indirectly via the costal margin (false ribs).',
    attachments:
      'Articulate laterally with anterior rib shafts at costochondral junctions and medially with sternal costal notches (ribs 1–7) or adjacent cartilages (ribs 8–10).',
    bloodSupply: 'Perichondrial branches of the internal thoracic and intercostal arteries.',
    function: 'Adds elastic compliance to the anterior thoracic cage so the rib cage can expand during inspiration without fracturing.',
    clinical:
      'The 2nd costal cartilage articulates at the sternal angle (angle of Louis, T4–T5), the key surface landmark for counting intercostal spaces. Inflammation of the costochondral or costosternal junctions causes localized anterior chest pain (costochondritis; Tietze syndrome when accompanied by visible swelling).',
  },
  'bronchopulmonary segment': {
    summary:
      'Pyramidal, anatomically and functionally independent subdivision of a lung lobe (10 on the right, 8–10 on the left) separated from neighbors by thin connective-tissue septa.',
    attachments:
      'Each segment is supplied centrally by a single tertiary (segmental) bronchus and accompanying branch of the pulmonary artery; pulmonary veins run peripherally in the intersegmental planes.',
    innervation: 'Pulmonary plexus autonomic fibers traveling along the segmental bronchus and vessels.',
    bloodSupply: 'Central segmental branch of the pulmonary artery and bronchial artery; drained by intersegmental tributaries of the pulmonary veins.',
    function: 'Serves as the smallest surgically resectable functional unit of lung parenchyma with its own dedicated airway and arterial supply.',
    clinical:
      'Because intersegmental pulmonary veins mark the boundaries between segments, thoracic surgeons can resect a diseased bronchopulmonary segment (segmentectomy) while preserving adjacent healthy lung tissue. Supine aspiration classically targets the superior segment of the right lower lobe.',
  },
  lingula: {
    summary:
      'Tongue-like inferior projection of the left upper lobe composed of superior and inferior lingular bronchopulmonary segments, representing the left-sided homologue of the right middle lobe.',
    attachments:
      'Projects anteroinferiorly below the cardiac notch of the left lung, resting directly against the left border of the heart anterior to the oblique fissure.',
    innervation: 'Left pulmonary plexus.',
    bloodSupply: 'Lingular branches of the left pulmonary artery; drained by the left superior pulmonary vein.',
    function: 'Contributes anterior lower-zone gas exchange in the left upper lobe alongside the cardiac border.',
    clinical:
      'Consolidation or pneumonia of the lingula obliterates the left heart border on a PA chest radiograph (classic left-sided silhouette sign), analogous to right middle lobe pneumonia obscuring the right heart border.',
  },
  'hilum of lung': {
    summary:
      'Wedge-shaped depression on the mediastinal surface of each lung where the pulmonary root enters and exits, surrounded by the pleural reflection (pulmonary sleeve and ligament).',
    attachments:
      'Transmits the main bronchus, pulmonary artery, superior and inferior pulmonary veins, bronchial vessels, pulmonary autonomic plexus, and hilar lymph nodes.',
    bloodSupply: 'Bronchial arteries and pulmonary vessels passing through the root.',
    function: 'Serves as the vascular, airway, neural, and lymphatic gateway between the mediastinum and lung parenchyma.',
    clinical:
      'Root orientation differs by side: on the right, the eparterial bronchus lies posterior and superior to the pulmonary artery (RALS: Right Anterior, Left Superior for the pulmonary artery); pulmonary veins lie most anterior and inferior bilaterally. Hilar lymphadenopathy is a hallmark of sarcoidosis, tuberculosis, and bronchogenic carcinoma.',
  },

  // ── Spine & Back ────────────────────────────────────────────────────────────
  atlas: {
    summary:
      'First cervical vertebra (C1): a bony ring lacking both a vertebral body and a spinous process, composed of anterior and posterior arches and two lateral masses.',
    attachments:
      'Superior articular facets cradle the occipital condyles (atlanto-occipital joint); anterior arch articulates with the dens of C2; transverse ligament holds the dens against the anterior arch.',
    function: 'Supports the skull and permits ~50% of cervical flexion/extension ("nodding yes") at the atlanto-occipital joints.',
    clinical:
      'Axial loading to the vertex of the head (e.g., shallow diving) causes a Jefferson burst fracture of the C1 ring, typically spreading the lateral masses outward without immediate cord compression.',
  },
  axis: {
    summary:
      'Second cervical vertebra (C2), uniquely distinguished by the superiorly projecting odontoid process (dens), which embryologically represents the body of C1.',
    attachments:
      'Dens pivots inside the anterior arch of C1 and transverse ligament; alar ligaments check excessive rotation; bifid spinous process anchors suboccipital muscles.',
    function: 'Forms the pivot for the median atlanto-axial joint, generating ~50% of all cervical axial rotation ("shaking no").',
    clinical:
      'Hyperextension injury (judicial hanging, motor vehicle collision) causes a Hangman fracture of the C2 pars interarticularis. Rheumatoid arthritis can erode the transverse ligament, causing lethal atlanto-axial subluxation.',
  },
  'cervical vertebra': {
    summary:
      'Typical neck vertebrae (C3–C6; C7 vertebra prominens) characterized by small oval bodies, triangular vertebral foramina, bifid spinous processes, and transverse foramina.',
    attachments:
      'Uncinate processes form uncovertebral (Luschka) joints; transverse foramina of C1–C6 transmit the vertebral arteries (C7 transmits only small accessory vertebral veins).',
    function: 'Provides high multiplanar mobility of the neck while protecting the cervical spinal cord and vertebral arteries.',
    clinical:
      'Cervical spinal nerves exit ABOVE their numbered vertebra (C1–C7 above C1–C7; C8 below C7). A C5–C6 disc herniation therefore compresses the C6 nerve root (biceps/brachioradialis reflex, lateral forearm/thumb sensory loss).',
  },
  'thoracic vertebra': {
    summary:
      'Twelve mid-back vertebrae (T1–T12) featuring heart-shaped bodies, circular vertebral foramina, long inferiorly sloping spinous processes, and costal facets for rib articulation.',
    attachments:
      'Superior/inferior costal demifacets on bodies articulate with rib heads; transverse costal facets (T1–T10) articulate with rib tubercles.',
    function: 'Stabilizes the thoracic cage and permits axial rotation while limiting flexion and extension.',
    clinical:
      'Osteoporotic anterior wedge compression fractures most commonly affect the mid-to-lower thoracic spine, causing progressive thoracic kyphosis ("dowager hump").',
  },
  'lumbar vertebra': {
    summary:
      'Five robust lower-back vertebrae (L1–L5) with massive kidney-shaped bodies, thick horizontal hatchet-shaped spinous processes, and sagittally oriented facet joints.',
    attachments:
      'Lacks costal facets and transverse foramina; mammillary processes on superior articular processes anchor multifidus; psoas major arises from L1–L5 bodies and discs.',
    function: 'Bears maximum axial compressive load of the trunk and permits flexion/extension while resisting axial rotation.',
    clinical:
      'Lumbar puncture is safely performed at L3–L4 or L4–L5 (intercristal/Tuffier line = L4) below the adult conus medullaris (L1–L2). Posterolateral L4–L5 disc herniation compresses the traversing L5 root; L5–S1 compresses S1.',
  },
  sacrum: {
    summary:
      'Large triangular wedge formed by the fusion of five sacral vertebrae (S1–S5), forming the posterior wall of the bony pelvis.',
    attachments:
      'Articulates superiorly with L5 (lumbosacral joint), laterally with the ilia (sacroiliac joints), and inferiorly with the coccyx; anterior/posterior sacral foramina transmit S1–S4 rami.',
    function: 'Transmits weight from the vertebral column to the pelvic girdle and protects the cauda equina and sacral plexus.',
    clinical:
      'The sacral hiatus (unfused S5 lamina) provides access for caudal epidural anesthesia. Ankylosing spondylitis classically begins with bilateral sacroiliitis at the SI joints.',
  },
  'intervertebral disc': {
    summary:
      'Secondary cartilaginous (symphysis) joint between adjacent vertebral bodies, consisting of an outer collagenous annulus fibrosus and a gelatinous central nucleus pulposus.',
    attachments:
      'Bound tightly to vertebral endplates and reinforced anteriorly by the broad anterior longitudinal ligament and posteriorly by the narrower posterior longitudinal ligament.',
    bloodSupply: 'Avascular in adults; nourished by diffusion across the cartilaginous vertebral endplates.',
    function: 'Absorbs axial compressive shock, maintains intervertebral foraminal height, and permits segmental spinal motion.',
    clinical:
      'Because the posterior longitudinal ligament is narrowest laterally, nucleus pulposus herniation occurs most often posterolaterally (L4–L5 or L5–S1), compressing the traversing lower nerve root and causing sciatica.',
  },
  trapezius: {
    summary:
      'Large triangular superficial back muscle with descending (upper), transverse (middle), and ascending (lower) fibers spanning the occiput, neck, and thoracic spine to the shoulder girdle.',
    attachments:
      'Origin: external occipital protuberance, nuchal ligament, spinous processes C7–T12. Insertion: lateral third of clavicle, acromion, and spine of scapula.',
    innervation: 'Spinal accessory nerve (CN XI) for motor; C3–C4 anterior rami for proprioception.',
    bloodSupply: 'Transverse cervical artery (from thyrocervical trunk).',
    function: 'Upper fibers elevate scapula, middle fibers retract, lower fibers depress; upper and lower fibers cooperate to upwardly rotate the glenoid during arm abduction above 90°.',
    clinical:
      'CN XI injury in the posterior triangle of the neck (e.g., lymph node biopsy) causes shoulder droop, weakness shrugging against resistance, and inability to abduct the arm past horizontal.',
  },
  'latissimus dorsi': {
    summary:
      'Broad, fan-shaped superficial muscle of the lower back forming the posterior axillary fold.',
    attachments:
      'Origin: spinous processes T7–L5, thoracolumbar fascia, iliac crest, lower 3–4 ribs. Insertion: floor of the intertubercular (bicipital) sulcus of the humerus.',
    innervation: 'Thoracodorsal nerve (C6–C8, from posterior cord of brachial plexus).',
    bloodSupply: 'Thoracodorsal artery (branch of subscapular artery).',
    function: 'Extends, adducts, and medially rotates the humerus ("climbing/swimming muscle"); raises trunk toward fixed arms.',
    clinical:
      'Thoracodorsal nerve injury (e.g., axillary lymph node dissection) impairs pulling up on crutches or climbing. The muscle is a workhorse pedicled flap for breast and chest-wall reconstruction.',
  },
  'erector spinae': {
    summary:
      'Primary deep intrinsic back extensor group arranged in three vertical columns from lateral to medial: iliocostalis, longissimus, and spinalis ("I Love Spine").',
    attachments:
      'Origin: common tendon from posterior iliac crest, sacrum, and lumbar spinous processes. Insertion: ribs, transverse processes, and spinous processes up to the mastoid/occiput.',
    innervation: 'Posterior (dorsal) rami of spinal nerves.',
    bloodSupply: 'Posterior branches of posterior intercostal, subcostal, and lumbar arteries.',
    function: 'Bilaterally extends the vertebral column and maintains erect posture; unilaterally laterally flexes the spine and controls forward bending eccentrically.',
    clinical:
      'Intrinsic back muscles are the only limb/trunk muscles supplied by posterior primary rami. Spasm or strain of the lumbar erector spinae is a common cause of mechanical low back pain.',
  },
  'psoas major': {
    summary:
      'Long fusiform posterior abdominal wall muscle that joins iliacus to form the iliopsoas, the strongest hip flexor.',
    attachments:
      'Origin: transverse processes and vertebral bodies/discs of T12–L5. Insertion: passes deep to the inguinal ligament to insert on the lesser trochanter of the femur.',
    innervation: 'Anterior rami of lumbar spinal nerves (L1–L3).',
    bloodSupply: 'Lumbar branches of the iliolumbar artery and lumbar arteries.',
    function: 'Primary flexor of the thigh at the hip; flexes the lumbar trunk when the lower limb is fixed.',
    clinical:
      'The lumbar plexus forms within its substance. Infection (e.g., vertebral TB/Pott disease) can track inside the psoas sheath into the femoral triangle; a positive psoas sign (pain on right hip extension) indicates retrocecal appendicitis.',
  },

  // ── Upper Limb ──────────────────────────────────────────────────────────────
  clavicle: {
    summary:
      'S-shaped subcutaneous strut (convex anteriorly medially, concave anteriorly laterally) forming the sole bony bridge between the upper limb and axial skeleton.',
    attachments:
      'Articulates medially with the manubrium (SC joint) and laterally with the acromion (AC joint); anchored to the coracoid by the coracoclavicular ligaments.',
    bloodSupply: 'Suprascapular and thoracoacromial arteries (no medullary cavity; ossifies intramembranously first in the embryo).',
    function: 'Holds the glenohumeral joint laterally away from the trunk to maximize arm mobility and transmits impact forces to the sternum.',
    clinical:
      'Most frequently fractured bone in the body, typically at the junction of the middle and lateral thirds; the medial fragment elevates (pulled by SCM) and the lateral fragment drops (gravity + pectoralis major), threatening the subclavian vessels and brachial plexus.',
  },
  scapula: {
    summary:
      'Flat triangular bone resting over ribs 2–7 posteriorly, providing a mobile platform for the glenohumeral joint.',
    attachments:
      'Bears the spine/acromion, coracoid process, glenoid cavity, and supraspinous, infraspinous, and subscapular fossae; linked to the trunk almost entirely by muscles.',
    bloodSupply: 'Rich scapular anastomosis (suprascapular, dorsal scapular, and circumflex scapular arteries).',
    function: 'Provides broad muscular leverage and rotates ~60° during full arm abduction (scapulohumeral rhythm).',
    clinical:
      'The rich peri-scapular collateral anastomosis allows blood to bypass a subclavian or proximal axillary artery ligation proximal to the subscapular artery.',
  },
  humerus: {
    summary:
      'Long bone of the arm articulating proximally with the glenoid cavity and distally with the radius (capitulum) and ulna (trochlea).',
    attachments:
      'Greater tubercle (supraspinatus, infraspinatus, teres minor), lesser tubercle (subscapularis), deltoid tuberosity, radial groove, and medial/lateral epicondyles.',
    bloodSupply: 'Anterior and posterior circumflex humeral arteries (head) and profunda brachii/brachial nutrient arteries (shaft).',
    function: 'Forms the primary lever arm of the upper extremity connecting shoulder mobility to elbow flexion/extension.',
    clinical:
      'Three classic fracture–nerve pairings: surgical neck → axillary nerve (deltoid paralysis); midshaft (radial groove) → radial nerve (wrist drop); medial epicondyle → ulnar nerve (claw hand). Supracondylar fractures in children risk brachial artery injury (Volkmann ischemic contracture).',
  },
  radius: {
    summary:
      'Lateral (thumb-side) forearm bone that pivots around the ulna during pronation and supination and bears ~80% of axial wrist load.',
    attachments:
      'Proximal radial head articulates with the capitulum and radial notch of the ulna; radial tuberosity receives biceps brachii; distal end articulates with scaphoid and lunate.',
    bloodSupply: 'Radial and anterior interosseous arteries.',
    function: 'Transmits hand/wrist loads proximally and rotates over the ulna to orient the palm.',
    clinical:
      'Fall on an outstretched hand (FOOSH) causes a Colles fracture (distal radius fracture with dorsal angulation/"dinner fork" deformity). In toddlers, longitudinal traction can pull the radial head out of the annular ligament (nursemaid elbow).',
  },
  ulna: {
    summary:
      'Medial (pinky-side) stabilizing forearm bone forming the primary hinge of the elbow via its olecranon and trochlear notch.',
    attachments:
      'Olecranon receives triceps brachii; coronoid process/ulnar tuberosity receives brachialis; distal ulnar head articulates with the radius at the DRUJ (separated from carpals by the TFCC).',
    bloodSupply: 'Ulnar and anterior interosseous arteries.',
    function: 'Provides the stable axis of the elbow hinge and the fixed post around which the radius rotates.',
    clinical:
      'A direct blow to the raised forearm produces a "nightstick" ulnar shaft fracture. A Monteggia fracture pairs a proximal ulnar fracture with radial head dislocation (risking posterior interosseous nerve injury).',
  },
  scaphoid: {
    summary:
      'Largest boat-shaped bone of the proximal carpal row, lying directly in the floor of the anatomical snuffbox.',
    attachments:
      'Articulates proximally with the distal radius and distally with trapezium, trapezoid, and capitate; its tubercle anchors the flexor retinaculum.',
    bloodSupply: 'Retrograde blood supply via dorsal carpal branches of the radial artery entering distally.',
    function: 'Bridges the proximal and distal carpal rows, transmitting axial loads from the thumb and palm to the radius.',
    clinical:
      'Most commonly fractured carpal bone (after FOOSH); presents with anatomical snuffbox tenderness. Because of retrograde blood flow, waist or proximal-pole fractures carry high risk of avascular necrosis and nonunion.',
  },
  lunate: {
    summary:
      'Crescent-shaped central bone of the proximal carpal row articulating with the distal radius and capitate.',
    attachments:
      'Bound to the scaphoid (scapholunate ligament) and triquetrum (lunotriquetral ligament); sits directly dorsal to the carpal tunnel.',
    bloodSupply: 'Palmar and dorsal carpal arches.',
    function: 'Acts as the central keystone of the radiocarpal and midcarpal joints.',
    clinical:
      'Most commonly dislocated carpal bone; anterior (volar) dislocation into the carpal tunnel acutely compresses the median nerve. Idiopathic avascular necrosis of the lunate is Kienböck disease.',
  },
  trapezium: {
    summary:
      'Most lateral bone of the distal carpal row with a saddle-shaped distal facet for the 1st metacarpal.',
    attachments:
      'Articulates with scaphoid, trapezoid, and 1st/2nd metacarpals; its palmar tubercle anchors the lateral flexor retinaculum and thenar muscles.',
    bloodSupply: 'Radial artery carpal branches.',
    function: 'Forms the saddle-shaped 1st carpometacarpal (CMC) joint enabling thumb opposition, abduction, and circumduction.',
    clinical:
      'The 1st CMC (trapeziometacarpal) joint is a hallmark site of osteoarthritis, causing pain at the base of the thumb with pinching and grasping.',
  },
  hamate: {
    summary:
      'Wedge-shaped medial bone of the distal carpal row characterized by a prominent palmar hook (hamulus).',
    attachments:
      'Articulates with 4th and 5th metacarpals, triquetrum, and capitate; the hook anchors the flexor retinaculum and forms the lateral wall of Guyon canal.',
    bloodSupply: 'Ulnar artery carpal branches.',
    function: 'Stabilizes the ulnar side of the wrist and protects the ulnar nerve and artery.',
    clinical:
      'Fracture of the hook of the hamate (classic in golfers, baseball batters, and cyclists) injures the adjacent deep branch of the ulnar nerve, causing intrinsic hand muscle weakness and hypothenar pain.',
  },
  pisiform: {
    summary:
      'Pea-shaped sesamoid bone embedded within the tendon of flexor carpi ulnaris on the palmar surface of the triquetrum.',
    attachments:
      'Anchors flexor carpi ulnaris, abductor digiti minimi, and the medial flexor retinaculum; forms the medial boundary of Guyon (ulnar) canal.',
    bloodSupply: 'Ulnar artery branches.',
    function: 'Increases the mechanical lever arm of flexor carpi ulnaris and shields the ulnar neurovascular bundle.',
    clinical:
      'Palpable at the proximal medial palm; together with the hook of the hamate it forms the ulnar canal (Guyon canal), where ulnar nerve compression causes palmar/dorsal-sparing ulnar neuropathy.',
  },
  deltoid: {
    summary:
      'Multipennate triangular cap of the shoulder composed of anterior (clavicular), middle (acromial), and posterior (spinal) parts.',
    attachments:
      'Origin: lateral third of clavicle, acromion, spine of scapula. Insertion: deltoid tuberosity of the humerus.',
    innervation: 'Axillary nerve (C5–C6).',
    bloodSupply: 'Posterior circumflex humeral artery and deltoid branch of thoracoacromial artery.',
    function: 'Middle fibers are the primary shoulder abductor (15°–90°); anterior fibers flex and medially rotate; posterior fibers extend and laterally rotate.',
    clinical:
      'Axillary nerve injury (surgical neck humeral fracture or inferior shoulder dislocation) causes deltoid atrophy (flattened shoulder contour), inability to abduct past 15°, and sensory loss over the regimental badge area.',
  },
  supraspinatus: {
    summary:
      'Superior rotator cuff muscle passing beneath the coracoacromial arch and subacromial bursa to the top of the humeral head.',
    attachments:
      'Origin: supraspinous fossa of scapula. Insertion: superior facet of the greater tubercle of the humerus.',
    innervation: 'Suprascapular nerve (C5–C6).',
    bloodSupply: 'Suprascapular artery.',
    function: 'Initiates the first 15° of arm abduction and stabilizes the humeral head within the glenoid cavity.',
    clinical:
      'Most frequently torn rotator cuff tendon due to repetitive impingement under the acromion and a hypovascular "critical zone" near its insertion; tested with the Empty Can (Jobe) test and painful arc (60°–120°).',
  },
  infraspinatus: {
    summary:
      'Thick triangular posterior rotator cuff muscle occupying the infraspinous fossa.',
    attachments:
      'Origin: infraspinous fossa of scapula. Insertion: middle facet of the greater tubercle of the humerus.',
    innervation: 'Suprascapular nerve (C5–C6).',
    bloodSupply: 'Suprascapular and circumflex scapular arteries.',
    function: 'Primary lateral (external) rotator of the arm and posterior dynamic stabilizer of the glenohumeral joint.',
    clinical:
      'Compression of the suprascapular nerve at the spinoglenoid notch (e.g., paralabral ganglion cyst in overhead athletes) causes isolated infraspinatus atrophy and weak external rotation while sparing supraspinatus.',
  },
  'teres minor': {
    summary:
      'Narrow posterior rotator cuff muscle lying immediately inferior to infraspinatus and forming the superior boundary of the quadrangular space.',
    attachments:
      'Origin: upper two-thirds of the lateral border of the scapula. Insertion: inferior facet of the greater tubercle of the humerus.',
    innervation: 'Axillary nerve (C5–C6).',
    bloodSupply: 'Circumflex scapular and posterior circumflex humeral arteries.',
    function: 'Laterally rotates the humerus and reinforces the posterior glenohumeral capsule.',
    clinical:
      'Together with deltoid, teres minor is denervated in axillary nerve injury or quadrangular space syndrome.',
  },
  'teres major': {
    summary:
      'Thick rounded scapulohumeral muscle ("latissimus’s little helper") that is NOT part of the rotator cuff; forms the inferior border of the quadrangular space.',
    attachments:
      'Origin: inferior angle and lower lateral border of the scapula. Insertion: medial lip of the intertubercular sulcus of the humerus.',
    innervation: 'Lower subscapular nerve (C5–C6).',
    bloodSupply: 'Circumflex scapular artery.',
    function: 'Adducts, extends, and medially rotates the arm (synergist of latissimus dorsi).',
    clinical:
      'Forms the inferior border of both the quadrangular space (transmitting axillary nerve and posterior circumflex humeral artery) and triangular space (circumflex scapular artery).',
  },
  subscapularis: {
    summary:
      'Largest and strongest rotator cuff muscle, occupying the anterior (costal) surface of the scapula.',
    attachments:
      'Origin: subscapular fossa of scapula. Insertion: lesser tubercle of the humerus (the only rotator cuff muscle inserting on the lesser tubercle).',
    innervation: 'Upper and lower subscapular nerves (C5–C6).',
    bloodSupply: 'Subscapular artery.',
    function: 'Primary medial (internal) rotator of the humerus and key anterior stabilizer preventing anterior glenohumeral dislocation.',
    clinical:
      'Subscapularis tears cause weakness on the Gerber lift-off test (lifting dorsum of hand off the lumbar spine) and belly-press test.',
  },
  'pectoralis major': {
    summary:
      'Large fan-shaped superficial chest muscle with clavicular and sternocostal heads forming the anterior axillary fold.',
    attachments:
      'Origin: medial half of clavicle, anterior sternum, costal cartilages 1–6. Insertion: lateral lip of the intertubercular sulcus of the humerus.',
    innervation: 'Lateral pectoral nerve (C5–C7) and medial pectoral nerve (C8–T1).',
    bloodSupply: 'Pectoral branch of thoracoacromial artery and perforating branches of internal thoracic artery.',
    function: 'Adducts and medially rotates the humerus; clavicular head flexes the arm; sternocostal head extends from a flexed position.',
    clinical:
      'Poland syndrome presents with congenital unilateral absence of the sternocostal head of pectoralis major (often with ipsilateral syndactyly). The deltopectoral groove carries the cephalic vein.',
  },
  'pectoralis minor': {
    summary:
      'Thin triangular deep chest muscle lying beneath pectoralis major and serving as the key surgical landmark dividing the axillary artery into three parts.',
    attachments:
      'Origin: anterior surfaces of ribs 3–5. Insertion: medial border and superior surface of the coracoid process of the scapula.',
    innervation: 'Medial pectoral nerve (C8–T1, piercing pectoralis minor to reach pectoralis major).',
    bloodSupply: 'Pectoral branch of thoracoacromial artery.',
    function: 'Stabilizes the scapula by drawing it anteriorly and inferiorly (protraction/depression) against the thoracic wall.',
    clinical:
      'The brachial plexus cords and axillary vessels pass directly posterior to its tendon; hyperabduction can compress them beneath pectoralis minor (pectoralis minor syndrome).',
  },
  'serratus anterior': {
    summary:
      'Saw-toothed muscle wrapping around the lateral thoracic wall to anchor the medial scapular border against the rib cage.',
    attachments:
      'Origin: external surfaces of ribs 1–8 (or 1–9). Insertion: anterior surface of the medial border and inferior angle of the scapula.',
    innervation: 'Long thoracic nerve (C5–C7), running superficially along the muscle on the medial axillary wall.',
    bloodSupply: 'Lateral thoracic artery.',
    function: 'Protracts the scapula ("boxer’s muscle"), holds it flush to the thorax, and upwardly rotates the glenoid for overhead abduction (>90°).',
    clinical:
      'Long thoracic nerve injury (chest tube insertion, axillary lymph node dissection, mastectomy) causes medial winging of the scapula (accentuated by pushing against a wall) and inability to abduct the arm above horizontal.',
  },
  'biceps brachii': {
    summary:
      'Two-headed anterior arm muscle crossing both the shoulder and elbow joints; long head tendon runs intracapsularly in the bicipital groove.',
    attachments:
      'Origin: supraglenoid tubercle (long head) and coracoid process (short head). Insertion: radial tuberosity and bicipital aponeurosis (lacertus fibrosus) into forearm fascia.',
    innervation: 'Musculocutaneous nerve (C5–C6).',
    bloodSupply: 'Muscular branches of brachial artery.',
    function: 'Most powerful supinator of the flexed forearm and strong elbow flexor; long head stabilizes the humeral head.',
    clinical:
      'Rupture of the proximal long head tendon produces a bulging distal muscle belly ("Popeye deformity") with preserved elbow flexion (via brachialis) and supination (via supinator). Mediates the C5–C6 biceps reflex.',
  },
  brachialis: {
    summary:
      'Deep anterior arm muscle lying directly over the anterior elbow capsule beneath biceps brachii.',
    attachments:
      'Origin: distal half of anterior humerus. Insertion: coronoid process and tuberosity of the ulna.',
    innervation: 'Musculocutaneous nerve (C5–C6); small lateral portion receives proprioceptive/motor fibers from radial nerve (C7).',
    bloodSupply: 'Brachial artery and radial recurrent artery.',
    function: 'Primary "workhorse" flexor of the elbow in all forearm positions (pronated, neutral, or supinated).',
    clinical:
      'Because brachialis inserts on the ulna rather than the radius, it flexes the elbow purely without affecting pronation/supination.',
  },
  'triceps brachii': {
    summary:
      'Three-headed (long, lateral, medial) sole muscle of the posterior arm compartment.',
    attachments:
      'Origin: infraglenoid tubercle (long head), posterior humerus above radial groove (lateral head), below radial groove (medial head). Insertion: olecranon of the ulna.',
    innervation: 'Radial nerve (C6–C8).',
    bloodSupply: 'Profunda brachii (deep brachial) artery.',
    function: 'Primary extensor of the elbow; long head also extends and adducts the shoulder.',
    clinical:
      'Midshaft humeral fractures injure the radial nerve in the radial groove, but triceps extension is often spared because its proximal branches arise in the axilla (unlike Saturday night palsy at the axilla, which weakens triceps). Mediates the C7 triceps reflex.',
  },
  brachioradialis: {
    summary:
      'Superficial lateral forearm muscle forming the lateral border of the cubital fossa; uniquely a posterior-compartment (radial-innervated) elbow flexor.',
    attachments:
      'Origin: proximal two-thirds of lateral supracondylar ridge of humerus. Insertion: lateral surface of distal radius just proximal to the styloid process.',
    innervation: 'Radial nerve (C5–C6).',
    bloodSupply: 'Radial recurrent artery.',
    function: 'Flexes the elbow most powerfully when the forearm is in mid-pronation ("hammer-curl position").',
    clinical:
      'Testing brachioradialis helps localize radial nerve lesions (spared in posterior interosseous nerve palsy, lost in spiral groove/axillary lesions). Mediates the C5–C6 brachioradialis reflex.',
  },
  'pronator teres': {
    summary:
      'Two-headed superficial anterior forearm muscle forming the medial border of the cubital fossa.',
    attachments:
      'Origin: medial epicondyle of humerus (humeral head) and coronoid process of ulna (ulnar head). Insertion: mid-lateral shaft of the radius.',
    innervation: 'Median nerve (C6–C7).',
    bloodSupply: 'Ulnar and radial arteries.',
    function: 'Pronates the forearm and assists in elbow flexion.',
    clinical:
      'The median nerve passes directly between the humeral and ulnar heads; hypertrophy or fibrous bands here cause pronator teres syndrome (resembling carpal tunnel syndrome but with palmar cutaneous sensory loss and weak wrist/thumb flexion).',
  },
  supinator: {
    summary:
      'Deep posterior forearm muscle wrapping around the proximal third of the radius in two layers.',
    attachments:
      'Origin: lateral epicondyle of humerus, radial collateral/annular ligaments, and supinator crest of ulna. Insertion: lateral, posterior, and anterior surfaces of proximal third of radius.',
    innervation: 'Posterior interosseous nerve (deep branch of radial nerve, C6–C7).',
    bloodSupply: 'Radial recurrent and posterior interosseous arteries.',
    function: 'Primary supinator of the extended forearm and during slow, unresisted supination.',
    clinical:
      'The deep branch of the radial nerve pierces the supinator under the arcade of Frohse to become the posterior interosseous nerve; entrapment here causes finger-drop without wrist drop (ECRL spared) and no sensory loss.',
  },
  'flexor carpi radialis': {
    summary:
      'Superficial anterior forearm flexor whose prominent lateral wrist tendon serves as the landmark for palpating the radial pulse.',
    attachments:
      'Origin: medial epicondyle of humerus (common flexor origin). Insertion: palmar base of 2nd (and 3rd) metacarpal.',
    innervation: 'Median nerve (C6–C7).',
    bloodSupply: 'Ulnar and radial arteries.',
    function: 'Flexes and abducts (radially deviates) the wrist.',
    clinical:
      'The radial artery lies immediately lateral to the FCR tendon at the wrist, while the median nerve lies just medial/deep to it (between FCR and palmaris longus).',
  },
  'flexor carpi ulnaris': {
    summary:
      'Most medial superficial flexor of the anterior forearm, uniquely innervated by the ulnar nerve.',
    attachments:
      'Origin: medial epicondyle (humeral head) and olecranon/posterior ulna (ulnar head). Insertion: pisiform, hook of hamate, and base of 5th metacarpal.',
    innervation: 'Ulnar nerve (C7–C8, T1).',
    bloodSupply: 'Posterior ulnar recurrent and ulnar arteries.',
    function: 'Flexes and adducts (ulnarly deviates) the wrist.',
    clinical:
      'The ulnar nerve enters the forearm between the humeral and ulnar heads of FCU (cubital tunnel), the second most common site of upper-limb nerve entrapment.',
  },
  'flexor retinaculum': {
    summary:
      'Thick fibrous band (transverse carpal ligament) bridging the anterior carpal concavity to form the roof of the carpal tunnel.',
    attachments:
      'Attaches laterally to the scaphoid tubercle and trapezium crest, and medially to the pisiform and hook of the hamate.',
    function: 'Prevents bowstringing of the nine digital flexor tendons (4 FDS, 4 FDP, 1 FPL) during wrist and finger flexion.',
    clinical:
      'Compression of the median nerve beneath the flexor retinaculum causes carpal tunnel syndrome: numbness/paresthesias of the lateral 3.5 digits (sparing the thenar palm via the superficial palmar cutaneous branch) and thenar atrophy.',
  },
  'flexor pollicis longus': {
    summary:
      'Deep anterior forearm muscle dedicated to flexing the distal phalanx of the thumb.',
    attachments:
      'Origin: anterior surface of radius and adjacent interosseous membrane. Insertion: palmar base of the distal phalanx of the thumb.',
    innervation: 'Anterior interosseous nerve (branch of median nerve, C8–T1).',
    bloodSupply: 'Anterior interosseous artery.',
    function: 'Flexes the interphalangeal (and MCP) joints of the thumb.',
    clinical:
      'Anterior interosseous nerve palsy weakens FPL and radial FDP, preventing the patient from making a round "OK" sign (the thumb IP and index DIP flatten into a pinch).',
  },
  'brachial artery': {
    summary:
      'Principal arterial trunk of the arm, continuing from the axillary artery at the inferior border of teres major and bifurcating into radial and ulnar arteries in the cubital fossa.',
    attachments:
      'Courses medially beside the median nerve (which crosses it anteriorly from lateral to medial) and lies medial to the biceps tendon in the cubital fossa.',
    function: 'Perfuses the arm via profunda brachii and collateral branches, and supplies the forearm and hand via radial and ulnar arteries.',
    clinical:
      'Site of brachial blood-pressure auscultation and pulse palpation medial to the biceps tendon. Supracondylar humeral fractures can lacerate or spasm the brachial artery, causing Volkmann ischemic contracture.',
  },
  'radial artery': {
    summary:
      'Lateral terminal branch of the brachial artery descending under brachioradialis to the wrist, crossing the anatomical snuffbox to form the deep palmar arch.',
    attachments:
      'Lies lateral to flexor carpi radialis at the distal radius, then winds dorsally across the scaphoid and trapezium to enter the palm between the heads of the 1st dorsal interosseous.',
    function: 'Supplies the lateral forearm, thumb, index finger, and deep palmar arch.',
    clinical:
      'Primary site for arterial pulse palpation, arterial blood gas (ABG) sampling, and coronary angiography access. Perform a modified Allen test beforehand to confirm collateral ulnar patency.',
  },
  'ulnar artery': {
    summary:
      'Larger medial terminal branch of the brachial artery descending deep to pronator teres and flexor carpi ulnaris to enter the hand via Guyon canal.',
    attachments:
      'Gives off the common interosseous artery proximally; passes superficial to the flexor retinaculum beside the ulnar nerve to form the superficial palmar arch.',
    function: 'Provides the dominant arterial supply to the superficial palmar arch and digits.',
    clinical:
      'Vulnerability in Guyon canal (e.g., hypothenar hammer syndrome from repetitive palm trauma) can cause ulnar artery thrombosis and digital ischemia of the ring and little fingers.',
  },

  // ── Lower Limb ──────────────────────────────────────────────────────────────
  'hip bone': {
    summary:
      'Irregular pelvic bone (os coxae) formed by the pubertal fusion of the ilium, ischium, and pubis at the Y-shaped triradiate cartilage of the acetabulum.',
    attachments:
      'Articulates posteriorly with the sacrum (SI joint), anteriorly with the contralateral pubis (pubic symphysis), and laterally with the femoral head.',
    bloodSupply: 'Iliolumbar, gluteal, obturator, and circumflex iliac arteries.',
    function: 'Transfers axial trunk weight to the lower limbs, anchors hip/pelvic muscles, and protects pelvic viscera.',
    clinical:
      'Because the pelvis is a closed bony ring, high-energy pelvic fractures typically occur in two places and can tear the internal iliac venous plexus, causing life-threatening retroperitoneal hemorrhage.',
  },
  femur: {
    summary:
      'Longest, heaviest, and strongest bone in the human body, angled medially (bicondylar angle) to align the knees under the center of gravity.',
    attachments:
      'Proximal head, neck, greater and lesser trochanters; posterior linea aspera; distal medial and lateral condyles and adductor tubercle.',
    bloodSupply: 'Femoral head supplied predominantly by retinacular branches of the medial femoral circumflex artery (MFCA); shaft by profunda femoris perforators.',
    function: 'Transmits weight from the acetabulum to the tibia and provides long lever arms for hip and knee musculature.',
    clinical:
      'Intracapsular femoral neck fractures disrupt the retinacular branches of the MFCA, causing high rates of femoral head avascular necrosis and presenting with a shortened, externally rotated limb.',
  },
  patella: {
    summary:
      'Largest sesamoid bone in the body, embedded within the quadriceps femoris tendon anterior to the femoral trochlea.',
    attachments:
      'Superior base receives quadriceps tendon; inferior apex continues as the patellar ligament to the tibial tuberosity; lateral facet is broader to resist lateral tracking.',
    bloodSupply: 'Genicular arterial anastomosis.',
    function: 'Increases the moment arm of the quadriceps by ~30% during knee extension and protects the anterior knee joint.',
    clinical:
      'Lateral patellar dislocation is most common due to the valgus Q-angle and pull of vastus lateralis, normally resisted by the medial patellofemoral ligament (MPFL) and vastus medialis obliquus (VMO).',
  },
  tibia: {
    summary:
      'Large medial weight-bearing shin bone articulating proximally with the femoral condyles and distally with the talus.',
    attachments:
      'Tibial plateau (medial/lateral condyles, intercondylar eminence for cruciates), tibial tuberosity (patellar ligament), soleal line, and medial malleolus.',
    bloodSupply: 'Nutrient artery from posterior tibial artery; distal third has relatively poor soft-tissue coverage and vascularity.',
    function: 'Bears ~85–90% of axial lower-leg load from the knee to the ankle mortise.',
    clinical:
      'The subcutaneous anteromedial shaft makes the tibia the most common site of open long-bone fractures; tibial shaft fractures carry high risk of acute anterior compartment syndrome.',
  },
  fibula: {
    summary:
      'Slender lateral leg bone that bears minimal axial weight (~10%) but forms the lateral malleolus stabilizing the ankle mortise.',
    attachments:
      'Head anchors biceps femoris and LCL; shaft anchors fibularis and deep/anterior leg muscles via the interosseous membrane; distal end forms the lateral malleolus.',
    bloodSupply: 'Fibular (peroneal) artery.',
    function: 'Provides muscular attachment area and lateral mortise stability at the talocrural joint.',
    clinical:
      'The common fibular (peroneal) nerve winds directly around the fibular neck; fractures or tight casts here injure the nerve, causing foot drop (weak dorsiflexion/eversion) and dorsal foot sensory loss. The mid-shaft fibula is a prime vascularized free-flap donor for mandibular reconstruction.',
  },
  talus: {
    summary:
      'Keystone tarsal bone of the ankle mortise with no muscular attachments, covered ~60% by articular cartilage.',
    attachments:
      'Trochlea articulates with tibia/fibula (talocrural joint); inferior facets meet calcaneus (subtalar joint); head articulates with navicular.',
    bloodSupply: 'Tarsal canal and tarsal sinus arteries (from posterior tibial, dorsalis pedis, and fibular arteries) entering mostly distally.',
    function: 'Transmits body weight from the tibia anteriorly to the forefoot and posteriorly to the calcaneus; permits plantarflexion/dorsiflexion and subtalar inversion/eversion.',
    clinical:
      'High-energy dorsiflexion ("aviator’s astragalus") causes talar neck fractures with high risk of avascular necrosis of the talar body due to retrograde blood supply.',
  },
  calcaneus: {
    summary:
      'Largest tarsal bone forming the heel and posterior pillar of the longitudinal foot arches.',
    attachments:
      'Posterior tuberosity receives the calcaneal (Achilles) tendon; medial sustentaculum tali supports the talus and grooves the FHL tendon; anterior process meets the cuboid.',
    bloodSupply: 'Medial and lateral calcaneal branches of posterior tibial and fibular arteries.',
    function: 'Absorbs heel-strike impact and provides the posterior lever arm for triceps surae plantarflexion.',
    clinical:
      'Axial falls from height onto the heels cause calcaneal fractures ("lover’s fracture"), often associated with lumbar vertebral compression fractures and loss of Böhler angle.',
  },
  'gluteus maximus': {
    summary:
      'Largest, most superficial gluteal muscle forming the contour of the buttock.',
    attachments:
      'Origin: posterior ilium behind posterior gluteal line, dorsal sacrum, sacrotuberous ligament. Insertion: iliotibial (IT) tract (~75%) and gluteal tuberosity of femur (~25%).',
    innervation: 'Inferior gluteal nerve (L5–S2).',
    bloodSupply: 'Inferior and superior gluteal arteries.',
    function: 'Powerful hip extensor (rising from sitting, climbing stairs, running) and lateral hip rotator; stabilizes extended knee via IT tract.',
    clinical:
      'Inferior gluteal nerve palsy causes difficulty rising from a seated position or climbing stairs ("gluteus maximus lurch" backward at heel strike). Intramuscular injections target the superolateral gluteal quadrant to avoid the sciatic nerve.',
  },
  'gluteus medius': {
    summary:
      'Fan-shaped hip abductor lying deep to gluteus maximus and forming the primary lateral pelvic stabilizer during single-leg stance.',
    attachments:
      'Origin: external ilium between anterior and posterior gluteal lines. Insertion: lateral surface of the greater trochanter of the femur.',
    innervation: 'Superior gluteal nerve (L4–S1).',
    bloodSupply: 'Superior gluteal artery.',
    function: 'Abducts and medially rotates the thigh; keeps the contralateral pelvis level during the swing phase of gait.',
    clinical:
      'Superior gluteal nerve injury (or gluteus medius weakness) produces a positive Trendelenburg sign: when standing on the injured side, the contralateral (unsupported) pelvis drops.',
  },
  'gluteus minimus': {
    summary:
      'Deepest and smallest of the three gluteal muscles, working synergistically with gluteus medius.',
    attachments:
      'Origin: external ilium between anterior and inferior gluteal lines. Insertion: anterior surface of the greater trochanter of the femur.',
    innervation: 'Superior gluteal nerve (L4–S1).',
    bloodSupply: 'Superior gluteal artery.',
    function: 'Abducts and medially rotates the thigh and prevents contralateral pelvic drop during gait.',
    clinical:
      'Co-innervated with gluteus medius and tensor fasciae latae by the superior gluteal nerve; denervation contributes to Trendelenburg gait.',
  },
  piriformis: {
    summary:
      'Pear-shaped deep gluteal lateral rotator that exits the pelvis through the greater sciatic foramen, serving as the key anatomical landmark of the gluteal region.',
    attachments:
      'Origin: anterior surface of sacrum (S2–S4). Insertion: superior border of the greater trochanter of the femur.',
    innervation: 'Nerve to piriformis (anterior rami of S1–S2).',
    bloodSupply: 'Superior and inferior gluteal arteries.',
    function: 'Laterally rotates the extended thigh, abducts the flexed thigh, and stabilizes the femoral head in the acetabulum.',
    clinical:
      'Superior gluteal vessels/nerve emerge ABOVE piriformis; sciatic nerve, inferior gluteal, and pudendal neurovascular bundles emerge BELOW piriformis. Spasm or anatomic piercing by the sciatic nerve can cause piriformis syndrome.',
  },
  iliacus: {
    summary:
      'Triangular muscle lining the iliac fossa that merges with psoas major beneath the inguinal ligament to form the iliopsoas.',
    attachments:
      'Origin: superior two-thirds of iliac fossa, iliac crest, and anterior sacroiliac ligaments. Insertion: lesser trochanter of the femur (via psoas major tendon).',
    innervation: 'Femoral nerve (L2–L3).',
    bloodSupply: 'Iliac branch of the iliolumbar artery.',
    function: 'Flexes the thigh at the hip and stabilizes the hip joint alongside psoas major.',
    clinical:
      'Femoral nerve palsy weakens hip flexion (iliacus, rectus femoris, sartorius) and abolishes knee extension and the patellar reflex.',
  },
  'rectus femoris': {
    summary:
      'Central, bipennate head of the quadriceps femoris and the only quadriceps muscle crossing both the hip and knee joints.',
    attachments:
      'Origin: anterior inferior iliac spine (straight head) and groove superior to acetabulum (reflected head). Insertion: patellar base and tibial tuberosity via patellar ligament.',
    innervation: 'Femoral nerve (L2–L4).',
    bloodSupply: 'Lateral femoral circumflex artery (descending branch).',
    function: 'Extends the knee and flexes the hip ("kicking muscle").',
    clinical:
      'Apophyseal avulsion of the anterior inferior iliac spine (AIIS) occurs in adolescent sprinters and soccer players during forceful hip extension with knee flexion.',
  },
  'vastus lateralis': {
    summary:
      'Largest head of the quadriceps femoris, occupying the anterolateral thigh.',
    attachments:
      'Origin: greater trochanter and lateral lip of linea aspera of femur. Insertion: lateral patella and tibial tuberosity via quadriceps tendon.',
    innervation: 'Femoral nerve (L2–L4).',
    bloodSupply: 'Lateral femoral circumflex artery.',
    function: 'Powerful extensor of the knee joint.',
    clinical:
      'Preferred site for intramuscular injections in infants and for epinephrine auto-injectors (anterolateral mid-thigh) due to large muscle mass and absence of major neurovascular structures.',
  },
  'vastus medialis': {
    summary:
      'Medial head of the quadriceps femoris whose distal oblique fibers (VMO) form a prominent teardrop contour above the medial knee.',
    attachments:
      'Origin: intertrochanteric line and medial lip of linea aspera. Insertion: medial border of patella and quadriceps tendon.',
    innervation: 'Femoral nerve (L2–L4).',
    bloodSupply: 'Femoral and descending genicular arteries.',
    function: 'Extends the knee; distal oblique fibers (VMO) dynamically stabilize the patella against lateral tracking during terminal extension.',
    clinical:
      'VMO atrophy or delayed activation contributes to patellofemoral pain syndrome and recurrent lateral patellar subluxation.',
  },
  'vastus intermedius': {
    summary:
      'Deepest head of the quadriceps femoris lying directly against the anterior and lateral femoral shaft beneath rectus femoris.',
    attachments:
      'Origin: anterior and lateral surfaces of the upper two-thirds of the femoral shaft. Insertion: deep surface of the quadriceps tendon to the patella.',
    innervation: 'Femoral nerve (L2–L4).',
    bloodSupply: 'Lateral femoral circumflex artery.',
    function: 'Extends the knee joint; its deepest fibers (articularis genu) pull the suprapatellar bursa superiorly during extension.',
    clinical:
      'Direct blunt trauma to the anterior thigh ("charley horse") can cause intramuscular hematoma within vastus intermedius, risking myositis ossificans.',
  },
  sartorius: {
    summary:
      'Longest muscle in the human body, coursing obliquely across the anterior thigh from superolateral to inferomedial; forms the lateral border of the femoral triangle and roof of the adductor canal.',
    attachments:
      'Origin: anterior superior iliac spine (ASIS). Insertion: superior medial tibia as part of the pes anserinus ("Say Grace before Tea": sartorius, gracilis, semitendinosus).',
    innervation: 'Femoral nerve (L2–L3).',
    bloodSupply: 'Muscular branches of femoral artery.',
    function: 'Flexes, abducts, and laterally rotates the hip while flexing the knee ("tailor’s cross-legged position").',
    clinical:
      'Forms the roof of Hunter (adductor) canal protecting the femoral vessels and saphenous nerve; inflammation at its insertion contributes to pes anserinus bursitis.',
  },
  gracilis: {
    summary:
      'Strap-like, most superficial medial thigh muscle and the only adductor crossing both the hip and knee joints.',
    attachments:
      'Origin: body and inferior ramus of pubis. Insertion: superior medial tibia via the pes anserinus.',
    innervation: 'Obturator nerve (L2–L3).',
    bloodSupply: 'Medial femoral circumflex and obturator arteries.',
    function: 'Adducts the thigh, flexes the knee, and medially rotates the flexed leg.',
    clinical:
      'Because it is functionally expendable, gracilis is frequently harvested for ACL reconstruction grafts and free-flap microsurgical reconstruction.',
  },
  'adductor longus': {
    summary:
      'Flat triangular anterior muscle of the medial thigh forming the medial border of the femoral triangle.',
    attachments:
      'Origin: anterior body of pubis just below the pubic crest. Insertion: middle third of the linea aspera of the femur.',
    innervation: 'Anterior division of obturator nerve (L2–L4).',
    bloodSupply: 'Profunda femoris and obturator arteries.',
    function: 'Adducts and assists in flexing the thigh.',
    clinical:
      'Most commonly injured muscle in athletic "groin pulls" (proximal musculotendinous strain near the pubic origin).',
  },
  'adductor magnus': {
    summary:
      'Largest medial thigh muscle with two functionally and developmentally distinct parts: an anterior adductor part and a posterior hamstring part separated distally by the adductor hiatus.',
    attachments:
      'Origin: ischiopubic ramus (adductor part) and ischial tuberosity (hamstring part). Insertion: gluteal tuberosity, linea aspera, and adductor tubercle of femur.',
    innervation: 'Dual: obturator nerve (L2–L4) for adductor part; tibial division of sciatic nerve (L4) for hamstring part.',
    bloodSupply: 'Profunda femoris (perforating branches), obturator, and popliteal arteries.',
    function: 'Powerful hip adductor; adductor part flexes hip, hamstring part extends hip.',
    clinical:
      'The adductor hiatus at its distal insertion transmits the femoral artery and vein from the anterior adductor canal into the posterior popliteal fossa.',
  },
  'biceps femoris': {
    summary:
      'Lateral hamstring muscle with a biarticular long head and a uniarticular short head forming the superolateral boundary of the popliteal fossa.',
    attachments:
      'Origin: ischial tuberosity (long head) and linea aspera/lateral supracondylar line (short head). Insertion: head of the fibula.',
    innervation: 'Dual: tibial division of sciatic nerve (L5–S2) for long head; common fibular division (L5–S2) for short head.',
    bloodSupply: 'Perforating branches of profunda femoris and inferior gluteal/popliteal arteries.',
    function: 'Flexes and laterally rotates the knee; long head also extends the hip.',
    clinical:
      'The common fibular nerve runs immediately medial to the distal biceps femoris tendon before wrapping around the fibular neck. Long head strains are the most common hamstring injury in sprinters.',
  },
  semitendinosus: {
    summary:
      'Superficial medial hamstring distinguished by its long cord-like distal tendon forming the superomedial border of the popliteal fossa.',
    attachments:
      'Origin: ischial tuberosity. Insertion: superior medial tibia via the pes anserinus.',
    innervation: 'Tibial division of sciatic nerve (L5–S2).',
    bloodSupply: 'Perforating branches of profunda femoris and inferior gluteal artery.',
    function: 'Extends the hip, flexes the knee, and medially rotates the flexed leg.',
    clinical:
      'Its long, strong tendon is one of the most commonly harvested autografts for anterior cruciate ligament (ACL) reconstruction.',
  },
  semimembranosus: {
    summary:
      'Deepest medial hamstring characterized by a broad flat proximal aponeurosis and a stout distal insertion onto the posterior medial tibia.',
    attachments:
      'Origin: ischial tuberosity. Insertion: posterior medial tibial condyle (and oblique popliteal ligament reinforcing the posterior knee capsule).',
    innervation: 'Tibial division of sciatic nerve (L5–S2).',
    bloodSupply: 'Perforating branches of profunda femoris and popliteal arteries.',
    function: 'Extends the hip, flexes the knee, and medially rotates the flexed leg.',
    clinical:
      'Fluid distending the bursa between the semimembranosus and medial gastrocnemius tendons forms a Baker (popliteal) cyst in the posteromedial knee.',
  },
  gastrocnemius: {
    summary:
      'Superficial two-headed (medial and lateral) calf muscle crossing both the knee and ankle joints, forming the inferior borders of the popliteal fossa.',
    attachments:
      'Origin: lateral and medial femoral condyles. Insertion: posterior calcaneal tuberosity via the calcaneal (Achilles) tendon.',
    innervation: 'Tibial nerve (S1–S2).',
    bloodSupply: 'Sural branches of the popliteal artery.',
    function: 'Powerful plantarflexor of the ankle when the knee is extended (running, jumping) and assists in knee flexion.',
    clinical:
      'Achilles tendon rupture (classically during sudden push-off) causes an audible pop, palpable gap, and a positive Thompson test (squeezing the calf fails to plantarflex the foot). Mediates the S1–S2 Achilles reflex.',
  },
  soleus: {
    summary:
      'Broad, flat, multipennate deep calf muscle lying directly beneath gastrocnemius; rich in slow-twitch postural fibers and venous sinusoids.',
    attachments:
      'Origin: posterior fibular head/upper shaft, soleal line of tibia, and tendinous arch between them. Insertion: calcaneal tuberosity via the Achilles tendon.',
    innervation: 'Tibial nerve (S1–S2).',
    bloodSupply: 'Posterior tibial, fibular, and sural arteries.',
    function: 'Primary plantarflexor of the ankle regardless of knee position; maintains standing posture and drives the calf musculovenous pump.',
    clinical:
      'The popliteal vessels and tibial nerve pass deep to the tendinous arch of soleus. Immobility impairs the soleal venous pump, predisposing to deep vein thrombosis (DVT).',
  },
  'tibialis anterior': {
    summary:
      'Most medial and superficial muscle of the anterior leg compartment, lying immediately lateral to the tibial crest.',
    attachments:
      'Origin: lateral tibial condyle, upper lateral tibial shaft, and interosseous membrane. Insertion: medial and plantar surfaces of medial cuneiform and base of 1st metatarsal.',
    innervation: 'Deep fibular (peroneal) nerve (L4–L5).',
    bloodSupply: 'Anterior tibial artery.',
    function: 'Primary dorsiflexor of the ankle (clears the toes during swing phase) and strong foot invertor.',
    clinical:
      'Deep or common fibular nerve palsy paralyzes tibialis anterior, causing foot drop and a high-stepping (steppage) gait. Anterior compartment syndrome produces severe pain on passive toe plantarflexion.',
  },
  'tibialis posterior': {
    summary:
      'Deepest muscle of the posterior leg compartment whose tendon runs immediately behind the medial malleolus ("Tom, Dick, And Very Nervous Harry").',
    attachments:
      'Origin: interosseous membrane and adjacent posterior surfaces of tibia and fibula. Insertion: navicular tuberosity, cuneiforms, cuboid, and bases of metatarsals 2–4.',
    innervation: 'Tibial nerve (L4–L5).',
    bloodSupply: 'Fibular and posterior tibial arteries.',
    function: 'Primary invertor of the foot, weak plantarflexor, and key dynamic sling supporting the medial longitudinal arch.',
    clinical:
      'Posterior tibial tendon dysfunction (PTTD) is the leading cause of adult-acquired flatfoot deformity (pes planus), causing inability to perform a single-limb heel rise.',
  },
  'fibularis longus': {
    summary:
      'Superficial muscle of the lateral leg compartment whose long tendon passes behind the lateral malleolus and crosses obliquely beneath the sole to the medial foot.',
    attachments:
      'Origin: head and upper two-thirds of lateral fibula. Insertion: plantar base of 1st metatarsal and medial cuneiform (forming an anatomical stirrup with tibialis anterior).',
    innervation: 'Superficial fibular (peroneal) nerve (L5–S2).',
    bloodSupply: 'Anterior tibial and fibular arteries.',
    function: 'Everts the foot, assists plantarflexion, and supports the transverse and lateral longitudinal arches.',
    clinical:
      'Superficial fibular nerve injury weakens foot eversion and causes sensory loss over the anterolateral lower leg and dorsum of the foot (sparing the 1st web space).',
  },
  'fibularis brevis': {
    summary:
      'Shorter, deeper muscle of the lateral leg compartment lying beneath fibularis longus.',
    attachments:
      'Origin: distal two-thirds of lateral fibula. Insertion: dorsal tuberosity on the lateral base of the 5th metatarsal.',
    innervation: 'Superficial fibular (peroneal) nerve (L5–S2).',
    bloodSupply: 'Fibular artery.',
    function: 'Everts the foot and weakly plantarflexes the ankle, resisting forced inversion sprains.',
    clinical:
      'Sudden forced inversion of the ankle causes fibularis brevis to avulse the base of the 5th metatarsal (pseudo-Jones avulsion fracture), distinct from a true Jones fracture at the metaphyseal–diaphyseal junction.',
  },
  'anterior cruciate ligament': {
    summary:
      'Intracapsular, extrasynovial ligament of the knee running obliquely from the anterior intercondylar tibia superiorly, posteriorly, and laterally to the lateral femoral condyle.',
    attachments:
      'Anterior intercondylar area of tibia → posteromedial surface of the lateral femoral condyle.',
    innervation: 'Posterior articular branch of the tibial nerve (mechanoreceptors for knee proprioception).',
    bloodSupply: 'Middle genicular artery.',
    function: 'Primary restraint against anterior translation of the tibia on the femur and prevents hyperextension and internal tibial rotation.',
    clinical:
      'Torn by non-contact pivoting/deceleration or valgus blow; presents with an audible pop, rapid hemarthrosis, and positive Lachman (most sensitive, at 20–30° flexion) and anterior drawer tests. Part of the "unhappy triad" (ACL, MCL, meniscus).',
  },
  'posterior cruciate ligament': {
    summary:
      'Stronger, broader intracapsular knee ligament running from the posterior intercondylar tibia superiorly, anteriorly, and medially to the medial femoral condyle.',
    attachments:
      'Posterior intercondylar area of tibia → anterolateral surface of the medial femoral condyle.',
    innervation: 'Posterior articular branch of the tibial nerve.',
    bloodSupply: 'Middle genicular artery.',
    function: 'Primary restraint against posterior translation of the tibia on the femur, especially in knee flexion.',
    clinical:
      'Classically torn in "dashboard injury" (posteriorly directed force to the proximal tibia with the knee flexed) or fall onto a flexed knee; diagnosed by posterior sag sign and positive posterior drawer test.',
  },
  'medial collateral ligament': {
    summary:
      'Broad, flat two-layered band (tibial collateral ligament) reinforcing the medial aspect of the knee joint capsule.',
    attachments:
      'Medial femoral epicondyle → medial tibial condyle and superior medial tibial shaft; its deep fibers blend firmly with the medial meniscus.',
    innervation: 'Medial articular branches of the saphenous and tibial nerves.',
    bloodSupply: 'Superior and inferior medial genicular arteries (well-vascularized, healing well non-operatively).',
    function: 'Primary static restraint against valgus (abduction) stress at the knee.',
    clinical:
      'Injured by a lateral blow to the knee (valgus force); tested with valgus stress at 30° flexion. Its firm deep attachment to the medial meniscus contributes to combined MCL–meniscal injuries and the O’Donoghue unhappy triad.',
  },
  'superficial part of tibial collateral ligament': {
    summary:
      'Long, flat extracapsular medial knee band extending from the medial femoral epicondyle to the proximal medial tibia deep to the pes anserinus.',
    attachments:
      'Posterior-proximal to the medial femoral epicondyle → anteromedial tibia ~5–6 cm distal to the joint line (deep to sartorius, gracilis, and semitendinosus tendons).',
    innervation: 'Medial articular branches of the saphenous and tibial nerves.',
    bloodSupply: 'Superior and inferior medial genicular arteries.',
    function: 'Primary static restraint against valgus stress across all angles of knee flexion and secondary restraint to external tibial rotation.',
    clinical:
      'Grade I–II superficial MCL sprains from lateral knee blows are typically managed non-operatively with hinged bracing because of robust genicular blood supply; tested by valgus stress at 30° flexion.',
  },
  'deep part of tibial collateral ligament': {
    summary:
      'Short capsular thickening (meniscofemoral and meniscotibial ligaments) lying immediately deep to the superficial MCL and firmly anchored to the medial meniscus.',
    attachments:
      'Distal medial femoral condyle → peripheral border of the medial meniscus → proximal medial tibial plateau rim.',
    innervation: 'Medial articular branches of the saphenous and tibial nerves.',
    bloodSupply: 'Inferior medial genicular artery and perimeniscal capillary plexus.',
    function: 'Provides secondary valgus restraint and anchors the medial meniscus to the joint capsule and tibia.',
    clinical:
      'Because the deep MCL blends directly into the medial meniscus, a forceful valgus blow that stretches or tears the MCL simultaneously pulls on the medial meniscus, explaining the classic unhappy triad (ACL, MCL, medial meniscus).',
  },
  'lateral collateral ligament': {
    summary:
      'Round, cord-like extracapsular ligament (fibular collateral ligament) on the lateral knee, completely separate from the joint capsule and lateral meniscus.',
    attachments:
      'Lateral femoral epicondyle → lateral surface of the fibular head; popliteus tendon passes deep to it and separates it from the lateral meniscus.',
    innervation: 'Articular branches of the common fibular nerve.',
    bloodSupply: 'Superior and inferior lateral genicular arteries.',
    function: 'Primary static restraint against varus (adduction) stress at the knee and stabilizer of the posterolateral corner.',
    clinical:
      'Injured by a medial blow to the knee (varus stress) or posterolateral corner trauma; tested with varus stress at 30° flexion. Because the common fibular nerve winds around the adjacent fibular neck, severe varus/LCL injuries can cause foot drop and lost eversion.',
  },
  'medial meniscus': {
    summary:
      'Larger, C-shaped crescentic fibrocartilage wedge on the medial tibial plateau, wider posteriorly than anteriorly and firmly tethered to the deep MCL.',
    attachments:
      'Anterior and posterior roots attach to the intercondylar tibia; peripheral margin adheres firmly to the joint capsule and deep tibial collateral ligament.',
    innervation: 'Peripheral third innervated by articular branches of the tibial and obturator nerves (nociceptors and mechanoreceptors).',
    bloodSupply: 'Outer ~10–30% ("red zone") perfused by the medial genicular capillary plexus; inner "white zone" is avascular and nourished by synovial diffusion.',
    function: 'Deepens medial tibiofemoral congruence, transmits axial load, stabilizes against anterior tibial translation in ACL-deficient knees, and lubricates cartilage.',
    clinical:
      'Less mobile than the lateral meniscus due to deep MCL fixation, making it vulnerable to twisting injuries on a flexed knee and valgus trauma (unhappy triad). Presents with medial joint-line tenderness, locking, delayed effusion, and pain/click on McMurray test (external rotation + valgus + extension).',
  },
  'lateral meniscus': {
    summary:
      'Smaller, more circular (O-shaped) fibrocartilage wedge covering a larger proportion of the lateral tibial plateau and remaining relatively mobile.',
    attachments:
      'Anterior and posterior roots anchor close together near the intercondylar eminence; separated from the LCL by the popliteus tendon and stabilized posteriorly by meniscofemoral ligaments.',
    innervation: 'Peripheral third innervated by articular branches of the tibial and common fibular nerves.',
    bloodSupply: 'Outer ~10–25% ("red zone") perfused by lateral genicular branches (with an avascular hiatus at the popliteus tendon); inner "white zone" is avascular.',
    function: 'Absorbs shock, distributes ~70% of lateral compartment axial load, and glides posteriorly with the lateral femoral condyle during knee flexion.',
    clinical:
      'Greater mobility protects it from isolated chronic tears compared with the medial meniscus, but it is frequently torn in acute high-energy ACL ruptures. Tested with McMurray maneuver (internal rotation + varus + extension); inner white-zone tears heal poorly.',
  },
  meniscus: {
    summary:
      'Paired crescentic fibrocartilage wedges (C-shaped medial meniscus; smaller, more mobile O-shaped lateral meniscus) resting on the tibial plateau.',
    attachments:
      'Anchored by anterior and posterior roots to the intercondylar tibia; medial meniscus adheres to the deep MCL, whereas lateral meniscus is separated from the LCL by the popliteus tendon.',
    innervation: 'Peripheral third innervated by articular branches of the tibial, common fibular, and obturator nerves.',
    bloodSupply: 'Only the outer ~10–30% ("red zone") is vascularized by genicular branches; inner "white zone" is avascular.',
    function: 'Deepens tibiofemoral congruence, distributes ~50–70% of axial compressive load, absorbs shock, and lubricates articular cartilage.',
    clinical:
      'Twisting on a flexed, weight-bearing knee causes meniscal tears presenting with joint-line tenderness, locking/catching, delayed effusion, and positive McMurray test. Inner white-zone tears heal poorly.',
  },
  'femoral artery': {
    summary:
      'Continuation of the external iliac artery distal to the midpoint of the inguinal ligament, descending through the femoral triangle and adductor canal to the adductor hiatus.',
    attachments:
      'Lies between the femoral nerve (lateral) and femoral vein (medial) inside the femoral sheath ("NAVEL"); gives off profunda femoris ~4 cm below the inguinal ligament.',
    function: 'Main arterial supply to the lower limb (thigh via profunda femoris; leg/foot via continuation as popliteal artery).',
    clinical:
      'Key access site for cardiac catheterization, endovascular procedures, and central arterial lines, palpated at the mid-inguinal point (halfway between ASIS and pubic symphysis).',
  },
  'popliteal artery': {
    summary:
      'Deepest neurovascular structure in the popliteal fossa, continuing from the femoral artery at the adductor hiatus and dividing into anterior and posterior tibial arteries at the lower border of popliteus.',
    attachments:
      'Rests directly on the posterior knee capsule and popliteus muscle; gives off five genicular arteries forming the periarticular knee anastomosis.',
    function: 'Supplies the knee joint and bifurcates to perfuse the entire leg and foot.',
    clinical:
      'Posterior knee dislocation carries a ~30–40% risk of popliteal artery intimal tear or transection; always check pedal pulses and ABI. Popliteal artery aneurysm is the most common peripheral arterial aneurysm and risks distal thromboembolism.',
  },
  'anterior tibial artery': {
    summary:
      'Anterior terminal branch of the popliteal artery that pierces the upper interosseous membrane to descend in the anterior leg compartment with the deep fibular nerve.',
    attachments:
      'Courses between tibialis anterior and extensor hallucis longus, continuing past the ankle extensor retinaculum as the dorsalis pedis artery.',
    function: 'Perfuses the anterior leg compartment and dorsum of the foot.',
    clinical:
      'Its continuation, the dorsalis pedis pulse, is palpated just lateral to the extensor hallucis longus tendon on the dorsum of the foot to assess peripheral arterial disease.',
  },
  'posterior tibial artery': {
    summary:
      'Larger posterior terminal branch of the popliteal artery descending deep to soleus with the tibial nerve, passing behind the medial malleolus through the tarsal tunnel.',
    attachments:
      'Gives off the fibular (peroneal) artery proximally; divides beneath the flexor retinaculum into medial and lateral plantar arteries.',
    function: 'Perfuses the posterior and lateral leg compartments and the plantar foot.',
    clinical:
      'Palpated posteriorly and inferiorly to the medial malleolus (posterior tibial pulse). Together with dorsalis pedis, it is used to calculate the ankle–brachial index (ABI).',
  },

  // ── Abdomen & Pelvis ────────────────────────────────────────────────────────
  stomach: {
    summary:
      'J-shaped intraperitoneal foregut organ divided into cardia, fundus, body, pyloric antrum, and pyloric canal, connecting the esophagus to the duodenum.',
    attachments:
      'Lesser omentum attaches along the lesser curvature; greater omentum and gastrosplenic ligament attach along the greater curvature; lies anterior to the lesser sac and pancreas.',
    innervation: 'Anterior and posterior vagal trunks (CN X, acid secretion/motility); greater splanchnic nerves (T6–T9, via celiac ganglion, pain/sympathetic).',
    bloodSupply: 'Rich celiac trunk arcade: left and right gastric (lesser curvature), left and right gastroepiploic (greater curvature), and short gastric arteries (fundus).',
    function: 'Stores, mechanically churns, and chemically digests food via HCl, pepsinogen, and intrinsic factor.',
    clinical:
      'Peptic ulcers on the lesser curvature can erode the left gastric artery; posterior gastric ulcers can penetrate into the pancreas or erode the splenic artery. Virchow node (left supraclavicular) signals gastric adenocarcinoma metastasis via the thoracic duct.',
  },
  duodenum: {
    summary:
      'C-shaped initial segment (~25 cm) of the small intestine wrapping around the pancreatic head; the 1st part (bulb) is intraperitoneal, while parts 2–4 are secondarily retroperitoneal.',
    attachments:
      'Suspended at the duodenojejunal flexure by the suspensory muscle (ligament) of Treitz; 2nd (descending) part receives the common bile and main pancreatic ducts at the major duodenal papilla.',
    innervation: 'Vagus nerve and celiac/superior mesenteric plexuses.',
    bloodSupply: 'Dual foregut/midgut watershed: superior pancreaticoduodenal (celiac via GDA) and inferior pancreaticoduodenal (SMA) arteries.',
    function: 'Neutralizes gastric acid via Brunner glands and mixes chyme with bile and pancreatic enzymes; primary site of iron, calcium, and folate absorption.',
    clinical:
      'Posterior duodenal bulb ulcers erode the gastroduodenal artery (massive upper GI bleed), whereas anterior duodenal ulcers perforate freely into the peritoneal cavity (free air under the diaphragm). The ligament of Treitz divides upper from lower GI bleeding.',
  },
  pancreas: {
    summary:
      'Secondarily retroperitoneal lobulated gland (head, uncinate process, neck, body, tail; only tail is intraperitoneal in the splenorenal ligament) with both exocrine and endocrine functions.',
    attachments:
      'Head nestles in the duodenal C-loop; uncinate process hooks behind the SMA/SMV; neck overlies the portal vein confluence; tail reaches the splenic hilum.',
    innervation: 'Vagal parasympathetic and thoracic splanchnic sympathetic fibers via celiac and SMA plexuses.',
    bloodSupply: 'Head by superior and inferior pancreaticoduodenal arcades; body and tail by dorsal, greater, and caudal pancreatic branches of the splenic artery.',
    function: 'Exocrine acini secrete digestive enzymes and bicarbonate via the main pancreatic duct; endocrine islets of Langerhans secrete insulin, glucagon, and somatostatin.',
    clinical:
      'Pancreatic head tumors obstruct the common bile duct causing painless obstructive jaundice and a palpable nontender gallbladder (Courvoisier sign). Acute pancreatitis causes epigastric pain radiating to the back and can trigger retroperitoneal hemorrhage (Cullen/Grey Turner signs).',
  },
  liver: {
    summary:
      'Largest internal organ (~1.5 kg), occupying the right upper quadrant beneath the diaphragm and functionally divided into eight Couinaud segments based on portal triad and hepatic vein distribution.',
    attachments:
      'Intraperitoneal except the posterior bare area; anchored by falciform, coronary, and triangular ligaments; porta hepatis contains the portal triad (hepatic artery proper, portal vein, common hepatic duct).',
    innervation: 'Hepatic plexus (vagal and celiac sympathetic); Glisson capsule stretch produces RUQ pain.',
    bloodSupply: 'Dual: ~75% nutrient-rich venous blood from the portal vein and ~25% oxygenated blood from the hepatic artery proper; drains via three hepatic veins into the IVC.',
    function: 'Metabolic hub performing gluconeogenesis, detoxification, bile synthesis, albumin/clotting factor production, and Kupffer cell immune filtration.',
    clinical:
      'The Pringle maneuver clamps the hepatoduodenal ligament (free edge of lesser omentum) to control hepatic bleeding by occluding the portal triad. Cirrhosis increases intrahepatic resistance, causing portal hypertension, ascites, varices, and hepatic encephalopathy.',
  },
  gallbladder: {
    summary:
      'Pear-shaped muscular sac (fundus, body, neck/Hartmann pouch) nestled in the inferior cystic fossa of the liver between segments IVb and V.',
    attachments:
      'Drains via the cystic duct (with spiral valves of Heister) into the common hepatic duct to form the common bile duct.',
    innervation: 'Celiac plexus (sympathetic/pain, T7–T9) and vagus nerve; contracts in response to cholecystokinin (CCK).',
    bloodSupply: 'Cystic artery (typically from right hepatic artery) within the hepatocystic triangle of Calot.',
    function: 'Stores, concentrates, and releases bile into the duodenum after fatty meals.',
    clinical:
      'Gallstone impaction in the cystic duct causes acute cholecystitis with RUQ pain, Murphy sign (inspiratory arrest on deep RUQ palpation), and referred right scapular pain. Identifying the cystic artery in Calot triangle prevents bile duct injury during cholecystectomy.',
  },
  spleen: {
    summary:
      'Intraperitoneal lymphoid organ in the left upper quadrant tucked beneath ribs 9–11 along the left midaxillary line.',
    attachments:
      'Suspended by the gastrosplenic ligament (carrying short gastric vessels) and splenorenal ligament (carrying splenic vessels and pancreatic tail).',
    innervation: 'Celiac plexus (sympathetic).',
    bloodSupply: 'Tortuous splenic artery (celiac trunk) and splenic vein (draining to portal vein).',
    function: 'Filters senescent RBCs and opsonized bacteria (red pulp) and mounts adaptive humoral immunity against encapsulated organisms (white pulp).',
    clinical:
      'Most commonly injured solid organ in blunt abdominal trauma (especially left 9th–11th rib fractures); hemoperitoneum irritating the left hemidiaphragm refers pain to the left shoulder (Kehr sign). Asplenic patients require vaccination against encapsulated organisms (SHiN: S. pneumoniae, H. influenzae, N. meningitidis).',
  },
  kidney: {
    summary:
      'Paired retroperitoneal bean-shaped organs (T12–L3; right slightly lower due to the liver) composed of outer cortex and inner medullary pyramids draining into calyces and the renal pelvis.',
    attachments:
      'Invested in fibrous capsule, perirenal fat, Gerota (renal) fascia, and pararenal fat; hilum structures anterior-to-posterior: Vein, Artery, Pelvis (VAP).',
    innervation: 'Renal plexus (T10–L1 sympathetic and vagal fibers); ureteric/pelvic stretch refers pain from flank to groin.',
    bloodSupply: 'Renal arteries (directly from abdominal aorta at L1–L2) receiving ~20–25% of cardiac output; segmental arteries are end arteries.',
    function: 'Filters ~180 L/day of plasma to regulate fluid volume, electrolytes, acid–base status, blood pressure (RAAS), erythropoietin, and vitamin D activation.',
    clinical:
      'A horseshoe kidney (fused lower poles) gets trapped beneath the inferior mesenteric artery during embryologic ascent. The left renal vein is longer and crosses between the aorta and SMA (nutcracker syndrome) and receives the left gonadal vein.',
  },
  'adrenal gland': {
    summary:
      'Paired retroperitoneal endocrine glands (suprarenal glands) capping the superomedial renal poles inside Gerota fascia; right is pyramidal, left is crescentic.',
    attachments:
      'Outer mesoderm-derived cortex (zona glomerulosa, fasciculata, reticularis) and inner neural-crest-derived medulla (chromaffin cells).',
    innervation: 'Preganglionic sympathetic fibers (T8–L1 via greater/lesser splanchnic nerves) synapse directly onto medullary chromaffin cells.',
    bloodSupply: 'Three arterial sources (superior from inferior phrenic, middle from aorta, inferior from renal); single adrenal vein (right → IVC, left → left renal vein).',
    function: 'Cortex secretes aldosterone, cortisol, and androgens; medulla secretes epinephrine and norepinephrine.',
    clinical:
      'Pheochromocytoma (chromaffin cell tumor) causes episodic hypertension, headache, diaphoresis, and palpitations. Bilateral adrenal hemorrhage in meningococcemia causes acute adrenal crisis (Waterhouse–Friderichsen syndrome).',
  },
  ureter: {
    summary:
      'Paired retroperitoneal fibromuscular tubes (~25–30 cm) descending on psoas major to transport urine via peristalsis from the renal pelvis to the bladder trigone.',
    attachments:
      'Crosses anterior to the common iliac bifurcation at the pelvic brim and passes UNDER the uterine artery ("water under the bridge") in females or ductus deferens in males.',
    innervation: 'Renal, aortic, and hypogastric plexuses (T11–L2 visceral afferents).',
    bloodSupply: 'Segmental branches from renal, gonadal, abdominal aortic, common/internal iliac, and vesical arteries.',
    function: 'Propels urine unidirectionally into the bladder; oblique intramural entry prevents vesicoureteral reflux.',
    clinical:
      'Kidney stones (nephrolithiasis) classically lodge at three anatomical constrictions: ureteropelvic junction (UPJ), pelvic brim (crossing iliac vessels), and ureterovesical junction (UVJ). Iatrogenic injury during hysterectomy occurs when ligating the uterine artery.',
  },
  'urinary bladder': {
    summary:
      'Subperitoneal hollow muscular reservoir (detrusor smooth muscle) resting posterior to the pubic symphysis in the anterior pelvis.',
    attachments:
      'Superior surface covered by peritoneum; smooth posterior internal trigone bounded by the two ureteric orifices and internal urethral orifice; median umbilical ligament (urachus) extends to the umbilicus.',
    innervation: 'Parasympathetic pelvic splanchnic nerves (S2–S4) contract detrusor and relax internal sphincter; sympathetic (T11–L2) relaxes detrusor and contracts internal sphincter; pudendal nerve (S2–S4) controls external sphincter.',
    bloodSupply: 'Superior and inferior (or vaginal) vesical arteries from internal iliac artery.',
    function: 'Stores urine at low intravesical pressure and expels it via coordinated micturition reflex.',
    clinical:
      'Intraperitoneal rupture (blow to a full bladder) spills urine into the peritoneal cavity; extraperitoneal rupture (pelvic fracture) extravasates urine into the retropubic space of Retzius. Suprapubic catheterization enters safely above the pubic symphysis without breaching peritoneum.',
  },
  prostate: {
    summary:
      'Walnut-sized fibromuscular accessory sex gland surrounding the prostatic urethra immediately inferior to the bladder neck and anterior to the rectum.',
    attachments:
      'Divided anatomically into peripheral (70%, palpable on DRE), central (25%), and transitional (5%, periurethral) zones; pierced posteriorly by the ejaculatory ducts.',
    innervation: 'Prostatic plexus (inferior hypogastric plexus; cavernous nerves run along its posterolateral capsule).',
    bloodSupply: 'Inferior vesical and middle rectal arteries; drains into the prostatic venous plexus communicating with Batson vertebral venous plexus.',
    function: 'Secretes slightly alkaline fluid (~30% of semen volume) containing PSA and citrate to nourish and liquefy semen.',
    clinical:
      'Benign prostatic hyperplasia (BPH) enlarges the periurethral transition zone, compressing the prostatic urethra (hesitancy, weak stream, nocturia); prostate adenocarcinoma typically arises in the posterior peripheral zone and metastasizes to the lumbar spine and pelvis via Batson vertebral venous plexus.',
  },
  'seminal vesicle': {
    summary:
      'Paired coiled tubular glands (~5 cm) lying posterior to the bladder base and superior to the prostate, lateral to the ampullae of the ductus deferens.',
    attachments:
      'Each seminal vesicle duct joins the ductus deferens to form the ejaculatory duct, which opens into the prostatic urethra at the seminal colliculus.',
    innervation: 'Sympathetic fibers (T12–L2 via hypogastric plexus) drive emission.',
    bloodSupply: 'Inferior vesical and middle rectal arteries.',
    function: 'Produces ~60–70% of seminal fluid volume, rich in fructose (sperm energy), prostaglandins, and clotting proteins.',
    clinical:
      'Congenital bilateral absence of the vas deferens and seminal vesicle hypoplasia are strongly associated with CFTR mutations (cystic fibrosis).',
  },
  'ductus deferens': {
    summary:
      'Thick-walled muscular tube (~45 cm, vas deferens) carrying mature sperm from the epididymal tail through the spermatic cord and inguinal canal to the ejaculatory duct.',
    attachments:
      'Ascends in the spermatic cord, hooks around the inferior epigastric artery at the deep inguinal ring, crosses over the ureter, and expands into an ampulla behind the bladder.',
    innervation: 'Sympathetic fibers from the inferior hypogastric plexus (peristaltic emission).',
    bloodSupply: 'Artery to the ductus deferens (from superior or inferior vesical artery).',
    function: 'Propels spermatozoa rapidly from the epididymis to the prostatic urethra during ejaculation.',
    clinical:
      'Palpable as a firm, cord-like structure in the upper scrotum, where it is divided and ligated during vasectomy (leaving testicular endocrine function and most semen volume intact).',
  },
  uterus: {
    summary:
      'Pear-shaped thick-walled muscular pelvic organ (fundus, body, isthmus, cervix) normally positioned anteverted and anteflexed over the urinary bladder.',
    attachments:
      'Supported by pelvic floor (levator ani) and cardinal, uterosacral, round, and broad ligaments; vesicouterine pouch lies anteriorly and rectouterine pouch (of Douglas) posteriorly.',
    innervation: 'Uterovaginal plexus: pain from fundus/body travels with sympathetics (T11–L2), whereas cervical pain travels with pelvic splanchnics (S2–S4).',
    bloodSupply: 'Uterine arteries (from internal iliac) anastomosing with ovarian arteries.',
    function: 'Houses, nourishes, and expels the developing fetus during pregnancy and parturition.',
    clinical:
      'Uterine leiomyomas (fibroids) are the most common benign uterine tumors. Culdocentesis samples free peritoneal fluid or blood from the rectouterine pouch (of Douglas) via the posterior vaginal fornix.',
  },
  ovary: {
    summary:
      'Paired almond-shaped female gonads suspended on the posterior aspect of the broad ligament in the ovarian fossa.',
    attachments:
      'Suspended laterally by the suspensory (infundibulopelvic) ligament containing ovarian vessels, and anchored medially to the uterus by the proper ovarian ligament.',
    innervation: 'Ovarian plexus (T10–T11 sympathetic/visceral afferents, referring pain to periumbilical/lower quadrant regions).',
    bloodSupply: 'Ovarian arteries directly from the abdominal aorta (L2); right ovarian vein drains to IVC, left drains to left renal vein.',
    function: 'Generates oocytes (oogenesis) and secretes estrogen and progesterone across the menstrual cycle.',
    clinical:
      'Ovarian torsion twists the suspensory ligament, compromising venous outflow then arterial inflow and causing acute severe unilateral pelvic pain. Ovarian lymphatics drain to para-aortic (lumbar) lymph nodes rather than pelvic nodes.',
  },
  rectum: {
    summary:
      'Distal ~12–15 cm of the large intestine extending from the rectosigmoid junction (S3) along the sacral concavity to the anorectal junction at the puborectalis sling.',
    attachments:
      'Upper third covered anteriorly/laterally by peritoneum, middle third anteriorly only, lower third subperitoneal; lacks taeniae coli and epiploic appendages.',
    innervation: 'Pelvic splanchnic nerves (S2–S4) and superior/inferior hypogastric plexuses.',
    bloodSupply: 'Superior rectal (IMA), middle rectal (internal iliac), and inferior rectal (internal pudendal) arteries.',
    function: 'Acts as a compliant reservoir for feces and coordinates defecation with the anal sphincters.',
    clinical:
      'Submucosal rectal veins form a portacaval anastomosis (superior rectal → IMV/portal vs. middle/inferior rectal → internal iliac/IVC). Internal hemorrhoids (above pectinate line) are painless and drain to portal/internal iliac nodes; external hemorrhoids (below) are exquisitely painful (pudendal nerve) and drain to superficial inguinal nodes.',
  },
  'external oblique': {
    summary:
      'Largest and most superficial flat muscle of the anterolateral abdominal wall, with fibers running inferomedially ("hands in pockets").',
    attachments:
      'Origin: external surfaces of ribs 5–12. Insertion: linea alba, pubic tubercle, anterior iliac crest; its rolled inferior aponeurotic border forms the inguinal ligament and superficial inguinal ring.',
    innervation: 'Thoracoabdominal nerves (T7–T11) and subcostal nerve (T12).',
    bloodSupply: 'Lower posterior intercostal, subcostal, and deep circumflex iliac arteries.',
    function: 'Compresses abdominal viscera, flexes the trunk bilaterally, and rotates the trunk toward the contralateral side.',
    clinical:
      'Its aponeurosis forms the anterior wall of the inguinal canal and the external spermatic fascia around the spermatic cord. Indirect inguinal hernias exit laterally to the inferior epigastric vessels and emerge through its superficial ring.',
  },
  'celiac trunk': {
    summary:
      'First major unpaired anterior branch of the abdominal aorta, arising at T12 immediately below the aortic hiatus to supply all abdominal foregut derivatives.',
    attachments:
      'Short (~1–2 cm) trunk dividing into three classic branches: left gastric, splenic, and common hepatic arteries.',
    function: 'Perfuses the distal esophagus, stomach, proximal duodenum (to major papilla), liver, gallbladder, spleen, and superior pancreas.',
    clinical:
      'Compression of the celiac trunk by the median arcuate ligament of the diaphragm causes median arcuate ligament syndrome (postprandial epigastric pain and weight loss).',
  },
  'superior mesenteric artery': {
    summary:
      'Second unpaired anterior branch of the abdominal aorta, arising at L1 behind the pancreatic neck to supply all midgut derivatives.',
    attachments:
      'Crosses anterior to the left renal vein, uncinate process of pancreas, and 3rd part of duodenum; gives off inferior pancreaticoduodenal, jejunal/ileal, ileocolic, right colic, and middle colic arteries.',
    function: 'Perfuses the distal duodenum, jejunum, ileum, cecum, appendix, ascending colon, and proximal two-thirds of the transverse colon.',
    clinical:
      'Acute SMA embolism (often from atrial fibrillation) causes acute mesenteric ischemia ("pain out of proportion to physical exam"). Steep narrowing of the aortomesenteric angle can compress the left renal vein (nutcracker syndrome) or 3rd duodenum (SMA syndrome).',
  },
  'inferior mesenteric artery': {
    summary:
      'Smallest unpaired anterior branch of the abdominal aorta, arising at L3 to supply all hindgut derivatives.',
    attachments:
      'Gives off the left colic, sigmoidal, and superior rectal arteries; anastomoses with the SMA via the marginal artery of Drummond.',
    function: 'Perfuses the distal third of the transverse colon, descending colon, sigmoid colon, and upper rectum.',
    clinical:
      'The splenic flexure (Griffith point, SMA–IMA watershed) and rectosigmoid junction (Sudeck point) are classic watershed zones vulnerable to ischemic colitis during systemic hypotension.',
  },
  'portal vein': {
    summary:
      'Valveless venous trunk formed behind the pancreatic neck (L2) by the confluence of the superior mesenteric vein (SMV) and splenic vein.',
    attachments:
      'Ascends in the hepatoduodenal ligament posterior to the hepatic artery and common bile duct to enter the porta hepatis and branch into hepatic sinusoids.',
    function: 'Delivers ~75% of hepatic blood flow carrying absorbed nutrients, drugs (first-pass metabolism), and pancreatic hormones from the GI tract and spleen to the liver.',
    clinical:
      'Elevated portal pressure (>10–12 mmHg) opens four classic portacaval anastomoses: esophageal varices (left gastric–azygos), caput medusae (paraumbilical–epigastric), anorectal varices (superior–middle/inferior rectal), and retroperitoneal shunts.',
  },
  'splenic vein': {
    summary:
      'Major retroperitoneal portal tributary running straight along the posterior surface of the pancreatic body and tail from the splenic hilum to join the SMV.',
    attachments:
      'Typically receives the inferior mesenteric vein (IMV), short gastric, left gastroepiploic, and pancreatic veins.',
    function: 'Drains venous blood from the spleen, stomach, pancreas, and hindgut (via IMV) into the hepatic portal vein.',
    clinical:
      'Pancreatitis or pancreatic cancer can cause isolated splenic vein thrombosis, producing "left-sided" (sinistral) portal hypertension with isolated gastric fundal varices and splenomegaly.',
  },
  'renal artery': {
    summary:
      'Paired large lateral branches of the abdominal aorta arising at L1–L2 just below the SMA.',
    attachments:
      'Right renal artery is longer and passes posterior to the IVC; each divides near the hilum into five end-arterial segmental branches.',
    function: 'Delivers ~20–25% of total cardiac output to the kidneys for glomerular filtration.',
    clinical:
      'Renal artery stenosis (atherosclerosis in older adults; fibromuscular dysplasia with "string-of-beads" in young women) decreases afferent arteriolar perfusion, activating RAAS to cause secondary renovascular hypertension and an abdominal bruit.',
  },
  'renal vein': {
    summary:
      'Paired veins lying anterior to the renal arteries at the renal hilum and draining directly into the inferior vena cava.',
    attachments:
      'Left renal vein is ~3× longer, crosses anterior to the aorta beneath the SMA, and receives the left adrenal, left gonadal, and left inferior phrenic veins.',
    function: 'Returns filtered blood from the kidneys to the systemic venous circulation.',
    clinical:
      'Compression of the left renal vein between the aorta and SMA (nutcracker syndrome) or tumor thrombus from left renal cell carcinoma causes left-sided varicocele (which does not empty when supine) and hematuria.',
  },

  // ── Head, Neck & Brain ──────────────────────────────────────────────────────
  'thyroid cartilage': {
    summary:
      'Largest laryngeal hyaline cartilage, formed by two quadrilateral laminae meeting anteriorly at the laryngeal prominence ("Adam’s apple", ~90° in males, ~120° in females).',
    attachments:
      'Connected superiorly to the hyoid via the thyrohyoid membrane and inferiorly to the cricoid via the cricothyroid ligament and joints; anchors the anterior vocal ligaments.',
    function: 'Shields the vocal folds anteriorly and pivots on the cricoid cartilage to alter vocal pitch.',
    clinical:
      'The cricothyroid membrane immediately below its inferior border is the anatomical landmark for emergent cricothyrotomy in complete upper airway obstruction.',
  },
  'cricoid cartilage': {
    summary:
      'Signet-ring-shaped hyaline cartilage at C6 forming the only complete circumferential ring of cartilage in the entire airway.',
    attachments:
      'Narrow anterior arch and tall posterior lamina; articulates with the inferior horns of the thyroid cartilage laterally and the arytenoid cartilages superiorly.',
    function: 'Maintains patency of the subglottic airway and provides the stable structural foundation of the larynx.',
    clinical:
      'Marks the C6 vertebral level, where the pharynx becomes the esophagus and the larynx becomes the trachea. Posterior pressure on the cricoid (Sellick maneuver) compresses the esophagus against C6.',
  },
  epiglottis: {
    summary:
      'Leaf-shaped elastic cartilage projecting posteriorly behind the tongue base and hyoid bone above the laryngeal inlet.',
    attachments:
      'Stem attaches to the inner midline of the thyroid cartilage via the thyroepiglottic ligament; forms the valleculae anteriorly with the tongue base.',
    innervation: 'Internal branch of superior laryngeal nerve (CN X) for mucosal sensation.',
    function: 'Folds posteriorly over the laryngeal inlet during swallowing to divert food and liquid into the piriform recesses and esophagus.',
    clinical:
      'Acute epiglottitis (classically Haemophilus influenzae type b in unvaccinated children) causes rapid airway obstruction, inspiratory stridor, drooling, tripod positioning, and a "thumbprint sign" on lateral neck X-ray.',
  },
  'arytenoid cartilage': {
    summary:
      'Paired pyramid-shaped cartilages resting on the superior border of the posterior cricoid lamina.',
    attachments:
      'Anterior vocal process anchors the posterior vocal ligament; lateral muscular process receives the posterior and lateral cricoarytenoid muscles.',
    function: 'Glides and rotates on the cricoarytenoid joints to abduct, adduct, tense, or relax the vocal folds during respiration and phonation.',
    clinical:
      'Endotracheal intubation trauma can subluxate or dislocate the cricoarytenoid joint, mimicking unilateral vocal fold paralysis.',
  },
  'posterior cricoarytenoid': {
    summary:
      'Paired fan-shaped intrinsic laryngeal muscles on the posterior surface of the cricoid lamina, serving as the sole abductors of the vocal folds.',
    attachments:
      'Origin: posterior surface of cricoid lamina. Insertion: muscular process of the ipsilateral arytenoid cartilage.',
    innervation: 'Recurrent laryngeal nerve (CN X).',
    bloodSupply: 'Inferior laryngeal artery (from inferior thyroid artery).',
    function: 'Externally rotates the arytenoids to abduct the vocal folds and open the rima glottidis during inspiration.',
    clinical:
      'Bilateral recurrent laryngeal nerve injury (e.g., total thyroidectomy) paralyzes both posterior cricoarytenoids, leaving the vocal folds adducted in the midline and causing life-threatening inspiratory stridor and airway obstruction.',
  },
  cricothyroid: {
    summary:
      'Only intrinsic laryngeal muscle located externally on the anterior larynx and the only one innervated by the superior laryngeal nerve.',
    attachments:
      'Origin: anterolateral cricoid arch. Insertion: inferior border and inferior horn of the thyroid cartilage (straight and oblique parts).',
    innervation: 'External branch of superior laryngeal nerve (CN X).',
    bloodSupply: 'Superior laryngeal and cricothyroid branches of superior thyroid artery.',
    function: 'Tilts the thyroid cartilage anteriorly/inferiorly to elongate and tense the vocal folds, raising vocal pitch.',
    clinical:
      'The external branch of the superior laryngeal nerve runs closely with the superior thyroid artery; injury during thyroidectomy causes inability to reach high pitches and voice fatigue without airway obstruction.',
  },
  'hyoid bone': {
    summary:
      'U-shaped bone (body, greater and lesser horns) suspended in the anterior neck at C3 that articulates with no other bone.',
    attachments:
      'Anchored superiorly by suprahyoid muscles (digastric, mylohyoid, geniohyoid, stylohyoid) and inferiorly by infrahyoid strap muscles and the thyrohyoid membrane.',
    function: 'Provides a mobile bony anchor for the tongue, floor of mouth, pharynx, and larynx during swallowing and speech.',
    clinical:
      'Fracture of the hyoid bone is a classic forensic finding in manual strangulation.',
  },
  'thyroid gland': {
    summary:
      'Butterfly-shaped endocrine gland in the anterior neck (C5–T1) composed of right and left lateral lobes joined across the midline by an isthmus overlying tracheal rings 2–4.',
    attachments:
      'Enclosed in pretracheal fascia (investing the trachea so the gland elevates during swallowing); flanked laterally by the carotid sheaths, covered anteriorly by infrahyoid strap muscles, and closely related posteriorly to the parathyroid glands and recurrent laryngeal nerves in the tracheoesophageal grooves.',
    innervation: 'Vasomotor sympathetic fibers from the superior, middle, and inferior cervical ganglia (secretion is regulated humorally by TSH).',
    bloodSupply:
      'Superior thyroid artery (from external carotid) and inferior thyroid artery (from thyrocervical trunk of subclavian); drained by superior, middle (to IJV), and inferior (to brachiocephalic) thyroid veins.',
    function: 'Synthesizes and secretes thyroid hormones (T₃, T₄) regulating basal metabolic rate and calcitonin from parafollicular C cells.',
    clinical:
      'Thyroidectomy risks injury to the recurrent laryngeal nerve near the inferior thyroid artery (unilateral hoarseness; bilateral inspiratory stridor), the external branch of the superior laryngeal nerve near the superior thyroid artery (loss of high vocal pitch), and the posterior parathyroid glands (acute hypocalcemia). Remnants of descent from the foramen cecum form a midline thyroglossal duct cyst that elevates with swallowing or tongue protrusion.',
  },
  'inferior thyroid artery': {
    summary:
      'Major branch of the thyrocervical trunk (from the first part of the subclavian artery) that ascends medially behind the carotid sheath to supply the inferior pole of the thyroid gland.',
    attachments:
      'Arches superomedially posterior to the common carotid artery and internal jugular vein before dividing near the lower thyroid pole, where it crosses intimately with the recurrent laryngeal nerve.',
    bloodSupply: 'Supplies the inferior thyroid lobes, all four parathyroid glands (primary supply), cervical trachea, esophagus, and inferior larynx (via inferior laryngeal artery).',
    function: 'Provides the chief arterial supply to the inferior thyroid gland and parathyroid glands.',
    clinical:
      'Because the recurrent laryngeal nerve passes immediately posterior to, anterior to, or between terminal branches of the inferior thyroid artery, surgeons identify the nerve before ligating the vessel close to the thyroid capsule to avoid vocal fold paralysis and parathyroid devascularization.',
  },
  'median cricothyroid ligament': {
    summary:
      'Thickened anterior midline portion of the conus elasticus spanning between the inferior border of the thyroid cartilage and the superior border of the anterior cricoid arch.',
    attachments:
      'Anchored superiorly to the thyroid cartilage, inferiorly to the cricoid cartilage, and flanked laterally by the cricothyroid muscles; lies immediately subcutaneous beneath the cervical fascia.',
    bloodSupply: 'Small cricothyroid arterial anastomosis (from superior thyroid arteries) running along its upper margin.',
    function: 'Stabilizes the anterior larynx and bridges the thyroid and cricoid cartilages.',
    clinical:
      'Primary anatomical landmark for emergent surgical cricothyrotomy in "can’t intubate, can’t ventilate" upper airway obstruction; incising the lower half of the membrane avoids the cricothyroid vessels superiorly and the thyroid isthmus inferiorly.',
  },
  'common carotid artery': {
    summary:
      'Major paired arterial trunk ascending within the carotid sheath medial to the internal jugular vein and anterior to the vagus nerve (CN X), bifurcating at C4 (upper border of the thyroid cartilage).',
    attachments:
      'Right arises from the brachiocephalic trunk; left arises directly from the aortic arch. Gives no branches in the neck before dividing into internal and external carotid arteries.',
    innervation: 'Carotid sinus baroreceptors (CN IX) and carotid body chemoreceptors (CN IX) sit at the bifurcation.',
    function: 'Delivers high-pressure arterial blood to the brain (via ICA) and head, face, and neck (via ECA).',
    clinical:
      'Carotid pulse is palpated along the anterior border of sternocleidomastoid at the level of the thyroid cartilage. Atherosclerotic stenosis at the bifurcation causes bruits and embolic TIA/stroke; carotid sinus massage stimulates CN IX baroreceptors to slow AV nodal conduction in SVT.',
  },
  'internal jugular vein': {
    summary:
      'Principal deep venous conduit of the head and neck beginning at the jugular foramen (continuing the sigmoid sinus) and descending inside the carotid sheath lateral to the carotid artery.',
    attachments:
      'Joins the subclavian vein behind the sternoclavicular joint to form the brachiocephalic vein; enclosed in the carotid sheath lateral to the common/internal carotid artery and anterolateral to the vagus nerve.',
    function: 'Drains venous blood from the cranial cavity, face, and anterior neck (including superior and middle thyroid veins) to the superior vena cava.',
    clinical:
      'Right internal jugular vein is a primary site for central venous catheterization (entered between the sternal and clavicular heads of sternocleidomastoid, just lateral to the carotid pulse) because it offers a straight path to the SVC. Visible pulsations reflect right atrial pressure (jugular venous pressure, JVP).',
  },
  'lateral rectus': {
    summary:
      'Extraocular muscle coursing along the lateral orbital wall to abduct the eyeball.',
    attachments:
      'Origin: common tendinous ring (annulus of Zinn). Insertion: lateral sclera anterior to the equator.',
    innervation: 'Abducens nerve (CN VI).',
    bloodSupply: 'Muscular branches of ophthalmic artery.',
    function: 'Pure abduction (lateral rotation) of the eye.',
    clinical:
      'CN VI palsy (most common isolated cranial neuropathy in elevated intracranial pressure due to its long subarachnoid course over the petrous ridge) causes esotropia (inward deviation) and horizontal diplopia worse on ipsilateral lateral gaze.',
  },
  'medial rectus': {
    summary:
      'Largest and strongest extraocular muscle, coursing along the medial orbital wall to adduct the eye.',
    attachments:
      'Origin: common tendinous ring. Insertion: medial sclera ~5.5 mm posterior to the corneal limbus.',
    innervation: 'Inferior division of oculomotor nerve (CN III).',
    bloodSupply: 'Muscular branches of ophthalmic artery.',
    function: 'Pure adduction (medial rotation) of the eye.',
    clinical:
      'Unopposed lateral rectus pull in CN III palsy produces a "down and out" eye with ptosis and mydriasis. In internuclear ophthalmoplegia (MLF lesion, e.g., MS), the ipsilateral eye fails to adduct on horizontal gaze while convergence remains intact.',
  },
  'superior rectus': {
    summary:
      'Extraocular muscle coursing along the orbital roof beneath levator palpebrae superioris.',
    attachments:
      'Origin: superior common tendinous ring. Insertion: superior sclera anterior to the equator.',
    innervation: 'Superior division of oculomotor nerve (CN III).',
    bloodSupply: 'Ophthalmic artery.',
    function: 'Primary elevator of the abducted eye; also adducts and intorts the eye.',
    clinical:
      'To test superior rectus in isolation, have the patient look laterally (abduct) first, then look up.',
  },
  'inferior rectus': {
    summary:
      'Extraocular muscle running along the orbital floor directly above the maxillary sinus.',
    attachments:
      'Origin: inferior common tendinous ring. Insertion: inferior sclera anterior to the equator.',
    innervation: 'Inferior division of oculomotor nerve (CN III).',
    bloodSupply: 'Ophthalmic and infraorbital arteries.',
    function: 'Primary depressor of the abducted eye; also adducts and extorts the eye.',
    clinical:
      'Orbital floor blowout fractures (blunt ocular trauma) can entrap the inferior rectus muscle, restricting upward gaze and causing vertical diplopia.',
  },
  'superior oblique': {
    summary:
      'Longest extraocular muscle whose tendon loops through the cartilaginous trochlea at the superomedial orbit before angling posterolaterally to the globe.',
    attachments:
      'Origin: sphenoid body superomedial to optic canal. Insertion: posterolateral sclera beneath superior rectus.',
    innervation: 'Trochlear nerve (CN IV).',
    bloodSupply: 'Ophthalmic artery.',
    function: 'Intorts (medially rotates) the eye and depresses the eye when adducted ("looking down and in", e.g., descending stairs or reading).',
    clinical:
      'CN IV palsy causes vertical diplopia worse when looking down and in; patients compensate by tilting their head AWAY from the affected eye to minimize diplopia.',
  },
  'inferior oblique': {
    summary:
      'Only extraocular muscle arising from the anterior orbital floor rather than the posterior common tendinous ring.',
    attachments:
      'Origin: anterior medial orbital floor (maxilla, lateral to nasolacrimal groove). Insertion: posterolateral sclera beneath lateral rectus.',
    innervation: 'Inferior division of oculomotor nerve (CN III).',
    bloodSupply: 'Ophthalmic and infraorbital arteries.',
    function: 'Extorts (laterally rotates) the eye and elevates the eye when adducted.',
    clinical:
      'Tested clinically by having the patient look medially (adduct) and then upward.',
  },
  'optic nerve': {
    summary:
      'Second cranial nerve (CN II): a CNS white-matter tract composed of ~1.2 million retinal ganglion cell axons myelinated by oligodendrocytes and ensheathed in all three meninges.',
    attachments:
      'Exits the posterior globe at the optic disc, traverses the optic canal with the ophthalmic artery, and decussates nasal fibers at the optic chiasm.',
    bloodSupply: 'Central retinal artery (branch of ophthalmic artery) and pial plexus.',
    function: 'Transmits special somatic afferent visual information and forms the afferent limb of the pupillary light reflex.',
    clinical:
      'Because the subarachnoid space surrounds CN II, elevated intracranial pressure causes bilateral optic disc swelling (papilledema). Optic neuritis (strongly linked to multiple sclerosis) produces painful monocular vision loss and a relative afferent pupillary defect (Marcus Gunn pupil).',
  },
  thalamus: {
    summary:
      'Paired egg-shaped diencephalic gray-matter complexes flanking the third ventricle, serving as the brain’s primary sensory and motor relay hub.',
    attachments:
      'Bounded laterally by the posterior limb of the internal capsule; includes VPL (body somatosensation), VPM (face/taste), LGN (vision), MGN (audition), and VL/VA (motor).',
    bloodSupply: 'Thalamoperforating and thalamogeniculate branches of the posterior cerebral and posterior communicating arteries.',
    function: 'Filters and relays all sensory modalities EXCEPT olfaction to the cerebral cortex, and integrates basal ganglia/cerebellar motor loops and arousal.',
    clinical:
      'Lacunar stroke of the VPL/VPM nuclei causes contralateral hemisensory loss followed weeks later by severe, refractory neuropathic pain (Dejerine–Roussy thalamic pain syndrome).',
  },
  'corpus callosum': {
    summary:
      'Largest white-matter commissure of the brain (~200 million axons), divided from anterior to posterior into rostrum, genu, body, and splenium.',
    attachments:
      'Bridges homologous neocortical areas of the left and right cerebral hemispheres and forms the roof of the lateral ventricles.',
    bloodSupply: 'Pericallosal artery (from ACA) for anterior four-fifths; posterior cerebral artery for the splenium.',
    function: 'Coordinates interhemispheric transfer of sensory, motor, language, and cognitive information.',
    clinical:
      'Left PCA stroke involving both the left visual cortex and the splenium causes alexia without agraphia (patient can write normally but cannot read because right visual cortex cannot reach left-hemisphere language centers).',
  },
  pons: {
    summary:
      'Bulging middle brainstem segment between midbrain and medulla, divided into the anterior basilar pons (corticospinal/pontocerebellar fibers) and posterior pontine tegmentum.',
    attachments:
      'Connected to the cerebellum via the massive middle cerebellar peduncles; houses cranial nerve nuclei V, VI, VII, and VIII and the paramedian pontine reticular formation (PPRF).',
    bloodSupply: 'Paramedian and circumferential branches of the basilar artery and AICA.',
    function: 'Relays cortical motor signals to the cerebellum, coordinates horizontal conjugate gaze, and regulates respiration and sleep.',
    clinical:
      'Basilar artery occlusion (or overly rapid correction of hyponatremia causing osmotic demyelination) destroys the ventral pons, causing locked-in syndrome (quadriplegia and aphonia with preserved consciousness and vertical eye movements).',
  },
  'medulla oblongata': {
    summary:
      'Inferior-most brainstem segment continuous with the spinal cord at the foramen magnum, containing the medullary pyramids, inferior olives, and vital autonomic centers.',
    attachments:
      'Houses cranial nerve nuclei IX, X, XI (nucleus ambiguus), and XII, plus the dorsal column nuclei (gracilis/cuneatus) and solitary tract nucleus.',
    bloodSupply: 'Anterior spinal artery (medial medulla) and PICA/vertebral artery (lateral medulla).',
    function: 'Controls breathing, heart rate, blood pressure, swallowing, and vomiting; site of corticospinal (pyramidal) decussation.',
    clinical:
      'Lateral medullary (Wallenberg) syndrome (PICA/vertebral occlusion) causes dysphagia/hoarseness (nucleus ambiguus), ipsilateral Horner syndrome, ipsilateral facial/contralateral body pain-temp loss, and vertigo. Medial medullary syndrome (ASA) causes contralateral hemiparesis, contralateral proprioception loss, and ipsilateral tongue deviation (CN XII).',
  },
  midbrain: {
    summary:
      'Superior-most brainstem segment (mesencephalon) traversing the tentorial notch, composed of anterior cerebral peduncles (crus cerebri), substantia nigra, tegmentum, cerebral aqueduct, and dorsal tectum (colliculi).',
    attachments:
      'Houses cranial nerve nuclei III (superior colliculus level) and IV (inferior colliculus level), red nucleus, and ventral tegmental area.',
    bloodSupply: 'Paramedian and circumferential branches of the posterior cerebral and basilar arteries.',
    function: 'Mediates vertical gaze, pupillary reflexes, visual/auditory orienting, and nigrostriatal dopaminergic motor modulation.',
    clinical:
      'Loss of pigmented dopaminergic neurons in the substantia nigra pars compacta causes Parkinson disease. Pineal tumors compressing the dorsal tectum cause Parinaud syndrome (upward gaze palsy and light-near dissociation).',
  },
  cerebellum: {
    summary:
      'Hindbrain structure occupying the posterior cranial fossa beneath the tentorium cerebelli, organized into a midline vermis and two lateral hemispheres connected via three cerebellar peduncles.',
    attachments:
      'Deep nuclei (lateral to medial: Dentate, Emboliform, Globose, Fastigial; "Don’t Eat Greasy Food") project primarily to contralateral motor cortex via the superior cerebellar peduncle.',
    bloodSupply: 'SCA (superior), AICA (anteroinferior), and PICA (posteroinferior).',
    function: 'Coordinates IPSILATERAL motor precision, timing, balance, posture, and motor learning.',
    clinical:
      'Because cerebellar pathways double-decussate, lateral hemispheric lesions cause IPSILATERAL limb ataxia (intention tremor, dysmetria, dysdiadochokinesia), whereas midline vermis lesions (e.g., medulloblastoma, chronic alcoholism) cause truncal ataxia and wide-based gait.',
  },
  'internal carotid artery': {
    summary:
      'Major anterior cerebral circulation artery arising at the carotid bifurcation (C4), ascending through the carotid canal and cavernous sinus to enter the subarachnoid space.',
    attachments:
      'Gives no branches in the neck; intracranial branches include the ophthalmic, posterior communicating, anterior choroidal, anterior cerebral (ACA), and middle cerebral (MCA) arteries.',
    function: 'Provides ~80% of cerebral blood flow, supplying the anterior two-thirds of the cerebral hemispheres and the eye.',
    clinical:
      'Atherosclerotic plaque at the carotid bifurcation can shed cholesterol emboli to the ophthalmic artery, causing transient monocular blindness (amaurosis fugax). Rupture inside the cavernous sinus causes a pulsatile carotid–cavernous fistula.',
  },
  'vertebral artery': {
    summary:
      'Paired posterior circulation arteries arising from the subclavian arteries, ascending through the C6–C1 transverse foramina and entering the foramen magnum to unite as the basilar artery.',
    attachments:
      'Gives off the anterior spinal artery and posterior inferior cerebellar artery (PICA) before joining the contralateral vertebral artery at the pontomedullary junction.',
    function: 'Perfuses the cervical spinal cord, medulla, inferior cerebellum, and feeds the basilar posterior circulation.',
    clinical:
      'Chiropractic neck manipulation or trauma can cause vertebral artery dissection, presenting with neck pain and Wallenberg (lateral medullary) stroke. Proximal subclavian stenosis can reverse vertebral flow into the arm (subclavian steal syndrome).',
  },
  'basilar artery': {
    summary:
      'Unpaired midline artery formed at the pontomedullary junction by the two vertebral arteries, ascending in the basilar sulcus of the pons before bifurcating into the posterior cerebral arteries.',
    attachments:
      'Gives off AICA, labyrinthine, pontine paramedian/circumferential, and superior cerebellar (SCA) arteries, terminating as the paired PCAs.',
    function: 'Provides the primary arterial supply to the pons, superior/anterior cerebellum, inner ear, and posterior cerebral hemispheres.',
    clinical:
      'Acute basilar artery thrombosis is a neurovascular emergency causing quadriplegia, cranial nerve palsies, coma, or locked-in syndrome.',
  },
  'anterior cerebral artery': {
    summary:
      'Medial terminal branch of the internal carotid artery coursing over the corpus callosum to supply the medial frontal and parietal lobes.',
    attachments:
      'Connected to the contralateral ACA via the anterior communicating artery; gives off the recurrent artery of Heubner (to the anterior internal capsule/caudate).',
    function: 'Perfuses the medial motor and sensory cortices (lower extremity homunculus) and prefrontal cortex.',
    clinical:
      'ACA stroke causes contralateral lower-extremity motor and sensory deficits (greater than face/arm), abulia/personality changes, and urinary incontinence.',
  },
  'middle cerebral artery': {
    summary:
      'Largest terminal branch of the internal carotid artery, coursing laterally through the Sylvian fissure to supply the lateral convexity of the cerebral hemisphere.',
    attachments:
      'Deep lenticulostriate branches penetrate the anterior perforated substance to supply the internal capsule and basal ganglia; superior/inferior divisions supply lateral frontal, parietal, and temporal cortices.',
    function: 'Perfuses face/arm motor and sensory strips, Broca and Wernicke language areas (dominant hemisphere), and deep subcortical motor tracts.',
    clinical:
      'Most common site of ischemic stroke: causes contralateral face and arm hemiparesis/hemisensory loss, gaze preference toward the lesion, aphasia (dominant hemisphere), or hemineglect (non-dominant). Charcot–Bouchard microaneurysms of lenticulostriate arteries cause hypertensive basal ganglia hemorrhage.',
  },
  'posterior cerebral artery': {
    summary:
      'Terminal bifurcation branch of the basilar artery curving around the cerebral peduncles to supply the occipital lobe, inferior temporal lobe, and thalamus.',
    attachments:
      'Linked to the internal carotid system by the posterior communicating artery; gives off thalamoperforating, thalamogeniculate, and calcarine branches.',
    function: 'Perfuses the primary visual cortex (calcarine sulcus), hippocampus, midbrain, and thalamus.',
    clinical:
      'PCA stroke causes contralateral homonymous hemianopia with macular sparing (due to dual MCA/PCA collateral supply at the occipital pole) and, if involving the splenium on the left, alexia without agraphia.',
  },
  'anterior communicating artery': {
    summary:
      'Short horizontal bridging vessel connecting the left and right anterior cerebral arteries anterior to the optic chiasm.',
    attachments:
      'Completes the anterior aspect of the Circle of Willis directly superior to the optic chiasm.',
    function: 'Provides critical anterior collateral flow between the left and right internal carotid circulations.',
    clinical:
      'Most common site (~30–35%) of intracranial saccular (berry) aneurysms; enlargement can compress the optic chiasm (bitemporal hemianopia), and rupture causes subarachnoid hemorrhage ("worst headache of life").',
  },
  'posterior communicating artery': {
    summary:
      'Paired anteroposterior bridging vessels connecting the internal carotid artery to the posterior cerebral artery on each side.',
    attachments:
      'Completes the lateral Circle of Willis, running immediately adjacent to the oculomotor nerve (CN III) as it exits the interpeduncular fossa.',
    function: 'Connects the anterior (carotid) and posterior (vertebrobasilar) cerebral circulations.',
    clinical:
      'Second most common site of berry aneurysms; an expanding PCom aneurysm classically compresses superficial parasympathetic fibers of CN III, causing a painful pupil-involving third-nerve palsy ("down and out" eye, ptosis, and fixed dilated pupil).',
  },

  // ── Skull & Cranial Base ────────────────────────────────────────────────────
  'frontal bone': {
    summary:
      'Unpaired anterior cranial vault bone forming the forehead, superior orbital rims, most of the orbital roofs, and the floor of the anterior cranial fossa.',
    attachments:
      'Articulates posteriorly with the parietal bones at the coronal suture, inferiorly with the nasal, maxillary, zygomatic, lacrimal, ethmoid, and sphenoid bones; houses the paired frontal paranasal sinuses.',
    bloodSupply: 'Supraorbital, supratrochlear, and anterior meningeal arteries.',
    function: 'Protects the frontal lobes and superior orbits and houses the frontal sinuses draining via the frontonasal duct into the middle nasal meatus.',
    clinical:
      'Supraorbital notch/foramen transmits the supraorbital nerve (CN V₁) and vessels. Frontal sinusitis can spread posteriorly through thin bone to cause epidural/subdural empyema or osteomyelitis with subperiosteal abscess (Pott puffy tumor).',
  },
  'parietal bone': {
    summary:
      'Paired quadrilateral flat bones forming the superior and lateral walls of the neurocranium (calvaria).',
    attachments:
      'Meet midline at the sagittal suture; articulate anteriorly with the frontal bone (coronal suture), posteriorly with the occipital bone (lambdoid suture), and inferiorly with the temporal and sphenoid bones.',
    bloodSupply: 'Middle meningeal artery internally (grooving the inner table) and superficial temporal/occipital arteries externally.',
    function: 'Shields the parietal and superior temporal/frontal cortices and anchors the temporalis muscle along the superior and inferior temporal lines.',
    clinical:
      'The pterion (H-shaped junction of frontal, parietal, greater wing of sphenoid, and squamous temporal bones) overlies the anterior branch of the middle meningeal artery; lateral trauma here causes a classic biconvex (lens-shaped) epidural hematoma.',
  },
  'temporal bone': {
    summary:
      'Paired complex bone of the lateral skull and middle/posterior cranial fossae comprising squamous, petrous, mastoid, tympanic, and styloid parts.',
    attachments:
      'Articulates with the mandible at the temporomandibular joint (mandibular fossa) and zygomatic bone via the zygomatic process; houses the middle and inner ear and facial canal.',
    bloodSupply: 'Middle meningeal, stylomastoid, posterior auricular, and superficial temporal arteries.',
    function: 'Encloses the vestibulocochlear apparatus, transmits CN VII/VIII (internal acoustic meatus) and the internal carotid artery (carotid canal), and anchors sternocleidomastoid at the mastoid process.',
    clinical:
      'Basilar skull fracture through the petrous temporal bone can cause hemotympanum, CSF otorrhea, CN VII/VIII palsy, and delayed mastoid ecchymosis (Battle sign). Acute otitis media can spread into the mastoid air cells (mastoiditis) or sigmoid sinus.',
  },
  'occipital bone': {
    summary:
      'Unpaired posterior cranial bone forming the back of the skull and posterior cranial fossa, pierced inferiorly by the foramen magnum.',
    attachments:
      'Occipital condyles articulate with C1 (atlas) at the atlanto-occipital joints; external occipital protuberance (inion) and superior/inferior nuchal lines anchor trapezius, nuchal ligament, and suboccipital muscles.',
    bloodSupply: 'Occipital and posterior meningeal arteries.',
    function: 'Protects the occipital lobes, cerebellum, and brainstem while transmitting the medulla/spinal cord, vertebral arteries, and spinal roots of CN XI through the foramen magnum.',
    clinical:
      'The hypoglossal canal (CN XII) pierces the base of the occipital condyles, and the jugular foramen (CN IX, X, XI and internal jugular vein) sits at the occipitotemporal junction. Tonsillar herniation through the foramen magnum compresses medullary cardiorespiratory centers.',
  },
  'sphenoid bone': {
    summary:
      'Unpaired butterfly-shaped keystone bone of the central cranial base composed of a central body (sella turcica and sphenoid sinus), lesser wings, greater wings, and pterygoid processes.',
    attachments:
      'Articulates with every other cranial bone; forms the posterior orbit, floor of the middle cranial fossa, and lateral walls of the nasopharynx.',
    bloodSupply: 'Internal carotid (cavernous branches), middle meningeal, and maxillary (sphenopalatine) arteries.',
    function: 'Cradles the pituitary gland in the hypophyseal fossa, forms the cavernous sinus walls, and transmits key neurovascular structures via the optic canal, superior orbital fissure, and foramina rotundum (V₂), ovale (V₃), and spinosum (middle meningeal artery).',
    clinical:
      'Pituitary adenomas enlarge the sella turcica and compress the overlying optic chiasm (bitemporal hemianopia) or expand laterally into the cavernous sinus (CN III, IV, V₁, V₂, VI). Transsphenoidal surgery accesses the pituitary via the sphenoid sinus.',
  },
  'ethmoid bone': {
    summary:
      'Delicate, unpaired midline pneumatic bone positioned between the orbits, forming the roof and upper lateral walls of the nasal cavity and the medial orbital walls.',
    attachments:
      'Comprises the cribriform plate (with crista galli anchoring falx cerebri), perpendicular plate (superior bony nasal septum), and lateral ethmoid labyrinths (ethmoid air cells, superior and middle nasal conchae, lamina papyracea).',
    bloodSupply: 'Anterior and posterior ethmoidal arteries (from ophthalmic artery) and sphenopalatine artery.',
    function: 'Transmits olfactory nerve filaments (CN I) through the cribriform plate and warms/humidifies inspired air via the nasal conchae.',
    clinical:
      'Anterior cranial fossa trauma can shear CN I fibers at the cribriform plate (anosmia) and tear the dura, producing clear CSF rhinorrhea (β₂-transferrin positive). Ethmoid sinusitis can breach the paper-thin lamina papyracea to cause orbital cellulitis.',
  },
  maxilla: {
    summary:
      'Paired fused upper jaw bones forming the central midface, anterior hard palate, floor of the orbit, lateral nasal walls, and upper alveolar arch.',
    attachments:
      'Houses the large maxillary paranasal sinus; articulates with the frontal, zygomatic, nasal, lacrimal, ethmoid, palatine, and vomer bones; pierced by the infraorbital foramen (CN V₂).',
    bloodSupply: 'Maxillary artery (infraorbital, superior alveolar, and descending palatine branches) and facial artery.',
    function: 'Supports the upper dentition, shapes the orbital floor and oral roof, and transmits masticatory forces to the cranial base.',
    clinical:
      'Maxillary sinus ostium sits high on the medial wall (draining into the middle meatus via the hiatus semilunaris), predisposing to fluid retention and maxillary sinusitis. High-energy midface trauma produces Le Fort I, II, or III fractures.',
  },
  mandible: {
    summary:
      'Unpaired horseshoe-shaped lower jaw bone (the largest, strongest, and only mobile bone of the facial skeleton), composed of a horizontal body and paired vertical rami.',
    attachments:
      'Condylar processes articulate with the temporal bone at the TMJs; coronoid processes receive temporalis; angle/ramus anchors masseter and medial pterygoid; mandibular canal transmits the inferior alveolar nerve (CN V₃).',
    bloodSupply: 'Inferior alveolar artery (from first part of maxillary artery) and periosteal branches of the facial artery.',
    function: 'Supports the lower dentition and executes chewing, speech, and airway positioning via the muscles of mastication.',
    clinical:
      'Because the mandible forms a rigid ring with the cranial base, fractures often occur in pairs ("ring rule", e.g., ipsilateral body + contralateral subcondylar neck). Inferior alveolar nerve block at the lingula anesthetizes lower teeth and chin (mental nerve).',
  },
  'zygomatic bone': {
    summary:
      'Paired diamond-shaped cheek bones forming the malar prominence, inferolateral orbital rim, and anterior portion of the zygomatic arch.',
    attachments:
      'Articulates with the frontal, maxillary, sphenoid, and temporal bones; anchors the masseter muscle inferiorly and zygomaticus major/minor anteriorly.',
    bloodSupply: 'Zygomaticofacial and zygomaticotemporal branches of the lacrimal and maxillary arteries.',
    function: 'Protects the lateral globe and transmits lateral masticatory forces from the maxilla and masseter to the cranium.',
    clinical:
      'Blunt lateral facial trauma causes a zygomaticomaxillary complex ("tripod") fracture involving the zygomatic arch, lateral orbital wall, and inferior orbital rim/floor, risking infraorbital nerve (CN V₂) paresthesia and trismus.',
  },
  'nasal bone': {
    summary:
      'Small paired oblong bones meeting at the internasal suture to form the bony bridge of the external nose.',
    attachments:
      'Articulate superiorly with the frontal bone (nasion), laterally with the frontal processes of the maxillae, posteriorly with the perpendicular plate of the ethmoid, and inferiorly with the lateral nasal cartilages.',
    bloodSupply: 'Dorsal nasal (ophthalmic), angular (facial), and anterior ethmoidal arteries.',
    function: 'Provides rigid structural support for the upper third of the external nose and protects the superior nasal cavity.',
    clinical:
      'Most frequently fractured facial bone due to its prominent, exposed central position; nasal fractures must be examined internally to rule out a septal hematoma, which can cause avascular necrosis of septal cartilage and saddle-nose deformity.',
  },
  vomer: {
    summary:
      'Thin, unpaired plow-shaped bone forming the posteroinferior portion of the bony nasal septum.',
    attachments:
      'Articulates superiorly with the sphenoid body (alae of vomer), anterosuperiorly with the perpendicular plate of the ethmoid and septal cartilage, and inferiorly with the nasal crests of the maxillae and palatine bones.',
    bloodSupply: 'Sphenopalatine artery (posterior septal branches) and anterior/posterior ethmoidal arteries.',
    function: 'Divides the posterior nasal cavity into right and left choanae and stabilizes the nasal septum.',
    clinical:
      'Deviations or bony spurs along the vomer–ethmoid junction can cause chronic nasal obstruction. Anterior septal mucosa (Kiesselbach plexus) is the most common site of epistaxis, whereas posterior bleeds arise from the sphenopalatine artery along the vomer.',
  },
  'palatine bone': {
    summary:
      'Paired L-shaped facial bones wedged between the maxillae and sphenoid pterygoid processes, comprising horizontal and perpendicular plates.',
    attachments:
      'Horizontal plates form the posterior quarter of the hard palate (bearing the greater and lesser palatine foramina); perpendicular plates form the posterior lateral nasal wall and medial wall of the pterygopalatine fossa.',
    bloodSupply: 'Greater and lesser palatine arteries (from descending palatine branch of maxillary artery).',
    function: 'Completes the posterior hard palate, nasal cavity floor, and a tiny posterior contribution to the orbital floor.',
    clinical:
      'The greater palatine foramen transmits the greater palatine nerve (CN V₂) and vessels supplying the hard palate mucosa; failure of palatal shelf fusion during weeks 6–12 of gestation produces cleft palate.',
  },

  // ── Thoracic Wall & Trunk ───────────────────────────────────────────────────
  rib: {
    summary:
      'Twelve pairs of curved flat bones forming the thoracic cage: true ribs (1–7, direct sternal cartilage), false ribs (8–10, indirect via costal margin), and floating ribs (11–12).',
    attachments:
      'Typical ribs (3–9) articulate posteriorly with two adjacent thoracic vertebral bodies (head) and a transverse process (tubercle), and anteriorly with costal cartilage; the inferior costal groove shelters the intercostal VAN (vein, artery, nerve).',
    bloodSupply: 'Posterior intercostal arteries (from thoracic aorta/superior intercostal) and anterior intercostal arteries (from internal thoracic/musculophrenic).',
    function: 'Protects thoracic and upper abdominal viscera and expands thoracic volume via pump-handle (upper ribs) and bucket-handle (lower ribs) mechanics during inspiration.',
    clinical:
      'Middle ribs (4–9) fracture most often; fractures of ribs 1–2 imply high-energy trauma risking subclavian vessel or brachial plexus injury, while fractures of ribs 9–12 risk splenic (left) or hepatic (right) laceration. Multiple segmental fractures cause flail chest with paradoxical inward motion on inspiration.',
  },
  'external intercostal': {
    summary:
      'Most superficial layer of intercostal muscles (11 pairs) whose fibers run inferomedially ("hands in pockets"), replaced anteriorly by the external intercostal membrane.',
    attachments:
      'Origin: inferior border of superior rib (from rib tubercle to costochondral junction). Insertion: superior border of inferior rib.',
    innervation: 'Intercostal nerves (anterior rami of T1–T11).',
    bloodSupply: 'Anterior and posterior intercostal arteries.',
    function: 'Elevates the ribs during forced inspiration and stabilizes the intercostal spaces against inward collapse.',
    clinical:
      'The intercostal neurovascular bundle (VAN, superior to inferior) runs in the costal groove between the internal and innermost intercostal muscles, so chest tubes and thoracentesis needles are inserted immediately above the superior border of a rib.',
  },
  'internal intercostal': {
    summary:
      'Middle layer of intercostal muscles (11 pairs) whose fibers run inferoposteriorly (perpendicular to external intercostals), replaced posteriorly by the internal intercostal membrane.',
    attachments:
      'Origin: costal groove of superior rib (from sternum to rib angle). Insertion: superior border of inferior rib.',
    innervation: 'Intercostal nerves (anterior rami of T1–T11).',
    bloodSupply: 'Anterior and posterior intercostal arteries.',
    function: 'Interosseous part depresses the ribs during forced expiration; anterior interchondral part assists rib elevation during inspiration.',
    clinical:
      'During intercostal nerve block or tube thoracostomy, penetrating the internal intercostal enters the plane of the intercostal VAN before reaching the innermost intercostal and endothoracic fascia.',
  },
  'rectus abdominis': {
    summary:
      'Paired strap-like midline anterior abdominal muscles separated by the linea alba and segmented by three or four tendinous intersections.',
    attachments:
      'Origin: pubic symphysis and pubic crest. Insertion: xiphoid process and 5th–7th costal cartilages; enclosed within the rectus sheath.',
    innervation: 'Thoracoabdominal nerves (T7–T11) and subcostal nerve (T12).',
    bloodSupply: 'Superior epigastric artery (from internal thoracic) and inferior epigastric artery (from external iliac), anastomosing within the sheath.',
    function: 'Flexes the lumbar spine, compresses abdominal viscera (Valsalva maneuver), and tilts the pelvis posteriorly.',
    clinical:
      'Below the arcuate line (midway between umbilicus and pubis), all aponeuroses pass anterior to rectus abdominis, leaving only transversalis fascia posteriorly, so rupture of the inferior epigastric vessels can form a large rectus sheath hematoma that does not cross midline (Fothergill sign).',
  },
  'internal oblique': {
    summary:
      'Intermediate sheet-like anterolateral abdominal wall muscle whose fibers fan superomedially (perpendicular to external oblique), with lower fibers arching over the spermatic cord to form the conjoint tendon.',
    attachments:
      'Origin: thoracolumbar fascia, anterior two-thirds of iliac crest, and lateral iliopectineal arch. Insertion: inferior borders of ribs 10–12, linea alba, and pecten pubis (via conjoint tendon).',
    innervation: 'Thoracoabdominal (T7–T11), subcostal (T12), iliohypogastric (L1), and ilioinguinal (L1) nerves.',
    bloodSupply: 'Lower posterior intercostal, subcostal, deep circumflex iliac, and epigastric arteries.',
    function: 'Compresses abdominal contents, flexes the trunk bilaterally, and rotates/laterally flexes the trunk IPSILATERALLY.',
    clinical:
      'Its lowermost fibers give rise to the cremaster muscle and cremasteric fascia covering the spermatic cord (innervated by the genital branch of the genitofemoral nerve, L1–L2). The neurovascular plane of the abdominal wall lies directly deep to it.',
  },
  'transversus abdominis': {
    summary:
      'Deepest flat muscle of the anterolateral abdominal wall with horizontally oriented fibers acting as an anatomical corset.',
    attachments:
      'Origin: internal surfaces of costal cartilages 7–12, thoracolumbar fascia, iliac crest, and lateral iliopectineal arch. Insertion: linea alba, pubic crest, and pecten pubis (conjoint tendon).',
    innervation: 'Thoracoabdominal (T7–T11), subcostal (T12), iliohypogastric (L1), and ilioinguinal (L1) nerves.',
    bloodSupply: 'Lower posterior intercostal, subcostal, lumbar, and deep circumflex iliac arteries.',
    function: 'Compresses and supports abdominal viscera and stabilizes the lumbopelvic core.',
    clinical:
      'The transversus abdominis plane (TAP) block deposits local anesthetic between the internal oblique and transversus abdominis to anesthetize T7–L1 somatic nerves for lower abdominal surgery.',
  },
  'quadratus lumborum': {
    summary:
      'Thick quadrilateral posterior abdominal wall muscle spanning between the 12th rib and the iliac crest lateral to psoas major.',
    attachments:
      'Origin: posterior iliac crest and iliolumbar ligament. Insertion: inferior border of the 12th rib and transverse processes of L1–L4.',
    innervation: 'Anterior rami of T12 (subcostal) and L1–L4 spinal nerves.',
    bloodSupply: 'Lumbar arteries and iliolumbar artery.',
    function: 'Fixes and depresses the 12th rib during forced inspiration, extends the lumbar spine bilaterally, and laterally flexes the trunk/elevates the ipsilateral hip unilaterally.',
    clinical:
      'The kidneys, ascending/descending colon, and subcostal, iliohypogastric, and ilioinguinal nerves run directly across its anterior surface; anterior thoracolumbar fascia thickens over its upper margin as the lateral arcuate ligament of the diaphragm.',
  },
  'serratus posterior': {
    summary:
      'Pair of thin, saw-toothed intermediate (extrinsic) back muscles: serratus posterior superior (deep to rhomboids) and serratus posterior inferior (deep to latissimus dorsi).',
    attachments:
      'Superior: C7–T3 spinous processes to ribs 2–5. Inferior: T11–L2 spinous processes to ribs 8–12.',
    innervation: 'Anterior rami of thoracic spinal nerves: T2–T5 intercostal nerves (superior) and T9–T12 intercostal/subcostal nerves (inferior).',
    bloodSupply: 'Posterior intercostal arteries.',
    function: 'Provides proprioceptive feedback to the thoracic wall and weakly assists rib elevation (superior) and lower rib depression (inferior).',
    clinical:
      'Unlike the true intrinsic back muscles (supplied by posterior rami), the serratus posterior muscles are embryologically hypaxial trunk wall muscles innervated by anterior rami (intercostal nerves).',
  },
  iliocostalis: {
    summary:
      'Most lateral column of the erector spinae group, subdivided regionally into iliocostalis lumborum, thoracis, and cervicis.',
    attachments:
      'Origin: common erector spinae tendon (sacrum, iliac crest, lumbar spinous processes) and rib angles. Insertion: angles of lower/upper ribs and transverse processes of C4–C6.',
    innervation: 'Posterior (dorsal) rami of spinal nerves.',
    bloodSupply: 'Posterior branches of posterior intercostal, subcostal, and lumbar arteries.',
    function: 'Bilaterally extends the vertebral column; unilaterally produces strong lateral flexion of the spine.',
    clinical:
      'Forms the lateral vertical muscle bulk palpable beside the thoracolumbar spine; eccentric overload during lifting is a frequent source of paraspinal muscle strain.',
  },
  longissimus: {
    summary:
      'Largest, intermediate column of the erector spinae group extending all the way to the skull in three divisions: longissimus thoracis, cervicis, and capitis.',
    attachments:
      'Origin: common erector spinae tendon and transverse processes of T1–T5/C4–C7. Insertion: ribs, thoracic and cervical transverse processes, and mastoid process of the temporal bone.',
    innervation: 'Posterior (dorsal) rami of spinal nerves.',
    bloodSupply: 'Posterior branches of deep cervical, posterior intercostal, and lumbar arteries.',
    function: 'Primary extensor of the vertebral column and head (bilaterally) and ipsilateral lateral flexor/rotator of the spine and head (unilaterally).',
    clinical:
      'Longissimus capitis is the only erector spinae component inserting on the mastoid process, assisting splenius capitis in ipsilateral head rotation.',
  },

  // ── Pelvic Floor & Perineum ─────────────────────────────────────────────────
  pubis: {
    summary:
      'Anteroinferior component of the hip bone (os coxae) composed of a body, superior pubic ramus, and inferior pubic ramus framing the anterior obturator foramen.',
    attachments:
      'Contributes the anterior one-fifth of the acetabulum; meets the contralateral pubis at the pubic symphysis; pubic tubercle anchors the medial end of the inguinal ligament and adductor longus.',
    bloodSupply: 'Obturator artery and pubic branches of the inferior epigastric artery.',
    function: 'Closes the anterior pelvic ring, transmits weight forces anteriorly, and anchors the abdominal wall and medial thigh adductors.',
    clinical:
      'An aberrant obturator–inferior epigastric arterial anastomosis ("corona mortis") crosses the superior pubic ramus and can cause life-threatening hemorrhage in pelvic fractures or hernia repair. Straddle injuries fracture the pubic rami and risk membranous urethral rupture.',
  },
  ischium: {
    summary:
      'Posteroinferior L-shaped component of the hip bone consisting of a body, ischial spine, ischial tuberosity, and ischial ramus.',
    attachments:
      'Forms the posteroinferior two-fifths of the acetabulum; ischial tuberosity anchors the hamstrings and sacrotuberous ligament; ischial spine anchors the sacrospinous ligament and separates the greater and lesser sciatic foramina.',
    bloodSupply: 'Obturator, inferior gluteal, and medial circumflex femoral arteries.',
    function: 'Bears body weight while seated (ischial tuberosities) and anchors the posterior thigh extensors and pelvic floor ligaments.',
    clinical:
      'The ischial spine is palpated transvaginally as the landmark for pudendal nerve block (S2–S4) during childbirth and for grading fetal station (0 station). Adolescent sprinters can sustain avulsion fractures of the ischial tuberosity apophysis.',
  },
  ilium: {
    summary:
      'Largest, superior fan-shaped component of the hip bone forming the false pelvis (iliac fossa), iliac crest, and superior two-fifths of the acetabulum.',
    attachments:
      'Articulates posteriorly with the sacrum (sacroiliac joint); ASIS anchors the inguinal ligament and sartorius; AIIS anchors rectus femoris; gluteal lines anchor gluteus maximus, medius, and minimus.',
    bloodSupply: 'Iliolumbar, superior gluteal, and deep circumflex iliac arteries.',
    function: 'Supports the abdominal viscera, transfers axial weight from the sacrum to the hip joint, and provides broad leverage for hip abductors and flexors.',
    clinical:
      'The posterior superior iliac crest is the standard site for adult bone marrow biopsy and autologous bone grafting. The supracristal (Tuffier) line connecting the highest points of the iliac crests marks the L4 vertebral body for lumbar puncture.',
  },
  'pubic symphysis': {
    summary:
      'Midline secondary cartilaginous joint uniting the hyaline-covered medial surfaces of the right and left pubic bodies via an intervening fibrocartilaginous interpubic disc.',
    attachments:
      'Reinforced by the superior pubic ligament and inferior (arcuate) pubic ligament, blending with the aponeuroses of rectus abdominis and external oblique.',
    bloodSupply: 'Pubic branches of the obturator, internal pudendal, and inferior epigastric arteries.',
    function: 'Stabilizes the anterior pelvic ring while absorbing shear and compressive forces during gait.',
    clinical:
      'Hormonal relaxation (relaxin) widens the pubic symphysis slightly during pregnancy; excessive separation (>10 mm) or high-energy "open-book" pelvic trauma causes symphyseal diastasis and severe pelvic instability.',
  },
  'levator ani': {
    summary:
      'Broad, funnel-shaped sheet forming the bulk of the pelvic diaphragm, composed of three paired muscles: puborectalis, pubococcygeus, and iliococcygeus.',
    attachments:
      'Origin: posterior pubic body, tendinous arch of levator ani (over obturator internus fascia), and ischial spine. Insertion: perineal body, anococcygeal ligament, coccyx, and a U-shaped puborectalis sling around the anorectal junction.',
    innervation: 'Nerve to levator ani (S4 anterior ramus) and inferior rectal/perineal branches of the pudendal nerve (S2–S4).',
    bloodSupply: 'Inferior gluteal, inferior vesical, and internal pudendal arteries.',
    function: 'Supports pelvic viscera against intra-abdominal pressure; puborectalis maintains the ~90° anorectal angle essential for fecal continence.',
    clinical:
      'Obstetric stretch or laceration of levator ani (especially pubococcygeus/puborectalis) during vaginal delivery is a leading cause of pelvic organ prolapse (cystocele, rectocele, uterine prolapse) and stress urinary or fecal incontinence.',
  },
  coccygeus: {
    summary:
      'Triangular posterosuperior muscle of the pelvic diaphragm (also called ischiococcygeus) lying directly posterior to iliococcygeus and anterior to the sacrospinous ligament.',
    attachments:
      'Origin: ischial spine. Insertion: lateral margins of the inferior sacrum (S5) and coccyx.',
    innervation: 'Anterior rami of S4–S5 spinal nerves.',
    bloodSupply: 'Inferior gluteal and internal pudendal arteries.',
    function: 'Completes the posterior pelvic floor, supports the pelvic viscera, and flexes/stabilizes the coccyx.',
    clinical:
      'Together with levator ani, forms the pelvic diaphragm separating the pelvic cavity from the perineum; spasm can contribute to chronic pelvic floor pain (coccydynia).',
  },
  'obturator internus': {
    summary:
      'Fan-shaped muscle lining the lateral pelvic wall whose tendon makes a sharp 90° turn around the lesser sciatic notch to reach the posterior hip.',
    attachments:
      'Origin: internal (pelvic) surface of obturator membrane and surrounding bone. Insertion: exits via the lesser sciatic foramen to insert on the medial surface of the greater trochanter.',
    innervation: 'Nerve to obturator internus (L5–S2, sacral plexus).',
    bloodSupply: 'Internal pudendal and obturator arteries.',
    function: 'Laterally rotates the extended thigh and abducts the flexed thigh; stabilizes the femoral head in the acetabulum.',
    clinical:
      'Its medial fascia forms the lateral wall of the ischioanal fossa and splits to form the pudendal (Alcock) canal housing the internal pudendal vessels and pudendal nerve. Pain on passive internal rotation of a flexed right hip (positive obturator sign) suggests pelvic appendicitis or abscess.',
  },
  'obturator externus': {
    summary:
      'Flat triangular deep medial-thigh muscle covering the external aspect of the obturator membrane and passing posteriorly beneath the femoral neck.',
    attachments:
      'Origin: external margins of obturator foramen and obturator membrane. Insertion: trochanteric fossa of the femur.',
    innervation: 'Posterior branch of the obturator nerve (L3–L4).',
    bloodSupply: 'Obturator artery and medial circumflex femoral artery.',
    function: 'Laterally rotates the thigh and reinforces the inferior hip joint capsule.',
    clinical:
      'Unlike the other short external rotators of the hip (innervated by the sacral plexus), obturator externus is innervated by the obturator nerve (lumbar plexus). The obturator nerve splits around its superior border into anterior and posterior divisions.',
  },
  'internal iliac artery': {
    summary:
      'Principal artery of the pelvis, arising from the common iliac bifurcation at the pelvic brim (sacroiliac joint) and dividing into anterior and posterior trunks.',
    attachments:
      'Posterior division gives iliolumbar, lateral sacral, and superior gluteal arteries; anterior division gives umbilical/superior vesical, obturator, inferior vesical/vaginal, uterine, middle rectal, internal pudendal, and inferior gluteal arteries.',
    function: 'Perfuses all pelvic viscera, the perineum, the gluteal region, and the medial compartment of the thigh.',
    clinical:
      'Rich collateral anastomoses across the pelvis allow bilateral internal iliac artery ligation or embolization to control life-threatening postpartum hemorrhage or pelvic fracture bleeding without causing visceral necrosis.',
  },
  'external iliac artery': {
    summary:
      'Larger terminal branch of the common iliac artery coursing along the pelvic brim medial to psoas major to supply the lower extremity.',
    attachments:
      'Gives off only two branches before passing beneath the mid-inguinal point to become the femoral artery: the inferior epigastric artery and deep circumflex iliac artery.',
    function: 'Serves as the main arterial conduit from the abdominal aorta to the lower limb and lower anterior abdominal wall.',
    clinical:
      'The inferior epigastric artery (arising just proximal to the inguinal ligament) defines Hesselbach triangle laterally: direct inguinal hernias protrude MEDIAL to it, whereas indirect hernias pass LATERAL to it through the deep inguinal ring.',
  },
  'common iliac artery': {
    summary:
      'Paired large terminal branches of the abdominal aorta arising at L4 and descending inferolaterally before bifurcating into the internal and external iliac arteries at the sacroiliac joint.',
    attachments:
      'Crossed anteriorly by the ureters at their bifurcation ("water under the bridge" of the pelvis); gives no named collateral branches before dividing.',
    function: 'Distributes systemic arterial blood from the abdominal aorta to the pelvis, perineum, and lower limbs.',
    clinical:
      'Atherosclerotic occlusion at the distal aorta and common iliac arteries causes Leriche syndrome: the classic triad of buttock/thigh claudication, absent/diminished femoral pulses, and erectile dysfunction.',
  },
  'common iliac vein': {
    summary:
      'Paired deep veins formed anterior to the sacroiliac joint by the union of the internal and external iliac veins, joining at L5 (to the right of midline) to form the inferior vena cava.',
    attachments:
      'Left common iliac vein is longer, courses more obliquely, and passes directly posterior to the right common iliac artery; receives the median sacral vein.',
    function: 'Returns venous blood from the lower extremities, pelvis, and perineum to the IVC.',
    clinical:
      'Chronic compression of the left common iliac vein between the overlying right common iliac artery and the L5 vertebral body causes May–Thurner syndrome, predisposing to left-sided iliofemoral deep vein thrombosis (DVT).',
  },

  // ── Vessels & Lymphatics ────────────────────────────────────────────────────
  'subclavian artery': {
    summary:
      'Major paired artery supplying the upper limb, neck, posterior brain, and anterior chest wall; divided into three parts relative to the anterior scalene muscle.',
    attachments:
      'Right arises from the brachiocephalic trunk; left arises directly from the aortic arch. Key branches ("VIT C & D"): Vertebral, Internal thoracic, Thyrocervical trunk (1st part); Costocervical trunk (2nd part); Dorsal scapular (3rd part). Becomes the axillary artery at the lateral border of the 1st rib.',
    function: 'Perfuses the upper extremity, posterior cerebral circulation (vertebral), anterior chest wall (internal thoracic), and neck/shoulder girdle.',
    clinical:
      'Proximal subclavian stenosis before the vertebral origin causes subclavian steal syndrome (arm exercise reverses vertebral blood flow, causing vertebrobasilar dizziness/syncope). Compression in the scalene triangle causes arterial thoracic outlet syndrome.',
  },
  'axillary artery': {
    summary:
      'Direct continuation of the subclavian artery from the lateral border of the 1st rib to the inferior border of teres major, divided into three parts by pectoralis minor.',
    attachments:
      'Branches by part (1-2-3): 1st = superior thoracic; 2nd = thoracoacromial, lateral thoracic; 3rd = subscapular, anterior and posterior circumflex humeral. Surrounded tightly by the cords of the brachial plexus.',
    function: 'Perfuses the shoulder girdle, lateral thoracic wall, breast, and upper limb (continuing as the brachial artery).',
    clinical:
      'If ligated between the thyrocervical trunk and subscapular artery, upper-limb perfusion survives via the rich scapular anastomosis; ligation distal to the subscapular artery risks limb ischemia. Anterior shoulder dislocation can injure the third part or axillary nerve.',
  },
  'femoral vein': {
    summary:
      'Primary deep vein of the thigh continuing the popliteal vein at the adductor hiatus and ascending through the adductor canal and femoral sheath to become the external iliac vein at the inguinal ligament.',
    attachments:
      'Lies medial to the femoral artery within the femoral sheath ("NAVEL" lateral-to-medial: Nerve, Artery, Vein, Empty space/Lymphatics); receives the profunda femoris vein and great saphenous vein.',
    function: 'Drains deep and superficial venous blood from the lower extremity back to the iliac system and IVC.',
    clinical:
      'Proximal deep vein thrombosis (DVT) of the femoral/iliofemoral veins carries high risk for pulmonary embolism. Common site for emergent central venous access ("vein is medial to the femoral pulse").',
  },
  'great saphenous vein': {
    summary:
      'Longest superficial vein in the body, ascending from the medial dorsal venous arch of the foot along the medial leg and thigh to pierce the saphenous opening and join the femoral vein.',
    attachments:
      'Passes directly ANTERIOR to the medial malleolus (accompanied by the saphenous nerve) and posterior to the medial femoral/tibial condyles before draining into the femoral vein ~3–4 cm below the inguinal ligament.',
    function: 'Drains superficial venous blood from the medial foot, leg, and thigh into the deep venous system via perforating veins and the saphenofemoral junction.',
    clinical:
      'Workhorse conduit for coronary artery bypass grafting (CABG) and peripheral arterial bypass (must be reversed due to venous valves). Venous cutdown anterior to the medial malleolus risks injuring the adjacent saphenous nerve. Valve incompetence produces varicose veins.',
  },
  'brachiocephalic trunk': {
    summary:
      'First and largest branch of the aortic arch, ascending superolaterally in the superior mediastinum to bifurcate behind the right sternoclavicular joint into the right common carotid and right subclavian arteries.',
    attachments:
      'Arises posterior to the manubrium and left brachiocephalic vein, crossing obliquely from anterior to the trachea to its right side.',
    function: 'Supplies oxygenated blood to the right side of the head, neck, and right upper extremity.',
    clinical:
      'A high-riding brachiocephalic trunk crossing anterior to the lower cervical trachea is a major hemorrhagic hazard during low tracheostomy (tracheo-innominate fistula).',
  },
  'brachiocephalic vein': {
    summary:
      'Paired valveless veins formed behind each sternoclavicular joint by the union of the internal jugular and subclavian veins, merging behind the right 1st costal cartilage to form the SVC.',
    attachments:
      'Right brachiocephalic vein is short and vertical; left brachiocephalic vein is ~2× longer and crosses obliquely anterior to the aortic arch branches and posterior to the manubrium/thymus.',
    function: 'Returns venous blood from the head, neck, and upper limbs, plus lymph from the thoracic duct (left venous angle) and right lymphatic duct (right venous angle), to the SVC.',
    clinical:
      'The left venous angle (junction of left IJV and left subclavian vein) is the termination site of the thoracic duct; central venous line placement here risks chylothorax.',
  },
  'splenic artery': {
    summary:
      'Largest and most tortuous branch of the celiac trunk, coursing leftward along the superior border of the pancreas to the splenic hilum.',
    attachments:
      'Runs retroperitoneally in the splenorenal ligament; gives off pancreatic branches (dorsal, greater, caudal), short gastric arteries, and the left gastroepiploic (gastroomental) artery.',
    function: 'Perfuses the spleen, pancreatic body and tail, and the fundus and upper greater curvature of the stomach.',
    clinical:
      'Most common site of visceral artery aneurysm (especially in multiparous women and portal hypertension), with high rupture mortality during pregnancy. Posterior gastric ulcers can erode into the splenic artery causing massive upper GI hemorrhage.',
  },
  'hepatic artery': {
    summary:
      'Foregut arterial supply to the liver, biliary tree, stomach, and duodenum, progressing from the common hepatic artery (celiac branch) to the hepatic artery proper after giving off the gastroduodenal artery.',
    attachments:
      'Hepatic artery proper ascends in the hepatoduodenal ligament (free edge of lesser omentum) to the LEFT of the common bile duct and anterior to the portal vein, dividing into right and left hepatic arteries (right typically gives the cystic artery).',
    function: 'Provides ~25% of hepatic blood volume but ~50% of hepatic oxygen delivery, plus sole arterial supply to the bile ducts.',
    clinical:
      'During the Pringle maneuver, compressing the hepatoduodenal ligament clamps the hepatic artery proper and portal vein to control liver hemorrhage. A posterior duodenal ulcer erodes the gastroduodenal artery (branch of common hepatic), causing severe GI bleeding.',
  },
  'gastric artery': {
    summary:
      'Arterial arcade along the lesser curvature of the stomach formed by the anastomosis of the left gastric artery (smallest branch of the celiac trunk) and right gastric artery (branch of hepatic artery proper).',
    attachments:
      'Courses between the two layers of the lesser omentum along the lesser curvature; the left gastric artery also sends esophageal branches superiorly through the esophageal hiatus.',
    function: 'Perfuses the lesser curvature of the stomach and distal abdominal esophagus.',
    clinical:
      'Lesser-curvature gastric ulcers can erode into the left or right gastric artery causing brisk hematemesis. The accompanying left gastric (coronary) vein anastomoses with azygos esophageal veins, forming bleeding esophageal varices in portal hypertension.',
  },
  'mesenteric vein': {
    summary:
      'Major portal venous tributaries, the superior mesenteric vein (SMV, draining midgut) and inferior mesenteric vein (IMV, draining hindgut), that deliver intestinal venous blood to the portal system.',
    attachments:
      'SMV ascends to the RIGHT of the SMA, crosses anterior to the 3rd duodenum, and joins the splenic vein behind the pancreatic neck to form the portal vein; IMV ascends retroperitoneally to the left of the IMA to drain into the splenic vein.',
    function: 'Transports absorbed nutrients and venous drainage from the small intestine and colon to the liver for first-pass metabolism.',
    clinical:
      'In midgut malrotation/volvulus, the normal SMV-to-right-of-SMA relationship reverses on CT ("whirlpool sign"). Mesenteric venous thrombosis (hypercoagulable states, cirrhosis) causes subacute intestinal ischemia.',
  },
  thymus: {
    summary:
      'Bilobed primary lymphoid organ in the anterior superior mediastinum posterior to the manubrium, largest in childhood and progressively replaced by fibrofatty tissue after puberty.',
    attachments:
      'Lies anterior to the great vessels, left brachiocephalic vein, and upper pericardium; derived embryologically from the 3rd pharyngeal pouches.',
    innervation: 'Autonomic fibers via vagus and sympathetic nerves.',
    bloodSupply: 'Internal thoracic and inferior thyroid arteries; drains primarily into the left brachiocephalic vein.',
    function: 'Site of T-lymphocyte maturation, positive selection (cortex), and negative selection (medulla, Hassall corpuscles) establishing central immune tolerance.',
    clinical:
      '22q11.2 deletion (DiGeorge syndrome) causes failure of 3rd/4th pharyngeal pouch development, yielding thymic aplasia (absent thymic shadow, T-cell deficiency) and hypoparathyroidism. Thymoma is a classic anterior mediastinal mass strongly associated with myasthenia gravis.',
  },

  // ── Hand, Foot & Joints ─────────────────────────────────────────────────────
  metacarpal: {
    summary:
      'Five miniature long bones (numbered 1–5 from thumb to little finger) forming the skeletal framework of the palm, each with a proximal base, shaft, and distal head (knuckle).',
    attachments:
      'Bases articulate with the distal carpal row (CMC joints; 1st CMC is a highly mobile saddle joint with the trapezium); heads articulate with proximal phalanges (MCP joints); shafts anchor the palmar and dorsal interossei.',
    bloodSupply: 'Palmar and dorsal metacarpal arteries (from deep palmar and dorsal carpal arches).',
    function: 'Forms the structural palm arches and provides lever arms for grip strength and thumb opposition.',
    clinical:
      'A "boxer fracture" is an angulated fracture of the 5th metacarpal neck from punching with a closed fist. A Bennett fracture is an intra-articular fracture-subluxation of the 1st metacarpal base pulled proximally by abductor pollicis longus.',
  },
  metatarsal: {
    summary:
      'Five long bones of the forefoot (numbered 1–5 from hallux to little toe) bridging the tarsus to the toes and forming the anterior pillar of the longitudinal foot arches.',
    attachments:
      'Bases articulate with the cuneiforms (1–3) and cuboid (4–5) at the Lisfranc (tarsometatarsal) joint; 5th metatarsal tuberosity receives fibularis brevis; 1st metatarsal head rests on two plantar sesamoids.',
    bloodSupply: 'Dorsal and plantar metatarsal arteries (from dorsalis pedis and plantar arch).',
    function: 'Distributes forefoot weight-bearing loads (especially 1st and 5th heads) and acts as a rigid lever during push-off.',
    clinical:
      'Repetitive marching/running causes 2nd or 3rd metatarsal shaft stress fractures ("march fracture"). Proximal 5th metatarsal fractures include avulsion (pseudo-Jones) and watershed-zone Jones fractures (high nonunion risk). Lisfranc fracture-dislocation disrupts midfoot stability.',
  },
  phalanx: {
    summary:
      'Miniature long bones of the digits: three per finger/toe (proximal, middle, distal) and two in the thumb and hallux (proximal and distal).',
    attachments:
      'Articulate at hinge interphalangeal (PIP, DIP) joints; in the hand, FDS inserts on the middle phalanx while FDP inserts on the distal phalanx; extensor expansions cover the dorsum.',
    bloodSupply: 'Proper palmar/plantar digital arteries.',
    function: 'Executes fine prehension, pinch, and tactile manipulation in the hand and balance/push-off in the foot.',
    clinical:
      'Avulsion of the terminal extensor tendon from the distal phalanx causes mallet finger; avulsion of FDP from the distal phalanx causes jersey finger (most often ring finger).',
  },
  carpal: {
    summary:
      'Eight short wrist bones arranged in proximal (scaphoid, lunate, triquetrum, pisiform) and distal (trapezium, trapezoid, capitate, hamate) rows ("Some Lovers Try Positions That They Can’t Handle").',
    attachments:
      'Form the concave bony floor and walls of the carpal tunnel, roofed anteriorly by the flexor retinaculum; proximal row articulates with the distal radius and TFCC.',
    bloodSupply: 'Palmar and dorsal carpal arches from the radial and ulnar arteries.',
    function: 'Provides multiplanar wrist flexion, extension, abduction, and adduction while protecting the flexor tendons and median nerve.',
    clinical:
      'Scaphoid is the most commonly fractured carpal bone (snuffbox tenderness, avascular necrosis risk); lunate is the most commonly dislocated (compresses the median nerve); hook of hamate fractures injure the ulnar nerve in Guyon canal.',
  },
  tarsal: {
    summary:
      'Seven robust hindfoot and midfoot bones (talus, calcaneus, navicular, cuboid, and medial/intermediate/lateral cuneiforms) forming the posterior and middle pillars of the foot arches.',
    attachments:
      'Interconnected by strong plantar ligaments (long/short plantar, spring ligament) and intrinsic muscles; talus and calcaneus form the subtalar joint for inversion/eversion.',
    bloodSupply: 'Posterior tibial, anterior tibial (dorsalis pedis), and fibular (peroneal) arterial branches.',
    function: 'Absorbs heel-strike impact, adapts the foot to uneven terrain, and locks into a rigid lever during push-off.',
    clinical:
      'Abnormal congenital fusion between two tarsal bones (tarsal coalition, most commonly calcaneonavicular or talocalcaneal) presents in adolescents with painful rigid flatfoot and recurrent ankle sprains.',
  },
  cuboid: {
    summary:
      'Cube-shaped lateral midfoot tarsal bone serving as the keystone of the lateral longitudinal arch of the foot.',
    attachments:
      'Articulates posteriorly with the calcaneus, medially with the lateral cuneiform and navicular, and anteriorly with the 4th and 5th metatarsals; its plantar groove transmits the fibularis longus tendon.',
    bloodSupply: 'Lateral tarsal and plantar arterial branches.',
    function: 'Stabilizes the lateral column of the foot and acts as a pulley for fibularis longus crossing obliquely to the 1st metatarsal.',
    clinical:
      'Forced plantarflexion with forefoot abduction can crush the cuboid between the calcaneus and lateral metatarsals ("nutcracker fracture"). Subluxation causes lateral midfoot pain ("cuboid syndrome").',
  },
  navicular: {
    summary:
      'Boat-shaped medial midfoot tarsal bone positioned between the talar head posteriorly and the three cuneiforms anteriorly, forming a key component of the medial longitudinal arch.',
    attachments:
      'Its prominent medial tuberosity is the primary insertion of the tibialis posterior tendon and is supported inferiorly by the plantar calcaneonavicular (spring) ligament.',
    bloodSupply: 'Dorsalis pedis and medial plantar arteries; the central third is a relative watershed zone.',
    function: 'Transmits weight from the talus to the medial forefoot and helps lock the transverse tarsal (Chopart) joint.',
    clinical:
      'Central navicular stress fractures in track athletes heal poorly due to watershed vascularity. Failure of tibialis posterior or the spring ligament allows the talar head and navicular to sag (acquired adult flatfoot).',
  },
  cuneiform: {
    summary:
      'Three wedge-shaped distal midfoot tarsal bones (medial, intermediate, and lateral) interlocking to form the transverse arch of the foot.',
    attachments:
      'Articulate posteriorly with the navicular, laterally with the cuboid, and anteriorly with the bases of metatarsals 1–3; the medial cuneiform receives tibialis anterior and fibularis longus.',
    bloodSupply: 'Dorsalis pedis (dorsal tarsal) and medial plantar arteries.',
    function: 'Locks the medial and middle columns of the midfoot (especially the recessed 2nd metatarsal base) into a rigid Roman-arch keystone.',
    clinical:
      'The Lisfranc ligament runs from the plantar medial cuneiform to the 2nd metatarsal base; tearing it destabilizes the entire midfoot (Lisfranc injury), visible on weight-bearing radiographs as widening between the 1st and 2nd metatarsal bases.',
  },
  'patellar ligament': {
    summary:
      'Thick, flat fibrous band (~5–6 cm) representing the distal continuation of the quadriceps femoris tendon connecting the patella to the tibia.',
    attachments:
      'Origin: apex and inferior margins of the patella. Insertion: tibial tuberosity; separated from the anterior tibia by the deep infrapatellar bursa and from the joint cavity by the infrapatellar (Hoffa) fat pad.',
    bloodSupply: 'Genicular arterial anastomosis (inferior medial and lateral genicular, anterior tibial recurrent arteries).',
    function: 'Transmits powerful quadriceps extension force across the knee joint.',
    clinical:
      'Tapping the patellar ligament elicits the patellar (knee-jerk) stretch reflex testing the L3–L4 (predominantly L4) femoral nerve arc. Repetitive jumping traction in adolescents causes traction apophysitis of the tibial tuberosity (Osgood–Schlatter disease); central thirds are used as ACL autografts.',
  },
  'calcaneal tendon': {
    summary:
      'Thickest and strongest tendon in the human body (Achilles tendon, ~15 cm), formed by the confluence of the gastrocnemius and soleus aponeuroses.',
    attachments:
      'Inserts into the middle third of the posterior surface of the calcaneus, cushioned anteriorly by the retrocalcaneal bursa.',
    bloodSupply: 'Posterior tibial and fibular arteries; a hypovascular watershed zone sits ~2–6 cm proximal to the calcaneal insertion.',
    function: 'Transmits plantarflexion torque from the triceps surae for walking, running, and jumping.',
    clinical:
      'Tapping the Achilles tendon tests the S1–S2 (tibial nerve) stretch reflex. Acute rupture occurs classically in the 2–6 cm hypovascular zone during sudden push-off, presenting with a palpable gap and a positive Thompson test (no plantarflexion when squeezing the calf).',
  },
  'iliotibial tract': {
    summary:
      'Thickened lateral longitudinal band of the fascia lata descending along the lateral thigh to stabilize the hip and knee.',
    attachments:
      'Receives insertions of tensor fasciae latae and ~75% of gluteus maximus proximally; inserts distally onto the anterolateral tibial tubercle (Gerdy tubercle).',
    innervation: 'Controlled indirectly via tensor fasciae latae (superior gluteal nerve, L4–S1) and gluteus maximus (inferior gluteal nerve, L5–S2).',
    bloodSupply: 'Lateral circumflex femoral and superior lateral genicular arteries.',
    function: 'Resists medial knee gapping, assists hip abduction/stabilization during single-leg stance, and helps maintain knee extension.',
    clinical:
      'Repetitive friction of the IT band over the lateral femoral epicondyle during knee flexion (~30°) in distance runners and cyclists causes iliotibial band syndrome (localized lateral knee pain; positive Ober test).',
  },
  'interosseous membrane': {
    summary:
      'Strong fibrous syndesmotic sheet bridging parallel long bones: between the radius and ulna in the forearm and between the tibia and fibula in the leg.',
    attachments:
      'Forearm fibers run obliquely inferomedially from radius to ulna; leg fibers run inferolaterally from tibia to fibula; pierced proximally and distally by interosseous/tibial vessels.',
    bloodSupply: 'Anterior and posterior interosseous arteries (forearm) and anterior tibial/fibular arteries (leg).',
    function: 'Transfers axial compressive loads between paired bones, separates anterior and posterior osteofascial compartments, and expands surface area for deep muscle origins.',
    clinical:
      'In the forearm, axial wrist load from a fall on an outstretched hand transfers from radius to ulna via the interosseous membrane (disrupted in Essex–Lopresti injuries). In the leg, rigid compartments bounded by the interosseous membrane predispose to acute compartment syndrome after tibial fracture.',
  },
  // ── Thoracic Serosa, Autonomics, Lymphatics & Peripheral/Cranial Nerves ────
  'parietal pleura': {
    summary:
      'Outer serous membrane lining the thoracic wall, mediastinum, and superior surface of the diaphragm, enclosing the pleural cavity around each lung.',
    attachments:
      'Subdivided into costal, mediastinal, diaphragmatic, and cervical (cupula) regions; reflects onto the lung at the pulmonary hilum as visceral pleura.',
    innervation:
      'Somatic sensory innervation: intercostal nerves (costal and peripheral diaphragmatic pleura) and phrenic nerve (C3-C5, mediastinal and central diaphragmatic pleura).',
    bloodSupply: 'Intercostal, internal thoracic, and musculophrenic arteries.',
    function:
      'Secretes pleural fluid to reduce friction during respiration and maintains negative intrapleural pressure coupling lung expansion to chest wall movement.',
    clinical:
      'Unlike visceral pleura, parietal pleura is exquisitely sensitive to sharp, localized pleuritic pain (referred to the shoulder tip if central diaphragmatic pleura is irritated). Thoracentesis enters the costodiaphragmatic recess above the upper border of a rib.',
  },
  'fibrous pericardium': {
    summary:
      'Tough, inelastic outer layer of dense irregular connective tissue enclosing the heart and the proximal roots of the great vessels within the middle mediastinum.',
    attachments:
      'Fuses inferiorly with the central tendon of the diaphragm (pericardiacophrenic ligament), anteriorly with the posterior sternum via sternopericardial ligaments, and superiorly with the tunica adventitia of the ascending aorta, pulmonary trunk, and superior vena cava.',
    innervation:
      'Somatic sensory fibers via the phrenic nerve (C3-C5), which descends along its lateral surface between the fibrous pericardium and mediastinal pleura.',
    bloodSupply:
      'Pericardiacophrenic artery (branch of the internal thoracic artery), supplemented by musculophrenic, bronchial, esophageal, and superior phrenic branches.',
    function:
      'Anchors the heart in the middle mediastinum, shields it from adjacent structures, and prevents acute overdistension of the cardiac chambers.',
    clinical:
      'Because the fibrous pericardium is non-compliant, rapid accumulation of blood or effusion in the pericardial cavity elevates intrapericardial pressure and impairs diastolic filling (cardiac tamponade, Beck triad: hypotension, muffled heart sounds, JVD). Pericarditis causes sharp pleuritic chest pain relieved by leaning forward and may refer to the C3-C5 supraclavicular region.',
  },
  'vagus nerve': {
    summary:
      'Tenth cranial nerve (CN X) providing the major parasympathetic outflow to thoracic and abdominal viscera (to the splenic flexure) along with pharyngeal and laryngeal motor and sensory fibers.',
    attachments:
      'Exits the skull via the jugular foramen, descends in the carotid sheath between the internal jugular vein and carotid artery, passes posterior to the lung roots, and forms the anterior (left) and posterior (right) vagal trunks on the esophagus.',
    innervation:
      'Parasympathetic to heart, lungs, and foregut/midgut; branchial motor to pharynx, soft palate (except tensor veli palatini), and larynx; taste from epiglottis and visceral afferents from aortic arch/viscera.',
    bloodSupply: 'Vasa nervorum from pharyngeal, carotid, bronchial, and esophageal arterial branches.',
    function:
      'Slows heart rate, promotes bronchoconstriction and GI peristalsis/secretion, and controls swallowing and phonation.',
    clinical:
      'Recurrent laryngeal branches loop under the right subclavian artery and left aortic arch; injury causes hoarseness or vocal fold paralysis. Unilateral vagal lesion causes uvular deviation away from the affected side and loss of the efferent gag reflex.',
  },
  'intercostal nerve': {
    summary:
      'Anterior (ventral) rami of thoracic spinal nerves T1-T11 running in the costal grooves between the internal and innermost intercostal muscles.',
    attachments:
      'Course inferior to the intercostal vein and artery (VAN superior to inferior) within the subcostal groove; T7-T11 continue anteriorly as thoracoabdominal nerves to the anterior abdominal wall.',
    innervation:
      'Motor to intercostal, subcostal, transversus thoracis, and anterolateral abdominal wall muscles; sensory to thoracic/abdominal skin (T4 nipple, T10 umbilicus) and costal parietal pleura.',
    bloodSupply: 'Anterior and posterior intercostal arteries.',
    function:
      'Coordinates chest wall mechanics during breathing and supplies segmental dermatomal sensation across the trunk.',
    clinical:
      'Chest tubes and thoracentesis needles are inserted immediately superior to the upper border of a rib to avoid the neurovascular bundle in the costal groove. Herpes zoster reactivation produces a painful vesicular rash confined to one thoracic dermatome.',
  },
  'sympathetic trunk': {
    summary:
      'Paired paravertebral chains of sympathetic ganglia and interconnecting fibers extending from the skull base to the coccyx along the vertebral column.',
    attachments:
      'Linked to spinal nerves by white rami communicantes (T1-L2, preganglionic) and gray rami communicantes (all levels, postganglionic); gives rise to cardiopulmonary and abdominopelvic splanchnic nerves.',
    innervation:
      'Preganglionic fibers originate from the intermediolateral cell column (T1-L2) and synapse in paravertebral or prevertebral ganglia.',
    bloodSupply: 'Segmental vertebral, posterior intercostal, and lumbar arterial branches.',
    function:
      'Distributes sympathetic vasomotor, sudomotor, pilomotor, and visceral fight-or-flight signals throughout the head, limbs, and viscera.',
    clinical:
      'Interruption of the cervical sympathetic chain (e.g., Pancoast apical lung tumor compressing the stellate ganglion) causes Horner syndrome: ipsilateral ptosis, miosis, and anhidrosis.',
  },
  'mediastinal lymph nodes': {
    summary:
      'Regional thoracic lymph node groups (paratracheal, pretracheal, superior and inferior tracheobronchial, pericardial, and subaortic) draining the lungs, bronchi, heart, and mediastinal viscera.',
    attachments:
      'Clustered along the trachea, carina (subcarinal/inferior tracheobronchial nodes), pulmonary hila, pericardium, and ligamentum arteriosum; drain into the bronchomediastinal trunks.',
    function:
      'Filter thoracic lymph, mount immune surveillance against inhaled pathogens, and serve as primary regional staging stations for intrathoracic malignancy.',
    clinical:
      'Enlargement of hilar and mediastinal nodes is a hallmark of bronchogenic carcinoma staging (N2/N3 disease), sarcoidosis, lymphoma, and tuberculosis. Subcarinal node enlargement can widen the carinal angle on chest imaging.',
  },
  'brachial plexus': {
    summary:
      'Somatic nerve network formed by the anterior rami of C5-T1 that innervates nearly all muscles and skin of the upper limb.',
    attachments:
      'Organized sequentially into roots (between anterior and middle scalenes), upper/middle/lower trunks, anterior/posterior divisions (posterior to the clavicle), lateral/posterior/medial cords (around the axillary artery), and five terminal branches.',
    innervation: 'Mixed motor, sensory, and sympathetic postganglionic fibers to the shoulder girdle, arm, forearm, and hand.',
    bloodSupply: 'Subclavian, thyrocervical, and axillary arterial branches.',
    function: 'Sorts spinal root fibers into peripheral nerves matching flexor (anterior divisions) and extensor (posterior divisions) upper limb compartments.',
    clinical:
      'Upper trunk (C5-C6) traction causes Erb-Duchenne palsy (waiter-tip limb). Lower trunk (C8-T1) traction causes Klumpke palsy (claw hand, intrinsic hand wasting, and possible Horner syndrome if T1 sympathetic fibers are avulsed).',
  },
  'axillary nerve': {
    summary:
      'Terminal branch of the posterior cord (C5-C6) supplying the deltoid, teres minor, and skin over the lateral shoulder.',
    attachments:
      'Exits the axilla through the quadrangular space alongside the posterior circumflex humeral artery and wraps posteriorly around the surgical neck of the humerus.',
    innervation: 'Motor to deltoid and teres minor; sensory to the regimental badge area over the lateral deltoid via the superior lateral cutaneous nerve of the arm.',
    bloodSupply: 'Posterior circumflex humeral artery.',
    function: 'Powers glenohumeral abduction past 15 degrees (deltoid) and assists external rotation (teres minor).',
    clinical:
      'Vulnerable in surgical neck fractures of the humerus and inferior glenohumeral dislocations, producing flattened shoulder contour, weak abduction, and lateral shoulder numbness.',
  },
  'musculocutaneous nerve': {
    summary:
      'Terminal branch of the lateral cord (C5-C7) supplying the anterior flexor compartment of the arm and lateral forearm skin.',
    attachments:
      'Pierces coracobrachialis, descends between biceps brachii and brachialis, and emerges lateral to the biceps tendon as the lateral cutaneous nerve of the forearm.',
    innervation: 'Motor to coracobrachialis, biceps brachii, and brachialis; sensory to the lateral forearm.',
    bloodSupply: 'Branches of the axillary and brachial arteries.',
    function: 'Drives elbow flexion and forceful forearm supination (via biceps brachii) and stabilizes shoulder flexion.',
    clinical:
      'Isolated injury is uncommon (can occur with upper trunk lesions or heavy shoulder trauma), causing weakened elbow flexion and supination, diminished biceps reflex (C5-C6), and lateral forearm numbness.',
  },
  'radial nerve': {
    summary:
      'Largest terminal branch of the posterior cord (C5-T1), supplying all posterior extensor compartments of the arm and forearm.',
    attachments:
      'Descends through the triangular interval, spirals across the posterior humeral midshaft in the radial groove with profunda brachii artery, crosses anterior to the lateral epicondyle, and divides into deep (posterior interosseous) and superficial radial branches.',
    innervation:
      'Motor to triceps, anconeus, brachioradialis, and all posterior forearm wrist/digit extensors and supinator; sensory to posterior arm/forearm and dorsal lateral hand (first dorsal web space).',
    bloodSupply: 'Profunda brachii and radial recurrent arteries.',
    function: 'Extends the elbow, wrist, and metacarpophalangeal joints and supinates the forearm.',
    clinical:
      'Midshaft humeral fracture injures the radial nerve in the spiral groove, causing wrist drop with spared triceps extension. Axillary compression (crutch palsy) also weakens elbow extension and abolishes the triceps reflex.',
  },
  'median nerve': {
    summary:
      'Terminal nerve formed by lateral and medial cords (C6-T1) supplying most anterior forearm flexors, thenar muscles, and lateral two lumbricals.',
    attachments:
      'Descends medial to the brachial artery into the cubital fossa, passes between the two heads of pronator teres, runs deep to flexor digitorum superficialis, and enters the hand through the carpal tunnel beneath the flexor retinaculum.',
    innervation:
      'Motor to anterior forearm flexors (except FCU and medial FDP), thenar eminence (recurrent branch), and lumbricals 1-2; sensory to palmar lateral 3.5 digits and distal dorsal nail beds.',
    bloodSupply: 'Brachial, ulnar, and anterior interosseous arterial branches.',
    function: 'Controls forearm pronation, wrist/finger flexion, and thumb opposition required for precision pinch.',
    clinical:
      'Carpal tunnel compression causes nocturnal paresthesias in the lateral 3.5 digits and thenar atrophy while sparing the central palm (palmar cutaneous branch travels superficial to the tunnel). Proximal injury causes hand of benediction on attempted fist closure.',
  },
  'ulnar nerve': {
    summary:
      'Terminal branch of the medial cord (C8-T1) supplying flexor carpi ulnaris, medial flexor digitorum profundus, and most intrinsic hand muscles.',
    attachments:
      'Descends medially without arm branches, passes superficially behind the medial epicondyle in the cubital tunnel, runs between the two heads of FCU along the ulna, and enters the wrist through Guyon canal superficial to the flexor retinaculum.',
    innervation:
      'Motor to FCU, medial half of FDP, hypothenar muscles, all interossei, lumbricals 3-4, and adductor pollicis; sensory to palmar and dorsal medial 1.5 digits.',
    bloodSupply: 'Superior ulnar collateral and ulnar arteries.',
    function: 'Powers finger abduction/adduction, MCP flexion with IP extension (intrinsic plus), and strong thumb adduction.',
    clinical:
      'Compression at the cubital tunnel (medial epicondyle) or hook of hamate fracture at Guyon canal causes medial 1.5 digit numbness, Froment sign (weak adductor pollicis), and ulnar clawing of the 4th and 5th digits.',
  },
  'suprascapular nerve': {
    summary:
      'Branch of the upper trunk of the brachial plexus (C5-C6) innervating two posterior rotator cuff muscles.',
    attachments:
      'Passes through the suprascapular notch beneath the superior transverse scapular ligament (while the suprascapular artery passes above it), then curves through the spinoglenoid notch.',
    innervation: 'Motor to supraspinatus and infraspinatus; sensory to the glenohumeral and acromioclavicular joints (no cutaneous territory).',
    bloodSupply: 'Suprascapular artery.',
    function: 'Initiates the first 15 degrees of shoulder abduction (supraspinatus) and drives glenohumeral external rotation (infraspinatus).',
    clinical:
      'Entrapment at the suprascapular notch weakens both abduction initiation and external rotation, whereas a ganglion cyst at the spinoglenoid notch causes isolated infraspinatus atrophy and weak external rotation.',
  },
  'long thoracic nerve': {
    summary:
      'Pure motor nerve arising directly from the C5-C7 ventral rami that innervates serratus anterior.',
    attachments:
      'Pierces the middle scalene muscle and descends superficially along the midaxillary line on the outer surface of serratus anterior.',
    innervation: 'Motor exclusively to serratus anterior.',
    bloodSupply: 'Lateral thoracic artery.',
    function: 'Protracts the scapula, holds its medial border flat against the rib cage, and rotates the glenoid upward for overhead abduction above 90 degrees.',
    clinical:
      'Vulnerable during axillary lymph node dissection, chest tube insertion, or blunt lateral thoracic trauma; injury produces medial scapular winging and inability to abduct the arm past horizontal.',
  },
  'sciatic nerve': {
    summary:
      'Largest peripheral nerve in the body (L4-S3), bundling the tibial and common fibular divisions within a single sheath from pelvis to popliteal fossa.',
    attachments:
      'Exits the pelvis through the greater sciatic foramen inferior to piriformis, descends deep to gluteus maximus between the ischial tuberosity and greater trochanter, and bifurcates near the superior angle of the popliteal fossa.',
    innervation:
      'Tibial division supplies semitendinosus, semimembranosus, long head of biceps femoris, and hamstring part of adductor magnus; common fibular division supplies short head of biceps femoris; distal branches supply the entire leg and foot.',
    bloodSupply: 'Inferior gluteal artery (arteria comitans nervi ischiadici) and perforating femoral branches.',
    function: 'Provides hip extension, knee flexion, and all motor and nearly all sensory supply below the knee (except the saphenous territory).',
    clinical:
      'Injured by posterior hip dislocation, pelvic fractures, or misplaced inferomedial gluteal injections. Gluteal intramuscular injections must target the superolateral quadrant to avoid sciatic nerve injury.',
  },
  'femoral nerve': {
    summary:
      'Largest branch of the lumbar plexus (posterior divisions of L2-L4), supplying the anterior thigh extensors and medial leg skin.',
    attachments:
      'Emerges lateral to psoas major, descends in the groove between psoas and iliacus, and enters the femoral triangle beneath the inguinal ligament lateral to the femoral sheath and artery.',
    innervation:
      'Motor to iliacus, pectineus, sartorius, and quadriceps femoris; sensory to anterior/medial thigh and medial leg/foot via the saphenous nerve.',
    bloodSupply: 'Iliolumbar and lateral circumflex femoral arteries.',
    function: 'Extends the knee, assists hip flexion, and mediates the patellar (quadriceps) tendon reflex (L3-L4).',
    clinical:
      'Retroperitoneal psoas hematoma, pelvic surgery, or femoral catheterization injury causes weak knee extension (buckling on stairs), absent patellar reflex, and medial leg numbness.',
  },
  'obturator nerve': {
    summary:
      'Branch of the lumbar plexus (anterior divisions of L2-L4) innervating the medial adductor compartment of the thigh.',
    attachments:
      'Emerges medial to psoas major, runs along the lateral pelvic wall, exits through the obturator canal with the obturator vessels, and splits into anterior and posterior divisions around adductor brevis.',
    innervation:
      'Motor to obturator externus, adductor longus, adductor brevis, adductor part of adductor magnus, and gracilis; sensory to a small patch of medial distal thigh skin.',
    bloodSupply: 'Obturator artery.',
    function: 'Adducts the thigh and stabilizes the pelvis during stance and gait.',
    clinical:
      'Injury during pelvic surgery, pelvic ring fracture, or difficult labor weakens thigh adduction (causing outward leg swing) and causes medial thigh sensory loss.',
  },
  'tibial nerve': {
    summary:
      'Larger medial terminal division of the sciatic nerve (L4-S3) supplying the posterior leg compartment and the sole of the foot.',
    attachments:
      'Descends vertically through the popliteal fossa, runs deep to soleus on tibialis posterior alongside the posterior tibial vessels, and curves behind the medial malleolus through the tarsal tunnel to divide into medial and lateral plantar nerves.',
    innervation:
      'Motor to gastrocnemius, soleus, plantaris, popliteus, tibialis posterior, flexor digitorum longus, flexor hallucis longus, and intrinsic plantar foot muscles; sensory to the sole and posterolateral calf (via sural nerve).',
    bloodSupply: 'Popliteal and posterior tibial arteries.',
    function: 'Powers ankle plantarflexion, foot inversion, toe flexion, and the Achilles tendon reflex (S1).',
    clinical:
      'Popliteal injury abolishes plantarflexion and causes a calcaneovalgus (dorsiflexed, everted) foot deformity. Compression beneath the flexor retinaculum causes tarsal tunnel syndrome (burning plantar pain, positive Tinel sign behind the medial malleolus).',
  },
  'common fibular nerve': {
    summary:
      'Lateral terminal division of the sciatic nerve (L4-S2) wrapping around the fibular neck to supply the anterior and lateral leg compartments.',
    attachments:
      'Follows the medial border of biceps femoris tendon across the lateral popliteal fossa, winds superficially around the neck of the fibula deep to fibularis longus, and bifurcates into deep and superficial fibular nerves.',
    innervation: 'Supplies the short head of biceps femoris proximally, then divides into deep fibular (dorsiflexors) and superficial fibular (evertors) branches plus lateral sural cutaneous sensation.',
    bloodSupply: 'Superior lateral genicular and anterior tibial recurrent arteries.',
    function: 'Controls ankle dorsiflexion, toe extension, and foot eversion during the swing phase of gait.',
    clinical:
      'The most frequently injured lower-limb nerve (fibular neck fracture, tight cast, habitual leg crossing), producing foot drop, loss of eversion, a high-stepping (steppage) gait, and dorsal foot numbness.',
  },
  'deep fibular nerve': {
    summary:
      'Branch of the common fibular nerve (L4-S1) innervating the anterior dorsiflexor compartment of the leg and the first dorsal web space.',
    attachments:
      'Pierces the anterior intermuscular septum and extensor digitorum longus, descends on the interosseous membrane with the anterior tibial artery, and crosses the ankle beneath the extensor retinaculum onto the dorsum of the foot.',
    innervation:
      'Motor to tibialis anterior, extensor hallucis longus, extensor digitorum longus, fibularis tertius, and extensor digitorum brevis; sensory exclusively to the dorsal web space between the 1st and 2nd toes.',
    bloodSupply: 'Anterior tibial artery.',
    function: 'Dorsiflexes the ankle and extends the toes to clear the foot during swing phase.',
    clinical:
      'Compressed in anterior compartment syndrome after tibial shaft fracture or beneath the extensor retinaculum (anterior tarsal tunnel syndrome), presenting with weak dorsiflexion and numbness isolated to the first dorsal web space.',
  },
  'superficial fibular nerve': {
    summary:
      'Branch of the common fibular nerve (L5-S2) innervating the lateral evertor compartment of the leg and most of the dorsum of the foot.',
    attachments:
      'Descends between fibularis longus and brevis in the lateral compartment, pierces the crural fascia in the distal third of the lateral leg, and divides into medial and intermediate dorsal cutaneous branches.',
    innervation:
      'Motor to fibularis longus and fibularis brevis; sensory to the distal anterolateral leg and dorsum of the foot (excluding the first dorsal web space and lateral border).',
    bloodSupply: 'Fibular (peroneal) and anterior tibial arterial branches.',
    function: 'Everts the foot, assists weak plantarflexion, and stabilizes the lateral ankle against inversion sprains.',
    clinical:
      'Injury or entrapment where it pierces the lateral crural fascia causes weak foot eversion and paresthesias across the anterolateral leg and dorsum of the foot while preserving ankle dorsiflexion.',
  },
  'trigeminal nerve': {
    summary:
      'Fifth cranial nerve (CN V) providing general somatic sensation to the face, anterior scalp, and anterior two-thirds of the tongue, plus motor supply to the muscles of mastication.',
    attachments:
      'Emerges from the lateral pons, expands into the trigeminal (semilunar) ganglion in Meckel cave, and divides into ophthalmic (V1, superior orbital fissure), maxillary (V2, foramen rotundum), and mandibular (V3, foramen ovale) divisions.',
    innervation:
      'Sensory to face, cornea (afferent corneal reflex), sinuses, teeth, and anterior 2/3 tongue; branchial motor (V3 only) to masseter, temporalis, medial/lateral pterygoids, mylohyoid, anterior digastric, tensor tympani, and tensor veli palatini.',
    bloodSupply: 'Superior cerebellar, anterior inferior cerebellar, and internal carotid (meningohypophyseal) branches.',
    function: 'Mediates facial touch/pain/temperature, chewing mechanics, and the afferent limb of the blink reflex.',
    clinical:
      'Vascular compression at the pontine root entry zone causes trigeminal neuralgia (lancinating facial pain along V2/V3). Unilateral V3 motor lesion causes the jaw to deviate toward the weak side on opening (unopposed contralateral lateral pterygoid).',
  },
  'facial nerve': {
    summary:
      'Seventh cranial nerve (CN VII) driving facial expression, anterior tongue taste, and lacrimal/submandibular/sublingual gland secretion.',
    attachments:
      'Exits the cerebellopontine angle, enters the internal acoustic meatus, traverses the facial canal (giving off greater petrosal, stapedius, and chorda tympani branches), and exits the stylomastoid foramen to branch within the parotid gland.',
    innervation:
      'Branchial motor to facial expression muscles, stapedius, posterior digastric, and stylohyoid; parasympathetic to lacrimal, submandibular, and sublingual glands; taste from anterior 2/3 of tongue.',
    bloodSupply: 'Anterior inferior cerebellar, middle meningeal (petrosal), and stylomastoid arteries.',
    function: 'Controls facial movement, eye closure (efferent corneal reflex), acoustic damping (stapedius), tearing, salivation, and anterior taste.',
    clinical:
      'Lower motor neuron lesion (Bell palsy) paralyzes the entire ipsilateral face including the forehead; upper motor neuron (corticobulbar) stroke spares the forehead due to bilateral upper-face innervation.',
  },
  'glossopharyngeal nerve': {
    summary:
      'Ninth cranial nerve (CN IX) providing posterior tongue taste/sensation, carotid body/sinus afferents, parotid secretion, and stylopharyngeus motor supply.',
    attachments:
      'Exits the lateral medulla, leaves the skull through the jugular foramen, descends between the internal jugular vein and internal carotid artery, and curves around stylopharyngeus toward the posterior tongue.',
    innervation:
      'Sensory/taste to posterior 1/3 of tongue, oropharynx (afferent gag reflex), middle ear, and carotid body/sinus; parasympathetic to parotid gland (via tympanic nerve and otic ganglion); motor to stylopharyngeus.',
    bloodSupply: 'Ascending pharyngeal and posterior inferior cerebellar arterial branches.',
    function: 'Initiates the gag reflex, monitors blood pressure and arterial oxygen at the carotid sinus/body, stimulates parotid salivation, and elevates the pharynx during swallowing.',
    clinical:
      'Lesion abolishes the ipsilateral afferent gag reflex, impairs posterior tongue taste, and can cause paroxysmal throat/ear pain (glossopharyngeal neuralgia).',
  },
  'accessory nerve': {
    summary:
      'Eleventh cranial nerve (CN XI), a pure motor spinal accessory nerve innervating the sternocleidomastoid and trapezius muscles.',
    attachments:
      'Spinal rootlets (C1-C5) ascend through the foramen magnum, exit the skull via the jugular foramen, pierce or pass deep to sternocleidomastoid, and cross the posterior cervical triangle superficially to reach trapezius.',
    innervation: 'Motor to sternocleidomastoid and trapezius.',
    bloodSupply: 'Occipital and transverse cervical arterial branches.',
    function: 'Rotates the head to the opposite side (SCM), elevates and retracts the shoulder, and rotates the scapula upward for overhead reach (trapezius).',
    clinical:
      'Highly vulnerable to iatrogenic injury during posterior triangle lymph node biopsy or neck dissection, causing ipsilateral shoulder droop, weak shoulder shrug, and lateral scapular winging.',
  },
  'hypoglossal nerve': {
    summary:
      'Twelfth cranial nerve (CN XII), providing pure somatic motor innervation to all intrinsic and extrinsic tongue muscles except palatoglossus.',
    attachments:
      'Exits the anterior medulla between the pyramid and olive (preolivary sulcus), leaves the skull through the hypoglossal canal, loops inferior to the posterior digastric belly, and enters the tongue deep to mylohyoid.',
    innervation: 'Motor to genioglossus, hyoglossus, styloglossus, and all intrinsic tongue muscles (palatoglossus is supplied by CN X).',
    bloodSupply: 'Ascending pharyngeal, occipital, and lingual arterial branches.',
    function: 'Coordinates tongue protrusion, shape changes, articulation of speech, and bolus propulsion during swallowing.',
    clinical:
      'Lower motor neuron CN XII injury (e.g., carotid endarterectomy or medial medullary syndrome) causes ipsilateral tongue atrophy, fasciculations, and deviation of the protruded tongue toward the side of the lesion ("licks the lesion").',
  },
  'inguinal ligament': {
    summary:
      'Fibrous band formed by the rolled, thickened inferior border of the external oblique aponeurosis spanning the groin.',
    attachments:
      'Runs obliquely from the anterior superior iliac spine (ASIS) laterally to the pubic tubercle medially; its medial reflection forms the lacunar ligament and pectineal (Cooper) ligament.',
    function:
      'Forms the floor of the inguinal canal, the inferior boundary of Hesselbach triangle, and the superior border of the femoral triangle covering the iliopsoas, femoral nerve, and femoral vessels.',
    clinical:
      'Key clinical landmark separating inguinal hernias (protruding above and medial to the pubic tubercle) from femoral hernias (protruding below and lateral to the pubic tubercle through the femoral ring).',
  },
  'linea alba': {
    summary:
      'Vertical fibrous midline raphe formed by the interlacing aponeuroses of the right and left external oblique, internal oblique, and transversus abdominis muscles.',
    attachments:
      'Extends from the xiphoid process superiorly to the pubic symphysis inferiorly, separating the right and left rectus abdominis sheaths and enclosing the umbilicus.',
    bloodSupply: 'Relatively avascular midline plane supplied sparsely by small perforating branches of the superior and inferior epigastric arteries.',
    function: 'Stabilizes the anterior abdominal wall, anchors the rectus sheaths, and resists lateral tension during trunk flexion.',
    clinical:
      'Because it is nearly avascular and devoid of major nerves, a midline laparotomy through the linea alba minimizes bleeding and denervation. Separation of the rectus muscles stretches the linea alba (diastasis recti), and midline defects cause epigastric or umbilical hernias.',
  },
  pyramidalis: {
    summary:
      'Small triangular muscle lying inside the inferior anterior rectus sheath directly anterior to the lower rectus abdominis.',
    attachments:
      'Origin: anterior body of the pubis and pubic symphysis. Insertion: inferior portion of the linea alba (absent unilaterally or bilaterally in ~20% of people).',
    innervation: 'Subcostal nerve (T12).',
    bloodSupply: 'Inferior epigastric artery.',
    function: 'Tenses the inferior linea alba.',
    clinical:
      'Surgeons use the apex of pyramidalis as a reliable midline landmark to locate the linea alba accurately during Pfannenstiel (low transverse) pelvic incisions.',
  },
  'greater omentum': {
    summary:
      'Large four-layered peritoneal apron rich in adipose tissue and lymphoid aggregates hanging from the stomach over the small intestine.',
    attachments:
      'Descends from the greater curvature of the stomach and proximal duodenum, folds back on itself, and fuses with the anterior surface of the transverse colon and transverse mesocolon.',
    bloodSupply: 'Right and left gastroepiploic (gastroomental) arteries coursing along the greater curvature between its anterior two layers.',
    function: 'Stores fat, insulates abdominal viscera, and migrates toward sites of intraperitoneal inflammation or perforation ("policeman of the abdomen") to wall off infection.',
    clinical:
      'Frequently involved by peritoneal carcinomatosis ("omental caking") in advanced ovarian or gastric cancer, and routinely harvested as a vascularized pedicle flap in reconstructive surgery.',
  },
  'lesser omentum': {
    summary:
      'Double-layered peritoneal sheet extending from the lesser curvature of the stomach and proximal duodenum to the visceral surface of the liver.',
    attachments:
      'Composed of the thin hepatogastric ligament medially and the thickened hepatoduodenal ligament at its free right margin, forming the anterior boundary of the epiploic foramen (of Winslow).',
    bloodSupply: 'Right and left gastric arteries along the lesser curvature; encloses the portal triad (portal vein, hepatic artery proper, common bile duct) within the hepatoduodenal ligament.',
    function: 'Suspends the stomach and proximal duodenum from the liver and conducts the hepatic vessels, bile duct, and gastric neurovascular bundles.',
    clinical:
      'In the Pringle maneuver during hepatic trauma, clamping the free edge of the lesser omentum (hepatoduodenal ligament) temporarily halts portal vein and hepatic artery inflow; persistent hemorrhage points to hepatic vein or IVC injury.',
  },
  mesocolon: {
    summary:
      'Double-layered peritoneal fold that suspends intraperitoneal segments of the colon (chiefly the transverse and sigmoid colon) from the posterior abdominal wall.',
    attachments:
      'The transverse mesocolon attaches posteriorly across the head and body of the pancreas and anterior duodenum, dividing the peritoneal cavity into supracolic and infracolic compartments.',
    bloodSupply: 'Middle colic artery (from SMA) and marginal artery of Drummond within the transverse mesocolon; sigmoid arteries (from IMA) within the sigmoid mesocolon.',
    function: 'Suspends mobile colonic segments while carrying their arteries, veins, lymphatics, and autonomic nerves.',
    clinical:
      'The root of the transverse mesocolon guides the spread of fluid and pancreatic inflammation between compartments, and serves as a surgical window for retrocolic gastrojejunostomy.',
  },
  'para-aortic lymph nodes': {
    summary:
      'Deep retroperitoneal lymph node chain flanking the abdominal aorta and inferior vena cava (also termed lateral aortic or lumbar nodes).',
    attachments:
      'Aligned along the anterior and lateral walls of the abdominal aorta from the aortic bifurcation (L4) up to the diaphragmatic hiatus (T12), draining into the lumbar trunks and cisterna chyli.',
    function: 'Filter lymph from the retroperitoneal organs (kidneys, adrenals), gonads (testes and ovaries), uterine fundus, and lower pelvic/iliac chains.',
    clinical:
      'Because the testes and ovaries originate in the lumbar retroperitoneum and retain their embryonic lymphatic drainage, testicular and ovarian cancers metastasize first to para-aortic nodes rather than inguinal nodes.',
  },
  'mesenteric lymph nodes': {
    summary:
      'Extensive group of 100 to 200 lymph nodes arranged in three tiers within the mesentery of the small intestine and mesocolon along the superior and inferior mesenteric vessels.',
    attachments:
      'Distributed from juxtaintestinal nodes near the bowel wall through intermediate arcade nodes to central superior and inferior mesenteric nodes at the aortic origins.',
    function: 'Drain lymph and lipid-rich chyle (chylomicrons) from the jejunum, ileum, and colon into the intestinal trunk and cisterna chyli.',
    clinical:
      'Enlarged mesenteric nodes cause mesenteric lymphadenitis (which can mimic acute appendicitis in children) and represent the primary nodal staging basin for colorectal and small-bowel carcinomas.',
  },
  'common iliac lymph nodes': {
    summary:
      'Paired retroperitoneal lymph node groups arranged around the common iliac arteries and veins along the pelvic brim.',
    attachments:
      'Receive efferent lymphatics from the external and internal iliac lymph nodes and drain superiorly into the para-aortic (lumbar) lymph nodes.',
    function: 'Serve as the major convergence station relaying pelvic and lower-extremity lymph toward the para-aortic chain.',
    clinical:
      'Metastatic involvement of common iliac nodes represents advanced regional nodal spread in cervical, endometrial, bladder, and prostate cancers.',
  },
  'external iliac lymph nodes': {
    summary:
      'Paired pelvic lymph node chains situated along the external iliac artery and vein just superior to the inguinal ligament along the pelvic brim.',
    attachments:
      'Receive lymph from the deep inguinal nodes, superior bladder, anterior abdominal wall below the umbilicus, and parts of the cervix and prostate; drain upward to common iliac nodes.',
    function: 'Relay lymph from the deep lower limb, anterior pelvic viscera, and lower abdominal wall toward the common iliac chain.',
    clinical:
      'Primary pelvic nodal drainage basin sampled during staging lymphadenectomy for prostate, bladder, and cervical carcinomas.',
  },
  'inguinal lymph nodes': {
    summary:
      'Superficial and deep lymph node groups in the femoral triangle just inferior to the inguinal ligament.',
    attachments:
      'Superficial nodes form a T-shaped group below the inguinal ligament and along the great saphenous vein; deep nodes (including Cloquet node in the femoral canal) lie medial to the femoral vein.',
    function: 'Drain the lower limb, gluteal region, anterior abdominal wall below the umbilicus, perineum, external genitalia (scrotum, vulva, distal vagina), and anal canal below the pectinate line.',
    clinical:
      'Superficial inguinal lymphadenopathy signals lower-extremity infection, sexually transmitted infections, or metastasis from squamous cell carcinoma of the distal anal canal, vulva, penis, or scrotum (unlike testicular cancer, which bypasses to para-aortic nodes).',
  },

  // -- Female Reproductive System --------------------------------------------
  vagina: {
    summary:
      'Fibromuscular distensible canal (~7-9 cm) extending posterosuperiorly from the vaginal vestibule to the uterine cervix, forming anterior, posterior, and lateral fornices around the ectocervix.',
    attachments:
      'Anteriorly abuts the bladder base and urethra; posteriorly abuts the rectouterine pouch (upper fourth), ampulla of rectum (middle), and perineal body (lower fourth); supported by levator ani and paracolpium.',
    innervation:
      'Upper three-fourths: autonomic uterovaginal plexus (visceral, relatively pain-insensitive); lower fourth: pudendal nerve (S2-S4, somatic pain-sensitive).',
    bloodSupply:
      'Vaginal artery (from internal iliac), descending vaginal branches of the uterine artery, and internal pudendal artery.',
    function:
      'Serves as the female copulatory organ, menstrual outflow tract, and inferior birth canal.',
    clinical:
      'The posterior vaginal fornix is the deepest recess and lies directly beneath the rectouterine pouch (of Douglas), providing transvaginal access for culdocentesis. Upper vaginal lymphatics drain to iliac nodes, whereas the distal vagina below the hymen drains to superficial inguinal nodes.',
  },
  'cervicovaginal junction': {
    summary:
      'Anatomical reflection where the vaginal wall inserts circumferentially around the cervix, dividing the cervix into supravaginal and intravaginal (portio vaginalis) segments.',
    attachments:
      'Forms the vaginal fornices (deepest posteriorly) and anchors laterally to the cardinal (transverse cervical) ligaments and paracolpium.',
    innervation: 'Uterovaginal plexus (S2-S4 pelvic splanchnics and T12-L2 sympathetics).',
    bloodSupply: 'Descending cervical and vaginal branches of the uterine artery anastomosing with the vaginal artery.',
    function:
      'Stabilizes the cervical neck at the apex of the vaginal vault and seals the peritoneal cavity from the lower genital tract.',
    clinical:
      'Surgical landmark during total hysterectomy (colpotomy) and radical trachelectomy; the ureters pass only 1.5-2 cm lateral to the cervicovaginal junction beneath the uterine arteries.',
  },
  cervix: {
    summary:
      'Cylindrical fibromuscular lower neck of the uterus (~2.5-3 cm) connecting the uterine cavity to the vagina via the endocervical canal.',
    attachments:
      'Anchored laterally by the cardinal (Mackenrodt) ligaments and posteriorly by the uterosacral ligaments; lined by columnar epithelium in the endocervix and stratified squamous epithelium on the ectocervix.',
    innervation: 'Pelvic splanchnic nerves (S2-S4) carry visceral pain afferents from cervical dilation.',
    bloodSupply: 'Cervical branches of the uterine artery (internal iliac) forming the azygos arteries of the vagina.',
    function:
      'Produces hormonally regulated mucus plug (thin at ovulation, thick in luteal phase/pregnancy), protects the sterile uterine cavity, and effaces and dilates to 10 cm during labor.',
    clinical:
      'The squamocolumnar transformation zone is the primary site of HPV-driven dysplasia and cervical squamous cell carcinoma, sampled by Pap smear. Cervical insufficiency causes painless second-trimester dilation and pregnancy loss.',
  },
  'internal cervical os': {
    summary:
      'Superior fibromuscular opening of the endocervical canal marking the anatomical transition between the uterine isthmus (lower uterine segment) and the cervix.',
    attachments:
      'Surrounded by a dense ring of circular smooth muscle and collagen fibers continuous with the lower uterine myometrium.',
    innervation: 'Pelvic splanchnic nerves (S2-S4) and uterovaginal plexus.',
    bloodSupply: 'Descending cervical branches of the uterine artery.',
    function:
      'Acts as a functional sphincter retaining the gestation inside the uterine cavity until term labor.',
    clinical:
      'In placenta previa, placental tissue covers or approaches the internal cervical os, causing painless third-trimester vaginal bleeding and mandating cesarean delivery. Funneling at the internal os on transvaginal ultrasound predicts preterm birth.',
  },
  'external cervical os': {
    summary:
      'Inferior aperture of the endocervical canal opening on the vaginal surface (portio vaginalis) of the cervix into the upper vagina.',
    attachments:
      'Bounded by the anterior and posterior cervical lips; round and dimple-like in nulliparous women, and a transverse slit after vaginal delivery.',
    innervation: 'Pelvic splanchnic nerves (S2-S4) via the uterovaginal plexus.',
    bloodSupply: 'Cervical branches of the uterine and vaginal arteries.',
    function:
      'Permits menstrual egress, sperm entry into the endocervical canal, and fetal passage during delivery.',
    clinical:
      'Visualized directly on speculum exam; the transformation zone around the external os is targeted during Pap smear screening and colposcopy. Dilation of the external os differentiates inevitable or incomplete abortion from threatened abortion.',
  },
  'body of uterus': {
    summary:
      'Main central two-thirds of the uterus extending from the uterine horns (cornua) superiorly to the uterine isthmus inferiorly, enclosing the triangular endometrial cavity.',
    attachments:
      'Covered by perimetrium (peritoneum) anteriorly and posteriorly; flanked laterally by the broad ligaments containing the uterine vessels.',
    innervation: 'Uterovaginal plexus; visceral pain fibers ascend with sympathetic nerves to T11-L2.',
    bloodSupply: 'Uterine arteries (internal iliac) sending arcuate and radial branches through the thick myometrium.',
    function:
      'Undergoes cyclic endometrial proliferation and shedding for embryo implantation, and generates powerful coordinated myometrial contractions during labor.',
    clinical:
      'Primary site of endometrial adenocarcinoma (presenting with postmenopausal bleeding), adenomyosis (endometrial glands invading myometrium), and intramural or submucosal leiomyomas (fibroids).',
  },
  'fundus of uterus': {
    summary:
      'Dome-shaped superior portion of the uterus rising above the entry points (ostia) of the right and left uterine tubes.',
    attachments:
      'Covered completely by visceral peritoneum; lies in contact with coils of the small intestine and sigmoid colon.',
    innervation: 'Sympathetic visceral afferents via the superior hypogastric plexus (T11-L2).',
    bloodSupply: 'Anastomosis between the terminal ascending uterine artery and the ovarian artery.',
    function:
      'Provides the primary site of normal blastocyst implantation and initiates downward-propagating myometrial contraction waves (fundal dominance) during labor.',
    clinical:
      'Fundal height measured in centimeters from the pubic symphysis roughly equals gestational age in weeks between 20 and 36 weeks (reaches the umbilicus at 20 weeks). Fundal lymphatics follow the ovarian vessels directly to para-aortic lymph nodes.',
  },
  cornua: {
    summary:
      'Superolateral uterine horns where the intramural segments of the right and left uterine tubes enter the uterine cavity.',
    attachments:
      'Serve as the attachment hub for three structures: the uterine tube (superiorly), round ligament of the uterus (anteroinferiorly), and proper ovarian ligament (posteroinferiorly).',
    innervation: 'Uterovaginal plexus (T11-L2 sympathetics).',
    bloodSupply: 'Rich arterial anastomosis between the ascending uterine artery and ovarian artery (Sampson artery along the round ligament).',
    function:
      'Channels the descending zygote/morula from the fallopian tube into the main endometrial cavity and anchors the proximal uterine ligaments.',
    clinical:
      'Cornual (interstitial) ectopic pregnancy implants in the thick myometrial junction, allowing later growth (12-16 weeks) before catastrophic rupture and massive hemorrhage from the utero-ovarian arterial arcade.',
  },
  'lower uterine segment': {
    summary:
      'Thinned fibromuscular region between the uterine body and internal cervical os that develops from the uterine isthmus during late pregnancy.',
    attachments:
      'Lies directly posterior to the urinary bladder, separated by the loose peritoneum of the vesicouterine fold.',
    innervation: 'Uterovaginal plexus (transition zone between T11-L2 and S2-S4 afferents).',
    bloodSupply: 'Uterine arteries entering laterally at the level of the isthmus.',
    function:
      'Passively stretches and thins during late gestation and labor to accommodate the presenting fetal part and transmit expulsive forces from the upper contractile segment.',
    clinical:
      'Preferred incision site for low transverse cesarean section (Kerr incision) because it is thinner, less vascular, heals with lower risk of uterine rupture in subsequent pregnancies (VBAC), and is easily accessed after reflecting the bladder flap.',
  },
  'anterior wall of uterus': {
    summary:
      'Ventral myometrial wall of the uterine body facing anteroinferiorly toward the superior surface of the urinary bladder in the normal anteverted uterus.',
    attachments:
      'Invested by visceral peritoneum that reflects anteriorly onto the bladder dome to form the uterovesical pouch.',
    innervation: 'Uterovaginal plexus (T11-L2 sympathetic afferents).',
    bloodSupply: 'Arcuate and radial branches of the uterine arteries.',
    function:
      'Forms the anterior enclosure of the endometrial cavity and contributes to coordinated myometrial expulsion during childbirth.',
    clinical:
      'Anterior placental implantation can adhere to prior cesarean scars in the lower anterior wall, predisposing to placenta accreta spectrum disorder and bladder invasion (placenta percreta).',
  },
  'posterior wall of uterus': {
    summary:
      'Dorsal convex myometrial wall of the uterine body facing posterosuperiorly toward the rectum and coils of ileum.',
    attachments:
      'Completely covered by peritoneum descending onto the posterior vaginal fornix to form the anterior boundary of the rectouterine pouch (of Douglas).',
    innervation: 'Uterovaginal plexus (T11-L2 sympathetic afferents).',
    bloodSupply: 'Arcuate and radial branches of the uterine arteries.',
    function:
      'Forms the posterior enclosure of the uterine cavity and supports posterior placental implantation.',
    clinical:
      'Common site of endometriosis implants and posterior subserosal fibroids that can adhere to the rectum or obliterate the pouch of Douglas, causing deep dyspareunia and cyclic dyschezia.',
  },
  'ampulla of uterine tube': {
    summary:
      'Longest (~5-7 cm), widest, and most tortuous segment of the fallopian tube, featuring extensively folded ciliated mucosa between the infundibulum and isthmus.',
    attachments:
      'Suspended within the free superior margin of the broad ligament by the mesosalpinx, curving superolaterally around the ovary.',
    innervation: 'Ovarian and uterovaginal autonomic plexuses (T11-L1 afferents).',
    bloodSupply: 'Tubal branches of the ovarian and uterine arteries anastomosing within the mesosalpinx.',
    function:
      'Primary physiological site of fertilization, where ciliated epithelium and smooth muscle peristalsis nourish and transport the newly formed zygote toward the uterus.',
    clinical:
      'Most common site of ectopic pregnancy (~70-80% of all cases); prior pelvic inflammatory disease (Chlamydia, N. gonorrhoeae) scars the delicate ampullary cilia and traps the implanting embryo.',
  },
  'isthmus of fallopian tube': {
    summary:
      'Short (~2-3 cm), straight, thick-walled, and narrowest extrauterine segment of the fallopian tube immediately lateral to the uterine cornu.',
    attachments:
      'Connects the ampullary segment laterally to the intramural (interstitial) uterine segment medially inside the mesosalpinx.',
    innervation: 'Uterovaginal autonomic plexus (T11-L1).',
    bloodSupply: 'Tubal branch of the uterine artery.',
    function:
      'Acts as a muscular reservoir and physiologic gate controlling sperm ascent and timing embryo entry into the receptive endometrial cavity.',
    clinical:
      'Standard anatomical target for surgical tubal ligation (Pomeroy, Filshie clip, or bipolar cautery). Isthmic ectopic pregnancies rupture earlier (6-8 weeks) than ampullary ones because of the narrow, non-distensible lumen.',
  },
  'uterine tube infundibulum': {
    summary:
      'Funnel-shaped distal lateral extremity of the fallopian tube opening into the peritoneal cavity adjacent to the ovary.',
    attachments:
      'Continuous medially with the ampulla and fringed distally by mobile fimbriae; suspended by the lateral mesosalpinx.',
    innervation: 'Ovarian plexus (T10-T11).',
    bloodSupply: 'Tubal branches of the ovarian artery.',
    function:
      'Channels the ovulated oocyte-cumulus complex from the peritoneal surface of the ovary into the tubal lumen.',
    clinical:
      'Distal tubal occlusion at the infundibulum causes hydrosalpinx (fluid-filled dilated tube), which lowers in vitro fertilization implantation rates and is treated with salpingectomy.',
  },
  'fimbriae of uterine tube': {
    summary:
      'Finger-like ciliated mucosal projections fringing the rim of the tubal infundibulum, with one elongated ovarian fimbria anchored directly to the ovary.',
    attachments:
      'Project freely into the pelvic peritoneal cavity over the superolateral pole of the ovary.',
    innervation: 'Ovarian plexus (T10-T11).',
    bloodSupply: 'Terminal tubal branches of the ovarian artery.',
    function:
      'Sweep rhythmically across the ovarian surface at ovulation so coordinated ciliary beating captures the released oocyte into the abdominal ostium.',
    clinical:
      'High-grade serous ovarian carcinoma frequently originates as serous tubal intraepithelial carcinoma (STIC) on the fimbriated end of the fallopian tube, motivating opportunistic bilateral salpingectomy for risk reduction.',
  },
  'abdominal ostium of uterine tube': {
    summary:
      'Small (~2-3 mm) peritoneal opening at the apex of the tubal infundibulum surrounded by fimbriae, creating a direct communication between the female reproductive tract and the peritoneal cavity.',
    attachments:
      'Lies at the distal lumen of the infundibulum opening directly toward the ovarian cortex.',
    innervation: 'Ovarian autonomic plexus.',
    bloodSupply: 'Tubal branches of the ovarian artery.',
    function:
      'Serves as the entry portal through which the ovulated oocyte enters the fallopian tube.',
    clinical:
      'Provides an open anatomic conduit by which ascending lower genital infections (pelvic inflammatory disease) can reach the peritoneal cavity and liver capsule (Fitz-Hugh-Curtis syndrome), and permits retrograde menstruation in endometriosis.',
  },
  'broad ligament': {
    summary:
      'Double-layered transverse peritoneal drape extending from the lateral margins of the uterus to the pelvic sidewalls, dividing the true pelvis into anterior and posterior compartments.',
    attachments:
      'Subdivided into the mesometrium (largest, below the ovarian ligament), mesosalpinx (enclosing the uterine tube), and mesovarium (suspending the ovary posteriorly); its base thickens into the cardinal ligament.',
    innervation: 'Uterovaginal plexus.',
    bloodSupply: 'Encloses the uterine vessels, ovarian vessels (laterally), round ligament, and embryonic mesonephric/paramesonephric remnants.',
    function:
      'Provides a peritoneal conduit for neurovascular structures and minor positional stabilization of the uterus and adnexa.',
    clinical:
      'Hematomas or broad ligament fibroids can displace the ureter laterally or medially; paratubal cysts (hydatid of Morgagni) frequently arise from embryonic remnants within its layers.',
  },
  'round ligament of uterus': {
    summary:
      'Paired fibromuscular cord (embryologic remnant of the gubernaculum) running from the anterior uterine cornu through the inguinal canal to the labium majus.',
    attachments:
      'Originates anteroinferior to the uterotubal junction, traverses the anterior layer of the broad ligament, enters the deep inguinal ring, and terminates in subcutaneous tissue of the labium majus.',
    innervation: 'Ilioinguinal nerve and genital branch of the genitofemoral nerve accompany it in the inguinal canal.',
    bloodSupply: 'Artery of the round ligament (Sampson artery, from the inferior epigastric artery) anastomosing with the uterine artery.',
    function:
      'Maintains the normal anteverted position of the uterine fundus over the bladder.',
    clinical:
      'Stretching of the round ligament by the rapidly growing gravid uterus causes sharp, brief groin or lower quadrant pain in the second trimester (round ligament pain). Provides a minor lymphatic pathway from the fundus to superficial inguinal nodes.',
  },
  'uterosacral ligament': {
    summary:
      'Paired fibromuscular condensations of endopelvic fascia extending posteriorly from the supravaginal cervix and upper vagina around the rectum to the anterior sacrum (S2-S4).',
    attachments:
      'Forms the lateral peritoneal folds (rectouterine folds) bounding the rectouterine pouch (of Douglas).',
    innervation: 'Carries pelvic splanchnic and hypogastric autonomic fibers (Frankenhauser plexus).',
    bloodSupply: 'Branches of the uterine and middle rectal arteries.',
    function:
      'Suspends the cervix and upper vaginal apex posterosuperiorly toward the sacrum, providing primary Level I apical pelvic support and maintaining uterine anteversion.',
    clinical:
      'Weakening of the uterosacral-cardinal complex leads to uterine or vaginal vault prolapse; uterosacral ligament suspension is a standard surgical repair. Classic site of tender nodularity in deep infiltrating endometriosis.',
  },
  'cardinal ligament of uterus': {
    summary:
      'Paired dense triangular condensations of endopelvic fascia (transverse cervical or Mackenrodt ligaments) at the base of the broad ligament anchoring the cervix to the lateral pelvic wall.',
    attachments:
      'Spans laterally from the supravaginal cervix and upper vaginal fornix to the fascia overlying the obturator internus and internal iliac vessels.',
    innervation: 'Transmits the inferior hypogastric (uterovaginal) nerve plexus.',
    bloodSupply: 'Encloses the uterine artery and uterine venous plexus.',
    function:
      'Provides the chief passive ligamentous support preventing uterine descent (prolapse) while serving as the neurovascular pedicle to the cervix and uterus.',
    clinical:
      'The uterine artery crosses directly over the ureter ("water under the bridge") inside the cardinal ligament ~1.5-2 cm lateral to the cervix, making this the most common site of iatrogenic ureteral injury during hysterectomy.',
  },
  'suspensory ligament of ovary': {
    summary:
      'Peritoneal fold (infundibulopelvic or IP ligament) extending from the lateral pelvic brim over the external iliac vessels to the superolateral pole of the ovary.',
    attachments:
      'Continuous medially with the lateral border of the broad ligament and mesovarium; crosses directly anterior to the ureter at the pelvic brim.',
    innervation: 'Transmits the ovarian autonomic nerve plexus (T10-T11).',
    bloodSupply: 'Contains the ovarian artery (from abdominal aorta), ovarian vein (pampiniform plexus), and para-aortic lymphatics.',
    function:
      'Suspends the lateral ovary to the pelvic wall and conducts the entire ovarian neurovascular and lymphatic supply.',
    clinical:
      'Clamped and ligated during oophorectomy, where the ureter lies immediately posterior/medial at the pelvic brim and is at high risk of injury. Twisting of this pedicle causes ovarian torsion.',
  },
  'ovarian ligament': {
    summary:
      'Paired fibromuscular cord (proper ligament of the ovary, derived from the proximal gubernaculum) connecting the medial pole of the ovary to the lateral uterine cornu.',
    attachments:
      'Runs within the posterior leaf of the broad ligament posteroinferior to the uterotubal junction; does not carry major ovarian vessels (unlike the suspensory ligament).',
    bloodSupply: 'Small ovarian branch of the uterine artery traveling alongside it.',
    function:
      'Tethers the ovary medially to the uterus and maintains adnexal orientation.',
    clinical:
      'Divided during salpingo-oophorectomy; an abnormally elongated ovarian ligament increases adnexal mobility and predisposes to ovarian torsion.',
  },
  mesosalpinx: {
    summary:
      'Thin superior wing of the broad ligament that suspends and invests the fallopian tube between the uterine cornu and tubal infundibulum.',
    attachments:
      'Extends superiorly from the level of the mesovarium and ovarian ligament to wrap around the uterine tube.',
    bloodSupply: 'Houses the anastomotic tubal vascular arcade connecting the uterine and ovarian arteries.',
    function:
      'Supports the fallopian tube while permitting free fimbrial mobility over the ovarian surface and conducting tubal vessels and nerves.',
    clinical:
      'Contains vestigial mesonephric tubules (epoophoron and paroophoron) that can enlarge into benign paratubal or paraovarian cysts.',
  },
  mesovarium: {
    summary:
      'Short double-layered peritoneal fold projecting from the posterior surface of the broad ligament to attach along the anterior hilum of the ovary.',
    attachments:
      'Anchors to the ovarian hilum at the white line of Farre-Waldeyer; peritoneum stops at the hilum so the ovarian cortex itself remains uncovered (germinal epithelium).',
    bloodSupply: 'Conducts terminal branches of the ovarian and uterine vessels and lymphatics into the ovarian hilum.',
    function:
      'Suspends the ovary from the posterior broad ligament and serves as the neurovascular gateway into the ovarian hilum.',
    clinical:
      'Because the mesovarium does not cover the ovarian surface, oocytes ovulate directly into the peritoneal cavity and ovarian surface tumors can seed the peritoneum early.',
  },
  'uterovesical pouch': {
    summary:
      'Shallow anterior peritoneal recess (vesicouterine pouch) formed where peritoneum reflects from the anterior surface of the uterine body onto the superior surface of the urinary bladder.',
    attachments:
      'Lies between the anterior uterus posteriorly and the bladder dome anteriorly; shallower than the posterior rectouterine pouch (of Douglas).',
    function:
      'Allows smooth frictionless gliding between the expanding urinary bladder and the anteverted uterus.',
    clinical:
      'Incised to create the bladder flap during cesarean section and anterior hysterectomy so the bladder can be reflected safely inferiorly away from the lower uterine segment.',
  },

  // -- Male Reproductive System ----------------------------------------------
  'corpus cavernosum of penis': {
    summary:
      'Paired cylindrical dorsal columns of spongy erectile tissue (vascular sinusoids encased in dense tunica albuginea) forming the bulk and rigidity of the penile shaft.',
    attachments:
      'Originate posteriorly as the penile crura anchored to the ischiopubic rami (covered by ischiocavernosus muscles) and fuse medially along the shaft separated by the incomplete pectiniform septum.',
    innervation: 'Parasympathetic cavernous nerves (S2-S4 pelvic splanchnics via prostatic plexus) release nitric oxide to induce erection; sympathetics (T11-L2) mediate detumescence.',
    bloodSupply: 'Deep (cavernosal) arteries of the penis (from internal pudendal artery) giving off helicine arteries; drained via emissary veins into the deep dorsal vein.',
    function:
      'Engorges with arterial blood during arousal, compressing subtunical venules against the rigid tunica albuginea to generate erectile rigidity.',
    clinical:
      'Blunt bending trauma during erection can tear the tunica albuginea (penile fracture, audible snap and eggplant hematoma). Fibrous plaques in the tunica albuginea cause Peyronie curvature; ischemic priapism (>4 hours) requires corporal aspiration to prevent fibrosis.',
  },
  'corpus spongiosum of penis': {
    summary:
      'Single midline ventral column of erectile tissue surrounding the spongy (penile) urethra from the bulb of the penis to the glans penis.',
    attachments:
      'Begins posteriorly as the bulb of the penis attached to the perineal membrane (covered by bulbospongiosus muscle) and expands distally to cap the corpora cavernosa as the glans penis.',
    innervation: 'Cavernous nerves (S2-S4 parasympathetic) and dorsal nerve of penis (pudendal sensory).',
    bloodSupply: 'Artery of the bulb of the penis and dorsal/urethral branches of the internal pudendal artery.',
    function:
      'Protects the penile urethra from compression during erection so semen can pass unobstructed during ejaculation.',
    clinical:
      'Straddle injuries crush the bulbar corpus spongiosum and spongy urethra against the pubic arch, causing blood at the urethral meatus and extravasation of urine into the scrotum and anterior abdominal wall beneath Scarpa fascia.',
  },
  'glans penis': {
    summary:
      'Conical distal expansion of the corpus spongiosum capping the blunt tips of the corpora cavernosa and containing the navicular fossa and external urethral meatus.',
    attachments:
      'Separated from the penile shaft by the prominent corona and retroglandular sulcus; covered by the prepuce (foreskin) in uncircumcised males.',
    innervation: 'Dorsal nerve of the penis (terminal sensory branch of the pudendal nerve, S2-S4).',
    bloodSupply: 'Dorsal arteries of the penis (internal pudendal artery).',
    function:
      'Provides dense tactile sensory input driving erectile and ejaculatory reflexes and cushions axial impact during intercourse.',
    clinical:
      'Hypospadias results from failed urethral fold fusion, placing the meatus on the ventral surface. Phimosis or paraphimosis (retracted foreskin constricting the corona) can impair glans perfusion and requires urgent reduction.',
  },
  epididymis: {
    summary:
      'Tightly coiled (~6 m uncoiled) C-shaped tubular organ resting along the posterolateral border of the testis, divided into head (caput), body (corpus), and tail (cauda).',
    attachments:
      'Head receives efferent ductules from the superior testicular pole; tail continues inferiorly and medially into the thick-walled ductus deferens.',
    innervation: 'Testicular and inferior hypogastric autonomic plexuses.',
    bloodSupply: 'Testicular artery and artery to the ductus deferens.',
    function:
      'Concentrates, matures (acquires motility and fertilizing capacity), and stores spermatozoa prior to ejaculation.',
    clinical:
      'Acute epididymitis (commonly Chlamydia/N. gonorrhoeae in younger men, E. coli in older men) causes gradual posterior scrotal pain relieved by scrotal elevation (positive Prehn sign), helping distinguish it from testicular torsion.',
  },
  testis: {
    summary:
      'Paired oval male gonads (~4-5 cm) suspended in the scrotum by the spermatic cord, encased in a tough fibrous tunica albuginea and divided into lobules containing seminiferous tubules.',
    attachments:
      'Covered anteriorly and laterally by the serous tunica vaginalis; anchored inferiorly to the scrotal wall by the scrotal ligament (gubernacular remnant).',
    innervation: 'Testicular plexus (T10-T11 sympathetic and visceral pain afferents).',
    bloodSupply: 'Testicular arteries directly from the abdominal aorta (L2); pampiniform venous plexus drains to the IVC on the right and left renal vein on the left.',
    function:
      'Produces spermatozoa via spermatogenesis (Sertoli cells) and synthesizes testosterone (interstitial Leydig cells).',
    clinical:
      'Left-sided varicocele ("bag of worms") is far more common because the left testicular vein enters the left renal vein at a 90-degree angle. Testicular torsion is a surgical emergency (absent cremasteric reflex); testicular lymphatics drain to para-aortic nodes rather than inguinal nodes.',
  },

  // -- Mammary Gland & Integumentary -----------------------------------------
  'mammary gland': {
    summary:
      'Modified apocrine sweat gland embedded in the superficial pectoral fascia overlying pectoralis major and serratus anterior from ribs 2 to 6.',
    attachments:
      'Anchored to the overlying dermis by Cooper suspensory ligaments and separated from the pectoral fascia by the loose retromammary space; axillary tail (of Spence) extends superolaterally.',
    innervation: 'Anterior and lateral cutaneous branches of intercostal nerves 2-6 (4th intercostal supplies the nipple).',
    bloodSupply: 'Internal thoracic artery (medial ~60%), lateral thoracic and thoracoacromial arteries (lateral), and posterior intercostal arteries.',
    function:
      'Synthesizes, secretes, and delivers breast milk during lactation under prolactin and oxytocin control.',
    clinical:
      'Over 75% of breast lymph drains to axillary lymph nodes (especially from the upper outer quadrant, the most frequent site of breast carcinoma); medial quadrants also drain to internal thoracic (parasternal) nodes.',
  },
  'mammary lobes': {
    summary:
      '15 to 20 radial pyramidal compartments of compound tubuloalveolar glandular lobules radiating around the nipple like spokes of a wheel.',
    attachments:
      'Separated from one another by fibrous septa (Cooper ligaments) and cushioned by surrounding mammary adipose tissue.',
    innervation: 'Intercostal nerves T2-T6 (autonomic and sensory fibers).',
    bloodSupply: 'Perforating branches of the internal thoracic and lateral thoracic arteries.',
    function:
      'Each lobe contains terminal duct lobular units (TDLUs) whose secretory alveoli synthesize milk proteins, lipids, and lactose under prolactin stimulation.',
    clinical:
      'Most invasive breast carcinomas (invasive ductal and invasive lobular carcinoma) and benign fibroadenomas arise from the terminal duct lobular units within the mammary lobes.',
  },
  'main lactiferous ducts': {
    summary:
      '15 to 20 converging excretory channels, each draining one mammary lobe radially toward the areola and nipple.',
    attachments:
      'Lined by dual-layer epithelium (luminal epithelial and contractile myoepithelial cells) passing through fibrous stroma toward the subareolar region.',
    innervation: 'Intercostal nerves T3-T5.',
    bloodSupply: 'Internal thoracic and lateral thoracic perforating branches.',
    function:
      'Conduct secreted milk from the lobular alveoli toward the lactiferous sinuses and nipple pores during oxytocin-mediated milk let-down.',
    clinical:
      'Intraductal papilloma within a large subareolar lactiferous duct is the most common cause of spontaneous unilateral bloody nipple discharge. Ductal carcinoma in situ (DCIS) proliferates within the ductal lumen without breaching the basement membrane.',
  },
  'main lactiferous sinuses': {
    summary:
      'Fusiform subareolar dilatations of the main lactiferous ducts immediately deep to the areola prior to narrowing into the nipple orifices.',
    attachments:
      'Lie directly beneath the smooth muscle of the areola, connecting each main lactiferous duct to its terminal opening on the nipple apex.',
    innervation: 'Fourth intercostal nerve (T4).',
    bloodSupply: 'Subareolar vascular plexus from internal and lateral thoracic arteries.',
    function:
      'Act as short-term subareolar reservoirs that expand during milk ejection (let-down) to deliver milk efficiently during infant suckling.',
    clinical:
      'Obstruction or ectasia of the subareolar lactiferous sinuses causes duct ectasia or subareolar mastitis/abscess (commonly Staphylococcus aureus during lactation).',
  },
  'suspensory ligaments': {
    summary:
      'Fibrous connective-tissue septa (Cooper ligaments of the breast) spanning from the deep pectoral fascia through the breast parenchyma to attach to the overlying dermis.',
    attachments:
      'Anchor the mammary lobes and skin to the superficial layer of pectoral fascia anteriorly and the clavipectoral fascia superiorly.',
    function:
      'Provide structural suspension, maintain breast contour, and compartmentalize the mammary lobes and adipose stroma.',
    clinical:
      'Infiltration and shortening of Cooper suspensory ligaments by an underlying invasive breast carcinoma tethers the overlying skin, producing classic skin dimpling or puckering on physical exam.',
  },
  areola: {
    summary:
      'Pigmented circular cutaneous zone surrounding the nipple, containing underlying circular and radial smooth muscle fibers and sebaceous Montgomery glands.',
    attachments:
      'Lies directly over the subareolar lymphatic plexus (of Sappey) and lactiferous sinuses.',
    innervation: 'Lateral cutaneous branch of the 4th intercostal nerve (T4).',
    bloodSupply: 'Subareolar arterial plexus derived from internal thoracic and lateral thoracic arteries.',
    function:
      'Darkens during pregnancy to provide a visual cue for infant latching, contracts smooth muscle to erect the nipple, and secretes protective emollients.',
    clinical:
      'The subareolar lymphatic plexus (of Sappey) drains the central breast and is the standard injection site for sentinel lymph node mapping in breast cancer staging.',
  },
  nipple: {
    summary:
      'Conical pigmented eminence at the center of the areola (typically at the 4th intercostal space in nulliparous women) perforated by 15 to 20 lactiferous duct orifices.',
    attachments:
      'Composed of dense smooth muscle bundles arranged circularly and longitudinally around the terminal lactiferous ducts, devoid of hair follicles and subcutaneous fat.',
    innervation: 'Lateral cutaneous branch of the 4th intercostal nerve (T4), mediating the neuroendocrine suckling reflex (prolactin and oxytocin release).',
    bloodSupply: 'Subareolar dermal arterial plexus.',
    function:
      'Delivers milk from the lactiferous ducts during nursing and initiates tactile neuroendocrine reflexes for milk production and ejection.',
    clinical:
      'New-onset unilateral nipple retraction suggests traction by an underlying subareolar malignancy. Unilateral eczematous crusting of the nipple-areola complex signals Paget disease of the breast, almost always associated with underlying DCIS or invasive carcinoma.',
  },
  'areolar tubercles': {
    summary:
      'Small raised sebaceous nodules (Montgomery tubercles/glands) distributed around the periphery of the areola.',
    attachments:
      'Embedded in the areolar dermis around the nipple; become more prominent and hypertrophied during pregnancy and lactation.',
    innervation: 'Fourth intercostal nerve (T4).',
    bloodSupply: 'Subareolar dermal capillary plexus.',
    function:
      'Secrete lipoid antimicrobial fluid that lubricates and protects the nipple-areola skin from cracking and emits olfactory cues guiding newborn latching.',
    clinical:
      'Hypertrophy of Montgomery tubercles is an early physiologic sign of pregnancy; ductal blockage can cause a benign, self-limited periareolar cyst or localized inflammation.',
  },
  'breast fat': {
    summary:
      'Lobulated subcutaneous and retromammary adipose stroma surrounding the mammary lobes and fibrous Cooper ligaments.',
    attachments:
      'Fills the spaces between the glandular lobules beneath the dermis (absent directly beneath the areola and nipple) and rests on the retromammary space.',
    bloodSupply: 'Perforating branches of the internal thoracic, lateral thoracic, and intercostal arteries.',
    function:
      'Cushions the glandular parenchyma, determines non-lactating breast size and contour, and serves as a local energy reserve.',
    clinical:
      'Post-traumatic fat necrosis forms a firm, painless, calcified mass that can closely mimic breast carcinoma clinically and on mammography. Higher adipose-to-glandular ratio lowers breast density and improves mammographic sensitivity.',
  },
  skin: {
    summary:
      'Largest organ of the body, composed of a stratified squamous keratinized epidermis, collagen-rich vascular dermis, and underlying subcutaneous hypodermis.',
    innervation: 'Cutaneous branches of spinal and cranial nerves supplying mechanoreceptors, thermoreceptors, and nociceptors; sympathetic fibers supply sweat glands and arrector pili.',
    bloodSupply: 'Superficial subpapillary and deep dermal vascular plexuses.',
    function:
      'Forms a waterproof antimicrobial barrier, regulates body temperature via sweating and cutaneous vasodilation/vasoconstriction, synthesizes vitamin D, and provides tactile sensation.',
    clinical:
      'Tension lines (Langer cleavage lines) reflect dermal collagen orientation; surgical incisions parallel to Langer lines heal with minimal scarring. Burn depth (superficial, partial-thickness, full-thickness) and TBSA guide fluid resuscitation.',
  },
  'subcutaneous abdominal adipose tissue': {
    summary:
      'Hypodermal adipose layer of the anterior abdominal wall organized into a superficial fatty layer (Camper fascia) and a deeper membranous layer (Scarpa fascia).',
    attachments:
      'Lies between the abdominal dermis and the external oblique aponeurosis; Scarpa fascia continues inferiorly into the perineum as Colles fascia and fuses with the fascia lata of the thigh.',
    innervation: 'Thoracoabdominal (T7-T11), subcostal (T12), and iliohypogastric (L1) cutaneous nerves.',
    bloodSupply: 'Superficial epigastric, superficial circumflex iliac, and perforating branches of the superior/inferior epigastric arteries.',
    function:
      'Insulates the trunk, stores metabolic energy, cushions the abdominal wall, and serves as a preferred site for subcutaneous injections.',
    clinical:
      'Because Scarpa fascia is continuous with Colles fascia and dartos fascia, urine from a ruptured bulbar urethra can track superiorly into the anterior abdominal wall beneath Scarpa fascia while being blocked from entering the thigh.',
  },
  lip: {
    summary:
      'Mobile musculomembranous folds (upper and lower) framing the oral fissure, formed centrally by orbicularis oris and covered by skin externally, vermilion border, and oral mucosa internally.',
    innervation: 'Motor: buccal and marginal mandibular branches of CN VII; sensory: infraorbital nerve (V2, upper lip) and mental nerve (V3, lower lip).',
    bloodSupply: 'Superior and inferior labial arteries (branches of the facial artery) forming an anastomotic ring.',
    function:
      'Seals the oral cavity during chewing and swallowing, shapes bilabial speech sounds, and provides sensitive tactile/thermal screening of food.',
    clinical:
      'Failed fusion of the maxillary prominence and medial nasal prominence causes cleft lip. Lower lip squamous cell carcinoma (associated with UV exposure) metastasizes primarily to submental and submandibular lymph nodes.',
  },
  hair: {
    summary:
      'Keratinized filamentous appendages growing from epidermal hair follicles invaginated into the dermis and associated with sebaceous glands and arrector pili smooth muscle.',
    innervation: 'Perifollicular sensory nerve endings (light touch) and sympathetic adrenergic fibers to arrector pili.',
    bloodSupply: 'Dermal papilla capillary loop at the base of the hair bulb.',
    function:
      'Provides thermal insulation, UV scalp protection, debris deflection (eyebrows/eyelashes), and sensitive tactile detection.',
    clinical:
      'Follicular cycling (anagen, catagen, telogen) underlies telogen effluvium after physiologic stress; androgenetic alopecia is driven by dihydrotestosterone (DHT) miniaturization of scalp follicles.',
  },

  // -- Pregnancy & Placenta --------------------------------------------------
  'basal plate': {
    summary:
      'Maternal floor of the placenta formed by the decidua basalis fused with invading extravillous cytotrophoblast and fibrinoid layers (Nitabuch layer).',
    attachments:
      'Faces the uterine myometrium and sends placental septa upward to divide the maternal placental surface into 15 to 20 lobules (cotyledons).',
    bloodSupply: 'Pierced by remodeled maternal spiral arteries delivering oxygenated blood into the intervillous space and drained by endometrial veins.',
    function:
      'Anchors the placenta to the uterine wall and delivers low-resistance, high-flow maternal blood into the intervillous space.',
    clinical:
      'Premature separation of the basal plate from the uterine wall causes placental abruption (painful third-trimester bleeding, uterine hypertonus). Absence of Nitabuch fibrinoid layer allows abnormal myometrial invasion (placenta accreta spectrum).',
  },
  'chorionic plate': {
    summary:
      'Fetal surface of the placenta composed of the amnion, chorionic mesoderm, and branching umbilical vessels radiating outward into the chorionic villous trees.',
    attachments:
      'Faces the amniotic cavity and gives attachment centrally or eccentrically to the umbilical cord.',
    bloodSupply: 'Carries primary fetal chorionic arteries (crossing over veins) branching from the umbilical arteries and converging into the umbilical vein.',
    function:
      'Distributes fetal blood across the entire placental disc into the terminal chorionic villi for maternal-fetal gas, nutrient, and waste exchange.',
    clinical:
      'Velamentous cord insertion places unprotected chorionic vessels in the fetal membranes outside the chorionic plate; when these vessels cross the internal cervical os (vasa previa), membrane rupture causes rapid fetal exsanguination.',
  },
  'placenta vessels': {
    summary:
      'Arborizing network of fetal chorionic and villous arteries and veins branching from the umbilical cord across the chorionic plate into the terminal placental villi.',
    attachments:
      'Run within the mesenchymal cores of stem, intermediate, and terminal chorionic villi, separated from maternal intervillous blood by the syncytiotrophoblast barrier.',
    bloodSupply: 'Fetal circulation driven by the fetal heart via the two umbilical arteries and returning through the single umbilical vein.',
    function:
      'Maximizes surface area (~11-14 m2 at term) for diffusion of oxygen, glucose, amino acids, and maternal IgG across the placental barrier while clearing fetal CO2 and wastes.',
    clinical:
      'Abnormal villous vascular resistance elevates umbilical artery Doppler systolic/diastolic ratios (absent or reversed end-diastolic flow), signaling severe placental insufficiency and fetal growth restriction (IUGR).',
  },
  amnion: {
    summary:
      'Innermost thin, avascular, translucent fetal membrane lining the amniotic cavity and sheathing the chorionic plate and umbilical cord.',
    attachments:
      'Closely apposed externally to the thicker chorion laeve to form the chorioamniotic membrane sac enclosing the fetus and amniotic fluid.',
    function:
      'Contains amniotic fluid that cushions the fetus against trauma, prevents musculoskeletal contractures, permits symmetric growth, and supports fetal lung development.',
    clinical:
      'Rupture of the chorioamniotic membranes before 37 weeks (PPROM) carries high risk of ascending intra-amniotic infection (chorioamnionitis) and preterm labor. Early amniotic tears can form fibrous amniotic bands causing fetal limb amputations.',
  },
  'umbilical cord': {
    summary:
      'Flexible vascular lifeline (~50-60 cm) connecting the fetal umbilicus to the chorionic plate, containing two umbilical arteries and one umbilical vein embedded in proteoglycan-rich Wharton jelly.',
    attachments:
      'Inserts centrally into the fetal surface of the placenta and enters the fetal abdomen at the umbilical ring; covered externally by amnion.',
    bloodSupply: 'Transports fetal blood exclusively (no maternal blood and no vasa vasorum or nerves).',
    function:
      'Conducts deoxygenated fetal blood to the placenta for oxygenation and returns nutrient-rich oxygenated blood to the fetus while Wharton jelly resists kinking and compression.',
    clinical:
      'Single umbilical artery (2-vessel cord instead of 3) is associated with congenital renal and cardiac anomalies. Umbilical cord prolapse during labor causes acute cord compression, severe fetal bradycardia, and requires emergent cesarean delivery.',
  },
  'umbilical artery': {
    summary:
      'Paired fetal arteries arising from the fetal internal iliac arteries and spiraling around the umbilical vein inside the umbilical cord to reach the chorionic plate.',
    attachments:
      'Course alongside the fetal urinary bladder to the umbilicus and branch across the chorionic plate into the placental villi.',
    function:
      'Carry deoxygenated, waste-laden fetal blood from the fetal systemic circulation to the placenta for gas and metabolic exchange.',
    clinical:
      'After birth, the proximal intra-abdominal segments remain patent as the superior vesical arteries while the distal segments obliterate into the medial umbilical ligaments. Umbilical artery Doppler velocimetry is the primary tool for monitoring fetal placental perfusion.',
  },
  'umbilical vein': {
    summary:
      'Single large fetal vein running through the umbilical cord from the placenta to the fetal liver and ductus venosus (derived from the left umbilical vein; the right degenerates early).',
    attachments:
      'Enters the fetal umbilicus, travels in the free edge of the falciform ligament to the left portal vein, and shunts most blood past the hepatic sinusoids via the ductus venosus into the IVC.',
    function:
      'Delivers the highest-oxygen-saturation blood (~80% SaO2) in the fetal circulation from the placenta directly toward the fetal heart and brain.',
    clinical:
      'Obliterates postnatally to form the round ligament of the liver (ligamentum teres hepatis). In newborns, the umbilical vein remains patent briefly for emergent neonatal umbilical venous catheterization.',
  },

  // -- Endocrine System ------------------------------------------------------
  'pituitary gland': {
    summary:
      'Pea-sized master endocrine gland (hypophysis) seated in the sella turcica of the sphenoid bone, comprising an ectoderm-derived anterior lobe (adenohypophysis) and neural posterior lobe (neurohypophysis).',
    attachments:
      'Suspended from the hypothalamus by the infundibular stalk piercing the diaphragma sellae; flanked laterally by the cavernous sinuses and directly inferior to the optic chiasm.',
    bloodSupply: 'Superior hypophyseal arteries supply the hypothalamo-hypophyseal portal system (anterior lobe); inferior hypophyseal arteries supply the posterior lobe.',
    function:
      'Anterior lobe secretes GH, prolactin, ACTH, TSH, LH, and FSH; posterior lobe stores and releases hypothalamic oxytocin and ADH (vasopressin).',
    clinical:
      'Pituitary adenomas (most commonly prolactinomas) expand superiorly to compress the optic chiasm, causing bitemporal hemianopsia. Postpartum hypotension can cause ischemic anterior pituitary necrosis (Sheehan syndrome).',
  },
  'pineal body': {
    summary:
      'Small pinecone-shaped midline neuroendocrine gland (epiphysis cerebri) projecting posteriorly from the roof of the third ventricle in the epithalamus.',
    attachments:
      'Lies in the quadrigeminal cistern directly superior to the superior colliculi of the midbrain tectum and inferior to the splenium of the corpus callosum.',
    innervation: 'Postganglionic sympathetic fibers from the superior cervical ganglion via the retinohypothalamic-SCN pathway (norepinephrine drives melatonin synthesis in darkness).',
    bloodSupply: 'Posterior choroidal branches of the posterior cerebral artery (lacks a blood-brain barrier).',
    function:
      'Secretes melatonin during darkness to synchronize circadian sleep-wake rhythms to the light-dark cycle.',
    clinical:
      'Physiologically calcifies ("brain sand"/corpora arenacea) with age, serving as a useful midline landmark on head CT. Pineal region tumors (germinomas, pineocytomas) compress the superior colliculi and cerebral aqueduct, causing Parinaud syndrome (vertical upward gaze palsy) and obstructive hydrocephalus.',
  },

  // -- Urinary System --------------------------------------------------------
  urethra: {
    summary:
      'Fibromuscular conduit transporting urine from the internal urethral orifice at the bladder neck to the external urethral meatus (~4 cm in females; ~18-20 cm in males across prostatic, membranous, and spongy segments).',
    attachments:
      'Pierces the pelvic floor and external urethral sphincter in the deep perineal pouch; in females it is embedded in the anterior vaginal wall; in males it traverses the prostate and corpus spongiosum.',
    innervation: 'Autonomic pelvic/hypogastric plexuses (internal sphincter) and somatic pudendal nerve (S2-S4, external urethral sphincter).',
    bloodSupply: 'Inferior vesical, vaginal (female), and internal pudendal arteries.',
    function:
      'Conducts urine out of the body during micturition (and semen during ejaculation in males) while maintaining continence via internal and external sphincters.',
    clinical:
      'The short female urethra (~4 cm) and proximity to the perineum predispose women to ascending urinary tract infections. In males, pelvic fractures shear the membranous urethra (superior to the perineal membrane), whereas straddle injuries crush the bulbar spongy urethra.',
  },
  'kidney capsule': {
    summary:
      'Tough, glistening layer of dense irregular fibrous connective tissue tightly enveloping the outer surface of the renal parenchyma.',
    attachments:
      'Strips easily from a healthy renal cortex; turns inward at the renal hilum to line the walls of the renal sinus and is surrounded externally by perirenal fat and Gerota fascia.',
    innervation: 'Visceral pain afferents (T10-L1) via the renal plexus that are exquisitely sensitive to acute stretch.',
    bloodSupply: 'Capsular perforating branches of the renal, adrenal, and gonadal arteries.',
    function:
      'Protects the delicate renal cortex from mechanical trauma, maintains parenchymal shape, and provides a barrier against spread of local perirenal infection.',
    clinical:
      'Acute parenchymal swelling (pyelonephritis, renal vein thrombosis, acute hydronephrosis) stretches the rigid fibrous capsule, producing flank pain and costovertebral angle (CVA) tenderness. Subcapsular hematomas can compress the cortex and trigger secondary renin-mediated hypertension (Page kidney).',
  },
  'hilum of kidney': {
    summary:
      'Vertical medial cleft on the concave border of each kidney (at approximately L1, transpyloric plane) serving as the neurovascular and urinary gateway into the renal sinus.',
    attachments:
      'Major structures arranged consistently from anterior to posterior: Renal Vein, Renal Artery, Renal Pelvis (mnemonic: VAP).',
    innervation: 'Renal autonomic plexus entering along the renal artery.',
    bloodSupply: 'Main renal artery entering and main renal vein exiting (left renal vein crosses anterior to the aorta beneath the SMA).',
    function:
      'Transmits the renal vessels, lymphatics, autonomic nerves, and emerging renal pelvis/ureter.',
    clinical:
      'The left renal hilum lies slightly higher than the right (displaced inferiorly by the liver). Entrapment of the left renal vein between the SMA and abdominal aorta causes nutcracker syndrome (hematuria, left flank pain, left varicocele).',
  },
  'renal cortex': {
    summary:
      'Outer reddish-brown granular zone of renal parenchyma extending beneath the fibrous capsule and dipping inward between medullary pyramids as renal columns.',
    attachments:
      'Houses all renal corpuscles (glomeruli and Bowman capsules), proximal and distal convoluted tubules, and cortical collecting ducts.',
    bloodSupply: 'Receives ~90% of total renal blood flow via arcuate, cortical radiate (interlobular) arteries, and afferent/efferent glomerular arterioles.',
    function:
      'Performs glomerular filtration (~180 L/day), bulk solute/water reabsorption in proximal tubules, erythropoietin production (peritubular fibroblasts), and renin secretion (juxtaglomerular apparatus).',
    clinical:
      'Cortical thinning and loss of corticomedullary differentiation on renal ultrasound are classic hallmarks of chronic kidney disease (CKD).',
  },
  'renal column': {
    summary:
      'Inward extensions of cortical renal tissue (columns of Bertin) projecting between adjacent medullary pyramids toward the renal sinus.',
    attachments:
      'Separate the 8 to 18 renal pyramids and provide connective-tissue corridors transmitting interlobar arteries and veins between the renal sinus and corticomedullary junction.',
    bloodSupply: 'Interlobar arteries ascending directly through the columns before branching into arcuate arteries.',
    function:
      'Anchors the renal cortex to the deeper medulla and carries major intrarenal blood vessels safely between the pyramids.',
    clinical:
      'A prominent hypertrophied column of Bertin is a benign anatomic variant that can protrude into the renal sinus and mimic a solid renal mass (pseudotumor) on ultrasound or CT.',
  },
  'renal pyramid': {
    summary:
      'Cone-shaped striated compartments of the renal medulla (typically 8 to 18 per kidney) whose broad bases face the cortex and whose apices taper into renal papillae.',
    attachments:
      'Separated laterally by renal columns and capped apically by minor calyces; composed of loops of Henle, vasa recta, and medullary collecting ducts.',
    bloodSupply: 'Relatively low-flow vasa recta descending from juxtamedullary efferent arterioles (rendering the inner medulla physiologically hypoxic).',
    function:
      'Establishes the steep corticomedullary osmotic gradient (countercurrent multiplier) required for ADH-regulated urine concentration.',
    clinical:
      'Because the medullary pyramids operate at low oxygen tension, ischemia or nephrotoxins (NSAIDs, sickle cell trait, diabetes, pyelonephritis) preferentially injure their tips, causing renal papillary necrosis.',
  },
  'renal papilla': {
    summary:
      'Blunt conical apex of each renal pyramid protruding into a cup-shaped minor calyx, perforated by 10 to 25 papillary collecting ducts (ducts of Bellini) at the area cribrosa.',
    attachments:
      'Each papilla sits nested inside a minor calyx of the pelvicalyceal collecting system.',
    bloodSupply: 'Terminal hairpin loops of the vasa recta (watershed zone most vulnerable to hypoxia).',
    function:
      'Delivers concentrated final urine from the medullary collecting ducts into the minor calyces.',
    clinical:
      'Renal papillary necrosis (NSAID abuse, diabetes, sickle cell disease, acute pyelonephritis) causes sloughing of necrotic papillae into the collecting system, presenting with gross hematuria, flank colic, and "ring shadows" on urography.',
  },
  'minor calyx': {
    summary:
      'Cup-shaped fibromuscular funnel (7 to 14 per kidney) tightly embracing the apex of one to three renal papillae to collect emerging urine.',
    attachments:
      'Lined by waterproof urothelium (transitional epithelium) and smooth muscle; two to three minor calyces converge to form each major calyx.',
    innervation: 'Renal autonomic plexus; pacemaker cells in the calyceal fornix initiate peristaltic waves.',
    bloodSupply: 'Segmental and interlobar renal arterial branches.',
    function:
      'Collects final urine dripping from the renal papillae and initiates rhythmic peristalsis toward the major calyces.',
    clinical:
      'Blunting (clubbing) of the normally sharp cup-shaped minor calyceal fornices on imaging is an early radiologic sign of hydronephrosis or chronic reflux nephropathy.',
  },
  'major calyx': {
    summary:
      'Two to three broad collecting channels (superior, middle, and inferior) formed by the confluence of minor calyces within the renal sinus.',
    attachments:
      'Merge medially to form the funnel-shaped renal pelvis.',
    innervation: 'Renal autonomic plexus.',
    bloodSupply: 'Segmental branches of the renal artery.',
    function:
      'Channels urine from regional groups of minor calyces into the renal pelvis.',
    clinical:
      'Struvite (magnesium ammonium phosphate) stones caused by urease-producing bacteria (Proteus, Klebsiella) frequently grow to cast the entire renal pelvis and major/minor calyces ("staghorn calculus").',
  },
  'renal pelvis': {
    summary:
      'Funnel-shaped dilated proximal expansion of the upper urinary tract within the renal sinus formed by the union of the major calyces.',
    attachments:
      'Occupies the most posterior position at the renal hilum (posterior to the renal vein and artery) and narrows inferiorly into the ureter at the ureteropelvic junction (UPJ).',
    innervation: 'Renal plexus (T10-L1 visceral stretch afferents).',
    bloodSupply: 'Renal artery branches.',
    function:
      'Collects urine from all major calyces and funnels it into the ureter via coordinated smooth-muscle peristalsis.',
    clinical:
      'The ureteropelvic junction (UPJ) is the first natural anatomical constriction where kidney stones lodge and the most common site of congenital urinary tract obstruction causing hydronephrosis.',
  },
  'trigone of urinary bladder': {
    summary:
      'Smooth triangular region on the internal posteroinferior wall (base) of the urinary bladder bounded superiorly by the two ureteral orifices and inferiorly by the internal urethral orifice.',
    attachments:
      'Derived embryologically from mesoderm (incorporated mesonephric ducts), unlike the endoderm-derived rest of the bladder; its mucosa is firmly adherent to underlying smooth muscle and never forms rugae.',
    innervation: 'Hypogastric sympathetic (T11-L2) and pelvic splanchnic parasympathetic (S2-S4) plexuses.',
    bloodSupply: 'Inferior vesical (or vaginal) arteries.',
    function:
      'Provides a fixed, non-distensible funnel that directs urine smoothly toward the bladder neck and prevents ureteral kinking during bladder filling.',
    clinical:
      'Cystoscopists use the interureteric ridge along the superior border of the trigone to locate both ureteral orifices quickly. Trigonitis causes urinary urgency and frequency.',
  },
  'ureteral orifice': {
    summary:
      'Paired slit-like openings at the superolateral corners of the bladder trigone where the distal ureters enter the urinary bladder obliquely through the detrusor wall.',
    attachments:
      'Connected transversely by the interureteric ridge; intramural tunnel runs obliquely (~1.5-2 cm) through the detrusor muscle.',
    function:
      'Acts as a passive flap-valve: rising intravesical pressure during bladder filling and voiding compresses the oblique intramural ureter to prevent retrograde reflux.',
    clinical:
      'An abnormally short intramural tunnel causes primary vesicoureteral reflux (VUR) in children, predisposing to recurrent pyelonephritis and renal scarring. The ureterovesical junction (UVJ) is the narrowest site in the ureter and the most common site of kidney stone impaction.',
  },
  'urinary bladder neck': {
    summary:
      'Inferior funnel-shaped convergence of the bladder base surrounding the internal urethral orifice and resting on the prostate (male) or pelvic floor fascia (female).',
    attachments:
      'Surrounded by circular smooth muscle forming the internal urethral sphincter (prominent in males) and anchored by puboprostatic or pubovesical ligaments.',
    innervation: 'Sympathetic alpha-1 adrenergic fibers (T11-L2) contract the bladder neck; parasympathetic fibers (S2-S4) relax it during voiding.',
    bloodSupply: 'Inferior vesical and vaginal arteries.',
    function:
      'Maintains involuntary resting continence and closes tightly during male ejaculation to prevent retrograde flow of semen into the bladder.',
    clinical:
      'Alpha-1 antagonists (tamsulosin) relax bladder neck and prostatic smooth muscle to relieve BPH obstruction; disruption of bladder neck sympathetic tone causes retrograde ejaculation.',
  },
  'urinary bladder dome': {
    summary:
      'Superior mobile roof (apex and superior wall) of the urinary bladder covered by parietal peritoneum and tethered anteriorly to the umbilicus by the median umbilical ligament (urachus).',
    attachments:
      'Rises above the pubic symphysis into the anterior abdominal wall as urine accumulates; composed of distensible detrusor smooth muscle lined by folded urothelium.',
    innervation: 'Pelvic splanchnic parasympathetic nerves (S2-S4) drive detrusor contraction; sympathetic beta-3 receptors mediate detrusor relaxation during filling.',
    bloodSupply: 'Superior vesical arteries (from patent proximal umbilical arteries).',
    function:
      'Expands compliantly at low pressure to store 300-500 mL of urine and contracts concentrically to empty the bladder.',
    clinical:
      'Blunt abdominal trauma to a distended bladder preferentially ruptures the peritonealized dome (intraperitoneal bladder rupture), leaking urine into the peritoneal cavity and requiring surgical repair. Persistent urachal remnants at the dome can cause urachal cysts or adenocarcinoma.',
  },

  // -- Lymphatic System ------------------------------------------------------
  'hilum of spleen': {
    summary:
      'Long medial fissure on the visceral surface of the spleen between the gastric and renal impressions where the splenic neurovascular pedicle enters and exits.',
    attachments:
      'Anchored by the splenorenal and gastrosplenic ligaments; lies in immediate contact with the tip of the tail of the pancreas.',
    innervation: 'Splenic autonomic plexus (celiac plexus).',
    bloodSupply: 'Terminal segmental branches of the tortuous splenic artery and tributaries of the splenic vein.',
    function:
      'Conducts arterial inflow, portal venous drainage, and efferent lymphatics for the splenic parenchyma.',
    clinical:
      'Because the tail of the pancreas abuts the splenic hilum inside the splenorenal ligament, surgeons must carefully separate it during splenectomy to avoid pancreatic tail injury and pancreatic fistula.',
  },
  'afferent lymphatic vessel': {
    summary:
      'Valved thin-walled lymphatic channels piercing the convex outer surface of a lymph node capsule to deliver peripheral interstitial lymph into the subcapsular sinus.',
    attachments:
      'Multiple afferent vessels enter along the convex periphery of each node, equipped with one-way bicuspid valves directing flow inward.',
    function:
      'Transports tissue fluid, soluble antigens, and antigen-presenting dendritic cells from peripheral tissues into the lymph node cortex for immune surveillance.',
    clinical:
      'Tumor cells and pathogens travel via afferent lymphatics to lodge first in the subcapsular sinus of the sentinel draining lymph node.',
  },
  'efferent lymphatic vessel': {
    summary:
      'Single or paired valved lymphatic channel exiting the indented hilum of a lymph node to carry filtered, lymphocyte-enriched lymph toward downstream nodes and the thoracic or right lymphatic duct.',
    attachments:
      'Emerges from the medullary sinuses at the lymph node hilum alongside the hilar artery and vein.',
    function:
      'Returns filtered lymph, secreted antibodies, and recirculating naive/activated lymphocytes back toward the systemic venous circulation.',
    clinical:
      'Because each node has many afferent vessels but only one or two efferent vessels, lymph flow slows inside the node, maximizing time for macrophages and lymphocytes to screen antigens.',
  },
  'capsule of lymph node': {
    summary:
      'Dense irregular fibrous connective-tissue shell enveloping the lymph node and sending internal fibrous trabeculae into the parenchyma.',
    attachments:
      'Pierced peripherally by afferent lymphatic vessels and indented medially at the hilum; directly overlies the subcapsular (marginal) sinus.',
    function:
      'Provides mechanical containment, structural scaffolding via trabeculae, and channels incoming lymph into the subcapsular sinus.',
    clinical:
      'Rapid lymphoid hyperplasia (infection) stretches the capsule causing tender lymphadenopathy, whereas painless, firm, matted nodes with extracapsular extension raise suspicion for lymphoma or metastatic carcinoma.',
  },
  'follicles of lymph node': {
    summary:
      'Spherical B-cell lymphoid aggregates occupying the outer cortex of a lymph node, existing as dormant primary follicles or antigen-activated secondary follicles with pale germinal centers.',
    attachments:
      'Situated immediately beneath the subcapsular sinus within the superficial cortex, supported by follicular dendritic cells.',
    function:
      'Site of B-cell proliferation, somatic hypermutation, affinity maturation, and immunoglobulin class switching into memory B cells and plasma cells.',
    clinical:
      'Follicular hyperplasia occurs in rheumatoid arthritis and early HIV; clonal t(14;18) BCL-2 overexpression drives follicular lymphoma, preventing normal germinal center B-cell apoptosis.',
  },
  'paracortex of lymph node': {
    summary:
      'Deep cortical zone of a lymph node situated between the superficial B-cell follicles and the central medulla, densely populated by T lymphocytes and interdigitating dendritic cells.',
    attachments:
      'Houses specialized cuboidal high endothelial venules (HEVs) through which circulating blood lymphocytes home into the node.',
    function:
      'Primary site of T-cell antigen presentation, activation, and clonal expansion in response to viral or intracellular antigens.',
    clinical:
      'Markedly underdeveloped in DiGeorge syndrome (22q11.2 deletion, thymic aplasia) due to congenital T-cell deficiency; expands prominently during acute viral infections (e.g., infectious mononucleosis).',
  },
  'medulla of lymph node': {
    summary:
      'Innermost hilar region of a lymph node organized into cellular medullary cords (rich in antibody-secreting plasma cells and B cells) alternating with wide macrophage-lined medullary sinuses.',
    attachments:
      'Converges toward the lymph node hilum where medullary sinuses empty into the efferent lymphatic vessel.',
    function:
      'Filters residual particulates via medullary macrophages and secretes newly synthesized antibodies directly into efferent lymph.',
    clinical:
      'Sinus histiocytosis (expansion of macrophages in medullary sinuses) is a common reactive finding in lymph nodes draining malignant tumors.',
  },
  'blood vasculature of lymph node': {
    summary:
      'Hilar arteriovenous microcirculation supplying the lymph node parenchyma and forming specialized postcapillary high endothelial venules (HEVs) in the paracortex.',
    attachments:
      'Artery enters and vein exits exclusively at the lymph node hilum; capillary arcades supply the cortical follicles before draining into paracortical HEVs.',
    function:
      'Delivers oxygen/nutrients and enables continuous blood-borne lymphocyte recruitment via L-selectin/PNAd homing receptors on HEVs.',
    clinical:
      'Color Doppler ultrasound of reactive lymph nodes shows preserved central hilar blood flow, whereas metastatic nodes often display disrupted or peripheral cortical neovascularity.',
  },

  // -- Cardiac & Brain Ventricles --------------------------------------------
  'interventricular septum': {
    summary:
      'Thick oblique fibromuscular wall separating the left and right ventricles, composed of a small superior thin membranous part and a thick inferior muscular part.',
    attachments:
      'Bulges into the right ventricle under higher left ventricular pressure; carries the AV bundle (of His) along the inferior rim of the membranous septum before splitting into right and left bundle branches.',
    bloodSupply: 'Anterior two-thirds supplied by septal perforators of the LAD; posterior one-third supplied by septal branches of the PDA (typically RCA).',
    function:
      'Separates systemic oxygenated blood from pulmonary deoxygenated blood, contributes to left ventricular systolic contraction, and conducts electrical impulses down the bundle branches.',
    clinical:
      'Ventricular septal defect (VSD, most often membranous) is the most common congenital heart anomaly. Post-MI septal rupture causes an acute harsh holosystolic murmur and sudden left-to-right shunt with cardiogenic shock.',
  },
  'papillary muscle': {
    summary:
      'Conical muscular projections extending from the ventricular walls (two in the LV: anterolateral and posteromedial; three in the RV: anterior, posterior, and septal) that anchor the chordae tendineae.',
    attachments:
      'Base continuous with ventricular myocardium; apices give rise to fibrous chordae tendineae inserting onto the free margins of the mitral (LV) or tricuspid (RV) valve leaflets.',
    bloodSupply: 'LV anterolateral muscle has dual supply (LAD + LCx); LV posteromedial muscle has single supply (PDA only).',
    function:
      'Contracts slightly ahead of ventricular systole to tense the chordae tendineae and prevent AV valve leaflets from prolapsing into the atria.',
    clinical:
      'Because the posteromedial papillary muscle depends solely on the PDA, inferior wall MI can cause ischemic rupture 2-7 days post-infarction, producing acute severe mitral regurgitation and flash pulmonary edema.',
  },
  'ventricular myocardium': {
    summary:
      'Thick striated cardiac muscle wall of the ventricles organized in helical layers between the inner endocardium and outer epicardium.',
    bloodSupply: 'Right and left coronary arteries perfusing predominantly during ventricular diastole.',
    function:
      'Generates synchronized contractile force to eject blood into the pulmonary (RV) and systemic (LV) circulations.',
    clinical:
      'Chronic pressure overload (hypertension, aortic stenosis) induces concentric LV hypertrophy, raising myocardial oxygen demand and predisposing to subendocardial ischemia.',
  },
  'lateral ventricle': {
    summary:
      'Paired largest C-shaped CSF-filled cavities within the cerebral hemispheres, each comprising a frontal horn, body, atrium (trigone), occipital horn, and temporal horn.',
    attachments:
      'Separated medially by the septum pellucidum, bounded laterally by the caudate nucleus, and communicating with the third ventricle via the interventricular foramen (of Monro).',
    bloodSupply: 'Choroid plexus supplied by anterior choroidal (ICA) and posterior choroidal (PCA) arteries.',
    function:
      'Produces and circulates cerebrospinal fluid (CSF) via its choroid plexus to cushion and maintain homeostasis of the brain.',
    clinical:
      'Symmetric enlargement of the lateral ventricles occurs in hydrocephalus (obstructive or normal pressure hydrocephalus) or passively with cortical atrophy (hydrocephalus ex vacuo).',
  },
  'third ventricle': {
    summary:
      'Narrow slit-like midline CSF cavity of the diencephalon flanked laterally by the right and left thalami and hypothalami.',
    attachments:
      'Communicates superiorly with the lateral ventricles via the foramina of Monro and inferiorly with the fourth ventricle via the cerebral aqueduct (of Sylvius); crossed centrally by the interthalamic adhesion.',
    bloodSupply: 'Choroid plexus in its roof supplied by medial posterior choroidal arteries.',
    function:
      'Channels CSF from the lateral ventricles into the midbrain cerebral aqueduct and houses circumventricular organs along its walls.',
    clinical:
      'A colloid cyst at the anterior roof of the third ventricle can ball-valve the foramina of Monro, causing positional severe headaches and sudden obstructive hydrocephalus.',
  },
  'fourth ventricle': {
    summary:
      'Tent-shaped midline CSF cavity located in the hindbrain between the pons and upper medulla anteriorly (rhomboid fossa) and the cerebellum posteriorly.',
    attachments:
      'Receives CSF from the cerebral aqueduct superiorly and drains into the subarachnoid space via one median aperture (foramen of Magendie) and two lateral apertures (foramina of Luschka).',
    bloodSupply: 'Choroid plexus supplied by the posterior inferior cerebellar artery (PICA).',
    function:
      'Distributes CSF from the ventricular system into the subarachnoid cisterns and central spinal canal.',
    clinical:
      'Posterior fossa tumors in children (medulloblastoma, ependymoma) fill the fourth ventricle, causing early obstructive hydrocephalus, papilledema, and truncal ataxia. Area postrema on its inferior floor is the chemoreceptor trigger zone for vomiting.',
  },
  'interventricular foramen': {
    summary:
      'Paired short channels (foramina of Monro) connecting the right and left lateral ventricles to the anterosuperior third ventricle.',
    attachments:
      'Bounded anteriorly by the column of the fornix and posteriorly by the anterior tubercle of the thalamus.',
    function:
      'Provides the sole conduit for CSF drainage from each lateral ventricle into the third ventricle.',
    clinical:
      'Obstruction of a foramen of Monro (by a colloid cyst or intraventricular tumor) causes acute unilateral or bilateral lateral ventricular hydrocephalus.',
  },

  // -- Sensory / Eye & Orbit -------------------------------------------------
  cornea: {
    summary:
      'Transparent, avascular, dome-shaped anterior sixth of the outer fibrous tunic of the eye composed of five layers (epithelium, Bowman layer, stroma, Descemet membrane, endothelium).',
    attachments:
      'Continuous peripherally with the opaque white sclera at the corneoscleral junction (limbus).',
    innervation: 'Nasociliary nerve (ophthalmic division of trigeminal nerve, CN V1) provides dense sensory innervation (afferent limb of the corneal blink reflex).',
    bloodSupply: 'Avascular (nourished by tear film oxygen anteriorly and aqueous humor posteriorly); lack of vessels grants immune privilege for corneal transplants.',
    function:
      'Provides ~70% of the total refractive power of the eye (~43 diopters) to focus incoming light onto the retina.',
    clinical:
      'Corneal abrasion causes severe photophobia and pain (stained with fluorescein). Herpes simplex keratitis produces a classic branching dendritic ulcer; Kayser-Fleischer rings (copper deposition in Descemet membrane) signify Wilson disease.',
  },
  sclera: {
    summary:
      'Tough, opaque white posterior five-sixths of the outer fibrous coat of the eyeball made of densely interwoven collagen fibers.',
    attachments:
      'Receives the insertions of all six extraocular muscles, merges anteriorly with the cornea at the limbus, and is pierced posteriorly by the optic nerve at the lamina cribrosa.',
    innervation: 'Short and long posterior ciliary nerves (CN V1).',
    bloodSupply: 'Relatively avascular; nourished superficially by the episcleral vascular plexus and deeply by the choroid.',
    function:
      'Maintains globe rigidity against intraocular pressure, protects intraocular contents, and provides firm mechanical attachment for extraocular muscles.',
    clinical:
      'Thinning of the sclera reveals the underlying blue choroid in osteogenesis imperfecta ("blue sclerae"). Deep, boring ocular pain with violaceous redness that does not blanch with phenylephrine distinguishes scleritis from benign episcleritis.',
  },
  'corneoscleral junction': {
    summary:
      'Circular transitional zone (corneal limbus) where the transparent cornea merges into the opaque sclera and bulbar conjunctiva.',
    attachments:
      'Overlies the iridocorneal drainage angle (trabecular meshwork and Schlemm canal) internally and houses corneal epithelial stem cells in the palisades of Vogt.',
    bloodSupply: 'Limbal arterial arcades from anterior ciliary arteries.',
    function:
      'Continuously regenerates the corneal epithelium via limbal stem cells and marks the external landmark of the anterior chamber drainage angle.',
    clinical:
      'Surgical entry site for cataract extraction and glaucoma filtration procedures; chemical alkali burns that destroy limbal stem cells cause permanent corneal conjunctivalization and opacity.',
  },
  choroid: {
    summary:
      'Highly vascular, dark brown pigmented posterior layer of the middle uveal tunic sandwiched between the sclera externally and the retinal pigment epithelium internally.',
    attachments:
      'Continuous anteriorly with the ciliary body at the ora serrata; inner Bruch membrane separates its choriocapillaris from the outer retina.',
    bloodSupply: 'Short and long posterior ciliary arteries (from ophthalmic artery); drained by vortex veins.',
    function:
      'Supplies ~85% of ocular blood flow to nourish the metabolically demanding outer retina (photoreceptors) and absorbs stray scattered light to sharpen visual contrast.',
    clinical:
      'Choroidal neovascularization breaching Bruch membrane drives wet (exudative) age-related macular degeneration (AMD). The choroid is also the most common intraocular site for uveal melanoma and metastatic carcinoma.',
  },
  iris: {
    summary:
      'Pigmented contractile muscular diaphragm of the anterior uvea suspended between the cornea and lens, separating the anterior and posterior chambers.',
    attachments:
      'Root attaches peripherally to the anterior ciliary body; central circular aperture forms the pupil; contains sphincter pupillae (circular) and dilator pupillae (radial) smooth muscles.',
    innervation: 'Sphincter pupillae: parasympathetic CN III (Edinger-Westphal via ciliary ganglion, miosis); dilator pupillae: sympathetic superior cervical ganglion (mydriasis).',
    bloodSupply: 'Major arterial circle of the iris (long posterior and anterior ciliary arteries).',
    function:
      'Regulates retinal illumination and depth of field by adjusting pupil diameter in response to light and accommodation.',
    clinical:
      'Unilateral blown (dilated, unreactive) pupil signals CN III compression (uncal herniation or PCom aneurysm); sympathetic disruption causes Horner syndrome (miosis, ptosis, anhidrosis).',
  },
  pupil: {
    summary:
      'Central adjustable circular aperture in the iris through which light passes from the anterior chamber to the crystalline lens and retina.',
    innervation: 'Controlled reflexively by CN II (afferent) and CN III parasympathetic / sympathetic pathways (efferent).',
    function:
      'Modulates light entry into the eye, minimizes spherical optical aberrations, and constricts during near focus (accommodation triad: convergence, miosis, lens thickening).',
    clinical:
      'A relative afferent pupillary defect (Marcus Gunn pupil) on the swinging flashlight test indicates ipsilateral optic nerve or severe retinal disease. Argyll Robertson pupils (accommodate but do not react to light) are classic for neurosyphilis.',
  },
  lens: {
    summary:
      'Transparent, avascular, biconvex crystalline structure suspended behind the iris and in front of the vitreous body by zonular fibers.',
    attachments:
      'Encased in an elastic basement membrane capsule anchored circumferentially to the ciliary processes by the suspensory ligament (zonules of Zinn).',
    bloodSupply: 'Completely avascular; nourished entirely by diffusion from the aqueous humor.',
    function:
      'Provides adjustable fine refractive power (~15-20 diopters) via accommodation, becoming more spherical for near vision when the ciliary muscle contracts and zonules relax.',
    clinical:
      'Opacification of lens fibers causes cataracts (painless progressive glare and blurred vision); age-related loss of lens elasticity causes presbyopia. Upward-and-outward lens subluxation (ectopia lentis) is classic in Marfan syndrome (fibrillin-1 mutation).',
  },
  'suspensory ligament of lens': {
    summary:
      'Radial ring of inelastic fibrillin-rich microfibrils (zonular fibers or zonules of Zinn) stretching from the ciliary processes to the equatorial lens capsule.',
    attachments:
      'Anchors the crystalline lens centrally within the visual axis to the ciliary body.',
    function:
      'Transmits ciliary muscle tension to flatten the lens for distant focus and relaxes when the ciliary muscle contracts so the elastic lens rounds up for near focus.',
    clinical:
      'Fibrillin-1 defects in Marfan syndrome weaken the zonular fibers, causing superotemporal lens dislocation; homocystinuria classically causes inferonasal lens dislocation.',
  },
  'ciliary body': {
    summary:
      'Ring-shaped thickened middle segment of the uveal tract uniting the iris root anteriorly with the choroid posteriorly at the ora serrata.',
    attachments:
      'Comprises an anterior folded pars plicata (bearing ciliary processes) and a smooth posterior pars plana, housing the ciliary smooth muscle internally.',
    innervation: 'Parasympathetic fibers of CN III (via ciliary ganglion) stimulate accommodation; sympathetic beta-2 tone modulates aqueous humor production.',
    bloodSupply: 'Long posterior ciliary and anterior ciliary arteries.',
    function:
      'Produces aqueous humor (ciliary epithelium) to maintain intraocular pressure and drives lens accommodation (ciliary muscle).',
    clinical:
      'Beta-blockers (timolol) and carbonic anhydrase inhibitors reduce aqueous humor secretion by the ciliary epithelium to treat glaucoma. The avascular pars plana is the standard surgical entry port for vitrectomy and intravitreal injections.',
  },
  'ciliary muscle': {
    summary:
      'Ring of longitudinal, radial, and circular smooth muscle fibers forming the bulk of the ciliary body.',
    attachments:
      'Attaches anteriorly to the scleral spur and trabecular meshwork and posteriorly to the choroid.',
    innervation: 'Parasympathetic postganglionic fibers from the ciliary ganglion (CN III, muscarinic M3 receptors).',
    bloodSupply: 'Major arterial circle of the iris.',
    function:
      'Contraction pulls the ciliary ring anteriorly and inward, slackening the zonular fibers so the lens thickens for near accommodation, while also pulling open the trabecular meshwork to facilitate aqueous outflow.',
    clinical:
      'Antimuscarinic drops (atropine, tropicamide) paralyze the ciliary muscle (cycloplegia) for refraction exams; muscarinic agonists (pilocarpine) contract it to open the trabecular meshwork in glaucoma.',
  },
  'ciliary processes': {
    summary:
      'Approximately 70 radially arranged vascular epithelial ridges projecting inward from the anterior ciliary body (pars plicata) into the posterior chamber.',
    attachments:
      'Covered by a dual-layered secretory epithelium (inner non-pigmented, outer pigmented) and serve as the anchor points for the zonular fibers of the lens.',
    bloodSupply: 'Dense fenestrated capillary cores supplied by the major arterial circle of the iris.',
    function:
      'Actively secrete aqueous humor into the posterior chamber via carbonic anhydrase and Na+/K+-ATPase transport.',
    clinical:
      'Primary pharmacologic target of aqueous-suppressing glaucoma medications (timolol, dorzolamide, brimonidine) and cyclophotocoagulation in refractory glaucoma.',
  },
  'corona ciliaris': {
    summary:
      'Crown-like anterior serrated zone (pars plicata) of the ciliary body composed of the circumferential ring of ~70 ciliary processes.',
    attachments:
      'Extends posteriorly from the root of the iris to the smooth pars plana (orbicularis ciliaris) ahead of the ora serrata.',
    bloodSupply: 'Anterior and long posterior ciliary arteries.',
    function:
      'Provides the maximal epithelial surface area for aqueous humor secretion and circumferential anchoring of the lens zonules.',
    clinical:
      'Inflammation of the ciliary crown (iridocyclitis/anterior uveitis) leaks protein and leukocytes into the aqueous humor, creating slit-lamp "cell and flare" and keratic precipitates.',
  },
  'trabecular meshwork': {
    summary:
      'Spongy, multilayered fenestrated sieve of collagen beams and endothelial cells situated in the iridocorneal angle anterior to the scleral spur.',
    attachments:
      'Bridges the peripheral cornea (Schwalbe line) to the scleral spur and ciliary body, directly overlying the lumen of Schlemm canal.',
    function:
      'Provides the primary pressure-dependent outflow resistance (~80-90% of drainage) filtering aqueous humor from the anterior chamber into Schlemm canal.',
    clinical:
      'Progressive stiffening and debris accumulation in the trabecular meshwork impedes aqueous outflow, causing primary open-angle glaucoma (painless peripheral visual field loss and optic disc cupping).',
  },
  'schlemm canal': {
    summary:
      'Endothelium-lined circumferential venous-like drainage channel (scleral venous sinus) embedded in the deep corneoscleral limbus directly external to the trabecular meshwork.',
    attachments:
      'Drains outward via 25 to 35 collector channels into the episcleral venous plexus.',
    function:
      'Collects filtered aqueous humor from the trabecular meshwork and returns it continuously into the systemic venous circulation to stabilize intraocular pressure (10-21 mmHg).',
    clinical:
      'Elevated episcleral venous pressure or trabecular blockage impedes flow into Schlemm canal, raising intraocular pressure; minimally invasive glaucoma surgeries (MIGS) stent directly into Schlemm canal to restore outflow.',
  },
  'aqueous humor': {
    summary:
      'Clear, low-protein isotonic fluid secreted by the ciliary processes into the posterior chamber, flowing through the pupil into the anterior chamber and draining via the trabecular meshwork.',
    function:
      'Maintains normal intraocular pressure (~10-21 mmHg) to preserve globe shape and nourishes the avascular cornea and crystalline lens.',
    clinical:
      'Impaired outflow (open-angle) or pupillary block preventing anterior chamber flow (acute angle-closure glaucoma) spikes intraocular pressure, presenting in acute closure with severe eye pain, halos around lights, fixed mid-dilated pupil, and a rock-hard globe.',
  },
  'anterior chamber': {
    summary:
      'Aqueous-humor-filled space in the anterior segment of the eye bounded anteriorly by the corneal endothelium and posteriorly by the anterior iris surface and central pupil.',
    attachments:
      'Meets peripherally at the iridocorneal angle housing the trabecular meshwork and Schlemm canal.',
    function:
      'Transmits light optically without distortion and circulates aqueous humor from the pupil to the trabecular drainage angle.',
    clinical:
      'Blood layered in the anterior chamber after blunt trauma is a hyphema; layered pus from severe uveitis or endophthalmitis is a hypopyon. Shallow anterior chamber depth predisposes to acute angle-closure glaucoma.',
  },
  'posterior chamber': {
    summary:
      'Narrow annular aqueous-filled space bounded anteriorly by the posterior pigmented iris and posteriorly by the crystalline lens, zonular fibers, and ciliary processes.',
    function:
      'Receives freshly secreted aqueous humor from the ciliary processes and channels it anteriorly through the pupil into the anterior chamber.',
    clinical:
      'Contact between the iris margin and anterior lens capsule causes pupillary block, trapping aqueous humor in the posterior chamber and bowing the iris forward to close the drainage angle.',
  },
  'vitreous humor': {
    summary:
      'Clear, avascular, gelatinous extracellular matrix (99% water, type II collagen, hyaluronic acid) filling the posterior four-fifths of the eyeball behind the lens.',
    attachments:
      'Firmly anchored anteriorly at the vitreous base near the ora serrata and posteriorly around the optic disc margin and macula.',
    function:
      'Maintains posterior globe volume, transmits light cleanly to the retina, and presses the neurosensory retina gently against the retinal pigment epithelium.',
    clinical:
      'Age-related liquefaction causes posterior vitreous detachment (sudden floaters and flashes); firm vitreoretinal traction during detachment can tear the retina and precipitate retinal detachment.',
  },
  retina: {
    summary:
      'Multilayered light-sensitive neural lining of the inner posterior eyeball extending from the optic disc to the ora serrata, containing rod and cone photoreceptors, bipolar cells, and ganglion cells.',
    attachments:
      'Consists of an outer retinal pigment epithelium (RPE) adherent to Bruch membrane and an inner neurosensory retina; optic ganglion cell axons converge at the optic disc to form CN II.',
    bloodSupply: 'Dual supply: central retinal artery (ophthalmic artery) supplies inner two-thirds; choroidal choriocapillaris supplies outer third (photoreceptors).',
    function:
      'Transduces photons into graded electrical potentials and action potentials for visual perception, color discrimination, and circadian entrainment.',
    clinical:
      'Central retinal artery occlusion causes sudden painless monocular vision loss with a pale retina and cherry-red macula. Separation of the neurosensory retina from the RPE (retinal detachment) presents as a painless dark curtain descending across vision.',
  },
  'macula lutea': {
    summary:
      'Yellowish xanthophyll-pigmented oval zone (~5.5 mm diameter) in the posterior pole of the retina located ~3-4 mm temporal to the optic disc.',
    bloodSupply: 'Inner layers by macular branches of the central retinal artery; central fovea relies exclusively on the underlying choriocapillaris.',
    function:
      'Rich in densely packed cone photoreceptors providing high-acuity central vision and fine color discrimination.',
    clinical:
      'Age-related macular degeneration (AMD; drusen in dry AMD, choroidal neovascularization in wet AMD) destroys central vision (metamorphopsia on Amsler grid) while sparing peripheral vision.',
  },
  fovea: {
    summary:
      'Small central pit (~1.5 mm, fovea centralis) within the macula lutea where inner retinal layers are displaced laterally so light strikes densely packed cone photoreceptors directly.',
    bloodSupply: 'Foveal avascular zone (central ~0.5 mm) contains no retinal capillaries and depends completely on the underlying choroidal choriocapillaris.',
    function:
      'Provides the sharpest visual acuity (~20/20 vision) via 1:1 cone-to-bipolar-to-ganglion cell wiring.',
    clinical:
      'In central retinal artery occlusion, the thin fovea remains perfused by the intact choroid underneath, producing the classic "cherry-red spot" surrounded by ischemic pale retina.',
  },
  'optic disc': {
    summary:
      'Circular nasal landmark (~1.5 mm, optic papilla) on the posterior retina where ~1.2 million retinal ganglion cell axons converge to exit the globe through the lamina cribrosa as the optic nerve (CN II).',
    attachments:
      'Completely devoid of rods and cones (creating the physiologic blind spot ~15 degrees temporal to fixation) and pierced centrally by the central retinal artery and vein.',
    bloodSupply: 'Circle of Zinn-Haller (short posterior ciliary arteries).',
    function:
      'Collects all retinal visual output into the optic nerve and conducts the central retinal vessels into the eye.',
    clinical:
      'Bilateral optic disc margin blurring and elevation (papilledema) indicates raised intracranial pressure transmitted along the optic nerve subarachnoid space. Enlarged cup-to-disc ratio (>0.6) signals glaucomatous optic neuropathy.',
  },
  'ora serrata': {
    summary:
      'Scalloped anterior termination of the light-sensitive neurosensory retina where it transitions abruptly into the non-visual pigmented epithelium of the ciliary body.',
    attachments:
      'Lies ~6-8 mm posterior to the corneal limbus and marks the posterior border of the firm vitreous base attachment.',
    bloodSupply: 'Peripheral watershed zone between the retinal and anterior ciliary circulations.',
    function:
      'Forms the anatomical junction between the optical sensory retina and the anterior uveal ciliary epithelium.',
    clinical:
      'Because the vitreous base adheres tightly near the ora serrata, blunt ocular trauma can cause retinal dialysis (tearing at the ora serrata) leading to retinal detachment.',
  },
  conjunctiva: {
    summary:
      'Thin, translucent vascular mucous membrane lining the inner surface of the eyelids (palpebral conjunctiva), folding at the fornices, and covering the anterior sclera (bulbar conjunctiva) up to the corneal limbus.',
    innervation: 'Ophthalmic (V1) and maxillary (V2) divisions of the trigeminal nerve.',
    bloodSupply: 'Palpebral arcades and anterior ciliary arteries.',
    function:
      'Secretes mucin (goblet cells) to stabilize the tear film, lubricates blinking, and provides mucosal immune defense (CALT) for the ocular surface.',
    clinical:
      'Conjunctivitis (viral, bacterial, allergic) produces superficial injection that blanches with topical phenylephrine, sparing the cornea. Subconjunctival hemorrhage causes bright painless scleral redness without vision loss.',
  },
  'common tendinous ring': {
    summary:
      'Fibrous ring (annulus of Zinn) encircling the optic canal and medial portion of the superior orbital fissure at the posterior orbital apex.',
    attachments:
      'Serves as the common posterior origin of all four rectus extraocular muscles (superior, inferior, medial, and lateral rectus); encloses the optic nerve (CN II), ophthalmic artery, CN III, CN VI, and nasociliary nerve (V1).',
    function:
      'Anchors the rectus muscles at the orbital apex to align ocular rotation axes and protects neurovascular structures entering the intraconal orbit.',
    clinical:
      'Orbital apex syndrome (inflammation, tumor, or trauma at the annulus of Zinn) causes combined optic neuropathy (vision loss) plus ophthalmoplegia (CN III, IV, VI) and V1 sensory loss.',
  },
  'lacrimal gland': {
    summary:
      'Almond-shaped tubuloacinar exocrine gland nestled in the superolateral orbital fossa (lacrimal fossa of the frontal bone), divided by the levator palpebrae aponeurosis into orbital and palpebral lobes.',
    innervation: 'Parasympathetic secretomotor fibers from CN VII (greater petrosal nerve -> pterygopalatine ganglion -> zygomatic/lacrimal V1-V2 hitchhiking).',
    bloodSupply: 'Lacrimal artery (branch of ophthalmic artery).',
    function:
      'Secretes the aqueous component of the tear film containing lysozyme and IgA to hydrate, nourish, and protect the cornea.',
    clinical:
      'Autoimmune lymphocytic destruction of lacrimal and salivary glands causes Sjogren syndrome (keratoconjunctivitis sicca). CN VII lesions proximal to the geniculate ganglion impair ipsilateral tearing.',
  },
  'lacrimal canaliculus': {
    summary:
      'Paired short (~8-10 mm) superior and inferior mucosal ducts beginning at the medial eyelid puncta and coursing medially to open into the lacrimal sac.',
    attachments:
      'Surrounded by fibers of the orbicularis oculi (Horner muscle) whose blinking contraction pumps tears medially.',
    function:
      'Drains tears from the medial lacrimal lake into the lacrimal sac.',
    clinical:
      'Medial eyelid lacerations medial to the punctum risk transecting the canaliculus, requiring microsurgical stenting to prevent chronic tearing (epiphora).',
  },
  'lacrimal sac': {
    summary:
      'Membranous blind-ended upper dilatation of the nasolacrimal drainage system seated in the bony lacrimal fossa at the medial orbital margin.',
    attachments:
      'Receives the superior and inferior lacrimal canaliculi laterally and narrows inferiorly into the nasolacrimal duct.',
    bloodSupply: 'Angular artery (terminal branch of facial artery).',
    function:
      'Collects tears pumped from the canaliculi during blinking and directs them downward into the nasolacrimal duct.',
    clinical:
      'Distal nasolacrimal obstruction causes painful swelling and infection of the lacrimal sac (dacryocystitis) below the medial canthal tendon.',
  },
  'nasolacrimal duct': {
    summary:
      'Membranous canal (~18 mm) descending through the bony nasolacrimal canal from the lacrimal sac to open into the inferior nasal meatus beneath the inferior nasal concha.',
    attachments:
      'Terminal opening is guarded by a mucosal fold (valve of Hasner) preventing retrograde nasal air or mucus reflux.',
    function:
      'Drains tears from the lacrimal sac into the nasal cavity.',
    clinical:
      'Delayed canalization of the valve of Hasner causes congenital nasolacrimal duct obstruction in infants (chronic watering and mucoid discharge), usually resolving with lacrimal sac massage.',
  },
  'lacrimal lake': {
    summary:
      'Small triangular medial recess at the inner canthus of the eye (containing the lacrimal caruncle and plica semilunaris) where tears pool after sweeping across the cornea.',
    function:
      'Collects tear film swept medially by blinking so the upper and lower lacrimal puncta can siphon fluid into the canaliculi.',
    clinical:
      'Ectropion (outward turning of the lower eyelid) lifts the lower punctum away from the lacrimal lake, causing persistent overflow tearing (epiphora).',
  },
  'tarsal plate': {
    summary:
      'Dense, curved semilunar plates of fibrous connective tissue (upper ~10 mm tall, lower ~4 mm tall) forming the structural skeleton of the upper and lower eyelids.',
    attachments:
      'Anchored medially and laterally to the orbital rims by the medial and lateral palpebral ligaments; embedded vertically with lipid-secreting Meibomian glands.',
    innervation: 'CN V1 (upper) and CN V2 (lower) sensory; sympathetic Muller muscle inserts on the superior tarsal border.',
    bloodSupply: 'Marginal and peripheral palpebral arterial arcades.',
    function:
      'Gives structural stiffness to the eyelids and houses Meibomian glands whose lipid secretion prevents rapid tear evaporation.',
    clinical:
      'Chronic painless granulomatous obstruction of a Meibomian gland within the tarsal plate forms a chalazion (in contrast to an acutely painful infectious hordeolum/stye).',
  },
  'external ear': {
    summary:
      'Sound-collecting outer portion of the auditory apparatus comprising the elastic-cartilage auricle (pinna) and the external acoustic meatus terminating at the tympanic membrane.',
    innervation: 'Great auricular nerve (C2-C3), auriculotemporal nerve (CN V3), and vagus auricular branch (Arnold nerve, CN X).',
    bloodSupply: 'Posterior auricular and superficial temporal arteries (external carotid).',
    function:
      'Funnels and localizes airborne sound waves toward the tympanic membrane and protects the middle ear via cerumen secretion.',
    clinical:
      'Blunt shear trauma strips perichondrium from auricular cartilage causing an auricular hematoma ("cauliflower ear" if undrained). Otitis externa ("swimmer ear", often Pseudomonas) causes exquisite pain on tragal traction.',
  },
  'choroid plexus': {
    summary:
      'Vascularized frond-like infoldings of pia mater lined by specialized cuboidal ependymal cells projecting into the lateral, third, and fourth cerebral ventricles.',
    bloodSupply: 'Anterior choroidal artery (ICA), posterior choroidal arteries (PCA), and PICA (fourth ventricle).',
    function:
      'Actively filters blood plasma across tight-junctioned ependyma (blood-CSF barrier) to produce ~500 mL/day of cerebrospinal fluid.',
    clinical:
      'Choroid plexus papillomas (typically in the lateral ventricle in children or fourth ventricle in adults) cause CSF overproduction and communicating hydrocephalus.',
  },
  'lacrimal bone': {
    summary:
      'Smallest, most fragile fingernail-sized bone of the viscerocranium forming the anterior portion of the medial orbital wall.',
    attachments:
      'Articulates with the frontal process of the maxilla anteriorly (forming the lacrimal fossa for the lacrimal sac) and the ethmoid bone posteriorly.',
    function:
      'Cradles the lacrimal sac and contributes to the medial orbital wall and nasolacrimal canal.',
    clinical:
      'Perforated surgically during dacryocystorhinostomy (DCR) to create a direct bypass from the lacrimal sac into the nasal cavity for refractory nasolacrimal duct obstruction.',
  },

  // -- Digestive System ------------------------------------------------------
  cecum: {
    summary:
      'Blind-ended intraperitoneal pouch (~6-8 cm) forming the first segment of the large intestine in the right iliac fossa immediately inferior to the ileocecal junction.',
    attachments:
      'Receives the terminal ileum medially and gives origin to the vermiform appendix posteromedially where the three taeniae coli converge.',
    innervation: 'Superior mesenteric plexus (vagal parasympathetic and T10-L1 sympathetic).',
    bloodSupply: 'Anterior and posterior cecal arteries from the ileocolic artery (SMA).',
    function:
      'Receives liquid chyme from the ileum and initiates colonic water and electrolyte absorption.',
    clinical:
      'Because the cecum has the largest diameter of any colonic segment, Laplace law (wall tension proportional to radius) makes it the most likely site of perforation in distal large-bowel obstruction (critical diameter >9-12 cm).',
  },
  appendix: {
    summary:
      'Narrow blind-ended muscular tube (~6-10 cm, vermiform appendix) rich in lymphoid tissue arising from the posteromedial cecal wall at the convergence of the three taeniae coli.',
    attachments:
      'Suspended by its own triangular peritoneal fold (mesoappendix); most commonly retrocecal (~65%) or pelvic (~30%) in position.',
    innervation: 'Superior mesenteric plexus (T10 visceral pain afferents initially refer pain to the periumbilical region).',
    bloodSupply: 'Appendicular artery (end artery from the ileocolic branch of the SMA) coursing in the free edge of the mesoappendix.',
    function:
      'Acts as a mucosal lymphoid organ (GALT) and microbial reservoir supporting colonic flora recolonization.',
    clinical:
      'Luminal obstruction (fecalith in adults, lymphoid hyperplasia in children) causes acute appendicitis: periumbilical visceral pain migrating to McBurney point (one-third distance from right ASIS to umbilicus) once parietal peritoneum is inflamed.',
  },
  'ascending colon': {
    summary:
      'Secondarily retroperitoneal segment of the large intestine (~15-20 cm) ascending along the right paracolic gutter from the cecum to the right colic (hepatic) flexure beneath the liver.',
    attachments:
      'Fused posteriorly to the right iliacus, quadratus lumborum, and lower pole of the right kidney; features haustra, taeniae coli, and epiploic appendages.',
    innervation: 'Superior mesenteric plexus (vagal parasympathetic, T10-L1 sympathetic).',
    bloodSupply: 'Ileocolic and right colic arteries (from SMA) via the marginal artery of Drummond.',
    function:
      'Absorbs water, sodium, and chloride from liquid ileal effluent while propelling contents superiorly toward the transverse colon.',
    clinical:
      'Right-sided colon cancers grow into the wide, liquid-filled lumen as exophytic masses that rarely obstruct early, instead presenting with occult bleeding and iron-deficiency anemia.',
  },
  'transverse colon': {
    summary:
      'Longest (~45-50 cm) and most mobile intraperitoneal segment of the large intestine arching across the upper abdomen from the hepatic flexure to the higher splenic flexure.',
    attachments:
      'Suspended from the posterior abdominal wall by the transverse mesocolon and fused anteriorly with the greater omentum.',
    innervation: 'Proximal two-thirds (midgut): vagus nerve (CN X); distal third (hindgut): pelvic splanchnic nerves (S2-S4).',
    bloodSupply: 'Middle colic artery (SMA) for proximal two-thirds; left colic artery (IMA) for distal third via the marginal artery.',
    function:
      'Continues water absorption, bacterial fermentation, and haustral mixing across the midgut-hindgut embryologic transition.',
    clinical:
      'The splenic flexure at its distal end is a classic arterial watershed (Griffith point between SMA and IMA territories), making it the most frequent site of ischemic colitis during systemic hypotension.',
  },
  'descending colon': {
    summary:
      'Secondarily retroperitoneal segment of the hindgut (~25-30 cm) descending along the left paracolic gutter from the splenic flexure to the pelvic brim.',
    attachments:
      'Anchored posteriorly to the left kidney, quadratus lumborum, and iliacus; narrower and thicker-walled than the ascending colon.',
    innervation: 'Inferior mesenteric plexus (S2-S4 pelvic splanchnic parasympathetic; L1-L2 sympathetic).',
    bloodSupply: 'Left colic artery (from IMA) and marginal artery of Drummond.',
    function:
      'Desiccates semi-solid feces further and stores stool before propulsion into the sigmoid colon.',
    clinical:
      'Left-sided colon carcinomas typically grow circumferentially ("apple-core" lesion on contrast enema), causing narrowed stools, constipation, and early large-bowel obstruction.',
  },
  'sigmoid colon': {
    summary:
      'S-shaped mobile intraperitoneal loop (~35-40 cm) extending from the left pelvic brim to the rectosigmoid junction at S3.',
    attachments:
      'Suspended by the inverted-V-shaped sigmoid mesocolon (whose apex overlies the left ureter and left common iliac bifurcation).',
    innervation: 'Inferior mesenteric and hypogastric plexuses (S2-S4 parasympathetic).',
    bloodSupply: 'Sigmoid arteries (from IMA); rectosigmoid junction marks Sudeck watershed point.',
    function:
      'Acts as a high-pressure storage reservoir regulating delivery of formed stool into the rectum.',
    clinical:
      'Highest intraluminal pressures in the GI tract make the sigmoid colon the most common site of diverticulosis and diverticulitis (left lower quadrant pain, fever) as well as colonic volvulus ("coffee-bean" sign on abdominal X-ray).',
  },
  'epiploic appendage': {
    summary:
      'Small pedunculated peritoneal pouches of fat (appendices epiploicae) hanging along the antimesenteric serosal surface of the colon (most abundant on the transverse and sigmoid colon; absent on the appendix and rectum).',
    bloodSupply: 'One or two small terminal vasa recta branches with a single draining vein.',
    function:
      'Provides local fat cushioning and minor serosal immune defense along the mobile colon.',
    clinical:
      'Spontaneous torsion and venous thrombosis of an appendage causes epiploic appendagitis: sudden focal lower quadrant pain mimicking diverticulitis or appendicitis, diagnosed by a fat-density oval with hyperdense rim on CT and managed conservatively.',
  },
  'taeniae coli': {
    summary:
      'Three distinct longitudinal bands of outer smooth muscle (taenia libera, taenia mesocolica, and taenia omentalis) running along the cecum and colon from the appendiceal base to the rectosigmoid junction.',
    attachments:
      'Converge proximally at the base of the appendix and fan out distally into a continuous longitudinal muscle coat over the rectum.',
    function:
      'Tonic contraction shortens the colon relative to its inner wall, puckering the lumen into characteristic sacculations (haustra) that slow transit for water absorption.',
    clinical:
      'Surgeons follow the taeniae coli distally on the cecum to locate a difficult retrocecal appendix. Diverticula herniate through weak spots where vasa recta pierce the circular muscle between the taeniae.',
  },
  jejunum: {
    summary:
      'Proximal two-fifths (~2.5 m) of the mobile intraperitoneal small intestine beginning at the duodenojejunal flexure (ligament of Treitz) and occupying mainly the left upper abdominal quadrant.',
    attachments:
      'Suspended by the mesentery of the small intestine; distinguished from the ileum by wider caliber, thicker wall, prominent tall plicae circulares, long vasa recta, and fewer mesenteric arterial arcades.',
    innervation: 'Superior mesenteric plexus (vagal parasympathetic, T9-T11 sympathetic).',
    bloodSupply: 'Jejunal arteries arising from the left side of the superior mesenteric artery (SMA).',
    function:
      'Primary site of enzymatic digestion and absorption of carbohydrates, amino acids, lipids, iron, and folate.',
    clinical:
      'Duodenal-jejunal villous blunting in celiac disease impairs proximal nutrient uptake, causing steatorrhea, folate/iron-deficiency anemia, and weight loss.',
  },
  ileum: {
    summary:
      'Distal three-fifths (~3.5 m) of the intraperitoneal small intestine occupying mainly the right lower quadrant and pelvis before terminating at the ileocecal junction.',
    attachments:
      'Suspended by the small-bowel mesentery; characterized by thinner walls, abundant mesenteric fat, multiple arterial arcades with short vasa recta, and prominent submucosal Peyer patches.',
    innervation: 'Superior mesenteric plexus (vagal parasympathetic, T9-T11 sympathetic).',
    bloodSupply: 'Ileal arteries and ileocolic artery (from SMA).',
    function:
      'Uniquely absorbs vitamin B12 (bound to intrinsic factor) and conjugated bile salts (enterohepatic circulation) in the terminal ileum, while Peyer patches sample luminal antigens.',
    clinical:
      'Terminal ileum is the most common site of Crohn disease (transmural inflammation, "string sign", B12 deficiency, and gallstones/oxalate kidney stones from bile salt malabsorption) and Meckel diverticulum (~2 feet proximal to the ileocecal valve).',
  },
  'ileocecal junction': {
    summary:
      'Sphincteric musculomucosal junction (ileocecal valve) where the terminal ileum invaginates into the posteromedial wall of the cecum.',
    attachments:
      'Formed by superior and inferior ileocecal lips continuous with the frenula of the valve.',
    innervation: 'Superior mesenteric autonomic plexus (gastroileal reflex relaxes the valve after meals).',
    bloodSupply: 'Ileocolic artery (SMA).',
    function:
      'Regulates periodic entry of ileal chyme into the cecum and prevents reflux of bacteria-rich colonic contents back into the small intestine.',
    clinical:
      'A competent ileocecal valve in distal colonic obstruction creates a dangerous "closed-loop" obstruction that rapidly distends the cecum toward perforation. Common lead site for ileocolic intussusception in toddlers.',
  },
  'pancreatic duct': {
    summary:
      'Main longitudinal exocrine channel (duct of Wirsung) running through the tail, body, and head of the pancreas to join the common bile duct at the hepatopancreatic ampulla (plus variable accessory duct of Santorini).',
    attachments:
      'Opens into the posteromedial wall of the descending (2nd) duodenum at the major duodenal papilla.',
    bloodSupply: 'Pancreaticoduodenal and splenic pancreatic branches.',
    function:
      'Delivers bicarbonate-rich alkaline fluid and digestive proenzymes (trypsinogen, lipase, amylase) into the duodenum.',
    clinical:
      'Simultaneous dilation of both the main pancreatic duct and common bile duct ("double duct sign" on CT/MRCP) strongly suggests pancreatic head adenocarcinoma or ampullary carcinoma. Failed dorsal-ventral duct fusion causes pancreas divisum.',
  },
  'common hepatic duct': {
    summary:
      'Extrahepatic biliary channel (~3-4 cm) formed at the porta hepatis by the union of the right and left hepatic ducts.',
    attachments:
      'Descends inside the free right border of the lesser omentum (hepatoduodenal ligament) before joining the cystic duct to form the common bile duct; forms the medial border of Calot triangle.',
    bloodSupply: 'Right hepatic and cystic arteries.',
    function:
      'Conducts bile synthesized by right and left hepatic lobes distally toward the gallbladder and duodenum.',
    clinical:
      'A Klatskin tumor (perihilar cholangiocarcinoma) at the confluence of the right and left hepatic ducts causes painless obstructive jaundice with intrahepatic biliary dilation and a collapsed gallbladder.',
  },
  'cystic duct': {
    summary:
      'Short (~3-4 cm) convoluted biliary duct connecting the neck of the gallbladder to the common hepatic duct, lined internally by spiral mucosal folds (valves of Heister).',
    attachments:
      'Forms the inferior/lateral border of the hepatocystic (Calot) triangle alongside the common hepatic duct and inferior liver margin.',
    bloodSupply: 'Cystic artery (usually from the right hepatic artery).',
    function:
      'Permits bidirectional bile flow into the gallbladder for storage/concentration and out into the common bile duct upon CCK-stimulated contraction.',
    clinical:
      'Gallstone impaction in the cystic duct causes acute cholecystitis (RUQ pain, fever, positive Murphy sign); misidentifying the common bile duct as the cystic duct is the most serious iatrogenic injury during laparoscopic cholecystectomy.',
  },
  'common bile duct': {
    summary:
      'Principal extrahepatic biliary duct (~7-8 cm) formed by the union of the common hepatic and cystic ducts, descending behind the first duodenum and through the pancreatic head to the major duodenal papilla.',
    attachments:
      'Occupies the anterolateral right edge of the portal triad in the hepatoduodenal ligament before joining the main pancreatic duct at the ampulla of Vater.',
    bloodSupply: 'Retroduodenal, cystic, and right hepatic arteries (axial 3 and 9 o-clock plexuses).',
    function:
      'Delivers hepatic and gallbladder bile into the descending duodenum for dietary fat emulsification.',
    clinical:
      'Stone obstruction in the common bile duct (choledocholithiasis) causes biliary colic, obstructive jaundice, and can trigger ascending cholangitis (Charcot triad: fever, jaundice, RUQ pain) or gallstone pancreatitis.',
  },
  'hepatopancreatic ampulla': {
    summary:
      'Dilated mucosal union (ampulla of Vater) within the posteromedial wall of the descending (2nd) duodenum where the common bile duct and main pancreatic duct merge.',
    attachments:
      'Surrounded by the smooth-muscle sphincter of Oddi and opens into the duodenal lumen atop the major duodenal papilla.',
    bloodSupply: 'Superior and inferior pancreaticoduodenal arteries.',
    function:
      'Regulates coordinated release of bile and pancreatic enzymes into the duodenum in response to cholecystokinin (CCK).',
    clinical:
      'A gallstone impacted at the ampulla of Vater blocks both biliary and pancreatic outflow, triggering acute gallstone pancreatitis. Periampullary carcinoma presents early with painless fluctuating jaundice.',
  },
  'sphincter of oddi': {
    summary:
      'Ring of circular smooth muscle fibers (sphincter of the hepatopancreatic ampulla) enveloping the distal common bile duct, main pancreatic duct, and ampulla of Vater.',
    innervation: 'Vagal parasympathetic fibers and enteric neurons (relaxed by cholecystokinin, contracted by morphine/opioids).',
    function:
      'Prevents reflux of duodenal contents into the biliary/pancreatic trees and diverts fasting hepatic bile into the gallbladder.',
    clinical:
      'Sphincter of Oddi dysfunction causes recurrent biliary-type pain after cholecystectomy; endoscopic sphincterotomy via ERCP relieves ampullary stone impaction and stenosis.',
  },
  'hepatovenous segment': {
    summary:
      'One of eight anatomically and functionally independent Couinaud segments (I-VIII) of the liver, each centered on its own portal triad pedicle and drained peripherally by hepatic veins.',
    attachments:
      'Divided vertically by the right, middle (Cantlie line), and left hepatic veins and horizontally by the plane of the right and left portal vein branches.',
    bloodSupply: 'Dedicated segmental branches of the hepatic portal vein (~75%) and hepatic artery proper (~25%); drained by intersegmental hepatic veins into the IVC.',
    function:
      'Serves as the smallest surgically resectable functional hepatic unit capable of independent perfusion, bile drainage, and regeneration.',
    clinical:
      'Couinaud segmental anatomy guides precision liver resections (segmentectomy/lobectomy) for hepatocellular carcinoma and colorectal metastases while preserving maximal functional liver remnant.',
  },
  'caudate lobe of liver': {
    summary:
      'Anatomically autonomous Couinaud Segment I on the posterior liver surface nestled between the inferior vena cava on the right and the fissure for the ligamentum venosum on the left.',
    attachments:
      'Projects into the superior recess of the lesser sac (omental bursa) directly superior to the porta hepatis.',
    bloodSupply: 'Unique dual inflow from BOTH right and left branches of the portal vein and hepatic artery, with direct venous drainage into the IVC via short emissary hepatic veins.',
    function:
      'Performs hepatic metabolic and biliary functions independently of the main right and left hepatic veins.',
    clinical:
      'Because the caudate lobe drains directly into the IVC, it is spared and undergoes compensatory hypertrophy in Budd-Chiari syndrome (hepatic vein thrombosis).',
  },
  'quadrate lobe of liver': {
    summary:
      'Rectangular anterior visceral lobe of the liver (anatomically part of Couinaud Segment IVb, functional left lobe) lying between the gallbladder fossa on the right and the round ligament fissure on the left.',
    attachments:
      'Bounded posteriorly by the porta hepatis and anteriorly by the sharp inferior liver margin.',
    bloodSupply: 'Left hepatic artery and left portal vein branch.',
    function:
      'Contributes to functional left-lobe hepatic metabolism and bile synthesis.',
    clinical:
      'Although topographically located to the right of the falciform ligament, its vascular and biliary supply belong to the functional left liver (Cantlie line passes through the gallbladder fossa to the IVC).',
  },
  'porta hepatis': {
    summary:
      'Deep transverse fissure (~5 cm) on the visceral surface of the liver separating the caudate and quadrate lobes, serving as the neurovascular and biliary hilum of the liver.',
    attachments:
      'Enclosed by the hepatoduodenal ligament (free edge of lesser omentum) and transmits the portal vein (posterior), hepatic artery proper (anterior left), and common hepatic duct (anterior right), plus lymphatics and autonomic nerves.',
    function:
      'Conducts dual hepatic blood inflow and extrahepatic biliary drainage into and out of the liver.',
    clinical:
      'Lymphadenopathy or tumor compression at the porta hepatis causes obstructive jaundice and portal hypertension. Clamping the hepatoduodenal ligament just below the porta hepatis (Pringle maneuver) controls hepatic inflow hemorrhage.',
  },
  'falciform ligament': {
    summary:
      'Sickle-shaped double-layered peritoneal fold anchoring the anterior convex surface of the liver to the anterior abdominal wall and inferior diaphragm.',
    attachments:
      'Divides the liver superficially into anatomic right and left lobes; its thickened inferior free margin encloses the round ligament of the liver (ligamentum teres) and paraumbilical veins.',
    function:
      'Suspends the anterior liver and marks the embryonic ventral mesentery remnant.',
    clinical:
      'In portal hypertension, recanalization of paraumbilical veins within the falciform ligament produces radiating dilated abdominal wall veins around the umbilicus (caput medusae).',
  },
  'round ligament of liver': {
    summary:
      'Fibrous cord (ligamentum teres hepatis) running within the free inferior border of the falciform ligament from the umbilicus to the left branch of the portal vein.',
    attachments:
      'Embryologic remnant of the obliterated fetal left umbilical vein; grooves the inferior liver surface between the left lateral segment and quadrate lobe.',
    function:
      'Marks the anatomical boundary of the umbilical fissure and accompanies small paraumbilical portacaval veins.',
    clinical:
      'Recanalization of adjacent paraumbilical veins in cirrhosis creates a classic portosystemic collateral shunt (caput medusae) and can be used surgically as a vascularized patch.',
  },
  'ligamentum venosum': {
    summary:
      'Fibrous cord seated in a deep fissure on the posterior visceral surface of the liver separating the caudate lobe from the left lateral hepatic segment.',
    attachments:
      'Embryologic remnant of the obliterated fetal ductus venosus connecting the left portal vein to the left hepatic vein/IVC; gives attachment to the lesser omentum.',
    function:
      'Serves as a key surgical landmark delineating the posterior margin of the caudate lobe and left hepatic vein.',
    clinical:
      'In fetal life, the ductus venosus shunted oxygenated umbilical venous blood past the liver directly into the IVC; persistent patent ductus venosus postnatally causes congenital portosystemic shunting and hyperammonemia.',
  },
  'coronary ligament of liver': {
    summary:
      'Broad reflection of parietal peritoneum from the inferior diaphragm onto the superior and posterior surfaces of the liver, framing the non-peritonealized bare area.',
    attachments:
      'Consists of anterior and posterior layers that converge laterally into the right and left triangular ligaments.',
    function:
      'Suspends the heavy posterior liver directly to the diaphragm and bounds the right subphrenic and hepatorenal (Morison) recesses.',
    clinical:
      'Prevents intraperitoneal fluid in the right subphrenic space from tracking directly across the bare area; must be divided during surgical mobilization of the right hepatic lobe.',
  },
  'triangular ligament of liver': {
    summary:
      'Paired sharp lateral peritoneal folds (right and left) formed where the anterior and posterior reflections of the coronary ligament meet at the lateral extremities of the liver.',
    attachments:
      'Anchors the lateral hepatic margins tightly to the inferior surface of the diaphragm.',
    function:
      'Stabilizes the right and left hepatic lobes against respiratory excursions of the diaphragm.',
    clinical:
      'Divided routinely during hepatic mobilization, liver transplantation, or exposure of the abdominal esophagus and IVC.',
  },
  'bare area of liver': {
    summary:
      'Triangular posterosuperior region of the right hepatic lobe devoid of visceral peritoneum, lying in direct contact with the diaphragm and right adrenal gland.',
    attachments:
      'Framed peripherally by the reflections of the coronary and right triangular ligaments and medially by the IVC groove.',
    bloodSupply: 'Contains small portacaval venous anastomoses linking hepatic capsule venules to diaphragmatic systemic veins.',
    function:
      'Provides direct retroperitoneal fixation of the liver to the diaphragm.',
    clinical:
      'Offers an extraperitoneal route for retroperitoneal or hepatic infections to spread directly across the diaphragm into the right pleural cavity, and contributes to retroperitoneal portosystemic collaterals in cirrhosis.',
  },
  'capsule of the liver': {
    summary:
      'Thin, tough fibrous connective-tissue envelope (Glisson capsule) investing the entire hepatic parenchyma and extending inward at the porta hepatis to sheath the portal triads.',
    innervation: 'Rich sensory innervation from lower intercostal nerves and right phrenic nerve (C3-C5) via the hepatic plexus.',
    function:
      'Maintains structural integrity of the friable liver parenchyma and sheaths intrahepatic portal vessels and bile ducts.',
    clinical:
      'Because hepatic parenchyma itself lacks pain fibers, rapid liver swelling (acute hepatitis, congestive hepatopathy, abscess) causes dull RUQ pain and referred right shoulder pain by stretching Glisson capsule. Violin-string adhesions on Glisson capsule characterize Fitz-Hugh-Curtis perihepatitis.',
  },
  mesentery: {
    summary:
      'Fan-shaped double-layered peritoneal fold anchoring the jejunum and ileum (~6 m of bowel) to an oblique ~15 cm root along the posterior abdominal wall from the duodenojejunal flexure (L2) to the right sacroiliac joint.',
    attachments:
      'Crosses anteriorly over the horizontal duodenum, abdominal aorta, IVC, right psoas major, and right ureter.',
    bloodSupply: 'Encloses the superior mesenteric artery and vein, jejunal/ileal arterial arcades, autonomic nerves, lacteals, and mesenteric lymph nodes.',
    function:
      'Suspends the mobile small intestine without kinking while transmitting its entire vascular, neural, and lipid-absorbing lymphatic supply.',
    clinical:
      'Malrotation creates a narrow mesenteric base prone to midgut volvulus and catastrophic SMA ischemia. Internal herniation through mesenteric defects causes closed-loop small-bowel obstruction.',
  },
  'submandibular gland': {
    summary:
      'Paired mixed (seromucous) major salivary glands wrapping around the posterior free border of the mylohyoid muscle in the submandibular triangle, producing ~70% of resting saliva.',
    attachments:
      'Superficial and deep lobes drain via the submandibular (Wharton) duct running anteriorly across the floor of the mouth (looped by the lingual nerve) to the sublingual caruncle.',
    innervation: 'Parasympathetic secretomotor fibers via CN VII (chorda tympani -> lingual nerve -> submandibular ganglion).',
    bloodSupply: 'Facial and lingual arteries (facial artery grooves its posterosuperior surface).',
    function:
      'Secretes continuous resting mucin-rich saliva that lubricates oral mucosa and initiates starch digestion.',
    clinical:
      'Because Wharton duct runs uphill and secretes alkaline mucoid saliva, ~80-90% of salivary stones (sialolithiasis) occur in the submandibular gland, causing painful swelling beneath the jaw during meals.',
  },
  'sublingual gland': {
    summary:
      'Smallest of the three paired major salivary glands, predominantly mucous, lying submucosally in the anterior floor of the mouth above the mylohyoid muscle.',
    attachments:
      'Rests in the sublingual fossa of the mandible and drains through 8 to 20 short ducts (of Rivinus) directly along the sublingual fold.',
    innervation: 'Parasympathetic secretomotor fibers via CN VII (chorda tympani -> submandibular ganglion).',
    bloodSupply: 'Sublingual (lingual) and submental (facial) arteries.',
    function:
      'Secretes thick mucous saliva (~5% of total volume) that coats and protects the oral floor and tongue.',
    clinical:
      'Ductal disruption or extravasation of mucus from the sublingual gland forms a painless bluish cystic swelling in the floor of the mouth (ranula), which can plunge through the mylohyoid into the neck.',
  },
  'parotid gland': {
    summary:
      'Largest paired major salivary gland (purely serous) occupying the retromandibular fossa anterior and inferior to the external ear, draining via Stensen duct opposite the upper 2nd molar.',
    attachments:
      'Traversed from superficial to deep by the facial nerve (CN VII, dividing it into superficial and deep lobes), retromandibular vein, and external carotid artery.',
    innervation: 'Parasympathetic secretomotor fibers via CN IX (lesser petrosal nerve -> otic ganglion -> auriculotemporal nerve V3); sensory capsule via great auricular nerve.',
    bloodSupply: 'External carotid, transverse facial, and superficial temporal arteries.',
    function:
      'Secretes watery, amylase-rich stimulated saliva (~25% of total volume) during chewing.',
    clinical:
      'Pleomorphic adenoma is the most common parotid tumor; facial nerve preservation is the chief surgical priority during parotidectomy. Mumps virus classically causes painful bilateral parotitis (swelling lifting the earlobe).',
  },
  tongue: {
    summary:
      'Highly mobile muscular organ in the floor of the oral cavity composed of intrinsic and extrinsic skeletal muscles covered by specialized gustatory papillae (filiform, fungiform, foliate, circumvallate) and posterior lingual tonsils.',
    attachments:
      'Divided by the V-shaped sulcus terminalis into anterior two-thirds (oral) and posterior one-third (pharyngeal); anchored to the hyoid, mandible, styloid process, and soft palate.',
    innervation: 'Motor: CN XII (all except palatoglossus = CN X). Anterior 2/3 sensory: CN V3 (lingual), taste: CN VII (chorda tympani). Posterior 1/3 sensory and taste: CN IX.',
    bloodSupply: 'Lingual artery (from external carotid); drained by lingual veins into the IJV.',
    function:
      'Manipulates food boluses during mastication, initiates swallowing, articulates speech, and mediates taste sensation.',
    clinical:
      'Unilateral CN XII palsy causes the protruded tongue to deviate toward the weak side. Squamous cell carcinoma of the lateral tongue border drains rapidly to deep cervical lymph nodes.',
  },
  'hard palate': {
    summary:
      'Bony anterior two-thirds of the roof of the oral cavity separating the oral and nasal cavities, formed by the palatine processes of the maxillae and horizontal plates of the palatine bones.',
    attachments:
      'Covered by tightly adherent keratinized mucoperiosteum bearing transverse palatine rugae and the anterior incisive papilla.',
    innervation: 'Greater palatine and nasopalatine nerves (CN V2).',
    bloodSupply: 'Greater palatine and sphenopalatine arteries (maxillary artery).',
    function:
      'Provides a rigid platform against which the tongue compresses food during chewing and seals the nasal cavity during speech and swallowing.',
    clinical:
      'Failed midline fusion of the palatine shelves causes cleft palate, impairing infant suckling and producing hypernasal speech. Torus palatinus is a common benign midline bony exostosis.',
  },
  'soft palate': {
    summary:
      'Mobile fibromuscular posterior third of the palate suspended from the posterior border of the hard palate and terminating medially as the uvula.',
    attachments:
      'Contains five paired muscles (levator and tensor veli palatini, palatoglossus, palatopharyngeus, musculus uvulae) framing the palatoglossal and palatopharyngeal arches.',
    innervation: 'Motor: pharyngeal plexus (CN X) for all muscles except tensor veli palatini (CN V3). Sensory: lesser palatine nerves (CN V2).',
    bloodSupply: 'Lesser palatine, ascending palatine (facial), and ascending pharyngeal arteries.',
    function:
      'Elevates and tenses during swallowing to seal the nasopharynx against nasal regurgitation and opens the Eustachian tube during yawning/swallowing.',
    clinical:
      'Unilateral vagus nerve (CN X) lesion causes the soft palate to droop on the affected side and the uvula to deviate away toward the intact side when saying "ah".',
  },
  'palatine tonsil': {
    summary:
      'Paired oval lymphoid masses seated in the tonsillar fossae of the lateral oropharynx between the anterior palatoglossal and posterior palatopharyngeal arches.',
    attachments:
      'Part of Waldeyer lymphoid ring; separated laterally from the superior pharyngeal constrictor and internal carotid artery by a thin fibrous hemicapsule.',
    innervation: 'Glossopharyngeal nerve (CN IX) and lesser palatine branches (CN V2); shared CN IX pathway causes referred ear pain (otalgia).',
    bloodSupply: 'Tonsillar branch of the facial artery (primary), plus lingual, ascending palatine, and ascending pharyngeal arteries.',
    function:
      'Provides first-line mucosal immune surveillance against inhaled and ingested pathogens.',
    clinical:
      'Peritonsillar abscess (quinsy) pushes the uvula toward the contralateral side and causes trismus and "hot potato" voice. External paratonsillar vein bleeding is the main hazard during tonsillectomy.',
  },
  gingiva: {
    summary:
      'Dense keratinized fibrous mucoperiosteum (gums) tightly cuffing the alveolar processes of the maxilla and mandible and sealing around the necks of the teeth.',
    innervation: 'Maxillary (CN V2) and mandibular (CN V3) alveolar and palatine/lingual branches.',
    bloodSupply: 'Superior and inferior alveolar, greater palatine, and buccal arteries.',
    function:
      'Seals the periodontal ligament and alveolar bone against oral bacteria and resists masticatory shear forces.',
    clinical:
      'Bacterial plaque triggers gingivitis and periodontitis (alveolar bone loss). Gingival hyperplasia is a classic adverse effect of phenytoin, cyclosporine, and calcium channel blockers (nifedipine).',
  },
  teeth: {
    summary:
      'Calcified masticatory organs anchored in maxillary and mandibular alveolar sockets by fibrous periodontal ligaments (gomphosis joints); 32 permanent teeth (incisors, canines, premolars, molars).',
    innervation: 'Superior alveolar nerves (CN V2) for upper teeth; inferior alveolar nerve (CN V3) for lower teeth.',
    bloodSupply: 'Superior and inferior alveolar arteries (from maxillary artery).',
    function:
      'Incise, tear, and grind food into swallowable boluses and support articulation and facial vertical dimension.',
    clinical:
      'Odontogenic infections of lower molar roots (below the mylohyoid line) can spread rapidly into the submandibular and sublingual spaces, causing life-threatening airway-compromising Ludwig angina.',
  },
  'buccal mucosa': {
    summary:
      'Non-keratinized stratified squamous mucous membrane lining the inner surface of the cheeks and forming the lateral wall of the oral vestibule.',
    attachments:
      'Directly overlies the buccinator muscle and is pierced by the parotid (Stensen) duct papilla opposite the maxillary second molar.',
    innervation: 'Buccal nerve (sensory branch of CN V3).',
    bloodSupply: 'Buccal (maxillary) and facial arteries.',
    function:
      'Protects the inner cheek during mastication, houses minor salivary glands, and provides a rapidly absorptive mucosal surface.',
    clinical:
      'Koplik spots (blue-white dots on erythematous buccal mucosa) are pathognomonic for prodromal measles; white lacy Wickham striae characterize oral lichen planus.',
  },
  'mouth floor': {
    summary:
      'Horseshoe-shaped submucosal space beneath the free anterior tongue, supported inferiorly by the mylohyoid muscular diaphragm and geniohyoid muscles.',
    attachments:
      'Houses the sublingual glands, submandibular (Wharton) ducts, lingual nerves, and sublingual vessels.',
    innervation: 'Lingual nerve (CN V3) for mucosa; mylohyoid nerve (V3) for the mylohyoid muscular sling.',
    bloodSupply: 'Sublingual branch of the lingual artery.',
    function:
      'Supports the tongue and elevates during the oral phase of swallowing while providing a rich vascular bed for sublingual medication absorption.',
    clinical:
      'Thin non-keratinized mucosa and dense capillary plexus allow rapid systemic absorption of sublingual nitroglycerin (bypassing hepatic first-pass metabolism).',
  },
  'labial frenulum': {
    summary:
      'Midline mucosal folds connecting the inner surface of the upper and lower lips to the alveolar gingiva between the central incisors.',
    innervation: 'Infraorbital (CN V2, upper) and mental (CN V3, lower) nerves.',
    bloodSupply: 'Superior and inferior labial arterial branches.',
    function:
      'Stabilizes the upper and lower lips along the dental midline during speech and facial expression.',
    clinical:
      'A thick, low-attaching maxillary labial frenulum can maintain a midline gap between the upper central incisors (diastema).',
  },
  'nucleus pulposus': {
    summary:
      'Gelatinous, highly hydrated proteoglycan-rich (aggrecan and type II collagen) central core of each intervertebral disc, derived embryologically from the notochord.',
    attachments:
      'Contained radially by the concentric fibrocartilaginous lamellae of the annulus fibrosus and axially by the cartilaginous vertebral endplates.',
    bloodSupply: 'Avascular; receives glucose and oxygen solely by diffusion across the vertebral endplates.',
    function:
      'Distributes axial compressive spinal loads evenly outward as radial hoop stress across the annulus fibrosus and acts as a fluid pivot for spinal motion.',
    clinical:
      'Progressive proteoglycan dehydration with aging reduces disc height and shock absorption; posterolateral herniation through a torn annulus fibrosus compresses adjacent spinal nerve roots (sciatica/radiculopathy).',
  },
  'cerebral aqueduct': {
    summary:
      'Narrow (~1.5–2 cm) CSF conduit (aqueduct of Sylvius) running through the midbrain between the tectum posteriorly and tegmentum anteriorly, connecting the third and fourth ventricles.',
    attachments:
      'Surrounded by the periaqueductal gray (PAG), with the superior and inferior colliculi immediately dorsal and the oculomotor/trochlear nuclei ventral.',
    bloodSupply: 'Perforating branches of the posterior cerebral and superior cerebellar arteries.',
    function: 'Channels cerebrospinal fluid from the third ventricle into the fourth ventricle; the surrounding PAG modulates descending pain inhibition.',
    clinical:
      'Aqueductal stenosis (congenital X-linked L1CAM mutation, pineal region tumor compression, or intraventricular hemorrhage) is the narrowest bottleneck in the ventricular system and causes non-communicating hydrocephalus with enlarged lateral and third ventricles but a normal-sized fourth ventricle.',
  },
  'inferior epigastric artery': {
    summary:
      'Deep anterior abdominal wall artery arising from the external iliac artery just proximal to the inguinal ligament and ascending superomedially toward the umbilicus.',
    attachments:
      'Ascends in the extraperitoneal tissue medial to the deep inguinal ring, pierces the transversalis fascia, enters the rectus sheath at the arcuate line, and anastomoses with the superior epigastric artery.',
    function:
      'Perfuses the lower rectus abdominis and anterior abdominal wall and forms an important collateral pathway between the subclavian (internal thoracic) and external iliac systems.',
    clinical:
      'Forms the lateral border of Hesselbach (inguinal) triangle: indirect inguinal hernias protrude lateral to the inferior epigastric vessels through the deep ring, whereas direct inguinal hernias protrude medial to them. Vulnerable to injury during laparoscopic trocar placement or rectus sheath hematoma.',
  },
  'extensor carpi ulnaris': {
    summary:
      'Medialmost superficial muscle of the posterior forearm compartment extending along the ulnar border to the wrist.',
    attachments:
      'Originates from the lateral epicondyle of the humerus (common extensor tendon) and posterior border of the ulna; inserts on the dorsal base of the 5th metacarpal via the 6th dorsal wrist compartment.',
    innervation: 'Posterior interosseous nerve (deep branch of radial nerve, C7–C8).',
    bloodSupply: 'Ulnar and posterior interosseous arteries.',
    function: 'Extends and adducts (ulnarly deviates) the wrist; dynamically stabilizes the ulnar side of the carpus.',
    clinical:
      'Tendinopathy or subluxation of the ECU tendon out of its ulnar styloid groove produces ulnar-sided wrist pain and snapping during forceful forearm supination and ulnar deviation (common in tennis and golf).',
  },
  'extensor carpi radialis brevis': {
    summary:
      'Superficial posterior forearm extensor lying immediately deep to extensor carpi radialis longus along the radial side of the forearm.',
    attachments:
      'Originates from the lateral epicondyle of the humerus (common extensor tendon); passes through the 2nd dorsal wrist compartment to insert on the dorsal base of the 3rd metacarpal.',
    innervation: 'Deep branch of the radial nerve / posterior interosseous nerve (C7–C8).',
    bloodSupply: 'Radial artery and radial recurrent artery.',
    function: 'Extends and abducts (radially deviates) the wrist, stabilizing the wrist during powerful finger flexion (grip).',
    clinical:
      'Primary tendon involved in lateral epicondylitis ("tennis elbow"), presenting with point tenderness over the lateral epicondyle and pain reproduced by resisted wrist or middle-finger extension.',
  },
  'extensor carpi radialis longus': {
    summary:
      'Lateral superficial posterior forearm extensor forming the radial contour of the proximal forearm beside brachioradialis.',
    attachments:
      'Originates from the distal third of the lateral supracondylar ridge of the humerus; passes through the 2nd dorsal wrist compartment to insert on the dorsal base of the 2nd metacarpal.',
    innervation: 'Radial nerve (C6–C7), proximal to its bifurcation into the posterior interosseous nerve.',
    bloodSupply: 'Radial artery and radial collateral artery.',
    function: 'Extends and abducts (radially deviates) the wrist and assists elbow flexion.',
    clinical:
      'Because it is innervated proximal to the supinator tunnel, ECRL is spared in posterior interosseous nerve (PIN) palsy—allowing weak, radially deviated wrist extension despite finger drop—whereas a spiral groove radial nerve lesion causes complete wrist drop.',
  },
  'pronator quadratus': {
    summary:
      'Flat, quadrilateral muscle forming the deepest layer of the distal anterior forearm immediately superficial to the interosseous membrane.',
    attachments:
      'Originates from the distal quarter of the anterior surface of the ulna and inserts onto the distal quarter of the anterior surface of the radius.',
    innervation: 'Anterior interosseous nerve (branch of median nerve, C8–T1).',
    bloodSupply: 'Anterior interosseous artery.',
    function: 'Prime mover of forearm pronation and key dynamic stabilizer of the distal radioulnar joint.',
    clinical:
      'Weakened in anterior interosseous nerve (Kiloh-Nevin) syndrome; isolated clinically by testing resisted pronation with the elbow fully flexed (which mechanically neutralizes pronator teres).',
  },
  sternohyoid: {
    summary:
      'Thin, ribbon-like superficial infrahyoid (strap) muscle ascending beside the midline of the anterior neck from the sternum to the hyoid bone.',
    attachments:
      'Originates from the posterior surface of the manubrium and medial clavicle; inserts onto the inferior border of the body of the hyoid bone.',
    innervation: 'Ansa cervicalis (C1–C3).',
    bloodSupply: 'Superior thyroid artery (infrahyoid branch).',
    function: 'Depresses the hyoid bone and larynx after swallowing and stabilizes the hyoid during phonation.',
    clinical:
      'Separated along the avascular midline raphe during thyroidectomy and tracheostomy to gain rapid anterior exposure of the thyroid isthmus and trachea.',
  },
  'spinalis thoracis': {
    summary:
      'Medialmost column of the erector spinae musculature, running closely alongside the thoracic spinous processes.',
    attachments:
      'Originates from the spinous processes of T11–L2 and inserts onto the spinous processes of the upper thoracic vertebrae (T1–T4/T8).',
    innervation: 'Posterior (dorsal) rami of thoracic spinal nerves.',
    bloodSupply: 'Dorsal branches of the posterior intercostal arteries.',
    function: 'Extends and stabilizes the thoracic vertebral column bilaterally and assists ipsilateral lateral flexion.',
    clinical:
      'Works with longissimus and iliocostalis to maintain upright thoracic posture; eccentric overload or facet irritation causes paraspinal thoracic back spasm.',
  },
  triquetral: {
    summary:
      'Pyramidal carpal bone (triquetrum) on the ulnar side of the proximal carpal row, immediately deep to the pisiform.',
    attachments:
      'Articulates radially with the lunate, distally with the hamate, palmarly with the pisiform, and proximally with the triangular fibrocartilage complex (TFCC) rather than directly with the ulna.',
    bloodSupply: 'Dorsal and palmar carpal arches (ulnar artery).',
    function: 'Transfers ulnar wrist loads across the midcarpal joint and anchors the pisiform and ulnar carpal ligaments.',
    clinical:
      'Second most commonly fractured carpal bone after the scaphoid—classically a dorsal cortical avulsion fracture from a fall onto a dorsiflexed, ulnarly deviated wrist, best visualized on a lateral radiograph.',
  },
  hypothalamus: {
    summary:
      'Ventral portion of the diencephalon forming the floor and lower lateral walls of the third ventricle, immediately superior to the optic chiasm and connected to the pituitary gland via the infundibulum.',
    attachments:
      'Contains discrete homeostatic nuclei including suprachiasmatic, supraoptic, paraventricular, ventromedial, lateral, anterior, posterior, and arcuate nuclei, plus the mamillary bodies posteriorly.',
    bloodSupply: 'Perforating branches of the circle of Willis (anterior and posterior communicating arteries and superior hypophyseal arteries).',
    function:
      'Master regulator of homeostasis: integrates circadian rhythm, thermoregulation (anterior cooling, posterior heating), appetite (lateral hunger, ventromedial satiety), water balance (ADH/oxytocin), autonomic tone, and anterior pituitary hormone release.',
    clinical:
      'Compression by craniopharyngioma or pituitary macroadenoma causes central diabetes insipidus, poikilothermia, hyperphagia, or hypopituitarism; mamillary body hemorrhage/necrosis in thiamine deficiency causes Wernicke-Korsakoff syndrome.',
  },
  'xiphoid process': {
    summary:
      'Small, sword-shaped inferior segment of the sternum lying in the epigastrium at the level of T9–T10; hyaline cartilage in youth that typically ossifies in adulthood.',
    attachments:
      'Articulates superiorly with the sternal body at the xiphisternal joint; anchors the linea alba, rectus abdominis, transversus thoracis, and sternal slips of the diaphragm.',
    bloodSupply: 'Internal thoracic and superior epigastric arteries.',
    function: 'Provides midline anchor for the anterior abdominal wall and anterior diaphragm.',
    clinical:
      'Key surface landmark for CPR (compressions are applied to the lower half of the sternal body, avoiding the xiphoid to prevent fracture and laceration of the underlying left hepatic lobe) and for subxiphoid pericardiocentesis.',
  },
  'accessory hemiazygos vein': {
    summary:
      'Left-sided paravertebral venous trunk descending along the upper-to-mid thoracic vertebrae (T4–T8) posterior to the descending thoracic aorta.',
    attachments:
      'Drains the left 4th–8th posterior intercostal veins and left bronchial veins, then crosses the midline around T7–T8 posterior to the aorta to enter the azygos vein (often communicating with the hemiazygos and left superior intercostal veins).',
    function: 'Returns venous blood from the upper-mid left posterior thoracic wall to the azygos system.',
    clinical:
      'Participates in the cavocaval collateral network bypassing SVC or IVC obstruction; when dilated, it can mimic a left posterior mediastinal mass or aortic pathology on chest CT.',
  },
  'vocal ligament': {
    summary:
      'Paired elastic fibrous band forming the thickened superior free margin of the conus elasticus (cricovocal membrane) and the structural core of each true vocal fold.',
    attachments:
      'Stretches anteriorly from the inner midline angle of the thyroid cartilage to the vocal process of the arytenoid cartilage posteriorly.',
    innervation: 'Overlying laryngeal mucosa at and below the vocal fold receives sensory innervation from the recurrent laryngeal nerve (CN X).',
    bloodSupply: 'Superior and inferior laryngeal arteries.',
    function: 'Provides the resonant elastic edge whose tension and apposition generate vocal fold vibration during phonation.',
    clinical:
      'Lesions of the true vocal fold—such as Reinke edema (chronic smoking), bilateral vocal nodules ("singer’s nodules"), or glottic squamous cell carcinoma—present early with persistent hoarseness.',
  },
  'lateral cricoarytenoid': {
    summary:
      'Paired intrinsic laryngeal muscle lying deep to the thyroid lamina that acts as a primary vocal fold adductor.',
    attachments:
      'Originates from the superior border of the arch of the cricoid cartilage and inserts onto the muscular process of the arytenoid cartilage.',
    innervation: 'Recurrent laryngeal nerve (branch of CN X).',
    bloodSupply: 'Inferior laryngeal artery.',
    function: 'Rotates the arytenoid cartilage medially around its vertical axis to adduct the vocal folds and close the rima glottidis for phonation and airway protection.',
    clinical:
      'Recurrent laryngeal nerve palsy denervates this muscle along with all other intrinsic laryngeal muscles except cricothyroid, producing breathy hoarseness, weak cough, and aspiration risk.',
  },
  'transverse arytenoid': {
    summary:
      'Only unpaired intrinsic muscle of the larynx, bridging the posterior surfaces of the two arytenoid cartilages.',
    attachments:
      'Extends horizontally between the posterior surface and lateral border of one arytenoid cartilage and the corresponding surface of the contralateral arytenoid.',
    innervation: 'Bilateral recurrent laryngeal nerves (branches of CN X).',
    bloodSupply: 'Inferior laryngeal artery.',
    function: 'Draws the arytenoid cartilages together to close the posterior (intercartilaginous) portion of the rima glottidis during phonation and swallowing.',
    clinical:
      'Works synergistically with the lateral cricoarytenoid and oblique arytenoid muscles as a laryngeal sphincter; bilateral recurrent laryngeal nerve injury eliminates active glottic control and can cause stridor and airway obstruction.',
  },
  'rhomboid major': {
    summary:
      'Quadrilateral superficial extrinsic back muscle lying deep to the trapezius between the upper thoracic spine and medial scapula.',
    attachments:
      'Originates from the spinous processes of T2–T5 and supraspinous ligament; inserts onto the medial border of the scapula from the root of the spine to the inferior angle.',
    innervation: 'Dorsal scapular nerve (C5).',
    bloodSupply: 'Dorsal scapular artery.',
    function: 'Retracts, elevates, and downwardly rotates the scapula, keeping its medial border anchored against the thoracic wall.',
    clinical:
      'Dorsal scapular nerve injury weakens scapular retraction and produces subtle lateral displacement and winging of the inferior angle of the scapula when lowering the arm.',
  },
  'rhomboid minor': {
    summary:
      'Narrow cylindrical superficial extrinsic back muscle positioned immediately superior to rhomboid major.',
    attachments:
      'Originates from the inferior nuchal ligament and spinous processes of C7–T1; inserts onto the medial border of the scapula at the root of the scapular spine.',
    innervation: 'Dorsal scapular nerve (C5).',
    bloodSupply: 'Dorsal scapular artery.',
    function: 'Retracts and stabilizes the scapula against the posterior rib cage during upper-limb movements.',
    clinical:
      'Entrapment of the dorsal scapular nerve within the middle scalene causes aching medial scapular pain and weakened scapular retraction.',
  },
  'levator scapulae': {
    summary:
      'Strap-like muscle bridging the upper cervical spine and superior medial scapula, forming part of the floor of the posterior triangle of the neck.',
    attachments:
      'Originates from the posterior tubercles of the transverse processes of C1–C4; inserts onto the medial border of the scapula from the superior angle to the root of the spine.',
    innervation: 'Anterior rami of C3–C4 and dorsal scapular nerve (C5).',
    bloodSupply: 'Dorsal scapular and transverse cervical arteries.',
    function: 'Elevates the scapula, downwardly rotates the glenoid cavity, and laterally flexes the cervical spine when the scapula is fixed.',
    clinical:
      'A frequent source of myofascial neck-shoulder pain and tenderness at the superior scapular angle; the spinal accessory nerve (CN XI) crosses directly superficial to it in the posterior triangle, making it a surgical landmark.',
  },
  'flexor digitorum superficialis': {
    summary:
      'Largest superficial-to-intermediate flexor of the anterior forearm, forming the sole muscle of the intermediate layer.',
    attachments:
      'Humeroulnar head from the medial epicondyle and coronoid process, radial head from the anterior oblique line of the radius; four tendons split at the proximal phalanges (Camper chiasm) to insert on the sides of the middle phalanges of digits 2–5.',
    innervation: 'Median nerve (C7–T1).',
    bloodSupply: 'Ulnar and radial arteries.',
    function: 'Flexes the proximal interphalangeal (PIP) and metacarpophalangeal (MCP) joints of digits 2–5 and assists wrist flexion.',
    clinical:
      'The median nerve and ulnar artery pass deep to its fibrous tendinous arch (a potential entrapment site). Tested selectively by flexing one finger’s PIP joint while holding the other fingers fully extended to neutralize FDP.',
  },
  'flexor digitorum profundus': {
    summary:
      'Deep anterior forearm flexor lying along the ulna and interosseous membrane, giving rise to four deep digital flexor tendons.',
    attachments:
      'Originates from the proximal three-quarters of the anterior/medial ulna and interosseous membrane; tendons traverse the carpal tunnel and pierce the FDS chiasm to insert on the palmar bases of the distal phalanges of digits 2–5.',
    innervation:
      'Dual innervation: lateral half (digits 2–3) by anterior interosseous nerve (median, C8–T1); medial half (digits 4–5) by ulnar nerve (C8–T1).',
    bloodSupply: 'Ulnar and anterior interosseous arteries.',
    function: 'Sole flexor of the distal interphalangeal (DIP) joints of digits 2–5; also assists PIP, MCP, and wrist flexion.',
    clinical:
      'Closed avulsion of the FDP tendon from the distal phalanx ("jersey finger," most often the ring finger) abolishes active DIP flexion. High median palsy causes loss of lateral DIP flexion ("hand of benediction" on attempting a fist), whereas ulnar palsy weakens medial DIP flexion.',
  },
  capitate: {
    summary:
      'Largest carpal bone, occupying the center of the distal carpal row and serving as the mechanical keystone of the wrist.',
    attachments:
      'Articulates proximally with the lunate and scaphoid, laterally with the trapezoid, medially with the hamate, and distally predominantly with the 3rd metacarpal.',
    bloodSupply: 'Dorsal and palmar carpal arches entering distally with retrograde flow toward the proximal pole.',
    function: 'Transmits axial forces from the 3rd metacarpal to the proximal carpal row and forms the central axis of wrist motion.',
    clinical:
      'High-energy wrist hyperextension or perilunate dislocations can fracture the capitate neck; like the scaphoid, its retrograde blood supply puts the proximal pole at risk of avascular necrosis and nonunion.',
  },
  trapezoid: {
    summary:
      'Smallest, wedge-shaped bone of the distal carpal row, wedged tightly between the trapezium and capitate.',
    attachments:
      'Articulates proximally with the scaphoid, laterally with the trapezium, medially with the capitate, and distally with the base of the 2nd metacarpal.',
    bloodSupply: 'Dorsal and palmar carpal branches of the radial artery.',
    function: 'Provides a rigid, stable keystone base for the 2nd metacarpal during precision pinch and power grip.',
    clinical:
      'Deeply recessed and reinforced by strong intercarpal ligaments, making it the least commonly fractured carpal bone (<1% of carpal fractures), typically seen only after high-energy axial loading along the index ray.',
  },
  'external iliac vein': {
    summary:
      'Major deep pelvic vein continuing directly from the femoral vein proximal to the inguinal ligament and ascending along the pelvic brim.',
    attachments:
      'Runs medial (and slightly posterior) to the external iliac artery along the iliopectineal line, receives the inferior epigastric and deep circumflex iliac veins, and joins the internal iliac vein anterior to the sacroiliac joint to form the common iliac vein.',
    function: 'Returns virtually all venous blood from the lower limb and lower anterior abdominal wall toward the inferior vena cava.',
    clinical:
      'Primary conduit for proximal propagation of lower-extremity deep venous thrombosis (DVT) toward the IVC and pulmonary arteries; compression by pelvic masses or iliac lymphadenopathy produces unilateral leg edema.',
  },
  'superior pharyngeal constrictor': {
    summary:
      'Uppermost of the three overlapping circular skeletal muscles forming the posterior and lateral walls of the pharynx.',
    attachments:
      'Originates from the pterygoid hamulus, pterygomandibular raphe, and posterior mylohyoid line of the mandible; inserts posteriorly into the midline pharyngeal raphe and pharyngeal tubercle of the occipital bone.',
    innervation: 'Pharyngeal plexus (vagus nerve, CN X).',
    bloodSupply: 'Ascending pharyngeal and tonsillar branch of the facial artery.',
    function: 'Initiates sequential pharyngeal peristalsis during swallowing and forms Passavant ridge to seal the nasopharynx against regurgitation.',
    clinical:
      'The superior gap between its upper border and the skull base (sinus of Morgagni) transmits the auditory tube and levator veli palatini; vagal lesions cause dysphagia and nasal regurgitation of liquids.',
  },
  'middle pharyngeal constrictor': {
    summary:
      'Fan-shaped middle circular muscle of the pharynx, partially overlapping the inferior margin of the superior constrictor.',
    attachments:
      'Originates from the greater and lesser horns of the hyoid bone and lower stylohyoid ligament; fans posteriorly to insert into the midline pharyngeal raphe.',
    innervation: 'Pharyngeal plexus (vagus nerve, CN X).',
    bloodSupply: 'Ascending pharyngeal and superior thyroid arteries.',
    function: 'Constricts the oropharynx sequentially during the pharyngeal phase of deglutition to propel the food bolus inferiorly.',
    clinical:
      'The glossopharyngeal nerve (CN IX) and stylopharyngeus muscle enter the pharyngeal wall through the gap between the superior and middle constrictors; neuromuscular impairment causes oropharyngeal dysphagia and aspiration.',
  },
  'inferior pharyngeal constrictor': {
    summary:
      'Lowest and thickest circular pharyngeal muscle, composed of an oblique thyropharyngeus part and a horizontal cricopharyngeus part.',
    attachments:
      'Thyropharyngeus originates from the oblique line of the thyroid cartilage to the pharyngeal raphe; cricopharyngeus loops horizontally from one side of the cricoid cartilage to the other without a raphe, forming the upper esophageal sphincter.',
    innervation: 'Pharyngeal plexus (CN X) with contributions from the external and recurrent laryngeal nerves.',
    bloodSupply: 'Inferior thyroid and ascending pharyngeal arteries.',
    function: 'Propels the swallowed bolus into the esophagus while tonic cricopharyngeus contraction prevents aerophagia and esophagopharyngeal reflux.',
    clinical:
      'Killian dehiscence (triangle) between the oblique thyropharyngeus and horizontal cricopharyngeus is an anatomic weak point where elevated pharyngeal pressure causes mucosal/submucosal herniation—a Zenker (pharyngoesophageal) diverticulum presenting with dysphagia, halitosis, and regurgitation of undigested food.',
  },
  'posterior descending artery': {
    summary:
      'Coronary artery branch (posterior interventricular artery) descending in the posterior interventricular sulcus toward the cardiac apex.',
    attachments:
      'Arises from the right coronary artery in ~85% of hearts (right-dominant), from the left circumflex artery in ~8% (left-dominant), or from both in ~7% (codominant).',
    function: 'Perfuses the inferior left ventricular wall, posterior third of the interventricular septum, and the posteromedial papillary muscle.',
    clinical:
      'Occlusion causes inferior wall STEMI (ST elevations in leads II, III, aVF) and can cause ischemic rupture of the single-supply posteromedial papillary muscle, producing acute severe mitral regurgitation and cardiogenic shock.',
  },
  'trochlear nerve': {
    summary:
      'Smallest cranial nerve (CN IV) and the only cranial nerve to emerge from the dorsal (posterior) aspect of the brainstem, decussating completely in the superior medullary velum.',
    attachments:
      'Courses around the cerebral peduncle, travels in the lateral wall of the cavernous sinus, and enters the orbit via the superior orbital fissure outside the common tendinous ring to supply the contralateral superior oblique muscle.',
    function: 'Purely somatic motor to the superior oblique muscle, which intorts, depresses (especially in adduction), and abducts the eyeball.',
    clinical:
      'Long intracranial course makes CN IV vulnerable to closed head trauma; palsy causes vertical diplopia worsened by looking down and in (e.g., descending stairs or reading) with compensatory head tilt away from the affected eye.',
  },
  'dural venous sinuses': {
    summary:
      'Valveless, endothelium-lined venous channels formed between the periosteal and meningeal layers of the dura mater that drain cerebral venous blood and cerebrospinal fluid into the internal jugular veins.',
    function:
      'Collect superficial and deep cerebral veins as well as CSF via arachnoid granulations, funneling venous outflow through the confluence of sinuses, transverse, and sigmoid sinuses to the jugular foramen.',
    clinical:
      'Lack of valves allows bidirectional spread of infection from the face, paranasal sinuses, or mastoid air cells. Cerebral venous sinus thrombosis (associated with hypercoagulable states, OCPs, pregnancy, or infection) causes severe headache, papilledema, focal deficits, or hemorrhagic venous infarction.',
    reading: centralNervousSystem,
  },
  'superior sagittal sinus': {
    summary:
      'Midline dural venous sinus running posteriorly along the attached superior margin of the falx cerebri from the crista galli to the confluence of sinuses.',
    function:
      'Drains the superior cerebral veins and receives CSF resorption through arachnoid granulations projecting into its lateral venous lacunae.',
    clinical:
      'Most frequent site of dural venous sinus thrombosis. Bridging veins entering the sinus tear in acceleration–deceleration trauma (especially in elderly or infants), producing crescent-shaped subdural hematomas.',
    reading: centralNervousSystem,
  },
  'inferior sagittal sinus': {
    summary:
      'Small midline dural venous sinus coursing posteriorly along the free inferior border of the falx cerebri above the corpus callosum.',
    function:
      'Drains venous blood from the medial cerebral hemispheres and falx cerebri, joining the great cerebral vein of Galen to form the straight sinus.',
    clinical:
      'Thrombosis is uncommon in isolation but can extend from the straight sinus or deep cerebral venous system, risking bilateral thalamic venous congestion.',
    reading: centralNervousSystem,
  },
  'straight sinus': {
    summary:
      'Midline dural venous sinus located at the junction of the falx cerebri and tentorium cerebelli, formed by the union of the inferior sagittal sinus and great cerebral vein (of Galen).',
    function:
      'Drains the deep cerebral venous system (internal cerebral veins, basal veins of Rosenthal, thalami, and basal ganglia) posteriorly to the confluence of sinuses.',
    clinical:
      'Deep cerebral venous / straight sinus thrombosis causes bilateral thalamic and basal ganglia edema or hemorrhagic infarction, presenting with altered consciousness, gaze palsy, and rapid neurological decline.',
    reading: centralNervousSystem,
  },
  'cavernous sinus': {
    summary:
      'Paired trabeculated dural venous sinus flanking the sella turcica and sphenoid body, traversed internally by the internal carotid artery and CN VI and bordered laterally by CN III, IV, V₁, and V₂.',
    function:
      'Receives venous blood from the ophthalmic veins, sphenoparietal sinus, and superficial middle cerebral vein, draining posteriorly via the superior and inferior petrosal sinuses.',
    clinical:
      'Cavernous sinus thrombosis (e.g., from midface "danger triangle" or sphenoid sinus infection) causes fever, chemosis, proptosis, and ophthalmoplegia—CN VI is classically affected first because it runs freely within the sinus lumen. Carotid–cavernous fistula produces pulsatile exophthalmos and an orbital bruit.',
    reading: centralNervousSystem,
  },
  'intercavernous sinus': {
    summary:
      'Anterior and posterior dural venous channels crossing the midline across the sella turcica to connect the left and right cavernous sinuses around the pituitary stalk.',
    function:
      'Equalizes venous pressure and provides direct collateral venous drainage between the paired cavernous sinuses.',
    clinical:
      'Provides the anatomic pathway by which unilateral cavernous sinus thrombosis rapidly spreads to become bilateral within 24–48 hours; also a source of venous bleeding during transsphenoidal pituitary surgery.',
    reading: centralNervousSystem,
  },
  'superior petrosal sinus': {
    summary:
      'Paired dural venous sinus running along the superior border of the petrous temporal bone within the attached margin of the tentorium cerebelli.',
    function:
      'Drains venous blood posteriorly from the cavernous sinus into the junction of the transverse and sigmoid sinuses.',
    clinical:
      'Lies directly above the trigeminal ganglion and petrous apex; petrous apicitis (Gradenigo syndrome) or tentorial meningiomas can compress adjacent cranial nerves V and VI.',
    reading: centralNervousSystem,
  },
  'inferior petrosal sinus': {
    summary:
      'Paired dural venous sinus coursing posterolaterally along the petro-occipital fissure from the posterior cavernous sinus to the jugular bulb.',
    function:
      'Directly drains the cavernous sinus and pituitary venous outflow into the internal jugular vein at the jugular foramen.',
    clinical:
      'Bilateral inferior petrosal sinus sampling (IPSS) measures central-to-peripheral ACTH gradients to distinguish Cushing disease (pituitary adenoma) from ectopic ACTH secretion.',
    reading: centralNervousSystem,
  },
  'transverse sinus': {
    summary:
      'Paired dural venous sinus coursing laterally from the confluence of sinuses along the attached margin of the tentorium cerebelli within a groove on the occipital bone.',
    function:
      'Conveys venous blood from the superior sagittal and straight sinuses laterally before curving inferiorly as the sigmoid sinus (the right transverse sinus is frequently dominant).',
    clinical:
      'Transverse sinus stenosis is strongly associated with idiopathic intracranial hypertension (pseudotumor cerebri); thrombosis can mimic migraine or cause venous infarction of the temporal lobe via the vein of Labbé.',
    reading: centralNervousSystem,
  },
  'sigmoid sinus': {
    summary:
      'S-shaped continuation of the transverse sinus curving inferomedially along the posterior aspect of the mastoid temporal bone to exit the jugular foramen as the internal jugular vein.',
    function:
      'Serves as the final dural venous conduit channeling intracranial venous outflow into the internal jugular vein.',
    clinical:
      'Directly separated from the mastoid air cells by a thin bony plate; acute or chronic coalescent mastoiditis can erode into the sinus and cause septic sigmoid sinus thrombosis.',
    reading: centralNervousSystem,
  },
  'white matter of spinal cord': {
    summary:
      'Peripheral myelinated ascending and descending axon tracts organized into dorsal (posterior), lateral, and ventral (anterior) funiculi surrounding the central H-shaped gray matter.',
    bloodSupply:
      'Single anterior spinal artery (anterior two-thirds, including corticospinal and spinothalamic tracts) and paired posterior spinal arteries (dorsal columns).',
    function:
      'Conducts ascending somatosensory pathways (dorsal columns–medial lemniscus for vibration/proprioception; spinothalamic tract for pain/temperature) and descending motor pathways (lateral corticospinal tract).',
    clinical:
      'Selective white matter tract lesions produce classic syndromes: subacute combined degeneration (vitamin B₁₂ deficiency) affects dorsal columns and lateral corticospinal tracts; tabes dorsalis damages dorsal columns; anterior spinal artery occlusion spares dorsal column sensation.',
    reading: centralNervousSystem,
  },
  'anterior horn of spinal cord': {
    summary:
      'Ventral gray matter column of the spinal cord housing the cell bodies of alpha and gamma lower motor neurons that exit via the ventral roots to innervate skeletal muscle.',
    bloodSupply: 'Sulcal (central) branches of the anterior spinal artery.',
    function:
      'Serves as the final common pathway for somatic motor output, integrating descending upper motor neuron commands and segmental spinal reflexes.',
    clinical:
      'Selective degeneration of anterior horn cells causes pure lower motor neuron signs (flaccid paralysis, fasciculations, atrophy, hyporeflexia) in poliovirus infection, spinal muscular atrophy (SMN1), and—combined with UMN signs—amyotrophic lateral sclerosis (ALS).',
    reading: centralNervousSystem,
  },
  'posterior horn of spinal cord': {
    summary:
      'Dorsal gray matter column of the spinal cord (including substantia gelatinosa and nucleus proprius) receiving primary sensory afferents from dorsal root ganglia.',
    bloodSupply: 'Paired posterior spinal arteries and pial arterial plexus.',
    function:
      'Processes and modulates nociceptive, thermal, and light-touch inputs; second-order spinothalamic neurons decussate in the anterior white commissure to ascend contralaterally.',
    clinical:
      'Central cord lesions such as syringomyelia initially disrupt crossing spinothalamic fibers from the posterior horns in the anterior white commissure, causing bilateral cape-like loss of pain and temperature with preserved vibration/proprioception.',
    reading: centralNervousSystem,
  },
  'spinal cord gray matter horns': {
    summary:
      'Central butterfly-shaped gray matter of the spinal cord comprising sensory dorsal (posterior) horns, motor ventral (anterior) horns, and—from T1 to L2—sympathetic lateral horns.',
    bloodSupply: 'Anterior and posterior spinal arteries via central sulcal and radial perforating branches.',
    function:
      'Mediates segmental sensory processing, spinal reflex arcs, autonomic preganglionic outflow (T1–L2), and lower motor neuron output.',
    clinical:
      'Central gray matter expansion (syringomyelia, intramedullary tumor) produces dissociated sensory loss followed by lower motor neuron weakness at the affected myotomes.',
    reading: centralNervousSystem,
  },
  'cauda equina': {
    summary:
      'Bundle of descending lumbosacral ventral and dorsal nerve roots (L2–Co1) occupying the lumbar cistern of the subarachnoid space below the conus medullaris (L1–L2 in adults).',
    function:
      'Transmits lower-limb motor and sensory fibers as well as somatic and autonomic (parasympathetic S2–S4) innervation to the bladder, bowel, and perineum.',
    clinical:
      'Cauda equina syndrome (surgical emergency from massive central disc herniation, tumor, or epidural abscess) causes saddle anesthesia, urinary retention/overflow incontinence, asymmetric radicular leg pain, and lower motor neuron weakness with absent ankle jerks. Lumbar puncture is performed safely at L3–L4 or L4–L5 in this cistern.',
    reading: centralNervousSystem,
  },
  'phrenic nerve': {
    summary:
      'Mixed somatic motor and sensory nerve arising from the C3–C5 ventral rami ("C3, 4, 5 keeps the diaphragm alive"), descending on the anterior scalene and anterior to the lung root along the fibrous pericardium.',
    attachments:
      'Courses anterior to the anterior scalene muscle, enters the thorax between the subclavian artery and vein, passes anterior to the pulmonary hilum between the fibrous pericardium and mediastinal pleura, and terminates on the diaphragm.',
    function:
      'Sole motor innervation to the ipsilateral hemidiaphragm and somatic sensory supply to the central diaphragmatic pleura, mediastinal pleura, fibrous pericardium, and central diaphragmatic peritoneum.',
    clinical:
      'Unilateral injury (e.g., mediastinal tumor, cardiothoracic surgery, or interscalene block) causes ipsilateral hemidiaphragm elevation and paradoxical upward movement on fluoroscopic sniff test. Diaphragmatic irritation refers pain to the C3–C5 shoulder tip (Kehr sign).',
    reading: statPearls('Phrenic Nerve', 513325),
  },
  'recurrent laryngeal nerve': {
    summary:
      'Branch of the vagus nerve (CN X) with asymmetric thoracic loops: the left hooks under the aortic arch lateral to the ligamentum arteriosum, while the right loops beneath the right subclavian artery before both ascend in the tracheoesophageal grooves.',
    attachments:
      'Ascends in the tracheoesophageal groove closely related to the inferior thyroid artery and posterior thyroid capsule, entering the larynx posterior to the cricothyroid joint.',
    function:
      'Motor innervation to all intrinsic laryngeal muscles except the cricothyroid (supplied by the external branch of the superior laryngeal nerve), plus sensory innervation to laryngeal mucosa below the vocal folds.',
    clinical:
      'Unilateral injury (thyroidectomy, aortic arch aneurysm / Ortner syndrome, Pancoast or mediastinal tumor) causes hoarseness and a weak breathy voice; bilateral injury leaves vocal folds adducted in the midline, causing life-threatening inspiratory stridor.',
    reading: statPearls('Recurrent Laryngeal Nerve', 557710),
  },
};

const ALIASES: Record<string, string> = {
  spinalis: 'spinalis thoracis',
  triquetrum: 'triquetral',
  'posterior interventricular branch of right coronary artery': 'posterior descending artery',
  'posterior interventricular branch of left coronary artery': 'posterior descending artery',
  'posterior interventricular artery': 'posterior descending artery',
  pda: 'posterior descending artery',
  'trochlea of superior oblique': 'superior oblique',
  'trochlea of left superior oblique': 'superior oblique',
  'trochlea of right superior oblique': 'superior oblique',
  'arch of aorta': 'aortic arch',
  'thoracic aorta': 'descending thoracic aorta',
  'left cardiac atrium': 'left atrium',
  'right cardiac atrium': 'right atrium',
  'left cardiac ventricle': 'left ventricle',
  'right cardiac ventricle': 'right ventricle',
  'anterior interventricular branch of left coronary artery': 'left anterior descending artery',
  'anterior interventricular artery': 'left anterior descending artery',
  lad: 'left anterior descending artery',
  'circumflex branch of left coronary artery': 'left circumflex artery',
  'circumflex artery': 'left circumflex artery',
  lcx: 'left circumflex artery',
  'bicuspid valve': 'mitral valve',
  'left atrioventricular valve': 'mitral valve',
  'right atrioventricular valve': 'tricuspid valve',
  'pulmonic valve': 'pulmonary valve',
  lung: 'lungs',
  'main bronchus proper': 'main bronchus',
  'primary bronchus': 'main bronchus',
  'manubrium of sternum': 'manubrium',
  'cervical vertebra 1': 'atlas',
  'first cervical vertebra': 'atlas',
  c1: 'atlas',
  'cervical vertebra 2': 'axis',
  'second cervical vertebra': 'axis',
  c2: 'axis',
  'sacrum and coccyx': 'sacrum',
  'intervertebral disk': 'intervertebral disc',
  'flexor retinaculum of wrist': 'flexor retinaculum',
  'transverse carpal ligament': 'flexor retinaculum',
  'os coxae': 'hip bone',
  'innominate bone': 'hip bone',
  'pelvic bone': 'hip bone',
  'peroneus longus': 'fibularis longus',
  'peroneus brevis': 'fibularis brevis',
  'anterior cruciate ligament of knee': 'anterior cruciate ligament',
  acl: 'anterior cruciate ligament',
  'posterior cruciate ligament of knee': 'posterior cruciate ligament',
  pcl: 'posterior cruciate ligament',
  'tibial collateral ligament': 'medial collateral ligament',
  mcl: 'medial collateral ligament',
  'fibular collateral ligament': 'lateral collateral ligament',
  lcl: 'lateral collateral ligament',
  'superficial mcl': 'superficial part of tibial collateral ligament',
  'deep mcl': 'deep part of tibial collateral ligament',
  'knee menisci': 'meniscus',
  'suprarenal gland': 'adrenal gland',
  'vas deferens': 'ductus deferens',
  'external abdominal oblique': 'external oblique',
  'celiac artery': 'celiac trunk',
  'hepatic portal vein': 'portal vein',
  'posterior crico-arytenoid': 'posterior cricoarytenoid',
  'posterior cricoarytenoid muscle': 'posterior cricoarytenoid',
  'cricothyroid muscle': 'cricothyroid',
  'hyoid': 'hyoid bone',
  thyroid: 'thyroid gland',
  'cricothyroid membrane': 'median cricothyroid ligament',
  'cricothyroid ligament': 'median cricothyroid ligament',
  ijv: 'internal jugular vein',
  'pulmonary hilum': 'hilum of lung',
  'lung hilum': 'hilum of lung',
  hilum: 'hilum of lung',
  'lingula of lung': 'lingula',
  'lingula of left lung': 'lingula',
  'lingula of the left upper lobe': 'lingula',
  'mesencephalon': 'midbrain',
  'midbrain tegmentum': 'midbrain',
  'cerebellar hemisphere': 'cerebellum',
  'lateral hemisphere of cerebellum': 'cerebellum',
  'paravermis of cerebellum': 'cerebellum',
  'cerebellar vermis': 'cerebellum',
  aca: 'anterior cerebral artery',
  mca: 'middle cerebral artery',
  pca: 'posterior cerebral artery',
  acom: 'anterior communicating artery',
  pcom: 'posterior communicating artery',
  ethmoid: 'ethmoid bone',
  'internal abdominal oblique': 'internal oblique',
  'transverse abdominis': 'transversus abdominis',
  'transversus abdominalis': 'transversus abdominis',
  'serratus posterior superior': 'serratus posterior',
  'serratus posterior inferior': 'serratus posterior',
  'iliocostalis cervicis': 'iliocostalis',
  'iliocostalis thoracis': 'iliocostalis',
  'iliocostalis lumborum': 'iliocostalis',
  'longissimus capitis': 'longissimus',
  'longissimus cervicis': 'longissimus',
  'longissimus thoracis': 'longissimus',
  pubococcygeus: 'levator ani',
  puborectalis: 'levator ani',
  iliococcygeus: 'levator ani',
  'tendinous arch of levator ani': 'levator ani',
  ischiococcygeus: 'coccygeus',
  'brachiocephalic artery': 'brachiocephalic trunk',
  'innominate artery': 'brachiocephalic trunk',
  'innominate vein': 'brachiocephalic vein',
  'common hepatic artery': 'hepatic artery',
  'hepatic artery proper': 'hepatic artery',
  'superior mesenteric vein': 'mesenteric vein',
  'inferior mesenteric vein': 'mesenteric vein',
  smv: 'mesenteric vein',
  imv: 'mesenteric vein',
  'metacarpal bone': 'metacarpal',
  'metatarsal bone': 'metatarsal',
  'carpal bone': 'carpal',
  'tarsal bone': 'tarsal',
  'cuboid bone': 'cuboid',
  'navicular bone': 'navicular',
  'navicular bone of foot': 'navicular',
  'cuneiform bone': 'cuneiform',
  'medial cuneiform': 'cuneiform',
  'intermediate cuneiform': 'cuneiform',
  'lateral cuneiform': 'cuneiform',
  'medial cuneiform bone': 'cuneiform',
  'intermediate cuneiform bone': 'cuneiform',
  'lateral cuneiform bone': 'cuneiform',
  'patellar tendon': 'patellar ligament',
  'achilles tendon': 'calcaneal tendon',
  achilles: 'calcaneal tendon',
  'tendo calcaneus': 'calcaneal tendon',
  'iliotibial band': 'iliotibial tract',
  'it band': 'iliotibial tract',
  'intercostal nerves': 'intercostal nerve',
  'ganglia of sympathetic trunk': 'sympathetic trunk',
  'sympathetic nerves': 'sympathetic trunk',
  'inferior tracheobronchial lymph nodes': 'mediastinal lymph nodes',
  'superior tracheobronchial lymph nodes': 'mediastinal lymph nodes',
  'paratracheal thoracic lymph nodes': 'mediastinal lymph nodes',
  'pretracheal lymph nodes': 'mediastinal lymph nodes',
  'lateral pericardial lymph nodes': 'mediastinal lymph nodes',
  'prepericardial lymph nodes': 'mediastinal lymph nodes',
  pericardium: 'fibrous pericardium',
  'pericardial sac': 'fibrous pericardium',
  'lymph node of ligamentum arteriosum': 'mediastinal lymph nodes',
  'trigeminal nerve (v)': 'trigeminal nerve',
  'facial nerve (vii)': 'facial nerve',
  'glossopharyngeal nerve (ix)': 'glossopharyngeal nerve',
  'accessory nerve (xi)': 'accessory nerve',
  'hypoglossal nerve (xii)': 'hypoglossal nerve',
  'common peroneal nerve': 'common fibular nerve',
  'deep peroneal nerve': 'deep fibular nerve',
  'superficial peroneal nerve': 'superficial fibular nerve',
  'abdominal para-aortic lymph nodes': 'para-aortic lymph nodes',
  'aortic lymph nodes': 'para-aortic lymph nodes',
  'lumbar lymph nodes': 'para-aortic lymph nodes',
  'transverse mesocolon': 'mesocolon',
  'sigmoid mesocolon': 'mesocolon',
  'superficial inguinal lymph nodes': 'inguinal lymph nodes',
  'deep inguinal lymph nodes': 'inguinal lymph nodes',
  'poupart ligament': 'inguinal ligament',
  'hepatoduodenal ligament': 'lesser omentum',

  // Reproductive & Mammary
  'deferent duct': 'ductus deferens',
  'cooper ligaments': 'suspensory ligaments',
  'suspensory ligaments of breast': 'suspensory ligaments',
  fat: 'breast fat',
  'hair of head': 'hair',
  eyebrow: 'hair',
  'pubic hair': 'hair',

  // Endocrine
  'pineal gland': 'pineal body',

  // Urinary
  'outer cortex of kidney': 'renal cortex',
  'fundus of urinary bladder dome': 'urinary bladder dome',
  'fundus of urinary bladder base': 'urinary bladder',
  'urinary bladder neck smooth muscle': 'urinary bladder neck',
  'urinary bladder neck smooth': 'urinary bladder neck',

  // Lymphatic
  'lobe of thymus': 'thymus',
  'thymus lobe': 'thymus',
  'efferent lymph node': 'efferent lymphatic vessel',
  'gastric surface of spleen': 'spleen',
  'diaphragmatic surface of spleen': 'spleen',
  'colic surface of spleen': 'spleen',
  'renal surface of spleen': 'spleen',

  // Cardiac
  'wall of ventricle': 'ventricular myocardium',

  // Sensory & Eye
  'optic choroid': 'choroid',
  'ora serrata of retina': 'ora serrata',
  'corneo scleral junction': 'corneoscleral junction',
  "schlemm's canal": 'schlemm canal',
  'vitreous body': 'vitreous humor',
  'bulbar conjunctiva': 'conjunctiva',
  'anterior chamber of eyeball': 'anterior chamber',
  'optic part of retina': 'retina',
  'choroid plexus of cerebral hemisphere': 'choroid plexus',
  ciliary: 'ciliary muscle',

  // Digestive
  caecum: 'cecum',
  'vermiform appendix': 'appendix',
  'ileocecal valve': 'ileocecal junction',
  'taenia libera': 'taeniae coli',
  'taenia mesocolica': 'taeniae coli',
  'taenia omentalis': 'taeniae coli',
  'epiploic appendage of transverse colon': 'epiploic appendage',
  'proximal part of ileum': 'ileum',
  'middle part of ileum': 'ileum',
  'distal part of ileum': 'ileum',
  'ileum terminal': 'ileum',
  'proximal part of jejunum': 'jejunum',
  'middle part of jejunum': 'jejunum',
  'distal part of jejunum': 'jejunum',
  'parenchyma of pancreas': 'pancreas',
  'head of pancreas': 'pancreas',
  'neck of pancreas': 'pancreas',
  'tail of pancreas': 'pancreas',
  'uncinate process': 'pancreas',
  'pancreatic duct tree': 'pancreatic duct',
  'dorsal pancreatic duct': 'pancreatic duct',
  'ventral pancreatic duct': 'pancreatic duct',
  'hepatic flexure of colon': 'ascending colon',
  'splenic flexure of colon': 'descending colon',
  'left duct of caudate lobe of liver': 'intrahepatic biliary tree',
  'sphincter of hepatopancreatic ampulla': 'sphincter of oddi',
  'caudate lobe': 'caudate lobe of liver',
  'quadrate lobe': 'quadrate lobe of liver',
  'diaphragmatic surface of liver': 'liver',
  'gastric impression of liver': 'liver',
  'suprarenal impression of liver': 'liver',
  'renal impression of liver': 'liver',
  'duodenal impression of liver': 'liver',
  'esophageal impression of liver': 'liver',
  'colic impression of liver': 'liver',
  'mesentery of small intestine': 'mesentery',
  omentum: 'greater omentum',
  'duodenum superior': 'duodenum',
  'duodenal ampulla': 'duodenum',
  'duodenum descending': 'duodenum',
  'duodenum ascending': 'duodenum',
  'duodenum horizontal': 'duodenum',
  'posterior part of tongue': 'tongue',
  'dorsal tongue': 'tongue',
  'ventral tongue': 'tongue',
  'fungiform papillae': 'tongue',
  'circumvallate papillae': 'tongue',
  'mucosa of soft palate': 'soft palate',
  'frenulum of upper lip': 'labial frenulum',
  'frenulum of lower lip': 'labial frenulum',
  'gingiva of lower jaw': 'gingiva',
  'ginviva of upper jaw': 'gingiva',
  'gingiva of upper jaw': 'gingiva',
  'set of lower jaw teeth': 'teeth',
  'set of upper jaw teeth': 'teeth',
  'anterior intercavernous sinus': 'intercavernous sinus',
  'posterior intercavernous sinus': 'intercavernous sinus',
  'cauda equina (lumbar portion)': 'cauda equina',
  'spinal cord and lumbar cauda equina': 'cauda equina',
  'phrenic nerve (estimated course)': 'phrenic nerve',
  'phrenic nerves (estimated courses)': 'phrenic nerve',
  'recurrent laryngeal nerve (estimated course)': 'recurrent laryngeal nerve',
  'recurrent laryngeal nerves (estimated courses)': 'recurrent laryngeal nerve',
};

const ORDINAL_RIB =
  /^(?:(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|true|false|floating|\d+(?:st|nd|rd|th)?)\s+)?rib(?:\s+\d+)?$/;
const ORDINAL_METACARPAL =
  /^(?:(?:first|second|third|fourth|fifth|\d+(?:st|nd|rd|th)?)\s+)?metacarpal(?:\s+bone)?(?:\s+\d+)?$/;
const ORDINAL_METATARSAL =
  /^(?:(?:first|second|third|fourth|fifth|\d+(?:st|nd|rd|th)?)\s+)?metatarsal(?:\s+bone)?(?:\s+\d+)?$/;

const ORDINAL_VERTEBRA =
  /^(?:(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|\d+(?:st|nd|rd|th)?)\s+)?(cervical|thoracic|lumbar)\s+vertebra(?:\s+\d+)?$/;

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/\s*\((?:left|right)\)\s*$/g, '')
    .replace(/^(?:left|right)\s+/g, '')
    .replace(/\s+[a-z]$/g, '')
    .replace(/\s+extraocular\s+muscle$/g, '')
    .replace(/\s+muscle$/g, '')
    .replace(/\s+(?:compact|spongy)\s+bone$/g, '')
    .replace(/crico-arytenoid/g, 'cricoarytenoid')
    .replace(/\bintervertebral\s+disk\b/g, 'intervertebral disc')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripSubpart(key: string, dropSide: boolean): string {
  const side = dropSide ? '(?:(?:left|right)\\s+)?' : '';
  const leadPart = new RegExp(
    `^(?:long|short|medial|lateral|humeral|ulnar|sternocostal|clavicular|abdominal|oblique|straight|ascending|transverse|descending|anterior|posterior|superior|inferior|superficial|deep|basilar|pyramidal|upper|middle|lower|left\\s+anterior|right\\s+anterior|septal|insular|sphenoid|precommunicating|postcommunicating|acromial|spinal)\\s+(?:head|part|lobe|belly|division|portion|leaflet|cusp)\\s+of\\s+${side}`,
  );
  const leadZone = new RegExp(`^(?:zone|trunk|wall|cavity|body|tendon|leaflet|cusp)\\s+of\\s+${side}`);
  let out = key
    .replace(leadPart, '')
    .replace(leadZone, '')
    .replace(/\s+(?:long|short|medial|lateral)(?:\s+head)?$/g, '');
  if (dropSide) {
    out = out.replace(/\s+of\s+(?:left|right)\s+/g, ' of ').replace(/^(?:left|right)\s+/, '');
  }
  return out.trim();
}

function lookupDirect(key: string): MedicalCard | undefined {
  return CARDS[key] ?? CARDS[ALIASES[key] ?? ''];
}

export function medicalCard(name: string): MedicalCard | undefined {
  const raw = name.toLowerCase().trim();
  if (/proper palmar digital branch(?:es)? of (?:(?:left|right) )?median nerve/.test(raw))
    return CARDS['median palmar digital branches'];
  const direct = lookupDirect(raw);
  if (direct) return direct;

  // Check exact match after stripping only trailing (left)/(right) before removing "muscle"
  const rawNoSide = raw.replace(/\s*\((?:left|right)\)\s*$/g, '').trim();
  if (rawNoSide !== raw) {
    const fromNoSide = lookupDirect(rawNoSide);
    if (fromNoSide) return fromNoSide;
  }

  // Try preserving left/right on subpart names first (e.g. "wall of right atrium", "trunk of right coronary artery")
  const rawCleaned = raw
    .replace(/\s*\((?:left|right)\)\s*$/g, '')
    .replace(/\s+[a-z]$/g, '')
    .replace(/\s+extraocular\s+muscle$/g, '')
    .replace(/\s+muscle$/g, '')
    .replace(/\s+(?:compact|spongy)\s+bone$/g, '')
    .replace(/crico-arytenoid/g, 'cricoarytenoid')
    .replace(/\bintervertebral\s+disk\b/g, 'intervertebral disc')
    .replace(/\s+/g, ' ')
    .trim();

  const orbital = rawCleaned.replace(/branch of (?:left|right) oculomotor nerve$/, 'branch of oculomotor nerve');
  const fromRawCleaned = lookupDirect(rawCleaned) ?? lookupDirect(orbital);
  if (fromRawCleaned) return fromRawCleaned;

  const keepSide = stripSubpart(rawCleaned, false);
  if (keepSide !== rawCleaned) {
    const fromKeepSide = lookupDirect(keepSide);
    if (fromKeepSide) return fromKeepSide;
  }

  const norm = normalize(raw);
  const fromNorm = lookupDirect(norm);
  if (fromNorm) return fromNorm;

  if (norm.startsWith('intervertebral disc of ')) return CARDS['intervertebral disc'];
  if (norm.startsWith('nucleus pulposus of intervertebral disc')) return CARDS['nucleus pulposus'];
  if (norm.startsWith('flexor retinaculum of ')) return CARDS['flexor retinaculum'];
  if (norm.startsWith('papillary muscle of heart')) return CARDS['papillary muscle'];
  if (norm.startsWith('subcutaneous abdominal adipose tissue')) {
    return CARDS['subcutaneous abdominal adipose tissue'];
  }
  if (norm.startsWith('palpebral conjunctiva of ')) return CARDS.conjunctiva;
  if (norm.startsWith('tarsal plate of ')) return CARDS['tarsal plate'];
  if (norm.startsWith('hepatovenous segment')) return CARDS['hepatovenous segment'];
  if (
    /^(?:anterolateral|superomedial|inferomedial|anterosuperior|posteroinferior|posteromedial|posterosuperior|anteroinferior)\s+segment(?:\s+\d+)?$/.test(
      norm,
    )
  ) {
    return CARDS['hepatovenous segment'];
  }
  if (/(?:^| )hepatic biliary tree$/.test(norm)) return CARDS['intrahepatic biliary tree'];

  const vert = norm.match(ORDINAL_VERTEBRA);
  if (vert) {
    if (norm === 'cervical vertebra 1' || norm === 'first cervical vertebra') return CARDS.atlas;
    if (norm === 'cervical vertebra 2' || norm === 'second cervical vertebra') return CARDS.axis;
    return CARDS[`${vert[1]} vertebra`];
  }

  const stripped = stripSubpart(norm, true);
  if (stripped !== norm) {
    const fromStripped = lookupDirect(stripped);
    if (fromStripped) return fromStripped;
    const strippedVert = stripped.match(ORDINAL_VERTEBRA);
    if (strippedVert) return CARDS[`${strippedVert[1]} vertebra`];
  }

  // Strip trailing numeric suffix (e.g. "umbilical artery 1", "uncinate process 1")
  const noNum = norm.replace(/\s+\d+$/, '');
  if (noNum !== norm) {
    const fromNoNum = lookupDirect(noNum);
    if (fromNoNum) return fromNoNum;
  }

  if (norm === 'superior pulmonary vein' || norm === 'inferior pulmonary vein') {
    return CARDS['pulmonary vein'];
  }
  if (norm.endsWith('costal cartilage')) return CARDS['costal cartilage'];
  if (norm.endsWith('lingular bronchial tree')) return CARDS['lingular bronchial tree'];
  if (norm.endsWith('segmental bronchial tree')) return CARDS['segmental bronchial tree'];
  if (norm.includes('lingula') && norm.includes('bronchopulmonary segment')) {
    return CARDS.lingula;
  }
  if (norm.endsWith('bronchopulmonary segment')) {
    return CARDS['bronchopulmonary segment'];
  }
  if (/^hilum(?:\s+(?:upper|middle|lower))?$/.test(norm)) return CARDS['hilum of lung'];
  if (ORDINAL_RIB.test(norm)) return CARDS.rib;
  if (ORDINAL_METACARPAL.test(norm)) return CARDS.metacarpal;
  if (ORDINAL_METATARSAL.test(norm)) return CARDS.metatarsal;
  if (/\bphalanx\b/.test(norm)) return CARDS.phalanx;
  if (norm.startsWith('interosseous membrane')) return CARDS['interosseous membrane'];

  return undefined;
}

export const MEDICAL_CARD_COUNT = Object.keys(CARDS).length;
