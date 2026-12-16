import { defaultVisible, type Atlas, type SceneState, type Sex, type SystemId } from './anatomy';
import type { Practical } from './practicals';

export function readLocal<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('atlas.studio.' + key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
export function writeLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem('atlas.studio.' + key, JSON.stringify(value));
  } catch {
    /* Private browsing */
  }
}
export function initial(sex: Sex): SceneState {
  const visible = defaultVisible(sex);
  if (sex === 'female') visible.push('integumentary');
  return {
    visible,
    selected: [],
    rotate: false,
    isolate: false,
    reset: 0,
    explode: 0,
    view: 'three-quarter',
  };
}
export const organs: SystemId[] = [
  'cardiac',
  'respiratory',
  'digestive',
  'urinary',
  'endocrine',
  'reproductive',
  'brain',
];
export type Region = { id: string; title: string; description: string; elements: string[]; focus?: string[] };
export function visibleIds(atlas: Atlas, scene: SceneState) {
  if (scene.isolate) return scene.selected;
  const excluded = new Set(scene.hidden);
  if (scene.only) return scene.only.filter((id) => !excluded.has(id));
  const selected = new Set(scene.selected);
  return atlas.parts
    .filter((p) => !excluded.has(p.id) && (scene.visible.includes(p.system) || selected.has(p.id)))
    .map((p) => p.id);
}
export type Attempt = { ok: boolean; label: string; option?: number };
export type Session = {
  lesson: Practical;
  phase: 'learn' | 'quiz' | 'results';
  index: number;
  order: number[];
  attempts: Attempt[];
  retry: boolean;
};
export type StudyRecord = { step?: number; read?: boolean; score?: number; misses?: number[] };
export type RecordsByLesson = Record<string, StudyRecord>;
export function begin(
  lesson: Practical,
  phase: 'learn' | 'quiz' = 'learn',
  step = 0,
  retry?: number[],
): Session {
  const order = retry?.length ? retry : lesson.questions.map((_, i) => i);
  const index = phase === 'learn' ? Math.max(0, Math.min(lesson.steps.length - 1, Math.trunc(step) || 0)) : 0;
  return { lesson, phase, index, order, attempts: [], retry: !!retry?.length };
}
export function lessonScene(run: Session, reset: number): SceneState {
  const { phase, lesson, index, order } = run;
  const step = phase === 'learn' ? lesson.steps[index] : null;
  const question = lesson.questions[order[index]];
  const target = step ?? question;
  return {
    ...initial(lesson.sex),
    view: 'front',
    only: target.only,
    focus: target.focus ?? target.only,
    angle: target.angle ?? 0,
    selected: step?.highlight ?? [],
    reset,
    hideHints: true,
    monochrome: !step && !!question.correctIds?.length,
  };
}
export function verifiedScene(lesson: Practical, atlas: Atlas) {
  if (lesson.sex !== atlas.sex) return false;
  const ids = new Set(atlas.parts.map((p) => p.id));
  const geometry = (s: { only: string[]; focus?: string[] }) =>
    s.only.length > 0 &&
    s.only.every((id) => ids.has(id)) &&
    (!s.focus || s.focus.every((id) => ids.has(id)));
  return (
    lesson.steps.every((s) => geometry(s) && s.highlight.every((id) => s.only.includes(id))) &&
    lesson.questions.every(
      (q) =>
        geometry(q) &&
        (q.correctIds?.length
          ? q.correctIds.every((id) => q.only.includes(id))
          : !!q.options &&
            q.correctIndex != null &&
            q.correctIndex >= 0 &&
            q.correctIndex < q.options.length),
    )
  );
}
