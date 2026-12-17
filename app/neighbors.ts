import { EXPLANATIONS, type Atlas, type Concept, type Part } from './anatomy.ts';

export type Direction =
  | 'Anterior'
  | 'Posterior'
  | 'Superior'
  | 'Inferior'
  | 'Medial'
  | 'Lateral';

export interface Neighbor {
  concept: Concept;
  direction: Direction;
  distanceMm: number;
  system: string;
}

type Box = [[number, number, number], [number, number, number]];

interface Candidate {
  concept: Concept;
  elSet: Set<string>;
  system: string;
  box: Box;
  vol: number;
  center: [number, number, number];
  diagMm: number;
  isKnown: boolean;
  isTwig: boolean;
}

interface AtlasIndex {
  partMap: Map<string, Part>;
  candidates: Candidate[];
}

const DIRECTION_ORDER: Record<Direction, number> = {
  Anterior: 0,
  Posterior: 1,
  Superior: 2,
  Inferior: 3,
  Medial: 4,
  Lateral: 5,
};

const KNOWN_KEYS = new Set(Object.keys(EXPLANATIONS).map((k) => k.toLowerCase()));

const SKIP_CONCEPT_RE =
  /^(skin|body surface|set of |subdivision of |region of |segment of |wall of |cavity of |compartment of |part of |anatomical |physical |material |organ\b|human body|body proper|trunk$|thorax$|abdomen$|pelvis$|neck$|head$|back$|chest$|mediastinum$|vasculature|cardiovascular|circulatory|muscular system|skeletal system|nervous system|digestive system|respiratory system|urinary system|lymphatic system|endocrine system|reproductive system|whole body|upper urinary|lower limb|upper limb|visible human|leg muscles|deep back|alimentary|gastrointestinal|peritoneum|serous sac|pleural sac|pericardial sac|blood vasculature|systemic |pulmonary circuit|viscera|thoracic |abdominal |pelvic cavity|cranial |vertebral canal|bony |cartilage of |ligaments of |muscles of |arteries of |veins of |nerves of |bones of |joints of |lymphatics of |trunk of |tree$)/i;

const TWIG_RE =
  /\b(branch of|cusp of|segmental|division of|duct of|ganglia of|ganglion of|lymph node|plexus|tributary|anterior division|posterior division|wall of|cavity of|leaflet|papillary|septal branch|conus artery|ventricular branch|intercostal|musculophrenic|phrenic|subcostal|para-aortic|paratracheal|hepatovenous|pre-hepatic|impression of|surface of|nucleus pulposus)\b/i;

const MIDLINE_ORGAN_RE =
  /^(heart|liver|trachea|sternum|esophagus|pancreas|stomach|diaphragm|thymus|thyroid|larynx|uterus|urinary bladder|prostate|aorta|aortic arch|brain)$/;

const HEART_SUBPART_RE =
  /\b(cardiac|coronary|pericard|ventricular|atrial|mitral|tricuspid|aortic valve|pulmonary valve)\b/i;

const indexCache = new WeakMap<Atlas, AtlasIndex>();

function normBase(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s*\((?:left|right)\)\s*$/, '')
    .replace(/^(?:left|right)\s+/, '')
    .replace(/\s+[a-z]$/, '')
    .trim();
}

function dedupKey(name: string): string {
  return name.toLowerCase().replace(/\s+[a-z]$/, '').trim();
}

function unionBox(ids: readonly string[], partMap: Map<string, Part>): Box | null {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let found = false;
  for (const id of ids) {
    const p = partMap.get(id);
    if (!p) continue;
    found = true;
    const [lo, hi] = p.bounds;
    if (lo[0] < minX) minX = lo[0];
    if (lo[1] < minY) minY = lo[1];
    if (lo[2] < minZ) minZ = lo[2];
    if (hi[0] > maxX) maxX = hi[0];
    if (hi[1] > maxY) maxY = hi[1];
    if (hi[2] > maxZ) maxZ = hi[2];
  }
  return found
    ? [
        [minX, minY, minZ],
        [maxX, maxY, maxZ],
      ]
    : null;
}

