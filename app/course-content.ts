// The order is intentional. Learners first localize structures, then trace a
// pathway, then use that pathway to account for a clinical finding. Every lab
// belongs to exactly one block. Source text is linked, not embedded.
export type CourseBlock = {
  id: string;
  title: string;
  summary: string;
  systems: string[];
  lessons: string[];
  sections: { title: string; text: string }[];
  sources: { title: string; url: string }[];
};

const michigan = 'https://sites.google.com/a/umich.edu/bluelink/curricula/m1-foundational-anatomy/';
const texas = 'https://anatomy.ttuhscep.edu/';
const openStax = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/';

export const BLOCKS: CourseBlock[] = [
  {
    id: 'foundations',
    title: 'Orientation and body cavities',
    summary:
      'Use the chest to distinguish a body cavity, an organ, its covering and the space between layers.',
    systems: ['Surface anatomy', 'Serous membranes', 'Respiratory'],
    lessons: ['thoracic-map', 'pericardium-pleural-spaces'],
    sections: [
      {
        title: 'Orient yourself before naming a structure',
        text: 'Face the model and locate the sternum, the flat bone at the front of the chest. The patient’s right is on your left. Now rotate the model to a lateral view. The sternum remains anterior to the heart, and the vertebral column remains posterior to it. Give each new structure two such relationships. Now identify the bone that lies immediately anterior to the heart without rotating back.',
      },
      {
        title: 'Divide the trunk into compartments',
        text: 'The cranial cavity continues through the large opening at the skull base into the vertebral canal. Together they house the brain and spinal cord. On the other side of the vertebral bodies, the diaphragm separates the thoracic cavity from the abdominopelvic cavity. Find the liver below its right dome. The abdominal and pelvic portions communicate freely across the pelvic inlet. There is no second diaphragm at that boundary.',
      },
      {
        title: 'Locate the space between the lungs',
        text: 'The mediastinum is the central region between the two pleural sacs. It extends from the sternum to the vertebral column and from the upper opening of the chest to the diaphragm. The heart and its pericardial sac occupy the middle mediastinum. The esophagus descends behind the heart. Trace that front-to-back order in profile, then predict which structure would be closer to the spine on a transverse section.',
      },
      {
        title: 'Distinguish a membrane from its cavity',
        text: 'Imagine pressing a fist into a partly inflated balloon. The layer touching the fist represents visceral serosa, and the outer layer represents parietal serosa. A thin film of fluid occupies the potential space between them. Around a lung these layers are pleura. Around the heart they form the serous pericardium. In the abdomen the corresponding membrane is the peritoneum. These thin layers are easier to see in the linked OpenStax diagram than on the model.',
      },
      {
        title: 'Explain why air in the wrong space matters',
        text: 'When the diaphragm contracts, it flattens and enlarges the thoracic cavity. Normally the pleural surfaces slide while remaining closely coupled, so each lung expands with the chest wall. In a pneumothorax, air enters the pleural space and the lung can recoil inward. Point to the affected side and trace the layers from chest wall to lung. The air in this example lies between the two pleural layers, outside the airways.',
      },
    ],
    sources: [
      {
        title: 'OpenStax · Body cavities and serous membranes, figures 1.15 and 1.17',
        url: openStax + '1-6-anatomical-terminology',
      },
      {
        title: 'Texas Tech · Thoracic wall, pleura and pericardium',
        url: texas + 'cardiovascular_system/thorax_wall_ans.html',
      },
      { title: 'OpenStax · Mechanics of breathing', url: openStax + '22-3-the-process-of-breathing' },
      { title: 'MedlinePlus · Collapsed lung', url: 'https://medlineplus.gov/collapsedlung.html' },
    ],
  },
  {
    id: 'back',
    title: 'Back and spinal cord',
    summary:
      'Read a vertebra in three dimensions and use the route of a nerve root to predict which level a disk can affect.',
    systems: ['Axial skeleton', 'Musculoskeletal', 'Central nervous system', 'Spinal nerves'],
    lessons: [
      'spinal-column',
      'back-muscles-spinal-cord',
      'cord-localization',
      'lumbar-access',
      'cervical-trauma',
    ],
    sections: [
      {
        title: 'Read one vertebra before counting levels',
        text: 'On a typical vertebra, the weight-bearing body lies anteriorly. Two pedicles project backward from it, and the laminae complete the arch behind the spinal canal. The spinous process projects posteriorly and the transverse processes extend laterally. Stack two vertebrae in your mind. Their central openings align to form the vertebral canal, while notches in adjacent pedicles outline a smaller opening on each side for a spinal nerve.',
      },
      {
        title: 'Recognize a region by its landmarks',
        text: 'Cervical vertebrae have openings in their transverse processes. Thoracic vertebrae carry facets for the ribs. Lumbar vertebrae have large bodies that bear increasing load. Most people have seven cervical, twelve thoracic and five lumbar vertebrae. The separate BoneHub scan labels six lumbar vertebrae, a useful reminder to count the levels in the reference you are studying. In profile, the cervical and lumbar curves bow anteriorly and the thoracic curve bows posteriorly.',
      },
      {
        title: 'Follow the cord below the rib cage',
        text: 'The spinal cord usually ends near the L1 or L2 vertebral level in adults. Lower lumbar and sacral nerve roots must descend farther inside the canal to reach their exits. This bundle is the cauda equina. Dura mater surrounds the neural contents, arachnoid lies just deep to the dura, and pia closely covers the cord. Cerebrospinal fluid occupies the subarachnoid space and continues around the descending roots.',
      },
      {
        title: 'Separate roots from branches',
        text: 'Trace a sensory signal from skin toward the cord. Its neuron has a cell body in a dorsal root ganglion, and its central process enters through the dorsal root. Motor axons leave through the ventral root. The roots unite into a short mixed spinal nerve, which divides into dorsal and ventral branches called rami. Both rami carry sensory and motor fibers. The dorsal ramus serves intrinsic back muscles and overlying skin.',
      },
      {
        title: 'Localize a disk herniation',
        text: 'The flexible center of an intervertebral disk, the nucleus pulposus, sits inside a tough fibrous ring. At the typical L4–L5 level, the L4 root exits through the foramen while the L5 root travels past the disk toward a lower exit. A herniation just lateral to the midline can compress the traveling L5 root. A far lateral herniation at that same disk can instead affect the exiting L4 root. Draw both routes.',
      },
    ],
    sources: [
      {
        title: 'OpenStax · Vertebral column and regional curves',
        url: openStax + '7-3-the-vertebral-column',
      },
      { title: 'Texas Tech · Deep back and spinal cord', url: texas + 'schemes/spinalcord_tables.html' },
      {
        title: 'OpenStax · Peripheral nerves and ganglia',
        url: openStax + '13-4-the-peripheral-nervous-system',
      },
      {
        title: 'University at Buffalo · Disk herniation and nerve roots, page 2',
        url: 'https://ubneuro-ccohan.webapps.buffalo.edu/lectures/DiscHerniation2.pdf#page=2',
      },
      {
        title: 'BoneHub · Visible Human Female skeletal reference',
        url: 'https://bonehub.github.io/Educational-Atlas/',
      },
    ],
  },
  {
    id: 'upper-limb',
    title: 'Shoulder to hand',
    summary:
      'Connect the mobility of the shoulder to the nerves and tendons that position the hand and control grip.',
    systems: ['Musculoskeletal', 'Brachial plexus', 'Arterial supply'],
    lessons: [
      'rotator-cuff',
      'brachial-plexus-nerves',
      'forearm-elbow',
      'wrist-hand',
      'scapular-winging',
      'axillary-injury',
      'median-compression',
      'arm-pulses',
    ],
    sections: [
      {
        title: 'Trace the connection to the trunk',
        text: 'Follow the clavicle from the sternum to the acromion of the scapula. The sternoclavicular joint is the upper limb’s only direct bony articulation with the axial skeleton. The scapula glides over the thoracic wall, carrying its shallow glenoid socket with it. The humeral head rotates in that socket. During overhead reach, motion at the shoulder joint combines with upward rotation of the scapula to keep the socket facing the arm.',
      },
      {
        title: 'Reconstruct the rotator cuff',
        text: 'The deltoid can lift the arm, but its pull also tends to translate the humeral head upward. Four rotator cuff muscles help center the head against the glenoid. Supraspinatus assists abduction. Infraspinatus and teres minor rotate the humerus outward. Subscapularis, on the rib-facing surface of the scapula, rotates it inward. Look for the three tendons converging on the greater tubercle and the single anterior tendon reaching the lesser tubercle.',
      },
      {
        title: 'Follow the nerves through the axilla',
        text: 'The ventral rami of C5 through T1 usually form the brachial plexus. Their fibers regroup into trunks, divisions and cords before entering named peripheral nerves. The lateral, posterior and medial cords surround the axillary artery. At the lower border of teres major, this vessel becomes the brachial artery. Follow two branches of the posterior cord, the axillary nerve around the surgical neck of the humerus and the radial nerve along the back of the arm.',
      },
      {
        title: 'Use compartments to predict movement',
        text: 'At the elbow, the biceps and brachialis flex the forearm, while the triceps extends it. These muscle groups receive the musculocutaneous and radial nerves, respectively. Farther down, the radius lies on the thumb side in anatomical position and crosses the ulna during pronation. Anterior forearm muscles generally flex the wrist and fingers. Posterior muscles generally extend them. Follow a tendon across the wrist and predict which way its pull moves the hand.',
      },
      {
        title: 'Explain a pattern of hand numbness',
        text: 'The carpal bones form a concave floor beneath a fibrous roof, the flexor retinaculum. The median nerve passes through this tunnel alongside nine flexor tendons. Compression can cause tingling in the thumb, index finger, middle finger and radial half of the ring finger. Sensation over the fleshy base of the thumb can remain intact because the palmar cutaneous branch leaves the median nerve before the tunnel and travels superficial to the roof.',
      },
    ],
    sources: [
      {
        title: 'Michigan Medicine · Shoulder, brachial plexus and arm',
        url:
          michigan +
          'sequence-7-neuroanatomy/shoulder-brachial-plexus-arm-2021/shoulder-brachial-plexus-arm-2021-written-learning-objectives',
      },
      { title: 'Texas Tech · Axilla and shoulder', url: texas + 'musculoskeletal_system/axilla_ans.html' },
      { title: 'Texas Tech · Forearm and wrist', url: texas + 'musculoskeletal_system/forearm_ans.html' },
      { title: 'Texas Tech · Hand anatomy', url: texas + 'musculoskeletal_system/hand_tables.html' },
      {
        title: 'American Family Physician · Carpal tunnel syndrome',
        url: 'https://www.aafp.org/pubs/afp/issues/2016/1215/p993.html',
      },
    ],
  },
  {
    id: 'lower-limb',
    title: 'Hip to foot',
    summary:
      'Follow a load from the pelvis to the ground and explain how a weak muscle, torn ligament or injured nerve changes gait.',
    systems: ['Musculoskeletal', 'Lumbosacral plexus', 'Gait'],
    lessons: [
      'hip-thigh',
      'lower-limb-nerves',
      'male-knee-stability',
      'knee-stability',
      'leg-ankle-foot',
      'hip-gait',
      'thigh-compartments',
      'foot-drop',
      'ankle-load',
    ],
    sections: [
      {
        title: 'Trace the path of body weight',
        text: 'Weight passes from the vertebral column to the sacrum and across the sacroiliac joints to the hip bones. The ilium, ischium and pubis meet at the acetabulum, the socket that receives the femoral head. Follow the femoral neck toward the shaft and find the greater trochanter on its lateral side. Its distance from the hip joint gives the attached abductor muscles leverage to stabilize the pelvis.',
      },
      {
        title: 'Predict which side of the pelvis drops',
        text: 'Imagine lifting your left foot. Your body weight tends to tip the unsupported left side of the pelvis downward. The right gluteus medius and minimus, supplied by the superior gluteal nerve, pull on the pelvis from the planted right femur to resist that tilt. Weakness of the right abductors can therefore produce a left pelvic drop during right stance. Reverse the example before moving to the next section.',
      },
      {
        title: 'Organize the thigh by nerve supply',
        text: 'The anterior compartment contains the quadriceps, which extends the knee through the patella and patellar ligament. Its motor supply comes from the femoral nerve. The medial compartment contains most thigh adductors, supplied chiefly by the obturator nerve. Posteriorly, most hamstrings receive the tibial division of the sciatic nerve and flex the knee. The short head of biceps femoris is a useful exception because it receives the common fibular division.',
      },
      {
        title: 'Separate compression from shear at the knee',
        text: 'The femoral condyles rest on the relatively flat tibial plateau. The menisci deepen the contact surfaces and distribute load. The cruciate ligaments check sliding between the bones. With the femur fixed, the anterior cruciate ligament limits forward travel of the tibia and the posterior cruciate ligament limits backward travel. The collateral ligaments resist side-to-side opening. Specify which bone is moving before describing an abnormal displacement.',
      },
      {
        title: 'Trace foot drop back toward the knee',
        text: 'The common fibular nerve winds around the neck of the fibula before dividing. Its deep branch supplies muscles that lift the foot and extend the toes. Its superficial branch supplies muscles that turn the sole outward. A lesion near the fibular neck can weaken both actions, so the toes may drag during swing. The tibial nerve supplies the posterior compartment, which can still point the foot downward in an isolated common fibular injury.',
      },
    ],
    sources: [
      {
        title: 'OpenStax · Pelvic girdle and load transfer',
        url: openStax + '8-3-the-pelvic-girdle-and-pelvis',
      },
      {
        title: 'Texas Tech · Hip and posterior thigh',
        url: texas + 'musculoskeletal_system/gluteal_ans.html',
      },
      { title: 'Texas Tech · Nerves of the lower limb', url: texas + 'anatomytables/nerves_lowerlimb.html' },
      {
        title: 'Johns Hopkins Medicine · Knee ligament injuries',
        url: 'https://www.hopkinsmedicine.org/health/conditions-and-diseases/ligament-injuries-to-the-knee',
      },
      {
        title: 'MedlinePlus · Common fibular nerve dysfunction',
        url: 'https://medlineplus.gov/ency/article/000791.htm',
      },
    ],
  },
  {
    id: 'thorax',
    title: 'Lungs, heart and circulation',
    summary:
      'Trace air and blood through the chest, then work backward from a narrowed valve to the vessels under pressure.',
    systems: ['Respiratory', 'Cardiovascular', 'Lymphatic'],
    lessons: [
      'bronchial-tree',
      'male-lung-lobes',
      'cardiac-flow',
      'male-coronary-circulation',
      'coronary-circulation',
      'lung-roots',
      'posterior-mediastinum',
      'mediastinal-nerve-routes',
      'azygos-collaterals',
      'aortic-arch-branches',
    ],
    sections: [
      {
        title: 'Follow air from trachea to alveolus',
        text: 'The trachea descends anterior to the esophagus. At the carina it divides into the main bronchi, which branch into lobar and then segmental bronchi. Each segmental bronchus supplies a bronchopulmonary segment. Farther downstream, air passes through smaller bronchioles to gas-exchanging regions containing alveoli. Follow the branches on the male airway model. At the end of this block, the female lung reference shows how tissue surrounds these routes.',
      },
      {
        title: 'Follow a red blood cell through two circuits',
        text: 'Blood returning from the body enters the right atrium through the venae cavae. It crosses the tricuspid valve into the right ventricle and leaves through the pulmonary valve. The pulmonary arteries carry it to the lungs. Pulmonary veins bring oxygenated blood to the left atrium. It crosses the mitral valve into the left ventricle, then passes through the aortic valve into the systemic circulation. Arteries carry blood away from the heart regardless of oxygen content.',
      },
      {
        title: 'Distinguish the heart wall from its contents',
        text: 'The right ventricle forms most of the heart’s anterior surface. The left atrium occupies much of the posterior base, where the pulmonary veins enter. The thick left ventricular wall generates pressure for systemic flow. The muscular wall itself needs a blood supply. The right and left coronary arteries arise from the aortic root, and much of the venous blood from the wall reaches the right atrium through the coronary sinus.',
      },
      {
        title: 'Work backward from the mitral valve',
        text: 'During ventricular filling, the mitral valve normally opens to let blood pass from the left atrium into the left ventricle. If the opening narrows, a larger pressure difference is needed to maintain that flow. Left atrial pressure can rise and be transmitted backward into pulmonary veins and capillaries. That explains how a valve problem can produce shortness of breath. Name each structure between the narrowed opening and a lung capillary in reverse order.',
      },
      {
        title: 'Read the lung from its medial surface',
        text: 'The right lung has three lobes and the left has two. The lingula projects from the left upper lobe beside the heart. The hilum is the opening on the medial surface, and the root is the bundle of structures passing through it. The right pulmonary artery crosses in front of the right main bronchus. Its left counterpart arches above the left main bronchus. Lymph from each lung passes through hilar nodes toward nodes near the tracheal bifurcation.',
      },
      {
        title: 'Match diaphragmatic hiatuses and venous bypasses',
        text: 'Three major conduits cross the diaphragm at distinct vertebral levels: the inferior vena cava pierces the central tendon at T8, the esophagus traverses the muscular right crus at T10 with the vagal trunks, and the descending aorta passes behind the median arcuate ligament at T12 with the thoracic duct and azygos vein. Along the spine, the azygos and hemiazygos veins bridge the inferior and superior venae cavae.',
      },
    ],
    sources: [
      {
        title: 'Michigan Medicine · Lungs and the ventilation pathway',
        url:
          michigan +
          'sequence-2-cardiology/pulmonary-anatomy-pleura-lungs-posterior-mediastinum/lungs-and-ventilation-pathway-written-learning-objectives',
      },
      {
        title: 'Texas Tech · Superior mediastinum and lung roots',
        url: texas + 'cardiovascular_system/sup_med_ans.html',
      },
      { title: 'Texas Tech · Lymphatics of the thorax', url: texas + 'anatomytables/lymph_thorax.html' },
      {
        title: 'Texas Tech · Heart surfaces, chambers and coronary vessels',
        url: texas + 'cardiovascular_system/heart_ans.html',
      },
      {
        title: 'NHLBI · How blood flows through the heart',
        url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow',
      },
      {
        title: 'American Heart Association · Mitral valve stenosis',
        url: 'https://www.heart.org/en/health-topics/heart-valve-problems-and-disease/heart-valve-problems-and-causes/problem-mitral-valve-stenosis/',
      },
    ],
  },
  {
    id: 'abdomen',
    title: 'Gut, liver and kidneys',
    summary:
      'Use the peritoneum to organize the organs, then distinguish digestive ducts, portal drainage, arterial supply and urine flow.',
    systems: ['Abdominal wall', 'Digestive', 'Portal circulation', 'Urinary', 'Endocrine'],
    lessons: [
      'inguinal-abdominal-wall',
      'pancreatic-relations',
      'mesenteric-supply',
      'retroperitoneum-aorta',
      'renal-drainage',
      'portal-return',
      'biliary-obstruction',
      'gut-territories',
      'renal-hilum',
    ],
    sections: [
      {
        title: 'Map the abdominal wall layers and Hesselbach triangle',
        text: 'Three crisscrossing flat muscles reinforce the anterolateral wall: external oblique, internal oblique and transversus abdominis, with segmental nerves traveling between the inner two layers. Medially, the rectus abdominis sits inside the rectus sheath beside the linea alba. Inferiorly, the rolled external oblique aponeurosis forms the inguinal ligament from the ASIS to the pubic tubercle. Hesselbach triangle lies medial to the inferior epigastric vessels (direct hernia), while the deep inguinal ring lies lateral to them (indirect hernia).',
      },
      {
        title: 'Use the peritoneum to predict mobility',
        text: 'Recall the two layers of serosa around a lung. In the abdomen, parietal peritoneum lines the wall and visceral peritoneum covers much of the gut. Where a double layer suspends bowel from the posterior wall, it forms a mesentery carrying blood vessels, lymphatics and nerves. The jejunum and ileum hang from a mobile mesentery. The kidneys, most of the duodenum and most of the pancreas lie behind the peritoneum, a position called retroperitoneal.',
      },
      {
        title: 'Separate pancreatic secretion from blood flow',
        text: 'The head of the pancreas fits into the curve of the duodenum, the first part of the small intestine. Digestive enzymes travel through ducts, while endocrine cells in pancreatic islets release hormones such as insulin into blood. The common bile duct runs close to the pancreatic head and usually joins the main pancreatic duct before entering the descending duodenum. A mass in the pancreatic head can obstruct bile flow and produce jaundice even though the liver lies some distance away.',
      },
      {
        title: 'Follow absorbed nutrients through the liver',
        text: 'Trace venous blood from the small intestine into the superior mesenteric vein. Behind the neck of the pancreas it usually joins the splenic vein to form the hepatic portal vein. Blood then passes through specialized capillary channels in the liver called sinusoids. Hepatic veins return it to the inferior vena cava. This portal route gives the liver access to absorbed nutrients before they enter the general circulation. The hepatic artery supplies additional oxygenated blood.',
      },
      {
        title: 'Trace three arterial territories',
        text: 'Three major unpaired arteries leave the front of the abdominal aorta. The celiac trunk supplies foregut derivatives such as the stomach. The superior mesenteric artery supplies the midgut, including much of the small bowel and the proximal two thirds of the transverse colon. The inferior mesenteric artery supplies the hindgut, beginning in the distal third of the transverse colon. Connections between these territories allow alternative routes for blood, though collateral flow varies.',
      },
      {
        title: 'Follow urine out of the kidney',
        text: 'The outer renal cortex extends inward between pyramids of the medulla. Each pyramid narrows toward a papilla, where collecting ducts empty into a minor calyx. Follow the flow from minor to major calyx, then into the renal pelvis and ureter. The ureteropelvic junction marks the transition from pelvis to ureter. If that junction narrows, the collecting spaces upstream can dilate. Predict which side of the narrowing would enlarge before opening the kidney practical.',
      },
    ],
    sources: [
      {
        title: 'Michigan Medicine · Peritoneum and intestines',
        url:
          michigan +
          'sequence-5-gastrointestinal/abdominal-wall-peritoneum-and-intestines/abdominal-wall-peritoneum-and-intestines-written-learning-objectives',
      },
      {
        title: 'Michigan Medicine · Duodenum, pancreas and abdominal aorta',
        url:
          michigan +
          'sequence-5-gastrointestinal/duodenum-pancreas-and-abdominal-aorta/s10-learning-objectives',
      },
      {
        title: 'Texas Tech · Arterial territories of the abdomen',
        url: texas + 'anatomytables/arteries_abdomen.html',
      },
      {
        title: 'NCBI Bookshelf · Hepatic portal system',
        url: 'https://www.ncbi.nlm.nih.gov/sites/books/NBK554589/',
      },
      {
        title: 'Johns Hopkins Medicine · Pancreas and obstructive jaundice',
        url: 'https://www.hopkinsmedicine.org/health/conditions-and-diseases/pancreatic-cancer/pancreatic-cancer-symptoms/',
      },
      { title: 'OpenStax · Gross anatomy of the kidney', url: openStax + '25-3-gross-anatomy-of-the-kidney' },
      {
        title: 'MedlinePlus · Ureteropelvic junction obstruction',
        url: 'https://medlineplus.gov/ency/article/001267.htm',
      },
    ],
  },
  {
    id: 'pelvis',
    title: 'Pelvis and perineum',
    summary:
      'Compare the two pelvic references using shared landmarks and trace the urinary and reproductive passages through each.',
    systems: ['Pelvic floor', 'Urinary', 'Reproductive', 'Autonomic nerves'],
    lessons: ['male-pelvic-organs', 'pelvic-relations', 'seminal-pathway', 'pelvic-floor'],
    sections: [
      {
        title: 'Start with the bony ring',
        text: 'Look at the pelvis from the side. The pubic symphysis marks the anterior midline and the sacrum forms the posterior wall. The pelvic inlet separates the greater pelvis above from the lesser pelvis below. In both references, the bladder lies behind the pubic symphysis and the rectum follows the concavity of the sacrum. Use these anchors to compare the organs between them. Bladder filling can change the positions you see.',
      },
      {
        title: 'Identify the floor and what passes through it',
        text: 'The pelvic diaphragm consists chiefly of levator ani and coccygeus. It supports the pelvic viscera while allowing passage of the urethra, the anal canal and, in the female pelvis, the vagina. The perineum lies inferior to this floor. A line joining the ischial tuberosities divides it into an anterior urogenital triangle and a posterior anal triangle. The perineal body is a central attachment point for several muscles at their junction.',
      },
      {
        title: 'Find the point where two pathways meet',
        text: 'In the male pelvis, the prostate sits just below the bladder. The portion of the urethra running through it is the prostatic urethra. Behind the bladder, each ductus deferens joins the duct of a seminal vesicle. Each ejaculatory duct passes through the prostate to open into the urethra. Urine and semen therefore share part of their exit route. Enlargement of tissue around the urethra can narrow the urinary outlet and weaken the stream.',
      },
      {
        title: 'Map the uterus and its neighbors',
        text: 'In the female reference, the uterus lies between bladder and rectum. Peritoneum reflects from one organ to the next, creating the vesicouterine pouch in front of the uterus and the deeper rectouterine pouch behind it. The adnexa include the ovaries and uterine tubes. Follow the ureter toward the bladder. Near the cervix it passes beneath the uterine artery, a close relationship that helps explain its vulnerability during pelvic surgery.',
      },
      {
        title: 'Separate voluntary control from autonomic control',
        text: 'During storage, the bladder wall accommodates urine while the outlet remains closed. During voiding, parasympathetic fibers traveling in the pelvic splanchnic nerves from S2 through S4 help contract the bladder’s detrusor muscle. Somatic fibers in the pudendal nerve supply the external urethral sphincter, a skeletal muscle under voluntary control. The pathways share spinal levels but act on different targets. To explain voluntary continence, trace the pudendal route back from the sphincter.',
      },
    ],
    sources: [
      {
        title: 'Michigan Medicine · Pelvic cavity',
        url: michigan + 'sequence-5-gastrointestinal/pelvic-cavity/learning-objectives',
      },
      {
        title: 'Texas Tech · Pelvic viscera and peritoneal reflections',
        url: texas + 'reproductive_system/pelvicvisc_ans.html',
      },
      {
        title: 'Texas Tech · Muscles of the pelvis and perineum',
        url: texas + 'anatomytables/muscles_pelvis_perineum.html',
      },
      { title: 'Texas Tech · Male reproductive anatomy', url: texas + 'schemes/malerepro_ans.html' },
      {
        title: 'Texas Tech · Urinary tract and pelvic crossings',
        url: texas + 'schemes/urinary_tables.html',
      },
      {
        title: 'NIDDK · Prostate enlargement and the bladder outlet',
        url: 'https://www.niddk.nih.gov/health-information/urologic-diseases/prostate-problems/enlarged-prostate-benign-prostatic-hyperplasia',
      },
    ],
  },
  {
    id: 'head-neck',
    title: 'Head, neck and brain',
    summary:
      'Follow the airway, cerebrospinal fluid and cranial nerves through the narrow passages of the head and neck.',
    systems: ['Airway', 'Cranial nerves', 'Central nervous system', 'Vision'],
    lessons: [
      'larynx-neck',
      'thyroid-neck',
      'csf-pathways',
      'cerebral-arteries',
      'male-orbital-motility',
      'orbital-motility',
      'cranial-nerves-brainstem',
      'dural-drainage',
      'cavernous-sinus',
      'visual-media',
    ],
    sections: [
      {
        title: 'Build a transverse map of the neck',
        text: 'Use the cervical vertebrae as your posterior landmark. The pharynx lies in front of them and continues into the esophagus. The larynx opens into the trachea anterior to the food passage. On each side, the carotid sheath carries a carotid artery, the internal jugular vein and the vagus nerve. The vein is usually lateral to the artery, and the vagus lies posteriorly between them. Locate the paired structures before rotating to profile.',
      },
      {
        title: 'Explain how the larynx makes sound',
        text: 'The vocal folds attach anteriorly to the thyroid cartilage and posteriorly to the paired arytenoids. Movement of the arytenoids alters the gap between the folds. Posterior cricoarytenoid is the only intrinsic muscle that actively opens them. The recurrent laryngeal nerve supplies this muscle and most other intrinsic laryngeal muscles. Cricothyroid, which increases vocal fold tension, receives the external branch of the superior laryngeal nerve. Both nerve routes arise from the vagus.',
      },
      {
        title: 'Connect the neck to the thorax',
        text: 'Return mentally to the aortic arch. The left recurrent laryngeal nerve loops beneath it before ascending toward the larynx. On the right, the nerve loops under the right subclavian artery at the root of the neck. An enlarging aortic arch can therefore impair motion of the left vocal fold and cause hoarseness. Use the asymmetric nerve routes to explain how a problem in the chest can affect the voice.',
      },
      {
        title: 'Trace the ventricular system',
        text: 'Choroid plexuses produce most cerebrospinal fluid. From each lateral ventricle, fluid passes through an interventricular foramen into the third ventricle. The cerebral aqueduct crosses the midbrain to reach the fourth ventricle, where openings lead into the subarachnoid space around the brain and spinal cord. If the aqueduct is blocked, the lateral and third ventricles can enlarge upstream while the fourth remains relatively small. Compare this pattern with an obstruction at just one interventricular foramen.',
      },
      {
        title: 'Use eye position to isolate a muscle',
        text: 'The lateral rectus moves the eye outward and receives cranial nerve VI, the abducens. Superior oblique receives cranial nerve IV, the trochlear. Cranial nerve III, the oculomotor, supplies the other four muscles that move the globe. Vertical actions depend on eye position. With the eye turned inward, superior oblique is especially effective at looking down. With the eye turned outward, inferior rectus predominates. Identify each muscle and trace its line of pull.',
      },
      {
        title: 'Map the Circle of Willis to stroke deficits',
        text: 'At the base of the brain, the internal carotid arteries and the vertebrobasilar trunk join through the anterior and posterior communicating arteries. Arterial junctions such as the anterior and posterior communicating sites are classic locations for saccular aneurysms. Cortical occlusions produce recognizable patterns: anterior cerebral artery strokes affect the contralateral leg, middle cerebral artery strokes impair the contralateral face, arm and dominant-hemisphere language, and posterior cerebral artery strokes cause contralateral homonymous hemianopsia.',
      },
    ],
    sources: [
      {
        title: 'Texas Tech · Carotid sheath, pharynx and larynx',
        url: texas + 'nervous_system/deepneck_tables.html',
      },
      {
        title: 'University of Arkansas for Medical Sciences · Head and neck nerves',
        url: 'https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/nerve-tables/nerves-of-the-head-and-neck/',
      },
      {
        title: 'OpenStax · Meninges and cerebrospinal fluid',
        url: openStax + '13-3-circulation-and-the-central-nervous-system',
      },
      {
        title: 'UTHealth Houston · Ventricular system laboratory',
        url: 'https://nba.uth.tmc.edu/neuroanatomy/L4/Lab04p01_index.html',
      },
      {
        title: 'Michigan Medicine · Orbit and eye',
        url: michigan + 'sequence-7-neuroanatomy/orbit-eye/orbit-eye-2021-written-learning-objectives',
      },
      {
        title: 'University of Utah · Eye movements',
        url: 'https://morancore.utah.edu/basic-ophthalmology-review/the-motility-exam/',
      },
    ],
  },
];
