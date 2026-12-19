import { EXPLANATIONS, type Atlas, type Concept, type Part } from './anatomy.ts';

export type Direction = 'Anterior' | 'Posterior' | 'Superior' | 'Inferior' | 'Medial' | 'Lateral';

export type ObliqueDirection =
  | 'Anterosuperior'
  | 'Anteroinferior'
  | 'Anteromedial'
  | 'Anterolateral'
  | 'Posterosuperior'
  | 'Posteroinferior'
  | 'Posteromedial'
  | 'Posterolateral'
  | 'Superomedial'
  | 'Superolateral'
  | 'Inferomedial'
  | 'Inferolateral';

export interface Neighbor {
  concept: Concept;
  direction: Direction;
  /** Compound anatomical direction (e.g., "Anterolateral", "Superomedial") when
   * the secondary axis displacement is >= 55% of the primary axis and >= 4 mm. */
  relation?: ObliqueDirection;
  /** Approximate sampled gap, or box lower bound before geometry loads. */
  sampled?: boolean;
  distanceMm: number;
  /** Visible component corresponding to the reported gap. */
  partId?: string;
  system: string;
}

type Box = Part['bounds'];

interface Candidate {
  concept: Concept;
  elSet: Set<string>;
  parts: Part[];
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
  return name
    .toLowerCase()
    .replace(/\s+[a-z]$/, '')
    .trim();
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
  return Math.max(0, b[1][0] - b[0][0]) * Math.max(0, b[1][1] - b[0][1]) * Math.max(0, b[1][2] - b[0][2]);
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

  const singletons = new Set<string>();
  const candidates: Candidate[] = [];