function boxCenter(b: Box): [number, number, number] {
  return [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, (b[0][2] + b[1][2]) / 2];
}

function boxDiagMm(b: Box): number {
  const dx = b[1][0] - b[0][0];
  const dy = b[1][1] - b[0][1];
  const dz = b[1][2] - b[0][2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz) * 1000;
}

function boxVolume(b: Box): number {
  return (
    Math.max(0, b[1][0] - b[0][0]) *
    Math.max(0, b[1][1] - b[0][1]) *
    Math.max(0, b[1][2] - b[0][2])
  );
}

function boxIntersectionVolume(a: Box, b: Box): number {
  const ix = Math.max(0, Math.min(a[1][0], b[1][0]) - Math.max(a[0][0], b[0][0]));
  const iy = Math.max(0, Math.min(a[1][1], b[1][1]) - Math.max(a[0][1], b[0][1]));
  const iz = Math.max(0, Math.min(a[1][2], b[1][2]) - Math.max(a[0][2], b[0][2]));
  return ix * iy * iz;
}

function boxGapMm(a: Box, b: Box): number {
  const gx = Math.max(0, a[0][0] - b[1][0], b[0][0] - a[1][0]);
  const gy = Math.max(0, a[0][1] - b[1][1], b[0][1] - a[1][1]);
  const gz = Math.max(0, a[0][2] - b[1][2], b[0][2] - a[1][2]);
  return Math.sqrt(gx * gx + gy * gy + gz * gz) * 1000;
}

function isBilateralPair(parts: readonly Part[]): boolean {
  if (parts.length < 2) return false;
  let hasLeft = false;
  let hasRight = false;
  for (const p of parts) {
    const lower = p.name.toLowerCase();
    if (/\bleft\b/.test(lower)) hasLeft = true;
    if (/\bright\b/.test(lower)) hasRight = true;
    if (hasLeft && hasRight) return true;
  }
  return false;
}

function getIndex(atlas: Atlas): AtlasIndex {
  const cached = indexCache.get(atlas);
  if (cached) return cached;

  const partMap = new Map<string, Part>();
  for (const p of atlas.parts) partMap.set(p.id, p);

  const seenName = new Set<string>();
  const candidates: Candidate[] = [];

  for (const c of atlas.concepts) {
    if (!c.elements.length || c.elements.length > 90) continue;
    if (SKIP_CONCEPT_RE.test(c.name)) continue;
    const validParts: Part[] = [];
    for (const id of c.elements) {
      const p = partMap.get(id);
      if (p) validParts.push(p);
    }
    if (!validParts.length) continue;
    if (validParts.every((p) => p.system === 'integumentary')) continue;

    const lower = c.name.toLowerCase().trim();
    if (!MIDLINE_ORGAN_RE.test(lower) && isBilateralPair(validParts)) continue;

    const box = unionBox(
      validParts.map((p) => p.id),
      partMap,
    );
    if (!box) continue;
    const diagMm = boxDiagMm(box);
    if (diagMm > 500) continue;

    if (seenName.has(lower)) continue;
    seenName.add(lower);

    candidates.push({
      concept: c,
      elSet: new Set(validParts.map((p) => p.id)),
      system: validParts[0].system,
      box,
      vol: boxVolume(box),
      center: boxCenter(box),
      diagMm,
      isKnown: KNOWN_KEYS.has(lower) || KNOWN_KEYS.has(normBase(c.name)),
      isTwig: TWIG_RE.test(c.name),
    });
  }

  for (const p of atlas.parts) {
    if (p.system === 'integumentary' || SKIP_CONCEPT_RE.test(p.name)) continue;
    const lower = p.name.toLowerCase().trim();
    if (seenName.has(lower)) continue;
    seenName.add(lower);
    const box: Box = [
      [p.bounds[0][0], p.bounds[0][1], p.bounds[0][2]],
      [p.bounds[1][0], p.bounds[1][1], p.bounds[1][2]],
    ];
    candidates.push({
      concept: { id: p.conceptId, name: p.name, elements: [p.id] },
      elSet: new Set([p.id]),
      system: p.system,
      box,
      vol: boxVolume(box),
      center: boxCenter(box),
      diagMm: boxDiagMm(box),
      isKnown: KNOWN_KEYS.has(lower) || KNOWN_KEYS.has(normBase(p.name)),
      isTwig: TWIG_RE.test(p.name),
    });
  }

  const index: AtlasIndex = { partMap, candidates };
  indexCache.set(atlas, index);
  return index;
}

