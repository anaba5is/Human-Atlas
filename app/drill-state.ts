import type { LandmarkDrill } from './landmark-drills';
import { lessonScene, type Session } from './studio.ts';
import type { SceneState } from './anatomy';

export type PracticeScope = 'step' | 'lab' | 'block';

// This state is transient. It never becomes a quiz attempt or a progress record.
export type DrillState = {
  item: LandmarkDrill;
  scope?: PracticeScope;
  slot?: number;
  result?: 'found' | 'shown';
  picked?: string;
  orientation?: Pick<SceneState, 'view' | 'angle'>;
};

export function pickLandmark(state: DrillState, id: string): DrillState {
  if (state.result) return state;
  return { ...state, picked: id, result: state.item.ids.includes(id) ? 'found' : undefined };
}

// Start from the whole guided view even if a chip had focused a single part.
// Keep the original lesson scene intact, including any manually moved parts.
export function drillView(run: Session, scene: SceneState, state: DrillState): SceneState {
  const base = lessonScene(run, scene.reset);
  return {
    ...base,
    ...state.orientation,
    pan: scene.pan,
    rotate: scene.rotate,
    command: scene.command,
    selected: state.result ? state.item.ids : state.picked ? [state.picked] : [],
    monochrome: !state.result,
  };
}
