import { getRegions } from './discovery.ts';
import { nativeExclusions, type Atlas, type Part, type Sex } from './anatomy.ts';

export interface LimbLayer {
  id: 'superficial' | 'deep-muscles' | 'neurovascular' | 'joints' | 'skeleton';
  title: string;
  summary: string;
}

/** Ordered superficial to deep (index 0 = superficial muscles, last = skeleton). */
export const UPPER_LIMB_LAYERS: readonly LimbLayer[] = [
  {
    id: 'superficial',
    title: 'Superficial muscles',
    summary:
      'Deltoid, biceps brachii, triceps brachii, brachioradialis, and superficial forearm flexors and extensors over the deep upper limb.',
  },
  {
    id: 'deep-muscles',
    title: 'Deep muscles',
    summary:
      'Rotator cuff (supraspinatus, infraspinatus, teres minor, subscapularis), teres major, brachialis, coracobrachialis, supinator, pronator quadratus, and deep forearm and hand muscles.',
  },
  {
    id: 'neurovascular',
    title: 'Neurovascular bundles',
    summary:
      'Brachial plexus, axillary, musculocutaneous, radial, median, ulnar, suprascapular, and long thoracic nerves with subclavian, axillary, brachial, radial, and ulnar vessels.',
  },
  {
    id: 'joints',
    title: 'Joints and ligaments',
    summary:
      'Forearm interosseous membranes and wrist flexor retinacula stabilizing the upper limb skeleton.',
  },
  {
    id: 'skeleton',
    title: 'Skeleton',
    summary:
      'Clavicles, scapulae, humeri, radii, ulnae, carpals, metacarpals, and phalanges of the hand.',
  },
] as const;

/** Ordered superficial to deep (index 0 = superficial muscles, last = skeleton). */
export const LOWER_LIMB_LAYERS: readonly LimbLayer[] = [
  {
    id: 'superficial',
    title: 'Superficial muscles',
    summary:
      'Gluteus maximus, tensor fasciae latae, sartorius, rectus femoris, gracilis, hamstrings, gastrocnemius, and tibialis anterior over the deep lower limb.',
  },
  {
    id: 'deep-muscles',
    title: 'Deep muscles',
    summary:
      'Gluteus medius and minimus, piriformis, iliopsoas, vasti, hip adductors, soleus, deep posterior leg compartment, and intrinsic foot muscles.',
  },
  {
    id: 'neurovascular',
    title: 'Neurovascular bundles',
    summary:
      'Sciatic, femoral, obturator, tibial, and fibular nerves with iliac, femoral, popliteal, tibial, fibular, and plantar vessels.',
  },
  {
    id: 'joints',
    title: 'Joints and ligaments',
    summary:
      'Iliotibial tracts, leg interosseous membranes, calcaneal tendons, and long plantar ligaments stabilizing the lower limb skeleton.',
  },
  {
    id: 'skeleton',
    title: 'Skeleton',
    summary:
      'Hip bones, femora, patellae, tibiae, fibulae, tarsals, metatarsals, foot sesamoids, and phalanges of the toes.',
  },
] as const;

export function upperLimbLayers(sex?: Sex): readonly LimbLayer[] {
  return sex === 'female' ? [] : UPPER_LIMB_LAYERS;
}

export function lowerLimbLayers(sex?: Sex): readonly LimbLayer[] {
  return sex === 'female' ? [] : LOWER_LIMB_LAYERS;
}

const UPPER_LIMB_NERVE_IDS = new Set([
  'ZA:nerve-brachial-plexus-l',
  'ZA:nerve-brachial-plexus-r',
  'ZA:nerve-median-l',
  'ZA:nerve-median-r',
  ...['superior-subscapular','inferior-subscapular','thoracodorsal','dorsal-scapular','subclavian',
    'medial-pectoral','lateral-pectoral','ain','digital-thumb','digital-index','digital-middle','digital-ring']
    .map(key => 'ZA:nerve-' + key + '-r'),
  'ZA:nerve-ulnar-l',
  'ZA:nerve-ulnar-r',
  'ZA:nerve-radial-l',
  'ZA:nerve-radial-r',
  'ZA:nerve-axillary-l',
  'ZA:nerve-axillary-r',
  'ZA:nerve-musculocutaneous-l',
  'ZA:nerve-musculocutaneous-r',
  'ZA:nerve-suprascapular-l',
  'ZA:nerve-suprascapular-r',
  'ZA:nerve-long-thoracic-l',
  'ZA:nerve-long-thoracic-r',
]);

