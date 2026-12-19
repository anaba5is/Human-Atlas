import { getRegions } from './discovery.ts';
import { nativeExclusions, type Atlas, type Part, type Sex } from './anatomy.ts';

export interface NeckLayer {
  id: 'superficial' | 'strap-thyroid' | 'carotid-nerves' | 'larynx-pharynx' | 'prevertebral-spine';
  title: string;
  summary: string;
}

export interface BackLayer {
  id: 'superficial-extrinsic' | 'intermediate-extrinsic' | 'deep-intrinsic' | 'vertebral-ribs';
  title: string;
  summary: string;
}

export interface PelvisLayer {
  id: 'viscera' | 'pelvic-floor' | 'neurovascular-lymph' | 'bony-pelvis';
  title: string;
  summary: string;
}

/** Ordered superficial to deep (index 0 = superficial neck, last = prevertebral & cervical spine). */
export const NECK_LAYERS: readonly NeckLayer[] = [
  {
    id: 'superficial',
    title: 'Superficial neck',
    summary:
      'Platysma, sternocleidomastoid, and superficial cervical cutaneous nerves (great auricular and supraclavicular nerves).',
  },
  {
    id: 'strap-thyroid',
    title: 'Strap muscles and thyroid',
    summary:
      'Infrahyoid and suprahyoid muscles, hyoid bone, thyroid gland, inferior thyroid arteries, submandibular and sublingual glands, and pretracheal lymph nodes.',
  },
  {
    id: 'carotid-nerves',
    title: 'Carotid sheath and nerves',
    summary:
      'Common and internal carotid arteries, internal jugular veins, thyrocervical, costocervical, and vertebral vessels, vagus, cranial nerves IX/XI/XII, ansa cervicalis, and cervical spinal nerves.',
  },
  {
    id: 'larynx-pharynx',
    title: 'Larynx, trachea and pharynx',
    summary:
      'Laryngeal cartilages, ligaments, and intrinsic muscles, pharyngeal constrictors and longitudinal muscles, trachea, esophagus, and paratracheal lymph nodes.',
  },
  {
    id: 'prevertebral-spine',
    title: 'Prevertebral and cervical spine',
    summary:
      'Anterior, middle, and posterior scalenes, longus colli, longus capitis, rectus capitis anterior and lateralis, cervical vertebrae (C1–C7), and cervical intervertebral disks.',
  },
] as const;

/** Ordered superficial to deep (index 0 = superficial extrinsic, last = vertebral column & ribs). */
export const BACK_LAYERS: readonly BackLayer[] = [
  {
    id: 'superficial-extrinsic',
    title: 'Superficial extrinsic',
    summary:
      'Descending, transverse, and ascending parts of the trapezius spanning the superficial upper and middle back.',
  },
  {
    id: 'intermediate-extrinsic',
    title: 'Intermediate extrinsic',
    summary:
      'Rhomboid major, rhomboid minor, levator scapulae, and serratus posterior superior and inferior.',
  },
  {
    id: 'deep-intrinsic',
    title: 'Deep intrinsic and suboccipital',
    summary:
      'Splenius capitis and cervicis, erector spinae (iliocostalis, longissimus, spinalis), transversospinalis (semispinalis, rotatores), interspinales, intertransversarii, and suboccipital muscles.',
  },
  {
    id: 'vertebral-ribs',
    title: 'Vertebral column and ribs',
    summary:
      'Cervical, thoracic, and lumbar vertebrae (including atlas and axis), intervertebral disks, spinal cord, lumbar cauda equina, sacrum, and ribs.',
  },
] as const;

