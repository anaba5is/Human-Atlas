import {
  systemName,
  type Atlas,
  type Concept,
  type GrabScope,
  type MoveHistoryEntry,
  type Part,
  type SceneState,
  type SystemId,
} from './anatomy.ts';

export type Offset = [number, number, number];
export const clearMoves = { offsets: undefined, moveHistory: undefined, redoHistory: undefined, anchor: undefined };

const ORGAN_CONCEPT_IDS = [
  // Male BodyParts3D
  'FMA7197', // liver
  'FMA7088', // heart
  'FMA7485', // sternum
  'FMA7198', // pancreas
  'FMA50801', // brain
  'FMA7309', // right lung
  'FMA7310', // left lung
  'FMA7148', // stomach
  'FMA7202', // gallbladder
  'FMA7196', // spleen
  'FMA7204', // right kidney
  'FMA7205', // left kidney
  'FMA15900', // urinary bladder
  'FMA9600', // prostate
  'FMA7394', // trachea
  'FMA7131', // esophagus
  'FMA12514', // right eyeball
  'FMA12515', // left eyeball
  'FMA9607', // thymus
  'FMA7201', // large intestine
  'FMA7206', // duodenum
  'FMA7200', // remaining small intestine
  'FMA14541', // cecum / large intestine
  'FMA14542', // appendix / small intestine
  'FMA13295', // diaphragm
  'FIT:thyroid-male', // thyroid gland
  'FMA55108', // laryngeal cartilage (larynx)
  'FMA46562', // muscle of larynx
  'FMA46619', // muscle of pharynx
  'FMA3734', // aorta
  'FMA4720', // superior vena cava
  'FMA10951', // inferior vena cava
  'ZA:pleura', // parietal pleura
  'FIT:visceral-pleura', // visceral pleura
  'FIT:fibrous-pericardium', // fibrous pericardium
  'ZA:nerve-brachial-plexus', // brachial plexus
  'ZA:nerve-lumbosacral-plexus', // lumbosacral plexus
  'FMA7210', // testis
  'FMA18255', // epididymis
  'FMA9604', // adrenal gland
  'FMA14544', // rectum
  // Female HRA
  'HRA:liver',
  'HRA:heart',
  'HRA:brain',
  'HRA:left_lungs_L',
  'HRA:lungs_R',
  'HRA:larynx',
  'HRA:thymus',
  'HRA:pancreas',
  'HRA:spleen',
  'HRA:gallbladder',
  'HRA:left_kidney',
  'HRA:right_kidney',
  'HRA:urinary_bladder',
  'HRA:uterus',
  'HRA:rectum',
  'HRA:sternum',
  'HRA:pelvis',
  'HRA:colon',
  'HRA:duodenum',
  'HRA:small_intestine',
] as const;

const MUSCLE_HEAD_RE =
  /^(?:long|short|lateral|medial|humeral|ulnar|clavicular|acromial|spinal|abdominal|sternal|sternocostal|costal|oblique|straight|transverse|anterior|posterior|superior|inferior|superficial|deep)\s+(?:head|part|belly)\s+of\s+/i;

function extractSide(name: string): 'Left' | 'Right' | null {
  if (/^left\b/i.test(name) || /\(left\)$/i.test(name)) return 'Left';
  if (/^right\b/i.test(name) || /\(right\)$/i.test(name)) return 'Right';
  return null;
}

function muscleGroupLabel(name: string): string | null {
  const head = name.match(MUSCLE_HEAD_RE);
  if (head) return name.slice(head[0].length).trim();
  if (/^(?:external|internal|innermost)\s+intercostal\s+muscle$/i.test(name)) {
    return 'Intercostal muscle';
  }
  if (/^(?:(?:left|right)\s+)?rectus\s+abdominis(?:\s+\((?:left|right)\))?$/i.test(name)) {
    return 'Rectus abdominis';
  }
  const side = extractSide(name);
  if (side && /\b(?:iliocostalis|longissimus|spinalis)\b/i.test(name)) {
    return `${side} erector spinae`;
  }
  if (side && /\b(?:rectus femoris|vastus (?:lateralis|medialis|intermedius))\b/i.test(name)) {
    return `${side} quadriceps femoris`;
  }
  return null;
}

const systemFamily = (system: SystemId): SystemId =>
  system === 'borrowed' ? 'skeletal' : system === 'donor-muscle' ? 'muscular' : system;

type GroupIndex = {
  partById: Map<string, Part>;
  organByPart: Map<string, Concept>;
  muscleByPart: Map<string, Concept>;
};

const groupCache = new WeakMap<Atlas, GroupIndex>();

