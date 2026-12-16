// These notes describe the BoneHub Visible Human Female specimen. The atlas
// and OpenStax have different conventions for counting a few structures.
type BoneNote = { text: string; url: string };
const book = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/';
const sources = {
  axial: book + '7-1-divisions-of-the-skeletal-system',
  skull: book + '7-2-the-skull',
  spine: book + '7-3-the-vertebral-column',
  thorax: book + '7-4-the-thoracic-cage',
  shoulder: book + '8-1-the-pectoral-girdle',
  upper: book + '8-2-bones-of-the-upper-limb',
  pelvis: book + '8-3-the-pelvic-girdle-and-pelvis',
  lower: book + '8-4-bones-of-the-lower-limb',
  specimen: 'https://huggingface.co/datasets/BoneHub/visible-human-3d-models',
};

const notes = new Map<string, BoneNote>();
function add(source: keyof typeof sources, entries: Record<string, string>) {
  for (const [name, text] of Object.entries(entries)) {
    notes.set(name, { text, url: sources[source] });
  }
}

add('axial', {
  'axial skeleton':
    'Trace the central axis from the skull through the vertebral column to the sacrum. The ribs and sternum extend this framework around the chest. This specimen omits the hyoid.',
  'appendicular skeleton':
    'The shoulder and pelvic girdles link the limbs to the axial skeleton. Compare the mobile shoulder girdle with the pelvic ring that transfers weight from the spine to the legs.',
});
add('skull', {
  skull:
    'The cranium encloses the brain. Find the mandibular condyles just anterior to the ear openings, where the lower jaw meets the temporal bones. The jaw is separately selectable.',
  mandible:
    'Each ramus rises from the body of the lower jaw. Its posterior projection, the condylar process, meets the temporal bone at the temporomandibular joint. The coronoid process lies anterior to it.',
});
add('specimen', {
  'cranium and maxilla':
    'The braincase and upper jaw share one selection here. Use the upper dental arch to orient the maxilla, then follow the facial skeleton up to the orbits. Individual cranial bones cannot be isolated.',
  'vertebral column':
    'Count from the skull toward the pelvis. This specimen has seven cervical, twelve thoracic and six lumbar vertebrae. The sacrum and coccyx form the last selection.',
  'lumbar spine':
    'This specimen has six labeled lumbar vertebrae. Count down from the last rib-bearing vertebra, T12, to locate L1 through L6 above the sacrum.',
  'lumbar vertebra 5':
    'L5 lies between L4 and L6 in this specimen. Follow the vertebral bodies downward one more level before locating the lumbosacral junction.',
  'lumbar vertebra 6':
    'BoneHub identifies a sixth lumbar vertebra in this individual. It lies below L5 and directly above the sacrum. Use this specimen’s numbering when naming the lumbosacral junction.',
  'sacrum and coccyx':
    'The broad sacrum lies between the hip bones and narrows toward the coccyx. BoneHub groups both into one selection, so the tip of the tailbone moves with the sacrum.',
});
add('spine', {
  'cervical spine':
    'The atlas and axis allow the head to nod and turn. Farther down the neck, look for openings in the transverse processes that distinguish cervical vertebrae from the thoracic series.',
  'cervical vertebra 1':
    'The atlas is a ring without a vertebral body. Its superior facets cradle the occipital condyles for nodding. The dens of C2 fits behind the anterior arch.',
  'cervical vertebra 2':
    'The dens projects upward from the axis into the ring of C1. As the head turns, the atlas and skull rotate together around this pivot.',
  'cervical vertebra 7':
    'C7 marks the base of the neck. Its long spinous process is often palpable posteriorly. Compare its transverse foramina with the rib-bearing facets of T1 below.',
  'thoracic spine':
    'Twelve vertebrae anchor the ribs. Compare the costal facets on the vertebral bodies with the downward slope of the spinous processes in the middle of the thoracic region.',
  'thoracic vertebra 1':
    'T1 sits just below C7 and supports the first rib. The facet for the first rib head is on the vertebral body. Its tubercle meets the transverse process.',
  'thoracic vertebra 10':
    'T10 is the lowest level that typically forms a costotransverse joint. Compare its transverse process with T11 below, where the floating rib lacks this articulation.',
  'thoracic vertebra 11':
    'The head of rib 11 meets the body of T11. The first floating rib lacks a costotransverse joint, leaving its posterior attachment different from the ribs above.',
  'thoracic vertebra 12':
    'T12 supports the last pair of floating ribs. Its inferior facets lead into the lumbar region. Follow the spine downward to find the first vertebra without a rib attachment.',
  'lumbar vertebra 1':
    'L1 lies immediately below the last rib-bearing vertebra. Its broad body carries compressive load, and its transverse processes lack the costal joints of the thoracic region.',
});