/** Ordered superficial to deep (index 0 = pelvic viscera & reproductive, last = bony pelvis & sacrum). */
export const PELVIS_LAYERS: readonly PelvisLayer[] = [
  {
    id: 'viscera',
    title: 'Pelvic viscera and reproductive',
    summary:
      'Urinary bladder, urethra, ureters, prostate, seminal vesicles, deferent ducts, testes, epididymides, penis, and rectum.',
  },
  {
    id: 'pelvic-floor',
    title: 'Pelvic floor and perineum',
    summary:
      'Levator ani (puborectalis, pubococcygeus, iliococcygeus), coccygeus, external anal sphincter, tendinous arch of levator ani, and deep pelvic wall muscles (piriformis, obturator internus, iliacus).',
  },
  {
    id: 'neurovascular-lymph',
    title: 'Iliac vessels, nerves and lymph',
    summary:
      'Common, internal, and external iliac vessels, internal pudendal, obturator, gluteal, sacral, iliolumbar, and superior rectal vessels, sciatic and obturator nerves, and common and external iliac lymph nodes.',
  },
  {
    id: 'bony-pelvis',
    title: 'Bony pelvis and sacrum',
    summary:
      'Left and right hip bones (ilium, ischium, pubis) and the sacrum forming the bony pelvic girdle.',
  },
] as const;

export function neckLayers(sex?: Sex): readonly NeckLayer[] {
  return sex === 'female' ? [] : NECK_LAYERS;
}

export function backLayers(sex?: Sex): readonly BackLayer[] {
  return sex === 'female' ? [] : BACK_LAYERS;
}

export function pelvisLayers(sex?: Sex): readonly PelvisLayer[] {
  return sex === 'female' ? [] : PELVIS_LAYERS;
}

// ---------------------------------------------------------------------------
// Neck classification (0 = superficial -> 4 = prevertebral & cervical spine)
// ---------------------------------------------------------------------------

const NECK_SUPERFICIAL_IDS = new Set([
  'BP43:FJ4173', // Trunk of left great auricular nerve
  'BP43:FJ4244', // Left supraclavicular nerve
]);

const NECK_STRAP_THYROID_IDS = new Set([
  'FIT:thyroid-male',
  'ZA:lymph-pretracheal-l',
  'ZA:lymph-pretracheal-r',
]);

const NECK_CAROTID_NERVE_IDS = new Set([
  'ZA:vagus-l',
  'ZA:vagus-r',
  'ZA:nerve-glossopharyngeal-l',
  'ZA:nerve-glossopharyngeal-r',
  'ZA:nerve-accessory-l',
  'ZA:nerve-accessory-r',
  'ZA:nerve-hypoglossal-l',
  'ZA:nerve-hypoglossal-r',
  'BP43:FJ4260',
  'BP43:FJ4261',
  'BP43:FJ4262',
  'BP43:FJ4263',
  'BP43:FJ4264',
  'BP43:FJ4265',
  'BP43:FJ4266',
  'BP43:FJ4267',
  'BP43:FJ4272', // Inferior root of left ansa cervicalis
  'BP43:FJ4289', // Superior root of left ansa cervicalis
]);

const NECK_PREVERTEBRAL_MUSCLES =
  /\b(scalenus (anterior|medius|posterior)|longus colli|longus capitis|rectus capitis (anterior|lateralis))\b/i;

const NECK_CERVICAL_SPINE =
  /^(atlas|axis|(third|fourth|fifth|sixth|seventh) cervical vertebra|intervertebral disk of (axis|(third|fourth|fifth|sixth|seventh) cervical vertebra))$/i;

const NECK_LARYNX_PHARYNX =
  /\b(thyroid cartilage|cricoid cartilage|epiglottis|arytenoid cartilage|corniculate cartilage|cuneiform cartilage|cricothyroid|crico-arytenoid|oblique arytenoid|transverse arytenoid|thyro-arytenoid|vocalis|aryepiglotticus|thyrohyoid membrane|thyrohyoid ligament|hyo-epiglottic ligament|thyro-epiglottic ligament|pharyngeal constrictor|palatopharyngeus|salpingopharyngeus|stylopharyngeus|pharyngeal raphe)\b|^(trachea|esophagus)$/i;

const NECK_CAROTID_VESSELS =
  /\b((common|internal) carotid artery|internal jugular vein|thyrocervical trunk|costocervical trunk|(superficial|transverse|deep) cervical artery|vertebral artery)\b/i;

