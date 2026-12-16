import type { Atlas, Part } from './anatomy';

export interface ThoraxLayer {
  id: 'wall' | 'ribcage' | 'pleura' | 'lungs' | 'heart' | 'posterior';
  title: string;
  summary: string;
}

/** Ordered superficial to deep (index 0 = superficial wall, index 5 = posterior mediastinum). */
export const THORAX_LAYERS: readonly ThoraxLayer[] = [
  {
    id: 'wall',
    title: 'Superficial wall',
    summary: 'Pectoralis major and minor, serratus anterior, intercostal muscles, and deep thorax.',
  },
  {
    id: 'ribcage',
    title: 'Ribs and sternum',
    summary: 'Sternum, ribs, costal cartilages, and intercostal nerves.',
  },
  {
    id: 'pleura',
    title: 'Parietal pleura',
    summary: 'Parietal pleural envelope over the lungs and mediastinum.',
  },
  {
    id: 'lungs',
    title: 'Lungs and airways',
    summary: 'Lung lobes, bronchopulmonary segments, bronchial tree, and pulmonary vessels.',
  },
  {
    id: 'heart',
    title: 'Heart and great vessels',
    summary: 'Heart chambers, valves, coronaries, aorta, venae cavae, pulmonary trunk, and vagus nerves.',
  },
  {
    id: 'posterior',
    title: 'Posterior mediastinum',
    summary: 'Esophagus, descending thoracic aorta, azygos system, sympathetic chains, lymph nodes, diaphragm, and thoracic spine.',
  },
] as const;

const EXCLUDED_IDS = new Set(['FJ2041', 'FJ2044']);
const CEREBRAL_VENTRICLES = /third ventricle|fourth ventricle|lateral ventricle|interventricular foramen/i;

function classifyThoraxPart(part: Part, lungConceptIds: Set<string>): number {
  if (EXCLUDED_IDS.has(part.id)) return -1;
  const name = part.name;

  // Layer 5: Posterior mediastinum
  if (
    /thoracic vertebra/i.test(name) ||
    /^(esophagus|oesophagus)$/i.test(name) ||
    /descending thoracic aorta/i.test(name) ||
    /azygos/i.test(name) ||
    /^diaphragm$/i.test(name) ||
    (/inferior vena cava/i.test(name) && part.bounds[1][1] >= 1.2) ||
    part.id.startsWith('ZA:sympathetic-') ||
    part.id.startsWith('ZA:lymph-') ||
    /^(trachea|left main bronchus|right main bronchus)/i.test(name)
  ) {
    return 5;
  }

  // Layer 4: Heart and great vessels
  if (
    (part.system === 'cardiac' && !CEREBRAL_VENTRICLES.test(name)) ||
    /coronary artery|coronary sinus|cardiac vein/i.test(name) ||
    /^(ascending aorta|arch of aorta|aortic arch|pulmonary trunk|(left|right) pulmonary artery|(left|right) (superior|inferior) pulmonary vein|superior vena cava|(left |right )?brachiocephalic (artery|vein))$/i.test(
      name,
    ) ||
    /thymus/i.test(name) ||
    part.id.startsWith('ZA:vagus-') ||
    /vagus nerve/i.test(name)
  ) {
    return 4;
  }

  // Layer 3: Lungs and airways
  if (
    part.id.startsWith('FIT:lung-') ||
    lungConceptIds.has(part.id) ||
    (part.system === 'respiratory' && /bronch/i.test(name))
  ) {
    return 3;
  }

  // Layer 2: Parietal pleura
  if (part.id === 'ZA:pleura' || /pleura/i.test(name)) {
    return 2;
  }

  // Layer 1: Ribs and sternum
  if (
    (part.system === 'skeletal' && /sternum|manubrium|xiphoid|\brib\b|costal cartilage/i.test(name)) ||
    part.id.startsWith('ZA:intercostal-') ||
    /intercostal nerve/i.test(name)
  ) {
    return 1;
  }

  // Layer 0: Superficial wall
  if (
    part.system === 'muscular' &&
    /pectoralis|serratus anterior|intercostal muscle|transversus thoracis/i.test(name)
  ) {
    return 0;
  }

  return -1;
}

/**
 * Returns verified mesh IDs visible at the requested thoracic dissection depth
 * (0 = superficial wall through 5 = posterior mediastinum). Deeper layers remain
 * visible until peeled past, so mesh counts strictly decrease with depth.
 */
export function thoraxLayerElements(atlas: Atlas, depth: number): string[] {
  const target = Math.max(0, Math.min(THORAX_LAYERS.length - 1, Math.round(depth)));
  const lungConceptIds = new Set(
    atlas.concepts
      .filter((c) => c.id === 'FMA7309' || c.id === 'FMA7310')
      .flatMap((c) => c.elements)
      .filter((id) => !EXCLUDED_IDS.has(id)),
  );
  const elements: string[] = [];
  for (const part of atlas.parts) {
    const layer = classifyThoraxPart(part, lungConceptIds);
    if (layer >= target) elements.push(part.id);
  }
  return elements;
}
