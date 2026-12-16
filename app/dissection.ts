import type { SceneState } from './anatomy';

export type Offset = [number, number, number];
export const clearMoves = { offsets: undefined, moveHistory: undefined, anchor: undefined };

export function movePiece(scene: SceneState, id: string, offset: Offset): SceneState {
  if (scene.isolate || scene.hideHints || scene.explode === 1 || !offset.every(Number.isFinite)) return scene;
  const offsets = { ...scene.offsets };
  const previous = offsets[id];
  if (offset.every((n) => n === 0)) {
    if (!previous) return scene;
    delete offsets[id];
  } else offsets[id] = [...offset];
  const moveHistory = [...(scene.moveHistory ?? []), { id, previous }].slice(-80);
  return { ...scene, offsets, moveHistory, rotate: false };
}

export function undoMove(scene: SceneState): SceneState {
  const event = scene.moveHistory?.at(-1);
  if (!event) return scene;
  const offsets = { ...scene.offsets };
  if (event.previous) offsets[event.id] = event.previous;
  else delete offsets[event.id];
  return { ...scene, offsets, moveHistory: scene.moveHistory?.slice(0, -1) };
}
export function held(scene: SceneState) {
  return !!scene.selected.length && scene.selected.every((id) => scene.anchor?.includes(id));
}
export function holdSelection(scene: SceneState): SceneState {
  if (!scene.selected.length) return scene;
  if (held(scene)) return { ...scene, anchor: undefined };
  const offsets = { ...scene.offsets };
  for (const id of scene.selected) delete offsets[id];
  return {
    ...scene,
    anchor: scene.selected,
    offsets,
    moveHistory: scene.moveHistory?.filter((h) => !scene.selected.includes(h.id)),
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