  for (const c of atlas.concepts) {
    if (!c.elements.length || c.elements.length > 90) continue;
    if (SKIP_CONCEPT_RE.test(c.name)) continue;
    const validParts: Part[] = [];
    for (const id of c.elements) {
      const p = partMap.get(id);
      if (p) validParts.push(p);
    }
    if (validParts.length !== c.elements.length || validParts.some((p) => p.id.startsWith('GUIDE:')))
      continue;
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

    if (validParts.length === 1 && lower === validParts[0].name.toLowerCase().trim()) {
      singletons.add(validParts[0].id);
    }

    candidates.push({
      concept: c,
      parts: validParts,
      elSet: new Set(validParts.map((p) => p.id)),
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
    if (p.id.startsWith('GUIDE:') || singletons.has(p.id)) continue;
    const box: Box = [
      [p.bounds[0][0], p.bounds[0][1], p.bounds[0][2]],
      [p.bounds[1][0], p.bounds[1][1], p.bounds[1][2]],
    ];
    if (boxDiagMm(box) > 500) continue;
    candidates.push({
      parts: [p],
      concept: { id: p.conceptId, name: p.name, elements: [p.id] },
      elSet: new Set([p.id]),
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

const OBLIQUE_MIN_RATIO = 0.55;
const OBLIQUE_MIN_METERS = 0.004;

const OBLIQUE_PREFIX: Record<Exclude<Direction, 'Medial' | 'Lateral'>, string> = {
  Anterior: 'Antero',
  Posterior: 'Postero',
  Superior: 'Supero',
  Inferior: 'Infero',
};

const AXIS_RANK: Record<Direction, number> = {
  Anterior: 0,
  Posterior: 0,
  Superior: 1,
  Inferior: 1,
  Medial: 2,
  Lateral: 2,
};

function combineOblique(a: Direction, b: Direction): ObliqueDirection | undefined {
  const rankA = AXIS_RANK[a];
  const rankB = AXIS_RANK[b];
  if (rankA === rankB) return undefined;
  const [first, second] = rankA < rankB ? [a, b] : [b, a];
  const prefix = OBLIQUE_PREFIX[first as Exclude<Direction, 'Medial' | 'Lateral'>];
  return (prefix + second.toLowerCase()) as ObliqueDirection;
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
): { direction: Direction; relation?: ObliqueDirection } | undefined {
  // Distance to the sagittal plane determines medial versus lateral, even
  // for small offsets. Equal distances on opposite sides imply neither.
  const radial = Math.abs(candCenter[0]) - Math.abs(selCenter[0]);
  const dy = candCenter[1] - selCenter[1];
  const dz = candCenter[2] - selCenter[2];
  const axes: { mag: number; dir: Direction; tie: number }[] = [
    { mag: Math.abs(dz), dir: dz >= 0 ? 'Anterior' : 'Posterior', tie: 0 },
    { mag: Math.abs(dy), dir: dy >= 0 ? 'Superior' : 'Inferior', tie: 1 },
    { mag: Math.abs(radial), dir: radial >= 0 ? 'Lateral' : 'Medial', tie: 2 },
  ];
  axes.sort((a, b) => b.mag - a.mag || a.tie - b.tie);
  const [primary, secondary] = axes;
  if (!primary.mag) return undefined;
  const relation =
    secondary.mag >= primary.mag * OBLIQUE_MIN_RATIO && secondary.mag >= OBLIQUE_MIN_METERS
      ? combineOblique(primary.dir, secondary.dir)
      : undefined;
  return { direction: primary.dir, relation };
}

const MAX_GAP_MM = 35;

// The eye meshes may have stray vertices beyond the midline. Restrict
// this check to paired ocular anatomy and named homologues; chambers and
// other midline organs legitimately have neighbors on both sides.
function conflictsAcrossMidline(a: string, b: string) {
  const side = (s: string) => /\b(left|right)\b/.exec(s)?.[1];
  const first = side(a);
  const second = side(b);
  if (!first || !second || first === second) return false;
  const ocular = /\b(eye|eyeball|sclera|cornea|optic nerve|ocular|abducens nerve|retina|lens)\b/;
  if (ocular.test(a) || ocular.test(b)) return true;
  return a.replace(first, '') === b.replace(second, '') && /\b(nerve|hand|foot|finger|toe|kidney)\b/.test(a);
}

// Copy at most 768 bytes per part. Keeping a subarray here would pin the
// entire decoded model chunk after switching bodies or leaving a lab.
type Point = [number, number, number];
const vertices = new WeakMap<Part, Float32Array>();

export function registerNeighborSurface(part: Part, positions: Float32Array) {
  if (part.id.startsWith('GUIDE:') || part.system === 'integumentary') return;
  vertices.delete(part);

  if (positions.length < 3 || positions.length % 3) return;
  const count = positions.length / 3;
  const n = Math.min(64, count);
  const xyz = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const src = 3 * Math.round((i * (count - 1)) / Math.max(1, n - 1));
    for (let j = 0; j < 3; j++) {
      const value = positions[src + j];
      if (!Number.isFinite(value)) return;
      xyz[i * 3 + j] = value;
    }
  }
  vertices.set(part, xyz);
}

function sampledGap(sources: Part[], candidates: Part[]) {
  // Limit the expensive pass to the component pairs with the best box bounds.
  const shortlist: { source: Part; candidate: Part; gap: number }[] = [];
  for (const source of sources) {
    for (const candidate of candidates) {
      const gap = boxGapMm(source.bounds, candidate.bounds);
      if (gap > MAX_GAP_MM || (shortlist.length === 6 && gap >= shortlist[5].gap)) continue;
      shortlist.push({ source, candidate, gap });
      shortlist.sort((a, b) => a.gap - b.gap);
      if (shortlist.length > 6) shortlist.pop();
    }
  }
  let best = Infinity;
  let closest: { source: Part; candidate: Part; a: Point; b: Point } | undefined;
  for (const { source, candidate, gap } of shortlist) {
    if (gap * gap > best * 1e6) break;
    const left = vertices.get(source),
      right = vertices.get(candidate);
    if (!left || !right) return undefined;
    let nearestLeft = -1,
      nearestRight = -1;
    for (let i = 0; i < left.length; i += 3) {
      const x = left[i],
        y = left[i + 1],
        z = left[i + 2];
      for (let j = 0; j < right.length; j += 3) {
        const dx = x - right[j],
          dy = y - right[j + 1],
          dz = z - right[j + 2];
        const distance = dx * dx + dy * dy + dz * dz;
        if (distance < best) {
          best = distance;
          nearestLeft = i;
          nearestRight = j;
        }
      }
    }
    if (nearestLeft >= 0)
      closest = {
        source,
        candidate,
        a: [left[nearestLeft], left[nearestLeft + 1], left[nearestLeft + 2]],
        b: [right[nearestRight], right[nearestRight + 1], right[nearestRight + 2]],
      };
  }
  if (!closest) return undefined;
  const mm = Math.sqrt(best) * 1000;
  // Near-coincident vertices have unstable direction. Fall back to the
  // closest component centers rather than the center of a multipart group.
  const direction =
    (mm >= 4 ? classifyDirection(closest.a, closest.b) : undefined) ??
    classifyDirection(boxCenter(closest.source.bounds), boxCenter(closest.candidate.bounds));
  return { mm, part: closest.candidate, direction };
}

export function findNeighbors(atlas: Atlas, selected: Concept, visible?: Set<string>, limit = 6): Neighbor[] {
  if (!selected.elements.length || limit <= 0) return [];
  const { partMap, candidates } = getIndex(atlas);
  const selectedParts = selected.elements.flatMap((id) => {
    const part = partMap.get(id);
    return part && !id.startsWith('GUIDE:') && (!visible || visible.has(id)) ? [part] : [];
  });
  const selBox = unionBox(
    selectedParts.map((p) => p.id),
    partMap,
  );
  if (!selBox) return [];

  const selSet = new Set(selected.elements);
  const selVol = boxVolume(selBox);
  const selCenter = boxCenter(selBox);
  const selDiagMm = boxDiagMm(selBox);
  const selLower = selected.name.toLowerCase().trim();
  const selBase = normBase(selected.name);

  interface ScoredNeighbor extends Neighbor {
    score: number;
    elSet: Set<string>;
  }

  const scored: ScoredNeighbor[] = [];

  for (const c of candidates) {
    if (c.concept.id === selected.id) continue;
    const candLower = c.concept.name.toLowerCase().trim();
    if (candLower === selLower) continue;

    // A hidden member can create a false near-side edge on a group box.
    // Keep only complete groups; individual visible meshes are indexed too.
    if (c.parts.some((p) => selSet.has(p.id) || (visible && !visible.has(p.id)))) continue;
    if (boxGapMm(selBox, c.box) > MAX_GAP_MM) continue;
    if (conflictsAcrossMidline(selLower, candLower)) continue;

    // Skip internal sub-structures enclosed inside selected or enclosing wrappers
    const interVol = boxIntersectionVolume(selBox, c.box);
    if (c.vol > 0 && interVol / c.vol > 0.65) continue;
    if (selVol > 0 && interVol / selVol > 0.65) continue;

    if (selBase === 'heart' && HEART_SUBPART_RE.test(c.concept.name)) continue;

    // A union box fills the space between distant members. Check the
    // individual boxes before accepting a group and use its closest member
    // for the click target, breaking tied overlaps by center proximity.
    let gapMm = Infinity;
    let closest = c.parts[0];
    let tie = Infinity;
    for (const candidate of c.parts) {
      const [x, y, z] = boxCenter(candidate.bounds);
      const offset = (x - selCenter[0]) ** 2 + (y - selCenter[1]) ** 2 + (z - selCenter[2]) ** 2;
      for (const source of selectedParts) {
        const gap = boxGapMm(source.bounds, candidate.bounds);
        if (gap > gapMm || gap > MAX_GAP_MM) continue;
        if (gap < gapMm || offset < tie) {
          gapMm = gap;
          closest = candidate;
          tie = offset;
        }
      }
    }
    if (!Number.isFinite(gapMm)) continue;
    const dx = c.center[0] - selCenter[0];
    const dy = c.center[1] - selCenter[1];
    const dz = c.center[2] - selCenter[2];
    const distMm = Math.sqrt(dx * dx + dy * dy + dz * dz) * 1000;
    if (distMm < 6 && interVol > 0) continue;

    // Direction points to what the button actually selects. The union
    // center of a group may even fall on the opposite side of the body.
    const classified = classifyDirection(selCenter, boxCenter(closest.bounds));
    if (!classified) continue;

    const wrapPenalty = gapMm < 2 && c.diagMm > Math.max(240, selDiagMm * 1.8) ? (c.diagMm - 180) * 0.45 : 0;
    const salienceBonus = c.isKnown ? -28 : 0;
    const twigPenalty = c.isTwig ? 32 : 0;
    const tinyPenalty = c.diagMm < 18 ? 15 : 0;

    const score = gapMm * 2.8 + distMm * 0.65 + wrapPenalty + salienceBonus + twigPenalty + tinyPenalty;

    scored.push({
      concept: c.concept,
      direction: classified.direction,
      ...(classified.relation ? { relation: classified.relation } : {}),
      partId: closest.id,
      distanceMm: Math.round(gapMm * 10) / 10,
      system: closest.system,
      score,
      elSet: c.elSet,
    });
  }

  scored.sort((a, b) => a.score - b.score);

  // Apply the same metric across the shortlist. Mixed box and surface
  // gaps would unfairly favor components that are still loading.
  if (selectedParts.every((p) => vertices.has(p))) {
    const shortlist = scored.slice(0, Math.max(48, limit * 4));
    const measurements = shortlist.map((item) =>
      sampledGap(
        selectedParts,
        item.concept.elements.map((id) => partMap.get(id)!),
      ),
    );
    if (measurements.every(Boolean)) {
      scored.length = 0;
      shortlist.forEach((item, i) => {
        const hit = measurements[i]!;
        if (hit.mm > MAX_GAP_MM) return;
        item.score += 2.8 * (hit.mm - item.distanceMm);
        item.distanceMm = Math.round(hit.mm * 10) / 10;
        item.system = hit.part.system;
        item.partId = hit.part.id;
        item.sampled = true;
        if (hit.direction) {
          item.direction = hit.direction.direction;
          item.relation = hit.direction.relation;
        }
        scored.push(item);
      });
      scored.sort((a, b) => a.score - b.score);
    }
  }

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

  // Pass 1: at most one visible candidate per direction inside the search radius.
  for (const item of scored) {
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

  return picked.map(({ concept, direction, relation, distanceMm, system, partId, sampled }) => ({
    ...(sampled ? { sampled } : {}),
    partId,
    concept,
    direction,
    ...(relation ? { relation } : {}),
    distanceMm,
    system,
  }));
}

export function neighborPartId(atlas: Atlas, neighbor: Neighbor, visible?: Set<string>): string | undefined {
  const { partMap } = getIndex(atlas);
  const els = neighbor.concept.elements;
  if (!els.length) return undefined;
  if (
    neighbor.partId &&
    !neighbor.partId.startsWith('GUIDE:') &&
    els.includes(neighbor.partId) &&
    partMap.has(neighbor.partId) &&
    (!visible || visible.has(neighbor.partId))
  )
    return neighbor.partId;

  const targetLower = neighbor.concept.name.toLowerCase().trim();
  let bestId: string | undefined;
  let bestScore = -Infinity;

  for (const id of els) {
    const p = partMap.get(id);
    if (!p) continue;
    if (id.startsWith('GUIDE:') || (visible && !visible.has(id))) continue;
    const exactName = p.name.toLowerCase().trim() === targetLower;
    const box: Box = [
      [p.bounds[0][0], p.bounds[0][1], p.bounds[0][2]],
      [p.bounds[1][0], p.bounds[1][1], p.bounds[1][2]],
    ];
    const score = (exactName ? 500 : 0) + boxDiagMm(box);
    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }
  return bestId;
}