function getGroupIndex(atlas: Atlas): GroupIndex {
  const cached = groupCache.get(atlas);
  if (cached) return cached;

  const partById = new Map<string, Part>();
  for (const p of atlas.parts) partById.set(p.id, p);

  const conceptById = new Map<string, Concept>();
  const conceptByLowerName = new Map<string, Concept>();
  for (const c of atlas.concepts) {
    conceptById.set(c.id, c);
    const key = c.name.toLowerCase();
    if (!conceptByLowerName.has(key)) conceptByLowerName.set(key, c);
  }

  const organByPart = new Map<string, Concept>();
  for (const conceptId of ORGAN_CONCEPT_IDS) {
    const concept = conceptById.get(conceptId);
    if (!concept) continue;
    for (const el of concept.elements) {
      if (!organByPart.has(el)) organByPart.set(el, concept);
    }
  }

  const muscleGroups = new Map<string, { label: string; ids: string[] }>();
  for (const p of atlas.parts) {
    if (p.system !== 'muscular' && p.system !== 'donor-muscle') continue;
    const label = muscleGroupLabel(p.name);
    if (!label) continue;
    const key = label.toLowerCase();
    const existing = muscleGroups.get(key);
    if (existing) existing.ids.push(p.id);
    else muscleGroups.set(key, { label, ids: [p.id] });
  }

  const muscleByPart = new Map<string, Concept>();
  for (const [key, { label, ids }] of muscleGroups) {
    if (ids.length < 2) continue;
    const existing = conceptByLowerName.get(key);
    const concept: Concept = {
      id: existing?.id ?? 'MUSCLE:' + key,
      name: existing?.name ?? label,
      elements: ids,
    };
    for (const id of ids) muscleByPart.set(id, concept);
  }

  const index: GroupIndex = { partById, organByPart, muscleByPart };
  groupCache.set(atlas, index);
  return index;
}

export function resolveGroup(
  atlas: Atlas,
  partId: string,
  scope: GrabScope,
  visibleSet?: Set<string>,
): { concept: Concept; ids: string[] } {
  const { partById, organByPart, muscleByPart } = getGroupIndex(atlas);
  const part = partById.get(partId);
  if (!part) return { concept: { id: partId, name: partId, elements: [partId] }, ids: [partId] };

  if (scope === 'part') {
    return { concept: { id: part.conceptId, name: part.name, elements: [part.id] }, ids: [part.id] };
  }

  if (scope === 'system') {
    const fam = systemFamily(part.system);
    const ids = atlas.parts
      .filter((p) => systemFamily(p.system) === fam && (!visibleSet || visibleSet.has(p.id)))
      .map((p) => p.id);
    const elements = ids.length ? ids : [part.id];
    const name = systemName(fam) || systemName(part.system) || fam;
    return { concept: { id: 'SYS:' + fam, name, elements }, ids: elements };
  }

  // scope === 'organ' (default)
  const organ = organByPart.get(part.id);
  if (organ) {
    const ids = visibleSet ? organ.elements.filter((id) => visibleSet.has(id)) : organ.elements;
    if (ids.length) {
      return {
        concept: ids.length === organ.elements.length ? organ : { ...organ, elements: ids },
        ids,
      };
    }
  }

  const muscle = muscleByPart.get(part.id);
  if (muscle) {
    const ids = visibleSet ? muscle.elements.filter((id) => visibleSet.has(id)) : muscle.elements;
    if (ids.length > 1) {
      return {
        concept: ids.length === muscle.elements.length ? muscle : { ...muscle, elements: ids },
        ids,
      };
    }
  }

  return { concept: { id: part.conceptId, name: part.name, elements: [part.id] }, ids: [part.id] };
}

export function movePiece(scene: SceneState, id: string, offset: Offset): SceneState {
  if (scene.isolate || scene.hideHints || scene.explode === 1 || !offset.every(Number.isFinite)) return scene;
  const offsets = { ...scene.offsets };
  const previous = offsets[id];
  if (offset.every((n) => n === 0)) {
    if (!previous) return scene;
    delete offsets[id];
  } else offsets[id] = [...offset];
  const moveHistory = [...(scene.moveHistory ?? []), { id, previous }].slice(-80);
  return { ...scene, offsets, moveHistory, redoHistory: undefined, rotate: false };
}

