import { getRegions } from './discovery.ts';
import type { Atlas, Part, Sex } from './anatomy';

export interface ThoraxLayer {
  id: 'wall' | 'ribcage' | 'pleura' | 'visceral' | 'lungs' | 'pericardium' | 'heart' | 'posterior';
  title: string;
  summary: string;
}

/** Ordered superficial to deep (index 0 = superficial wall, last = posterior mediastinum). */
export const THORAX_LAYERS: readonly ThoraxLayer[] = [
  {
    id: 'wall',
    title: 'Superficial wall',
    summary: 'Pectoralis major and minor, serratus anterior, intercostal muscles, and deep thorax.',
  },
  {
    id: 'ribcage',
    title: 'Ribs and sternum',
    summary: 'Sternum, ribs, costal cartilages, internal thoracic and intercostal vessels, and intercostal nerves.',
  },
  {
    id: 'pleura',
    title: 'Parietal pleura',
    summary: 'Parietal pleural envelope over the lungs and mediastinum.',
  },
  {
    id: 'visceral',
    title: 'Visceral pleura',
    summary: 'Inspect the derived shells on each lung. Peel once more to see the lobes.',
  },
  {
    id: 'lungs',
    title: 'Lungs and airways',
    summary: 'Lung lobes, bronchopulmonary segments, trachea, main bronchi, bronchial tree, thymus, and anterior mediastinal lymph nodes.',
  },
  {
    id: 'pericardium',
    title: 'Fibrous pericardium',
    summary: 'Reconstructed fibrous pericardium, phrenic nerves, and lateral pericardial lymph nodes around the heart and great vessel roots. Peel once more to expose the myocardium and coronaries.',
  },
  {
    id: 'heart',
    title: 'Heart and great vessels',
    summary: 'Heart chambers, valves, coronary vessels, aorta, venae cavae, pulmonary vessels, vagus nerves, and recurrent laryngeal nerves.',
  },
  {
    id: 'posterior',
    title: 'Posterior mediastinum',
    summary:
      'Esophagus, descending thoracic aorta, azygos system, thoracic duct, sympathetic chains, posterior/tracheobronchial lymph nodes, diaphragm, and thoracic spine.',
  },
] as const;

const femaleLayers = THORAX_LAYERS.filter((l) =>
  ['wall', 'ribcage', 'lungs', 'heart', 'posterior'].includes(l.id),
).map((l) => ({
  ...l,
  title: l.id === 'wall' ? 'Breast and chest wall' : l.title,
  summary: (
    {
      wall: 'Inspect the mammary structures over the ribs. The pectoral and intercostal muscles are not available on this reference.',
      ribcage: 'Registered ribs and reconstructed cartilage arches surround the original sternum.',
      lungs: 'Follow the airways into the lobes and inspect the thymus. This model lacks separate pleural membranes.',
      heart: 'Inspect the cardiac chambers and great vessels in front of the spine.',
      posterior:
        'Trace the esophagus and proximal descending aorta in front of the thoracic vertebrae. The diaphragm is an inferred dome, with no segmented attachments.',
    } as Record<string, string>
  )[l.id],
}));
export function thoraxLayers(sex?: Sex) {
  return sex === 'female' ? femaleLayers : THORAX_LAYERS;
}

const EXCLUDED_IDS = new Set(['FJ2041', 'FJ2044']);
const CEREBRAL_VENTRICLES = /third ventricle|fourth ventricle|lateral ventricle|interventricular foramen/i;
// Exact source labels for heart vessels that omit 'coronary' or 'cardiac'.
// The tissue-system guard prevents matching unrelated structures elsewhere.
const CORONARY_BRANCH = /^(?:right conus artery|(?:left|right) marginal vein|anterior interventricular vein|posterior vein of left ventricle|(?:first |second )?septal branch of (?:anterior|right posterior) interventricular artery)$/i;

