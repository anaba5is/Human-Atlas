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
];