const LOWER_LIMB_NERVE_IDS = new Set([
  'ZA:nerve-sciatic-l',
  'ZA:nerve-sciatic-r',
  'ZA:nerve-femoral-l',
  'ZA:nerve-femoral-r',
  'ZA:nerve-obturator-l',
  'ZA:nerve-obturator-r',
  'ZA:nerve-tibial-l',
  'ZA:nerve-tibial-r',
  'ZA:nerve-common-fibular-l',
  'ZA:nerve-common-fibular-r',
  'ZA:nerve-deep-fibular-l',
  'ZA:nerve-deep-fibular-r',
  'ZA:nerve-superficial-fibular-l',
  'ZA:nerve-superficial-fibular-r',
]);

const UPPER_LIMB_BONES =
  /\b(clavicle|scapula|humerus|radius|ulna|scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate|metacarpal)\b|phalanx of (left|right) (thumb|(index|middle|ring|little) finger)/i;

const UPPER_LIMB_JOINTS =
  /interosseous membrane of (left|right) forearm|flexor retinaculum of (left|right) wrist|glenohumeral|acromioclavicular|coracoclavicular|coracoacromial|annular ligament of radius|ulnar collateral ligament|radial collateral ligament|glenoid labrum/i;

const UPPER_LIMB_VESSELS =
  /\b(subclavian|axillary|brachial|radial|ulnar|palmar|metacarpal|cephalic|basilic|cubital|antebrachial|circumflex humeral|suprascapular|subscapular|circumflex scapular|dorsal scapular|thoracodorsal|thoraco-?acromial|lateral thoracic|princeps pollicis|radialis indicis)\b|interosseous artery|dorsal carpal branch|dorsal venous network of hand/i;

const UPPER_LIMB_NERVES =
  /brachial plexus|\b(axillary|musculocutaneous|radial|median|ulnar|suprascapular|long thoracic) nerve\b/i;

const UPPER_LIMB_SUPERFICIAL_MUSCLES =
  /\b(deltoid|biceps brachii|triceps brachii|brachioradialis|pronator teres|flexor carpi radialis|palmaris longus|flexor carpi ulnaris|flexor digitorum superficialis|extensor carpi radialis longus|extensor carpi radialis brevis|extensor digitorum(?!\s+(longus|brevis))|extensor digiti minimi|extensor carpi ulnaris|anconeus)\b/i;

const UPPER_LIMB_DEEP_MUSCLES =
  /\b(supraspinatus|infraspinatus|teres minor|subscapularis|teres major|subclavius|brachialis|coracobrachialis|supinator|pronator quadratus|flexor digitorum profundus|flexor pollicis longus|abductor pollicis longus|extensor pollicis brevis|extensor pollicis longus|extensor indicis|abductor pollicis brevis|flexor pollicis brevis|opponens pollicis|adductor pollicis)\b|(abductor|flexor|opponens) digiti minimi.*of hand|(lumbricals|dorsal interossei|palmar interossei) of hand/i;

function classifyUpperLimbPart(part: Part): number {
  const { id, name, system } = part;

  // Layer 4: Skeleton
  if (system === 'skeletal' && UPPER_LIMB_BONES.test(name)) {
    return 4;
  }

  // Layer 3: Joints and ligaments
  if (UPPER_LIMB_JOINTS.test(name)) {
    return 3;
  }

  // Layer 2: Neurovascular bundles
  if (
    UPPER_LIMB_NERVE_IDS.has(id) ||
    (system === 'nervous' && UPPER_LIMB_NERVES.test(name)) ||
    ((system === 'arterial' || system === 'venous') &&
      !/brachiocephalic/i.test(name) &&
      (UPPER_LIMB_VESSELS.test(name) ||
        (/set of dorsal digital arteries/i.test(name) && part.bounds[0][1] >= 0.5)))
  ) {
    return 2;
  }

  // Layer 1: Deep muscles
  if (system === 'muscular' && UPPER_LIMB_DEEP_MUSCLES.test(name)) {
    return 1;
  }

  // Layer 0: Superficial muscles
  if (system === 'muscular' && UPPER_LIMB_SUPERFICIAL_MUSCLES.test(name)) {
    return 0;
  }

  return -1;
}

const LOWER_LIMB_BONES =
  /\b(hip bone|femur|patella|tibia|fibula|calcaneus|talus|cuboid bone|cuneiform bone|metatarsal)\b|navicular bone of (left|right) foot|sesamoid bone of (left|right) foot|phalanx of (left|right) (big|second|third|fourth|little) toe/i;

const LOWER_LIMB_JOINTS =
  /interosseous membrane of (left|right) leg|(left|right) (iliotibial tract|calcaneal tendon|long plantar ligament)|cruciate ligament|meniscus|patellar ligament|iliofemoral|ischiofemoral|pubofemoral|acetabular labrum|tibial collateral|fibular collateral|deltoid ligament/i;

const LOWER_LIMB_VESSELS =
  /\b(common iliac|external iliac|femoral|popliteal|tibial|fibular|saphenous|plantar|dorsalis pedis|metatarsal|tarsal|gluteal|obturator|genicular|calcaneal|arcuate artery)\b|dorsal digital (artery|veins) of foot|dorsal venous arch of foot|set of dorsal digital veins|distal perforating artery|set of perforating (arteries|veins)/i;