add('spine', {
  'cervical vertebra 3':
    'C3 is the first typical cervical vertebra below the axis. Compare its small vertebral body with C2 above, where the dens projects toward the atlas.',
  'cervical vertebra 4':
    'At C4, distinguish the paired transverse foramina from the larger central vertebral foramen. The central opening contributes to the spinal canal.',
  'cervical vertebra 5':
    'At C5, trace a pedicle from the vertebral body to the arch. The notches of adjacent pedicles help form the opening where a spinal nerve exits.',
  'cervical vertebra 6':
    'C6 sits immediately above the prominent C7 spine. The vertebral artery typically enters the transverse foramen at C6 and ascends through the neck.',
});
for (let n = 2; n <= 9; n++) {
  add('spine', {
    ['thoracic vertebra ' + n]:
      'Follow rib ' +
      n +
      ' medially to T' +
      n +
      '. Its tubercle meets the transverse process, while the rib head reaches the vertebral body. These are two separate posterior joints.',
  });
}
add('spine', {
  'lumbar vertebra 2':
    'At L2, distinguish the large weight-bearing body anteriorly from the vertebral arch posteriorly. The opening between them aligns with those of L1 and L3 to form the spinal canal.',
  'lumbar vertebra 3':
    'L3 lies between L2 and L4. Compare the broad, nearly horizontal spinous process with the downward slope of a typical mid-thoracic spine.',
  'lumbar vertebra 4':
    'L4 meets the neighboring vertebrae through paired facet joints behind the body. The lumbar facets favor flexion and extension while limiting axial rotation.',
});

add('thorax', {
  ribs: 'Trace the twelve pairs from the thoracic spine. Ribs 1–7 reach the sternum through their own cartilage, 8–10 attach indirectly, and 11–12 end freely. Cartilage is absent here.',
  thorax:
    'The thoracic vertebrae form the posterior axis of this selection. The ribs wrap around the chest toward the sternum. The anterior gaps mark the missing costal cartilages.',
  'rib cage':
    'This selection includes the sternum and 24 ribs. Trace a rib from its posterior head around the lateral chest wall. The model omits the costal cartilage that completes the anterior wall.',
  sternum:
    'Locate the sternal angle where the manubrium meets the body. The second costal cartilage normally meets this landmark. The sternum includes the xiphoid process in one selection.',
  'rib 1':
    'The first rib curves beneath the clavicle and contributes to the upper opening of the thorax. Its costal cartilage normally joins the manubrium.',
  'rib 2':
    'The cartilage of the second rib normally meets the sternal angle, the junction of the manubrium and body. This relationship provides a starting point for counting ribs.',
  'rib 7':
    'The seventh rib is the lowest true rib. Its own cartilage reaches the sternum and helps anchor the costal margin formed with the cartilages below.',
});
for (let n = 3; n <= 6; n++) {
  add('thorax', {
    ['rib ' + n]:
      'The head of this true rib usually meets T' +
      (n - 1) +
      ' and T' +
      n +
      '. Its tubercle articulates with T' +
      n +
      ' alone. Anteriorly, its own costal cartilage reaches the sternal body.',
  });
}
for (let n = 8; n <= 10; n++) {
  add('thorax', {
    ['rib ' + n]:
      'Rib ' +
      n +
      ' is a false rib. Its cartilage typically joins the cartilage of rib ' +
      (n - 1) +
      ', providing an indirect connection to the sternum along the costal margin. The cartilage is omitted here.',
  });
}
for (const n of [11, 12]) {
  add('thorax', {
    ['rib ' + n]:
      'This ' +
      (n === 11 ? 'upper' : 'lower') +
      ' floating rib articulates posteriorly with T' +
      n +
      '. Its anterior end lies free in the abdominal wall, with no connection to the sternum.',
  });
}