const NECK_STRAP_SUPRAHYOID =
  /\b(omohyoid|sternohyoid|sternothyroid|thyrohyoid|digastric|stylohyoid|mylohyoid|geniohyoid|hyoid bone|inferior thyroid artery|submandibular gland|sublingual gland)\b/i;

const NECK_SUPERFICIAL_MUSCLES = /\b(platysma|sternocleidomastoid)\b/i;

function classifyNeckPart(part: Part): number {
  const { id, name, system } = part;

  // Layer 4: Prevertebral muscles & cervical spine
  if (
    (system === 'muscular' && NECK_PREVERTEBRAL_MUSCLES.test(name)) ||
    (system === 'skeletal' && NECK_CERVICAL_SPINE.test(name))
  ) {
    return 4;
  }

  // Layer 3: Larynx, trachea & pharynx
  if (id === 'ZA:lymph-paratracheal' || NECK_LARYNX_PHARYNX.test(name)) {
    return 3;
  }

  // Layer 2: Carotid sheath & nerves
  if (
    NECK_CAROTID_NERVE_IDS.has(id) ||
    ((system === 'arterial' || system === 'venous') && NECK_CAROTID_VESSELS.test(name))
  ) {
    return 2;
  }

  // Layer 1: Strap muscles, suprahyoid muscles, hyoid & thyroid
  if (
    NECK_STRAP_THYROID_IDS.has(id) ||
    (system !== 'nervous' && NECK_STRAP_SUPRAHYOID.test(name))
  ) {
    return 1;
  }

  // Layer 0: Superficial neck
  if (
    NECK_SUPERFICIAL_IDS.has(id) ||
    (system === 'muscular' && NECK_SUPERFICIAL_MUSCLES.test(name))
  ) {
    return 0;
  }

  return -1;
}

// ---------------------------------------------------------------------------
// Back classification (0 = superficial extrinsic -> 3 = vertebral column & ribs)
// ---------------------------------------------------------------------------

const BACK_SKELETON =
  /^(atlas|axis|sacrum|intervertebral disk\b.*|.*\b(cervical|thoracic|lumbar) vertebra|(left|right) (first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) rib)$/i;

const BACK_DEEP_INTRINSIC =
  /\b(splenius (capitis|cervicis)|iliocostalis|longissimus|spinalis|semispinalis|(cervical|thoracic|lumbar) rotator|interspinal\w*|intertransversar\w*|obliquus capitis|rectus capitis posterior)\b/i;

const BACK_INTERMEDIATE_EXTRINSIC =
  /\b(rhomboid (major|minor)|levator scapulae|serratus posterior (superior|inferior))\b/i;

const BACK_SUPERFICIAL_EXTRINSIC = /\b(trapezius|latissimus dorsi)\b/i;

function classifyBackPart(part: Part): number {
  const { id, name, system } = part;

  // Layer 3: Vertebral column, spinal canal & ribs
  if (
    (system === 'skeletal' && BACK_SKELETON.test(name)) ||
    id.startsWith('ZA:cns-cord-') ||
    id === 'ZA:cns-cauda-equina'
  ) {
    return 3;
  }

  // Layer 2: Deep intrinsic & suboccipital muscles
  if (system === 'muscular' && BACK_DEEP_INTRINSIC.test(name)) {
    return 2;
  }

  // Layer 1: Intermediate extrinsic muscles
  if (system === 'muscular' && BACK_INTERMEDIATE_EXTRINSIC.test(name)) {
    return 1;
  }

  // Layer 0: Superficial extrinsic muscles
  if (system === 'muscular' && BACK_SUPERFICIAL_EXTRINSIC.test(name)) {
    return 0;
  }

  return -1;
}

// ---------------------------------------------------------------------------
// Pelvis classification (0 = viscera & reproductive -> 3 = bony pelvis & sacrum)
// ---------------------------------------------------------------------------

const PELVIS_NEUROVASCULAR_IDS = new Set([
  'ZA:nerve-sciatic-l',
  'ZA:nerve-sciatic-r',
  'ZA:nerve-obturator-l',
  'ZA:nerve-obturator-r',
  'ZA:abd-lymph-common-iliac',
  'ZA:abd-lymph-external-iliac-l',
  'ZA:abd-lymph-external-iliac-r',
]);