const LOWER_LIMB_NERVES =
  /\b(sciatic|femoral|obturator|tibial|common fibular|deep fibular|superficial fibular) nerve\b/i;

const LOWER_LIMB_SUPERFICIAL_MUSCLES =
  /\b(gluteus maximus|tensor fasciae latae|sartorius|rectus femoris|gracilis|biceps femoris|semitendinosus|semimembranosus|gastrocnemius|tibialis anterior|fibularis longus|extensor digitorum longus)\b/i;

const LOWER_LIMB_DEEP_MUSCLES =
  /\b(gluteus medius|gluteus minimus|piriformis|obturator internus|obturator externus|gemellus superior|gemellus inferior|quadratus femoris|iliacus|psoas major|pectineus|vastus lateralis|vastus medialis|vastus intermedius|adductor longus|adductor brevis|adductor magnus|adductor minimus|soleus|plantaris|popliteus|tibialis posterior|flexor digitorum longus|flexor hallucis longus|fibularis brevis|fibularis tertius|extensor hallucis longus|abductor hallucis|flexor digitorum brevis|flexor accessorius|flexor hallucis brevis|adductor hallucis|extensor hallucis brevis)\b|(abductor|flexor|opponens) digiti minimi.*of foot|(lumbrical|plantar interosseous) of foot/i;

function classifyLowerLimbPart(part: Part): number {
  const { id, name, system } = part;

  // Layer 4: Skeleton
  if (system === 'skeletal' && LOWER_LIMB_BONES.test(name)) {
    return 4;
  }

  // Layer 3: Joints and ligaments
  if (LOWER_LIMB_JOINTS.test(name)) {
    return 3;
  }

  // Layer 2: Neurovascular bundles
  if (
    LOWER_LIMB_NERVE_IDS.has(id) ||
    (system === 'nervous' && LOWER_LIMB_NERVES.test(name)) ||
    ((system === 'arterial' || system === 'venous') &&
      !/epigastric|pudendal|thalamoperforating|coronary/i.test(name) &&
      (LOWER_LIMB_VESSELS.test(name) ||
        (/set of dorsal digital arteries/i.test(name) && part.bounds[0][1] < 0.5)))
  ) {
    return 2;
  }

  // Layer 1: Deep muscles
  if (system === 'muscular' && LOWER_LIMB_DEEP_MUSCLES.test(name)) {
    return 1;
  }

  // Layer 0: Superficial muscles (includes tensor fasciae latae classified under connective)
  if ((system === 'muscular' || system === 'connective') && LOWER_LIMB_SUPERFICIAL_MUSCLES.test(name)) {
    return 0;
  }

  return -1;
}

/**
 * Returns verified mesh IDs visible at the requested upper limb dissection depth
 * (0 = superficial muscles through 4 = skeleton). Deeper layers remain visible
 * until peeled past, so mesh counts strictly decrease with depth.
 */
export function upperLimbLayerElements(
  atlas: Atlas,
  depth: number,
  options?: { nativeOnly?: boolean },
): string[] {
  const layers = upperLimbLayers(atlas.sex);
  if (!layers.length) {
    return getRegions(atlas).find((r) => r.id === 'upper-limb')?.elements ?? [];
  }
  const target = Math.max(0, Math.min(layers.length - 1, Math.round(depth)));
  const excluded = options?.nativeOnly ? new Set(nativeExclusions(atlas)) : null;
  const elements: string[] = [];
  for (const part of atlas.parts) {
    if (excluded?.has(part.id)) continue;
    const layer = classifyUpperLimbPart(part);
    if (layer >= target) elements.push(part.id);
  }
  return elements;
}

/**
 * Returns verified mesh IDs visible at the requested lower limb dissection depth
 * (0 = superficial muscles through 4 = skeleton). Deeper layers remain visible
 * until peeled past, so mesh counts strictly decrease with depth.
 */
export function lowerLimbLayerElements(
  atlas: Atlas,
  depth: number,
  options?: { nativeOnly?: boolean },
): string[] {
  const layers = lowerLimbLayers(atlas.sex);
  if (!layers.length) {
    return getRegions(atlas).find((r) => r.id === 'lower-limb')?.elements ?? [];
  }
  const target = Math.max(0, Math.min(layers.length - 1, Math.round(depth)));
  const excluded = options?.nativeOnly ? new Set(nativeExclusions(atlas)) : null;
  const elements: string[] = [];
  for (const part of atlas.parts) {
    if (excluded?.has(part.id)) continue;
    const layer = classifyLowerLimbPart(part);
    if (layer >= target) elements.push(part.id);
  }
  return elements;
}