add('shoulder', {
  'shoulder girdle':
    'The clavicle meets the scapular acromion laterally and the sternum medially. The sternoclavicular joint provides the bony connection between this girdle and the axial skeleton.',
  clavicle:
    'The broad medial end meets the manubrium. The flatter lateral end meets the acromion of the scapula. This strut holds the shoulder away from the thoracic wall.',
  scapula:
    'Follow the posterior spine out to the acromion, where it meets the clavicle. The shallow glenoid cavity faces laterally and receives the head of the humerus.',
});
add('upper', {
  'upper limb':
    'Trace the clavicle and scapula to the humerus, then the radius and ulna to the hand. Elbow coverage is incomplete in this specimen, so the joint contours cannot be assessed reliably.',
  humerus:
    'The rounded proximal head meets the scapular glenoid. The greater and lesser tubercles flank the groove for the long biceps tendon. This specimen has incomplete elbow coverage distally.',
  forearm:
    'The radius is on the thumb side in anatomical position. It crosses the ulna in pronation. Use the distal ends to distinguish them here because elbow coverage is incomplete.',
  radius:
    'The broad distal radius articulates with the scaphoid and lunate at the wrist. The styloid lies on the thumb side. The proximal elbow region is incompletely represented in this set.',
  ulna: 'The distal ulnar head meets the radius at the distal radioulnar joint. A fibrocartilaginous disc separates it from the wrist bones. Elbow coverage is incomplete in this specimen.',
  hand: 'Eight carpals form the wrist and five metacarpals span the palm. Trace one metacarpal head to its proximal phalanx. Each digit’s phalanges are grouped into one selection.',
  'carpal bones':
    'The scaphoid and lunate contact the radius. The distal carpal row meets the metacarpals. Viewed from the palm, the curved carpal arrangement forms the floor and sides of the carpal tunnel.',
  scaphoid:
    'The scaphoid occupies the thumb side of the proximal row. It shares the distal radius with the lunate and helps form the radial margin of the carpal tunnel.',
  lunate:
    'The crescent-shaped lunate lies between the scaphoid and triquetrum. Its proximal surface meets the radius, and its distal concavity receives the head of the capitate.',
  triquetrum:
    'The triquetrum lies on the ulnar side of the proximal row. The pisiform rests on its palmar face. A fibrocartilaginous disc separates it from the ulna.',
  pisiform:
    'The pisiform sits on the palmar surface of the triquetrum. Together with the hook of the hamate, it marks the ulnar edge of the carpal tunnel.',
  trapezium:
    'Follow the thumb metacarpal proximally to the trapezium. Their saddle joint permits the thumb to swing across the palm during opposition.',
  trapezoid:
    'This small distal-row carpal lies between the trapezium and capitate. Trace it distally to the base of the index metacarpal, a relatively stable part of the palm.',
  capitate:
    'The capitate occupies the center of the distal row. Its rounded head fits against the lunate, and its distal surface aligns with the middle finger metacarpal.',
  hamate:
    'The hamate lies on the little finger side of the distal row. Its hook projects toward the palm, forming a landmark at the ulnar margin of the carpal tunnel.',
  'metacarpal 1':
    'The thumb metacarpal meets the trapezium at a mobile saddle joint. Its head articulates with the proximal phalanx at the thumb knuckle.',
  'metacarpal 2':
    'The index metacarpal is firmly anchored at its base, principally to the trapezoid. Its head forms the index knuckle with the proximal phalanx.',
  'metacarpal 3':
    'Trace the middle finger knuckle back along this metacarpal to the capitate. Together with the index metacarpal, it forms a stable central support for the palm.',
  'metacarpal 4':
    'The ring metacarpal lies between the middle and little finger rays. Small movements at its base help the palm cup around an object during a power grip.',
  'metacarpal 5':
    'The little finger metacarpal meets the hamate at its base. Its greater mobility helps bring the ulnar edge of the palm forward during grasping.',
});
add('pelvis', {
  pelvis:
    'The paired hip bones meet anteriorly at the pubic symphysis and posteriorly with the sacrum at the sacroiliac joints. This ring transfers trunk weight toward the femoral heads.',
  'hip bone':
    'The ilium, ischium and pubis converge at the acetabulum, the socket for the femoral head. Below it, the pubis and ischium surround the obturator foramen.',
});
add('lower', {
  'lower limb':
    'Trace weight from the hip socket to the femur, then through the tibia to the talus. The fibula helps stabilize the lateral ankle. This selection includes the hip bone and foot.',
  femur:
    'The head points medially into the acetabulum. Distally, the condyles articulate with the tibia, and the patellar surface faces anteriorly. These landmarks help orient an isolated femur.',
  patella:
    'This sesamoid bone lies within the quadriceps tendon. Its posterior facets glide against the femur, and the patellar ligament continues from its apex to the tibial tuberosity.',
  tibia:
    'The tibial condyles receive weight from the femur. Follow the anterior crest down to the ankle, where the distal tibia meets the talus and forms the medial malleolus.',
  fibula:
    'The fibular head articulates with the lateral tibia below the knee. Its distal end forms the lateral malleolus, which helps contain the talus at the ankle.',
  foot: 'The talus and calcaneus form the hindfoot. Trace the five metatarsals toward the toes, counting from the great toe. All phalanges of a given toe share one selection.',
  'tarsal bones':
    'The talus rests on the calcaneus. Anteriorly, the navicular leads to three cuneiforms, while the cuboid continues the lateral column from the calcaneus.',
  talus:
    'The talus receives load from the tibia between the two malleoli. It articulates inferiorly with the calcaneus and anteriorly with the navicular.',
  calcaneus:
    'The calcaneus forms the heel. Its superior facets support the talus, its anterior surface meets the cuboid, and the calcaneal tendon attaches posteriorly.',
  navicular:
    'The navicular sits between the head of the talus and the three cuneiforms. Follow this chain along the medial longitudinal arch.',
  cuboid:
    'The cuboid lies anterior to the calcaneus on the lateral side of the foot. It meets the fourth and fifth metatarsals. A tendon groove crosses its plantar surface.',
  'medial cuneiform':
    'The medial cuneiform links the navicular to the first metatarsal on the great toe side of the foot. Its wedge shape contributes to the transverse arch.',
  'intermediate cuneiform':
    'The intermediate cuneiform lies between its two neighbors. Trace the second metatarsal proximally to its recessed base in front of this bone.',
  'lateral cuneiform':
    'The lateral cuneiform lies between the intermediate cuneiform and the cuboid. It connects the navicular to the third metatarsal.',
  'metatarsal 1':
    'The short, thick first metatarsal links the medial cuneiform to the great toe. Its head bears weight at the ball of the foot. The small sesamoids beneath it are omitted here.',
  'metatarsal 2':
    'The second metatarsal extends from the intermediate cuneiform toward the second toe. Its base sits farther back between the adjacent cuneiforms.',
  'metatarsal 3':
    'The central metatarsal links the lateral cuneiform to the proximal phalanx of the third toe. Its head contributes to the ball of the foot.',
  'metatarsal 4':
    'Follow the fourth metatarsal from the cuboid to the fourth toe. It shares the cuboid with the fifth metatarsal on the lateral side of the foot.',
  'metatarsal 5':
    'The fifth metatarsal joins the cuboid to the little toe. Its prominent basal tuberosity forms a palpable landmark along the lateral border of the foot.',
});

const fingers = ['thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'];
const toes = ['great toe', 'second toe', 'third toe', 'fourth toe', 'little toe'];
for (const [digits, bone, source] of [
  [fingers, 'metacarpal', 'upper'],
  [toes, 'metatarsal', 'lower'],
] as const) {
  digits.forEach((digit, i) => {
    const segments =
      i === 0 ? 'two phalanges, proximal and distal' : 'three phalanges, proximal, middle and distal';
    add(source, {
      [digit + ' phalanges']:
        'The ' +
        digit +
        ' normally has ' +
        segments +
        '. The proximal phalanx meets ' +
        bone +
        ' ' +
        (i + 1) +
        '. This selection groups the entire digit’s phalanges.',
    });
  });
}

export function boneNote(name: string): BoneNote | undefined {
  return notes.get(
    name
      .trim()
      .toLowerCase()
      .replace(/^(left|right) /, ''),
  );
}
