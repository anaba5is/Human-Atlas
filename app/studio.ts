import { defaultVisible, type Atlas, type SceneState, type Sex, type SystemId } from './anatomy.ts';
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
  if (sex === 'female') visible.push('integumentary', 'borrowed', 'donor-muscle');
  return {
    visible,
    skinOpacity: sex === 'female' ? 0.14 : 0.09,
    selected: [],
    rotate: false,
    isolate: false,
    reset: 0,
    explode: 0,
    grabScope: 'organ',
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
  'nervous',
  'lymphatic',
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
export type LessonSet = Practical & { modules?: Practical[]; round?: number };
export type Session = {
  lesson: LessonSet;
  phase: 'learn' | 'quiz' | 'results';
  index: number;
  order: number[];
  attempts: Attempt[];
  retry: boolean;
};
export type StudyRecord = {
  step?: number;
  read?: boolean;
  score?: number;
  misses?: number[];
  attempts?: number;
  best?: number;
  lastStudy?: number;
  lastTest?: number;
  round?: number;
  total?: number;
  streak?: number;
  nextReview?: number;
};
const REVIEW_DAYS = [1, 3, 7, 14, 30];
const DAY_MS = 86_400_000;
export function isDueForReview(record: StudyRecord | undefined, now = Date.now()): boolean {
  if (record?.score == null) return false;
  return (record.misses?.length ?? 0) > 0 || (record.nextReview != null && record.nextReview <= now);
}
export type RecordsByLesson = Record<string, StudyRecord>;
export function begin(
  lesson: LessonSet,
  phase: 'learn' | 'quiz' = 'learn',
  step = 0,
  retry?: number[],
): Session {
  const order = retry?.length ? retry : lesson.questions.map((_, i) => i);
  const index = phase === 'learn' ? Math.max(0, Math.min(lesson.steps.length - 1, Math.trunc(step) || 0)) : 0;
  return { lesson, phase, index, order, attempts: [], retry: !!retry?.length };
}
export function sourceLesson(run: Session) {
  return run.lesson.modules?.[run.order[run.index]] ?? run.lesson;
}

// Rotate the question per unit across five rounds. Grouping by model limits downloads.
export function mixedSet(units: Practical[], round = 0): LessonSet {
  const n = Math.max(0, Math.trunc(round) || 0) % 5;
  const rotated = [...units.slice(n), ...units.slice(0, n)];
  const modules = rotated.sort((a, b) => a.sex.localeCompare(b.sex));
  return {
    id: 'mixed',
    title: 'Cumulative practical',
    summary: 'One question from each unit',
    minutes: 12,
    region: 'All regions',
    sex: modules[0].sex,
    objectives: [],
    steps: [],
    sources: [],
    modules,
    round: n,
    questions: modules.map((m) => m.questions[(units.indexOf(m) + n) % m.questions.length]),
  };
}
export function recordSession(old: StudyRecord | undefined, run: Session, now = Date.now()): StudyRecord {
  const { lesson, phase, index, order, attempts, retry } = run;
  const record = { ...old, lastStudy: now };
  if (phase === 'learn') {
    record.step = index;
    record.read = index === lesson.steps.length - 1;
  }
  if (phase === 'results') {
    record.misses = order.filter((_, i) => !attempts[i]?.ok);
    record.lastTest = now;
    if (record.misses.length === 0) {
      const nextStreak = (old?.streak ?? 0) + 1;
      const days = REVIEW_DAYS[Math.min(nextStreak - 1, REVIEW_DAYS.length - 1)];
      record.streak = nextStreak;
      record.nextReview = now + days * DAY_MS;
    } else {
      record.streak = 0;
      record.nextReview = now + DAY_MS;
    }
    if (!retry) {
      record.score = order.length - record.misses.length;
      record.total = order.length;
      record.best = Math.max(record.best ?? 0, record.score);
      record.attempts = (record.attempts ?? 0) + 1;
      record.round = lesson.round;
    }
  }
  return record;
}

export function lessonScene(run: Session, reset: number): SceneState {
  const { phase, lesson, index, order } = run;
  const step = phase === 'learn' ? lesson.steps[index] : null;
  const question = lesson.questions[order[index]];
  const target = step ?? question;
  return {
    ...initial(sourceLesson(run).sex),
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