/**
 * Atlas coordinate conventions (verified on male and female manifests, units in meters):
 * +y = Superior, -y = Inferior
 * +z = Anterior, -z = Posterior
 * x = 0 is sagittal midline (+x anatomical left, -x anatomical right)
 */
function classifyDirection(
  selCenter: [number, number, number],
  candCenter: [number, number, number],
): Direction {
  const dx = candCenter[0] - selCenter[0];
  const dy = candCenter[1] - selCenter[1];
  const dz = candCenter[2] - selCenter[2];
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const az = Math.abs(dz);

  if (az >= ay && az >= ax) return dz >= 0 ? 'Anterior' : 'Posterior';
  if (ay >= ax && ay >= az) return dy >= 0 ? 'Superior' : 'Inferior';

  const offMidline = Math.abs(selCenter[0]) > 0.015;
  if (offMidline) {
    return Math.abs(candCenter[0]) < Math.abs(selCenter[0]) ? 'Medial' : 'Lateral';
  }
  if (Math.abs(candCenter[0]) - Math.abs(selCenter[0]) > 0.015) {
    return 'Lateral';
  }
  if (az >= ay) return dz >= 0 ? 'Anterior' : 'Posterior';
  return dy >= 0 ? 'Superior' : 'Inferior';
}

export function findNeighbors(
  atlas: Atlas,
  selected: Concept,
  visible?: Set<string>,
  limit = 6,
): Neighbor[] {
  if (!selected.elements.length || limit <= 0) return [];
  const { partMap, candidates } = getIndex(atlas);
  const selBox = unionBox(selected.elements, partMap);
  if (!selBox) return [];

  const selSet = new Set(selected.elements);
  const selVol = boxVolume(selBox);
  const selCenter = boxCenter(selBox);
  const selDiagMm = boxDiagMm(selBox);
  const selLower = selected.name.toLowerCase().trim();
  const selBase = normBase(selected.name);
  const hasVisibleFilter = !!visible && visible.size > 0;

  interface ScoredNeighbor extends Neighbor {
    score: number;
    isVisible: boolean;
    elSet: Set<string>;
  }

  const scored: ScoredNeighbor[] = [];

  for (const c of candidates) {
    if (c.concept.id === selected.id) continue;
    const candLower = c.concept.name.toLowerCase().trim();
    if (candLower === selLower) continue;

    // Skip concepts sharing >50% of selected elements or strict parent/child wrappers
    let overlap = 0;
    for (const id of c.elSet) {
      if (selSet.has(id)) overlap++;
    }
    if (overlap > 0 && (overlap >= selSet.size * 0.5 || overlap >= c.elSet.size * 0.5)) {
      continue;
    }

    // Skip internal sub-structures enclosed inside selected or enclosing wrappers
    const interVol = boxIntersectionVolume(selBox, c.box);
    if (c.vol > 0 && interVol / c.vol > 0.65) continue;
    if (selVol > 0 && interVol / selVol > 0.65) continue;

    if (selBase === 'heart' && HEART_SUBPART_RE.test(c.concept.name)) continue;

    const gapMm = boxGapMm(selBox, c.box);
    const dx = c.center[0] - selCenter[0];
    const dy = c.center[1] - selCenter[1];
    const dz = c.center[2] - selCenter[2];
    const distMm = Math.sqrt(dx * dx + dy * dy + dz * dz) * 1000;
    if (distMm < 6) continue;

    let isVisible = true;
    if (hasVisibleFilter) {
      isVisible = false;
      for (const id of c.elSet) {
        if (visible.has(id)) {
          isVisible = true;
          break;
        }
      }
    }

    const wrapPenalty =
      gapMm < 2 && c.diagMm > Math.max(240, selDiagMm * 1.8)
        ? (c.diagMm - 180) * 0.45
        : 0;
    const salienceBonus = c.isKnown ? -28 : 0;
    const twigPenalty = c.isTwig ? 32 : 0;
    const tinyPenalty = c.diagMm < 18 ? 15 : 0;
    const hiddenPenalty = isVisible ? 0 : 120;

    const score =
      gapMm * 2.8 +
      distMm * 0.65 +
      wrapPenalty +
      salienceBonus +
      twigPenalty +
      tinyPenalty +
      hiddenPenalty;

    scored.push({
      concept: c.concept,
      direction: classifyDirection(selCenter, c.center),
      distanceMm: Math.round(gapMm * 10) / 10,
      system: c.system,
      score,
      isVisible,
      elSet: c.elSet,
    });
  }

  scored.sort((a, b) => a.score - b.score);

  const seen = new Set<string>();
  const byDir = new Map<Direction, number>();
  const picked: ScoredNeighbor[] = [];

  const overlapsPicked = (item: ScoredNeighbor): boolean => {
    for (const prev of picked) {
      let shared = 0;
      for (const id of item.elSet) {
        if (prev.elSet.has(id)) shared++;
      }
      if (shared > 0 && (shared >= item.elSet.size * 0.5 || shared >= prev.elSet.size * 0.5)) {
        return true;
      }
    }
    return false;
  };

  // Pass 1: at most 1 per direction within 35 mm adjacency window (or until 4 found)
  for (const item of scored) {
    if (item.distanceMm > 35 && picked.length >= 4) break;
    const key = dedupKey(item.concept.name);
    if (seen.has(key) || overlapsPicked(item)) continue;
    if ((byDir.get(item.direction) ?? 0) >= 1) continue;
    seen.add(key);
    byDir.set(item.direction, 1);
    picked.push(item);
    if (picked.length >= limit) break;
  }

  // Pass 2: fill remaining slots up to limit, capping at 2 per direction
  if (picked.length < limit) {
    for (const item of scored) {
      const key = dedupKey(item.concept.name);
      if (seen.has(key) || overlapsPicked(item)) continue;
      const count = byDir.get(item.direction) ?? 0;
      if (count >= 2) continue;
      seen.add(key);
      byDir.set(item.direction, count + 1);
      picked.push(item);
      if (picked.length >= limit) break;
    }
  }

  picked.sort((a, b) => {
    const dirDiff = DIRECTION_ORDER[a.direction] - DIRECTION_ORDER[b.direction];
    return dirDiff !== 0 ? dirDiff : a.score - b.score;
  });

  return picked.map(({ concept, direction, distanceMm, system }) => ({
    concept,
    direction,
    distanceMm,
    system,
  }));
}

export function neighborPartId(
  atlas: Atlas,
  neighbor: Neighbor,
  visible?: Set<string>,
): string | undefined {
  const { partMap } = getIndex(atlas);
  const els = neighbor.concept.elements;
  if (!els.length) return undefined;
  if (els.length === 1) return els[0];

  const targetLower = neighbor.concept.name.toLowerCase().trim();
  let bestId: string | undefined;
  let bestScore = -Infinity;

  for (const id of els) {
    const p = partMap.get(id);
    if (!p) continue;
    const isVis = !visible || visible.size === 0 || visible.has(id);
    const exactName = p.name.toLowerCase().trim() === targetLower;
    const box: Box = [
      [p.bounds[0][0], p.bounds[0][1], p.bounds[0][2]],
      [p.bounds[1][0], p.bounds[1][1], p.bounds[1][2]],
    ];
    const score = (isVis ? 1000 : 0) + (exactName ? 500 : 0) + boxDiagMm(box);
    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }
  return bestId ?? els[0];
}