export function moveGroup(scene: SceneState, ids: string[], delta: Offset): SceneState {
  if (
    scene.isolate ||
    scene.hideHints ||
    scene.explode === 1 ||
    !ids.length ||
    !delta.every(Number.isFinite) ||
    delta.every((n) => n === 0)
  )
    return scene;
  const unique = Array.from(new Set(ids));
  const offsets = { ...scene.offsets };
  const batch: { id: string; previous?: Offset }[] = [];
  for (const id of unique) {
    const previous = offsets[id];
    const next: Offset = [
      (previous?.[0] ?? 0) + delta[0],
      (previous?.[1] ?? 0) + delta[1],
      (previous?.[2] ?? 0) + delta[2],
    ];
    batch.push({ id, previous });
    if (next.every((n) => Math.abs(n) < 1e-6)) delete offsets[id];
    else offsets[id] = next;
  }
  const entry: MoveHistoryEntry =
    batch.length === 1
      ? { id: batch[0].id, previous: batch[0].previous }
      : { id: batch[0].id, previous: batch[0].previous, batch };
  const moveHistory = [...(scene.moveHistory ?? []), entry].slice(-80);
  return { ...scene, offsets, moveHistory, redoHistory: undefined, rotate: false };
}

// Commit exactly the group picked on pointer-down. Never pick again at
// the drop point, which may be empty or over a different structure.
export function moveAndSelect(scene: SceneState, target: Concept, delta: Offset): SceneState {
  const moved = moveGroup(scene, target.elements, delta);
  if (moved === scene) return scene;
  return { ...moved, selected: target.elements };
}

export function restoreGroup(scene: SceneState, ids: string[]): SceneState {
  if (scene.isolate || scene.hideHints || scene.explode === 1 || !ids.length) return scene;
  const unique = Array.from(new Set(ids)).filter((id) => !!scene.offsets?.[id]);
  if (!unique.length) return scene;
  const offsets = { ...scene.offsets };
  const batch: { id: string; previous?: Offset }[] = [];
  for (const id of unique) {
    batch.push({ id, previous: offsets[id] });
    delete offsets[id];
  }
  const entry: MoveHistoryEntry =
    batch.length === 1
      ? { id: batch[0].id, previous: batch[0].previous }
      : { id: batch[0].id, previous: batch[0].previous, batch };
  const moveHistory = [...(scene.moveHistory ?? []), entry].slice(-80);
  return { ...scene, offsets, moveHistory, redoHistory: undefined, rotate: false };
}

function replayMove(scene: SceneState, from: 'moveHistory' | 'redoHistory'): SceneState {
  const event = scene[from]?.at(-1);
  if (!event) return scene;
  const to = from === 'moveHistory' ? 'redoHistory' : 'moveHistory';
  const offsets = { ...scene.offsets };
  const items = event.batch ?? [event];
  const inverse = items.map(({ id }) => ({ id, previous: offsets[id] }));
  for (const { id, previous } of items) {
    if (previous) offsets[id] = previous;
    else delete offsets[id];
  }
  const entry = inverse.length === 1 ? inverse[0] : { ...inverse[0], batch: inverse };
  return { ...scene, offsets, [from]: scene[from]?.slice(0, -1), [to]: [...(scene[to] ?? []), entry].slice(-80) };
}

export function undoMove(scene: SceneState) {
  return replayMove(scene, 'moveHistory');
}

export function redoMove(scene: SceneState) {
  return replayMove(scene, 'redoHistory');
}

export function held(scene: SceneState) {
  return !!scene.selected.length && scene.selected.every((id) => scene.anchor?.includes(id));
}

export function holdSelection(scene: SceneState): SceneState {
  if (!scene.selected.length) return scene;
  if (held(scene)) return { ...scene, anchor: undefined };
  const selectedSet = new Set(scene.selected);
  const offsets = { ...scene.offsets };
  for (const id of scene.selected) delete offsets[id];
  const moveHistory = scene.moveHistory?.flatMap((h) => {
    if (h.batch?.length) {
      const remaining = h.batch.filter((item) => !selectedSet.has(item.id));
      if (!remaining.length) return [];
      return [
        remaining.length === 1
          ? { id: remaining[0].id, previous: remaining[0].previous }
          : { id: remaining[0].id, previous: remaining[0].previous, batch: remaining },
      ];
    }
    return selectedSet.has(h.id) ? [] : [h];
  });
  return {
    ...scene,
    anchor: scene.selected,
    offsets,
    moveHistory,
    redoHistory: undefined,
  };
}

export function spread(scene: SceneState, amount: number, explicitMode = false): SceneState {
  const inventory = amount === 1;
  const body = amount === 0 && !explicitMode;
  const starting = !scene.dissection || scene.explode === 1;
  return {
    ...scene,
    ...(body ? clearMoves : {}),
    explode: amount,
    dissection: !body && !inventory,
    spreadBy: scene.spreadBy ?? (scene.only ? 'part' : 'system'),
    moveParts: !inventory && !body && (starting || !!scene.moveParts),
    rotate: false,
    pan: inventory,
    locate: undefined,
    focus: undefined,
    isolate: false,
    selected: inventory || scene.explode === 1 ? [] : scene.selected,
  };
}