const PELVIS_BONES = /^((left|right) hip bone|sacrum|coccyx)$/i;

const PELVIS_VESSELS =
  /\b((common|internal|external) iliac|internal pudendal|obturator|iliolumbar|(superior|inferior) gluteal|(lateral|median) sacral|superior rectal) (artery|vein)\b|(dorsal (artery|vein) of penis)/i;

const PELVIS_FLOOR_MUSCLES =
  /\b(puborectalis|pubococcygeus|iliococcygeus|coccygeus|external anal sphincter|tendinous arch of levator ani|piriformis|obturator internus|iliacus)\b/i;

const PELVIS_VISCERA =
  /\b(urinary bladder|urethra|ureter|prostate|seminal vesicle|deferent duct|testis|epididymis|penis|rectum)\b/i;

function classifyPelvisPart(part: Part): number {
  const { id, name, system } = part;

  // Layer 3: Bony pelvis & sacrum
  if (system === 'skeletal' && PELVIS_BONES.test(name)) {
    return 3;
  }

  // Layer 2: Iliac vessels, nerves & lymph
  if (
    PELVIS_NEUROVASCULAR_IDS.has(id) ||
    ((system === 'arterial' || system === 'venous') && PELVIS_VESSELS.test(name))
  ) {
    return 2;
  }

  // Layer 1: Pelvic floor & perineum
  if ((system === 'muscular' || system === 'connective') && PELVIS_FLOOR_MUSCLES.test(name)) {
    return 1;
  }

  // Layer 0: Pelvic viscera & reproductive
  if (
    (system === 'urinary' || system === 'reproductive' || system === 'digestive') &&
    !/gallbladder/i.test(name) &&
    PELVIS_VISCERA.test(name)
  ) {
    return 0;
  }

  return -1;
}

// ---------------------------------------------------------------------------
// Public layer element accessors
// ---------------------------------------------------------------------------

function collectLayerElements(
  atlas: Atlas,
  regionId: string,
  layerCount: number,
  depth: number,
  classify: (part: Part) => number,
  options?: { nativeOnly?: boolean },
): string[] {
  if (!layerCount) {
    return getRegions(atlas).find((r) => r.id === regionId)?.elements ?? [];
  }
  const target = Math.max(0, Math.min(layerCount - 1, Math.round(depth)));
  const excluded = options?.nativeOnly ? new Set(nativeExclusions(atlas)) : null;
  const elements: string[] = [];
  for (const part of atlas.parts) {
    if (excluded?.has(part.id)) continue;
    const layer = classify(part);
    if (layer >= target) elements.push(part.id);
  }
  return elements;
}

/**
 * Returns verified mesh IDs visible at the requested neck dissection depth
 * (0 = superficial neck through 4 = prevertebral & cervical spine).
 */
export function neckLayerElements(
  atlas: Atlas,
  depth: number,
  options?: { nativeOnly?: boolean },
): string[] {
  return collectLayerElements(
    atlas,
    'neck',
    neckLayers(atlas.sex).length,
    depth,
    classifyNeckPart,
    options,
  );
}

/**
 * Returns verified mesh IDs visible at the requested back dissection depth
 * (0 = superficial extrinsic through 3 = vertebral column & ribs).
 */
export function backLayerElements(
  atlas: Atlas,
  depth: number,
  options?: { nativeOnly?: boolean },
): string[] {
  return collectLayerElements(
    atlas,
    'back',
    backLayers(atlas.sex).length,
    depth,
    classifyBackPart,
    options,
  );
}

/**
 * Returns verified mesh IDs visible at the requested pelvis dissection depth
 * (0 = pelvic viscera & reproductive through 3 = bony pelvis & sacrum).
 */
export function pelvisLayerElements(
  atlas: Atlas,
  depth: number,
  options?: { nativeOnly?: boolean },
): string[] {
  return collectLayerElements(
    atlas,
    'pelvis',
    pelvisLayers(atlas.sex).length,
    depth,
    classifyPelvisPart,
    options,
  );
}
