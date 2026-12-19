/** Optional, unscored practice tied to an existing guided step. */
export type LandmarkDrill = {
  labId: string;
  /** One-based guided-step number. */
  step: number;
  prompt: string;
  answer: string;
  /** Any one of these exact mesh IDs is accepted. */
  ids: string[];
  explanation: string;
};

export const landmarkDrills: LandmarkDrill[] = [
  {
    labId: 'rotator-cuff',
    step: 4,
    prompt: 'Select the external rotator that runs along the inferior edge of infraspinatus.',
    answer: 'Right teres minor',
    ids: ['FJ1508'],
    explanation:
      'Teres minor lies along the inferior edge of infraspinatus and rotates the arm externally. It receives the axillary nerve.',
  },
  {
    labId: 'male-knee-stability',
    step: 4,
    prompt: 'Select the meniscus whose peripheral border blends with the deep medial collateral ligament.',
    answer: 'Right medial meniscus',
    ids: ['ZA:knee-medial-meniscus-r'],
    explanation:
      'The deep medial collateral ligament blends into the peripheral border of the C-shaped medial meniscus.',
  },
  {
    labId: 'male-knee-stability',
    step: 5,
    prompt: 'Select the more mobile, O-shaped meniscus on the lateral side of the knee.',
    answer: 'Right lateral meniscus',
    ids: ['ZA:knee-lateral-meniscus-r'],
    explanation:
      'The lateral meniscus is more mobile and does not attach to the lateral collateral ligament.',
  },
  {
    labId: 'male-knee-stability',
    step: 5,
    prompt: 'Select the cord-like collateral ligament that descends toward the fibular head.',
    answer: 'Right fibular collateral ligament',
    ids: ['ZA:knee-lcl-r'],
    explanation:
      'The lateral collateral ligament descends from the lateral femoral epicondyle toward the fibular head.',
  },
  {
    labId: 'renal-drainage',
    step: 3,
    prompt: 'Select the tip of the pyramid where collecting ducts open.',
    answer: 'Renal papilla',
    ids: ['HRAF0564'],
    explanation:
      'The renal papilla is the apex of the pyramid; collecting ducts open here into a minor calyx.',
  },
  {
    labId: 'cardiac-flow',
    step: 4,
    prompt: 'Select any cusp of the valve that prevents return from the aorta into the left ventricle.',
    answer: 'Aortic valve',
    ids: ['FJ2426', 'FJ2431', 'FJ2435'],
    explanation:
      'The aortic valve lies between the left ventricle and aorta and prevents backward flow during diastole.',
  },
  {
    labId: 'scapular-winging',
    step: 2,
    prompt: 'Select the muscle that holds the medial scapular border against the ribs during a wall push.',
    answer: 'Right serratus anterior',
    ids: ['FJ1459'],
    explanation:
      'Serratus anterior protracts and upwardly rotates the scapula; its loss produces medial winging.',
  },
  {
    labId: 'scapular-winging',
    step: 4,
    prompt: 'Select the retractor that runs to the medial scapular border below the spine.',
    answer: 'Right rhomboid major',
    ids: ['FJ1536'],
    explanation: 'Rhomboid major retracts the scapula and helps rotate the glenoid downward.',
  },
  {
    labId: 'hip-gait',
    step: 2,
    prompt:
      'Select the lateral hip abductor that limits the opposite side of the pelvis from dropping during single-leg stance.',
    answer: 'Right gluteus medius',
    ids: ['FJ1419'],
    explanation: 'Gluteus medius on the stance side limits contralateral pelvic drop.',
  },
  {
    labId: 'ankle-load',
    step: 4,
    prompt: 'Select the broad plantarflexor that does not cross the knee.',
    answer: 'Right soleus',
    ids: ['FJ1437'],
    explanation: 'Soleus acts across the ankle and helps maintain upright stance.',
  },
  {
    labId: 'thoracic-map',
    step: 1,
    prompt: 'Select the highest rib on the patient’s right side.',
    answer: 'Right first rib',
    ids: ['FJ3334'],
    explanation:
      'In an anterior view, the patient’s right first rib appears on your left. Rotate to a posterior view and follow the same rib.',
  },
  {
    labId: 'thoracic-map',
    step: 2,
    prompt: 'Select either costal cartilage that meets the sternum at the level of the sternal angle.',
    answer: 'Second costal cartilage',
    ids: ['FJ3242', 'FJ3335'],
    explanation:
      'The manubrium joins the sternal body at the sternal angle, level with the second costal cartilage.',
  },
  {
    labId: 'bronchial-tree',
    step: 1,
    prompt: 'Select the tube that descends behind the conducting airway.',
    answer: 'Esophagus',
    ids: ['FJ2563'],
    explanation: 'The trachea descends anterior to the esophagus.',
  },
  {
    labId: 'bronchial-tree',
    step: 2,
    prompt: 'Select the longer main bronchus that passes beneath the aortic arch.',
    answer: 'Left main bronchus',
    ids: ['FJ2450'],
    explanation: 'The longer left main bronchus passes beneath the aortic arch on its way to the lung root.',
  },
  {
    labId: 'male-lung-lobes',
    step: 3,
    prompt: 'Select either segment of the projection below the left cardiac notch.',
    answer: 'Left lingula',
    ids: ['FIT:lung-02', 'FIT:lung-06'],
    explanation:
      'The lingula is a projection of the left upper lobe comprising superior and inferior segments.',
  },
  {
    labId: 'cardiac-flow',
    step: 1,
    prompt: 'Select the chamber that forms most of the surface facing the sternum.',
    answer: 'Right ventricle',
    ids: ['FJ2423'],
    explanation:
      'The right ventricular cavity represents the chamber forming most of the sternocostal surface.',
  },
  {
    labId: 'cardiac-flow',
    step: 2,
    prompt: 'Select the chamber receiving the pulmonary veins at the posterior base of the heart.',
    answer: 'Left atrium',
    ids: ['FJ2425'],
    explanation: 'The pulmonary veins enter the left atrium, which forms most of the base of the heart.',
  },
  {
    labId: 'cardiac-flow',
    step: 3,
    prompt: 'Select any cusp of the valve crossed by blood on its way into the pulmonary trunk.',
    answer: 'Pulmonary valve',
    ids: ['FJ2417', 'FJ2427', 'FJ2434'],
    explanation:
      'During ejection, blood crosses the pulmonary valve from the right ventricle into the pulmonary trunk.',
  },
  {
    labId: 'cardiac-flow',
    step: 4,
    prompt: 'Select either leaflet of the valve that admits blood from the left atrium during filling.',
    answer: 'Mitral valve',
    ids: ['FJ2420', 'FJ2432'],
    explanation: 'The mitral valve admits blood from the left atrium into the left ventricle during filling.',
  },
  {
    labId: 'male-coronary-circulation',
    step: 1,
    prompt: 'Select the short trunk that divides into the anterior interventricular and circumflex arteries.',
    answer: 'Left coronary artery trunk',
    ids: ['FJ2737'],
    explanation:
      'The short left main trunk is where the anterior interventricular artery and circumflex diverge.',
  },
  {
    labId: 'male-coronary-circulation',
    step: 5,
    prompt: 'Select the posterior venous channel that empties into the right atrium.',
    answer: 'Coronary sinus',
    ids: ['FJ2655'],
    explanation:
      'The coronary sinus lies in the posterior atrioventricular groove and empties into the right atrium.',
  },
  {
    labId: 'coronary-circulation',
    step: 1,
    prompt: 'Select the artery that descends in the anterior interventricular sulcus toward the apex.',
    answer: 'Left anterior descending artery',
    ids: ['HRAF0717'],
    explanation:
      'The left anterior descending artery runs in the anterior interventricular sulcus toward the apex.',
  },
  {
    labId: 'coronary-circulation',
    step: 3,
    prompt: 'Select the artery that runs in the right atrioventricular groove.',
    answer: 'Right coronary artery',
    ids: ['HRAF0724'],
    explanation: 'The right coronary artery runs in the groove between the right atrium and right ventricle.',
  },
  {
    labId: 'coronary-circulation',
    step: 5,
    prompt:
      'Select the venous channel in the posterior atrioventricular groove that empties into the right atrium.',
    answer: 'Coronary sinus',
    ids: ['HRAF0706'],
    explanation:
      'The coronary sinus receives myocardial venous blood and empties directly into the right atrium.',
  },
  {
    labId: 'lung-roots',
    step: 4,
    prompt:
      'Select the right lobar bronchus supplying the lobe bounded by the horizontal and oblique fissures.',
    answer: 'Right middle lobar bronchus',
    ids: ['HRAF0796'],
    explanation: 'The bronchus intermedius divides into the middle and lower lobar bronchi.',
  },
  {
    labId: 'lung-roots',
    step: 5,
    prompt: 'Select the pulmonary artery that arches above its main bronchus at the lung root.',
    answer: 'Left pulmonary artery',
    ids: ['HRAF0726'],
    explanation: 'At the left root, the pulmonary artery arches above the main bronchus.',
  },
  {
    labId: 'posterior-mediastinum',
    step: 4,
    prompt: 'Select the major artery that passes behind the diaphragm at the T12 vertebral level.',
    answer: 'Descending aorta',
    ids: ['FJ3427'],
    explanation:
      'The descending aorta passes posterior to the median arcuate ligament between the crura at T12.',
  },
  {
    labId: 'aortic-arch-branches',
    step: 4,
    prompt:
      'Select the first arch branch that divides into the right common carotid and right subclavian arteries.',
    answer: 'Brachiocephalic artery',
    ids: ['FJ3417'],
    explanation:
      'The brachiocephalic trunk divides into the right common carotid and right subclavian arteries.',
  },
  {
    labId: 'azygos-collaterals',
    step: 5,
    prompt:
      'Select the right-sided vein that joins its longer left counterpart to form the superior vena cava.',
    answer: 'Right brachiocephalic vein',
    ids: ['FJ3583'],
    explanation: 'The right and left brachiocephalic veins unite to form the superior vena cava.',
  },
  {
    labId: 'male-lung-lobes',
    step: 2,
    prompt: 'Select either segment of the lobe between the horizontal and oblique fissures.',
    answer: 'Right middle lobe',
    ids: ['FIT:lung-14', 'FIT:lung-15'],
    explanation:
      'The right middle lobe consists of medial and lateral segments between the horizontal and oblique fissures.',
  },
];