function classifyThoraxPart(part: Part, lungConceptIds: Set<string>): number {
  if (EXCLUDED_IDS.has(part.id) || part.id.startsWith('GUIDE:')) return -1;
  // Cisterna chyli sits at L1-L2 (retroperitoneal, subdiaphragmatic) and belongs in abdomen-layers.ts.
  if (part.id === 'FIT:cisterna-chyli') return -1;
  if (part.id === 'FIT:thoracic-duct') return 7;
  if (part.id === 'FIT:ligamentum-arteriosum' || part.id.startsWith('FIT:recurrent-laryngeal-')) return 6;
  if (part.id.startsWith('FIT:phrenic-')) return 5;
  const name = part.name;
  if (part.id.startsWith('FIT:visceral-pleura-')) return 3;

  // Anterior mediastinum (superficial to fibrous pericardium)
  if (/thymus/i.test(name) || part.id === 'ZA:lymph-prepericardial') {
    return 4;
  }

  // Layer 5: Fibrous pericardium & middle mediastinal pericardial nodes
  if (
    part.id === 'FIT:fibrous-pericardium' ||
    part.id === 'ZA:lymph-pericardial-lat' ||
    /pericardium/i.test(name)
  ) {
    return 5;
  }

  // Layer 7: Posterior mediastinum
  if (
    /thoracic vertebra/i.test(name) ||
    /^(esophagus|oesophagus)$/i.test(name) ||
    /descending thoracic aorta/i.test(name) ||
    /azygos/i.test(name) ||
    /^diaphragm$/i.test(name) ||
    (/inferior vena cava/i.test(name) && part.bounds[1][1] >= 1.2) ||
    part.id.startsWith('ZA:sympathetic-') ||
    part.id.startsWith('ZA:lymph-')
  ) {
    return 7;
  }

  // Layer 6: Heart and great vessels
  if (
    (part.system === 'cardiac' && !CEREBRAL_VENTRICLES.test(name)) ||
    /coronary artery|coronary sinus|cardiac vein/i.test(name) ||
    ((part.system === 'arterial' || part.system === 'venous') && CORONARY_BRANCH.test(name)) ||
    /^(ascending aorta|arch of aorta|aortic arch|pulmonary trunk|(left|right) pulmonary artery|(left|right) (superior|inferior) pulmonary vein|superior vena cava|(left |right )?brachiocephalic (artery|vein))$/i.test(
      name,
    ) ||
    part.id.startsWith('ZA:vagus-') ||
    /vagus nerve/i.test(name)
  ) {
    return 6;
  }

  // Layer 4: Lungs and airways (includes trachea and main bronchi)
  if (
    part.id.startsWith('FIT:lung-') ||
    lungConceptIds.has(part.id) ||
    (part.system === 'respiratory' && /bronch|^trachea$/i.test(name))
  ) {
    return 4;
  }

  // Layer 2: Parietal pleura
  if (part.id === 'ZA:pleura' || /pleura/i.test(name)) {
    return 2;
  }

  // Layer 1: Ribs, sternum, and thoracic wall neurovascular bundles
  if (
    (part.system === 'skeletal' && /sternum|manubrium|xiphoid|\brib\b|costal cartilage/i.test(name)) ||
    part.id.startsWith('ZA:intercostal-') ||
    /intercostal nerve/i.test(name) ||
    /internal thoracic (artery|vein)|intercostal (artery|arteries|vein|veins)/i.test(name)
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
 * (0 = superficial wall through 7 = posterior mediastinum). Deeper layers remain
 * visible until peeled past, so mesh counts strictly decrease with depth.
 */
export function thoraxLayerElements(atlas: Atlas, depth: number): string[] {
  const target = Math.max(0, Math.min(thoraxLayers(atlas.sex).length - 1, Math.round(depth)));
  if (atlas.sex === 'female') {
    const regions = getRegions(atlas);
    const region = (id: string) => regions.find((r) => r.id === id)?.elements ?? [];
    const heart = new Set(region('heart'));
    const lungs = new Set(region('lungs'));
    const partById = new Map(atlas.parts.map((part) => [part.id, part]));
    const cage = new Set(
      atlas.concepts.filter((c) => ['BH:rib-cage', 'HRA:sternum'].includes(c.id)).flatMap((c) => c.elements),
    );
    const wall = atlas.concepts.find(c=>c.id==='HRA:mammary_gland')?.elements ?? [];
    const supporting = atlas.parts.filter(p=>/^BH:(SCAPULA|CLAVICLE)_/.test(p.id)).map(p=>p.id);
    // This proximal source part is omitted from the coarse thorax region.
    // Its distal continuation is not segmented as a thorax-only structure.
    const posteriorAorta = atlas.parts.filter((p) => p.id === 'HRAF0731').map((p) => p.id);
    const deep = [...new Set([...region('thorax'), ...cage, ...supporting, ...posteriorAorta])];
    if (!target) return [...new Set([...wall, ...deep])];
    return deep.filter((id) => {
      const stage = id === 'HRAF0731'
        ? 3
        : cage.has(id) || supporting.includes(id)
        ? 0
        : lungs.has(id) || /^thymus lobe \((?:left|right)\)$/i.test(partById.get(id)?.name ?? '')
          ? 1
          : heart.has(id) || partById.get(id)?.system === 'lymphatic'
            ? 2
            : 3;
      return stage >= target - 1;
    });
  }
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
