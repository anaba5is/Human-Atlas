import { getRegions } from './discovery.ts';
import { nativeExclusions, type Atlas, type Part, type Sex } from './anatomy.ts';

export interface AbdomenLayer {
  id: 'wall' | 'rectus' | 'transversus' | 'peritoneum' | 'viscera' | 'retroperitoneum';
  title: string;
  summary: string;
}

/** Ordered superficial to deep (index 0 = superficial wall, last = retroperitoneum). */
export const ABDOMEN_LAYERS: readonly AbdomenLayer[] = [
  {
    id: 'wall',
    title: 'Superficial wall',
    summary:
      'External abdominal oblique, superficial epigastric vessels, and superficial inguinal lymph nodes over the anterior abdominal wall.',
  },
  {
    id: 'rectus',
    title: 'Rectus and internal oblique',
    summary:
      'Rectus abdominis, pyramidalis, linea alba, internal abdominal oblique, inguinal ligaments, and superior epigastric vessels.',
  },
  {
    id: 'transversus',
    title: 'Transversus abdominis',
    summary:
      'Deepest flat abdominal wall muscle sheet (transversus abdominis) and the inferior epigastric vessels.',
  },
  {
    id: 'peritoneum',
    title: 'Omenta and mesocolon',
    summary:
      'Greater omentum, lesser omentum, transverse mesocolon, mesoappendix, and mesenteric lymph nodes draped over the viscera.',
  },
  {
    id: 'viscera',
    title: 'Intraperitoneal viscera',
    summary:
      'Liver, gallbladder, biliary ducts, stomach, spleen, jejunum, ileum, cecum, transverse colon, and appendix.',
  },
  {
    id: 'retroperitoneum',
    title: 'Retroperitoneum',
    summary:
      'Kidneys, ureters, adrenal glands, pancreas, secondarily retroperitoneal duodenum and ascending/descending colon, abdominal aorta, inferior vena cava, celiac/mesenteric/renal/gonadal/common iliac vessels, cisterna chyli, psoas major, and para-aortic and iliac lymph nodes.',
  },
] as const;

export function abdomenLayers(sex?: Sex): readonly AbdomenLayer[] {
  return sex === 'female' ? [] : ABDOMEN_LAYERS;
}

const RETROPERITONEAL_LYMPH_IDS = new Set([
  'ZA:abd-lymph-para-aortic',
  'ZA:abd-lymph-common-iliac',
  'ZA:abd-lymph-external-iliac-l',
  'ZA:abd-lymph-external-iliac-r',
]);

const PERITONEUM_IDS = new Set([
  'ZA:abd-greater-omentum',
  'ZA:abd-lesser-omentum',
  'ZA:abd-mesocolon',
  'ZA:abd-lymph-mesenteric',
]);

const TRANSVERSUS_IDS = new Set([
  'ZA:abd-transversus-abdominis-l',
  'ZA:abd-transversus-abdominis-r',
]);

const RECTUS_IDS = new Set([
  'ZA:abd-rectus-abdominis-l',
  'ZA:abd-rectus-abdominis-r',
  'ZA:abd-pyramidalis-l',
  'ZA:abd-pyramidalis-r',
  'ZA:abd-linea-alba',
  'ZA:abd-internal-oblique-l',
  'ZA:abd-internal-oblique-r',
  'ZA:abd-inguinal-ligament-l',
  'ZA:abd-inguinal-ligament-r',
]);

const WALL_LYMPH_IDS = new Set(['ZA:abd-lymph-inguinal-l', 'ZA:abd-lymph-inguinal-r']);

const SECONDARILY_RETROPERITONEAL_IDS = new Set([
  'FJ2573', // Duodenum
  'FJ2566', // Ascending colon
  'FJ2567', // Descending colon
]);

function classifyAbdomenPart(part: Part, abdomenRegionIds: Set<string>): number {
  const { id, name } = part;

  // Layer 5: Retroperitoneum (primary and secondarily retroperitoneal organs, major vessels, and posterior wall muscles)
  if (
    RETROPERITONEAL_LYMPH_IDS.has(id) ||
    SECONDARILY_RETROPERITONEAL_IDS.has(id) ||
    id === 'FIT:cisterna-chyli' ||
    /^(duodenum|ascending colon|descending colon)$/i.test(name) ||
    /^(left|right) (kidney|ureter|adrenal gland)$/i.test(name) ||
    /pancrea/i.test(name) ||
    /^abdominal aorta$/i.test(name) ||
    /^inferior vena cava$/i.test(name) ||
    /renal (artery|vein)|suprarenal (artery|vein)/i.test(name) ||
    /^(celiac (artery|trunk)|(trunk of )?(superior|inferior) mesenteric (artery|vein))$/i.test(name) ||
    /^(left|right) (common iliac|testicular|ovarian|gonadal) (artery|vein)$/i.test(name) ||
    /^(left|right) (psoas major|quadratus lumborum)$/i.test(name)
  ) {
    return 5;
  }

  // Layer 4: Intraperitoneal viscera (all remaining abdomen region parts)
  if (abdomenRegionIds.has(id)) {
    return 4;
  }

  // Layer 3: Omenta and mesocolon
  if (PERITONEUM_IDS.has(id) || /^(transverse mesocolon|mesoappendix)$/i.test(name)) {
    return 3;
  }

  // Layer 2: Transversus abdominis and inferior epigastric vessels
  if (TRANSVERSUS_IDS.has(id) || /inferior epigastric (artery|vein)/i.test(name)) {
    return 2;
  }

  // Layer 1: Rectus abdominis, internal oblique, pyramidalis, linea alba, inguinal ligaments
  if (RECTUS_IDS.has(id) || /superior epigastric (artery|vein)/i.test(name)) {
    return 1;
  }

  // Layer 0: Superficial wall (external oblique, superficial epigastric vessels, inguinal lymph nodes)
  if (
    WALL_LYMPH_IDS.has(id) ||
    (part.system === 'muscular' && /external oblique/i.test(name)) ||
    /superficial epigastric (artery|vein)/i.test(name)
  ) {
    return 0;
  }

  return -1;
}

/**
 * Returns verified mesh IDs visible at the requested abdominal dissection depth
 * (0 = superficial wall through 5 = retroperitoneum). Deeper layers remain
 * visible until peeled past, so mesh counts strictly decrease with depth.
 */
export function abdomenLayerElements(
  atlas: Atlas,
  depth: number,
  options?: { nativeOnly?: boolean },
): string[] {
  const layers = abdomenLayers(atlas.sex);
  if (!layers.length) {
    return getRegions(atlas).find((r) => r.id === 'abdomen')?.elements ?? [];
  }
  const target = Math.max(0, Math.min(layers.length - 1, Math.round(depth)));
  const abdomenRegion = getRegions(atlas).find((r) => r.id === 'abdomen');
  const abdomenRegionIds = new Set(abdomenRegion?.elements ?? []);
  const excluded = options?.nativeOnly ? new Set(nativeExclusions(atlas)) : null;
  const elements: string[] = [];
  for (const part of atlas.parts) {
    if (excluded?.has(part.id)) continue;
    const layer = classifyAbdomenPart(part, abdomenRegionIds);
    if (layer >= target) elements.push(part.id);
  }
  return elements;
}
