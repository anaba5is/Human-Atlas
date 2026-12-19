import { orderedLabs } from './curriculum.ts';
import { landmarkDrills, type LandmarkDrill } from './landmark-drills.ts';
import type { DrillState, PracticeScope } from './drill-state.ts';
import type { Practical } from './practicals.ts';
import { begin } from './studio.ts';

// Follow the authored course order, then the order of landmarks within a step.
// Do not let a search filter silently truncate a practice round.
export function practiceItems(lab: Practical, scope: PracticeScope, maleOnly: boolean, step?: number) {
  const labs =
    scope === 'block'
      ? orderedLabs.filter(
          (candidate) => candidate.blockId === lab.blockId && (!maleOnly || candidate.sex === 'male'),
        )
      : [lab];
  return labs.flatMap((current) =>
    landmarkDrills
      .filter((item) => item.labId === current.id && (scope !== 'step' || item.step === step))
      .sort((a, b) => a.step - b.step),
  );
}

export function practiceState(item: LandmarkDrill, scope: PracticeScope): DrillState {
  const siblings = landmarkDrills.filter((d) => d.labId === item.labId && d.step === item.step);
  return { item, scope, slot: siblings.indexOf(item) + 1 };
}

export function practiceSession(item: LandmarkDrill) {
  const lab = orderedLabs.find((l) => l.id === item.labId);
  if (!lab || !lab.steps[item.step - 1]) throw new Error('Unknown practice step');
  return begin(lab, 'learn', item.step - 1);
}

// A shared URL refers to the lab and step, plus a local ordinal. It carries
// neither the answer ID nor the learner's response.
export function linkedPractice(lab: Practical, params: URLSearchParams, maleOnly: boolean) {
  const scope = params.get('practice');
  if (params.has('quiz') || (scope !== 'block' && scope !== 'lab' && scope !== 'step')) return null;
  if (maleOnly && lab.sex !== 'male') return null;
  const step = Number(params.get('step') ?? 1);
  const slot = Number(params.get('landmark') ?? 1);
  if (!Number.isSafeInteger(slot) || slot < 1 || !Number.isSafeInteger(step) || !lab.steps[step - 1])
    return null;
  const items = practiceItems(lab, scope, maleOnly, step);
  const local = items.filter((item) => item.labId === lab.id && item.step === step);
  const item = !params.has('step') && !params.has('landmark') ? items[0] : local[slot - 1];
  return item ? practiceState(item, scope) : null;
}
