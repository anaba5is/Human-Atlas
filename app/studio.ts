import { searchView } from './common-names.ts';
import type { Concept } from './anatomy';
import { defaultVisible, type Atlas, type SceneState, type Sex, type SystemId } from './anatomy.ts';
import type { Practical, PracticalStep, PracticalQuestion } from './practicals';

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
  if (sex === 'female') visible.push('integumentary', 'donor-muscle');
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
// Search reassembles the reference and frames the selection in context.
// Selection and focus together also enable the occluded-structure hatch.
export function searchScene(sex: Sex, result: Concept, reset: number, nativeOnly = false): SceneState {
  const state = initial(sex);
  if (nativeOnly) state.visible = state.visible.filter((id) => id !== 'donor-muscle');
  return {
    ...state,
    selected: result.elements,
    focus: result.elements,
    view: searchView(result.id, result.name),
    reset,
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
  recallRound?: number;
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
  // Saved retry indices may refer to questions removed in a newer course.
  const pending =
    phase === 'quiz' && Array.isArray(retry)
      ? [...new Set(retry.filter((i) => Number.isInteger(i) && i >= 0 && i < lesson.questions.length))]
      : [];
  const order = pending.length ? pending : lesson.questions.map((_, i) => i);
  const index = phase === 'learn' ? Math.max(0, Math.min(lesson.steps.length - 1, Math.trunc(step) || 0)) : 0;
  return { lesson, phase, index, order, attempts: [], retry: pending.length > 0 };
}
// A full recall round is scored against the original lesson. Preserve
// canonical question indices so missed items still open the right teaching step.
export function beginRecall(lesson: Practical, record: StudyRecord): Session {
  const session = begin(lesson, 'quiz');
  const round = Math.max(1, Math.trunc(record.attempts ?? 1));
  const offset = round % session.order.length;
  return {
    ...session,
    order: [...session.order.slice(offset), ...session.order.slice(0, offset)],
    recallRound: round,
  };
}

export function sourceLesson(run: Session) {
  return run.lesson.modules?.[run.order[run.index]] ?? run.lesson;
}

// Rotate the question per unit across five rounds. Grouping by model limits downloads.
export function mixedSet(units: Practical[], round = 0): LessonSet {
  const n = Number.isFinite(round) ? Math.max(0, Math.trunc(round)) % 5 : 0;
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
// Retry the exact round that generated these misses. Indices from an older
// or different track cannot safely be applied to a new question set.
export function cumulativeRetry(units: Practical[], saved: StudyRecord | undefined): Session | null {
  if (
    !saved ||
    saved.total !== units.length ||
    saved.score == null ||
    saved.round == null ||
    !Number.isInteger(saved.round) ||
    saved.round < 0 ||
    saved.round >= 5 ||
    !Array.isArray(saved.misses) ||
    !saved.misses.length
  )
    return null;
  const retry = begin(mixedSet(units, saved.round), 'quiz', 0, saved.misses);
  return retry.order.length === saved.misses.length && retry.retry ? retry : null;
}

export function recordSession(old: StudyRecord | undefined, run: Session, now = Date.now()): StudyRecord {
  const { lesson, phase, index, order, attempts, retry } = run;
  const record = { ...old, lastStudy: now };
  if (phase === 'learn') {
    record.step = index;
    record.read = old?.read === true || index === lesson.steps.length - 1;
  }
  if (phase === 'results') {
    record.misses = order.filter((_, i) => !attempts[i]?.ok);
    record.lastTest = now;
    if (record.misses.length === 0) {
      // Same-session retakes must not turn a one-day interval into a month.
      if (old?.streak && old.nextReview != null && old.nextReview > now) {
        record.streak = old.streak;
        record.nextReview = old.nextReview;
      } else {
        const nextStreak = (old?.streak ?? 0) + 1;
        const days = REVIEW_DAYS[Math.min(nextStreak - 1, REVIEW_DAYS.length - 1)];
        record.streak = nextStreak;
        record.nextReview = now + days * DAY_MS;
      }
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

const RECALL_ARTICLES = new Set(['the', 'a', 'an', 'of']);
const RECALL_SPELLING: Record<string, string> = {
  oesophagus: 'esophagus',
  caecum: 'cecum',
  coeliac: 'celiac',
  calix: 'calyx',
  calyces: 'calyx',
  calices: 'calyx',
  '1st': 'first',
  '2nd': 'second',
  '3rd': 'third',
  '4th': 'fourth',
  '12th': 'twelfth',
};
const RECALL_SYNONYMS: readonly (readonly string[])[] = [
  // Only accept shortened forms when the structure is unambiguous.
  ['fourth lumbar vertebra', 'L4', 'L4 vertebra'],
  ['cricoid cartilage', 'cricoid'],
  ['prostate', 'prostate gland'],
  ['right hip bone', 'right os coxae', 'right coxal bone'],
  ['internal jugular vein', 'IJV'],
  ['seminal vesicles', 'seminal vesicle'],
  ['minor calyx', 'minor calyces'],
  ['right middle lobe segments', 'segments of the right middle lobe', 'right middle lobe segment', 'right middle lobe', 'rml'],
  ['left internal abdominal oblique', 'left internal oblique'],
  ['inferior vena cava', 'ivc'],
  ['superior vena cava', 'svc'],
  ['left anterior descending', 'left anterior descending artery', 'lad', 'anterior interventricular artery'],
  ['left circumflex', 'left circumflex artery', 'lcx', 'lcx artery', 'circumflex artery'],
  ['right coronary artery', 'rca'],
  ['left coronary artery', 'lca', 'left main coronary artery', 'lmca'],
  ['anterior cruciate ligament', 'acl'],
  ['posterior cruciate ligament', 'pcl'],
  ['right anterior cruciate ligament', 'right acl', 'r acl'],
  ['right posterior cruciate ligament', 'right pcl', 'r pcl'],
  ['right tibial collateral ligament', 'right medial collateral ligament', 'right mcl', 'r mcl'],
  ['medial collateral ligament', 'mcl', 'tibial collateral ligament'],
  ['lateral collateral ligament', 'lcl', 'fibular collateral ligament'],
  ['anterior cerebral artery', 'aca'],
  ['middle cerebral artery', 'mca'],
  ['left middle cerebral artery', 'lmca', 'left mca', 'l mca'],
  ['right middle cerebral artery', 'rmca', 'right mca', 'r mca'],
  ['posterior cerebral artery', 'pca'],
  ['anterior communicating artery', 'acom', 'acomm', 'acoma'],
  ['posterior communicating artery', 'pcom', 'pcomm', 'pcoma'],
  ['superior mesenteric artery', 'sma'],
  ['inferior mesenteric artery', 'ima'],
  ['superior mesenteric vein', 'smv'],
  ['atlas', 'c1', 'c1 vertebra', 'first cervical vertebra'],
  ['axis', 'c2', 'c2 vertebra', 'second cervical vertebra'],
  ['twelfth thoracic vertebra', 't12', 't12 vertebra'],
  ['lingula of the left upper lobe', 'lingula', 'left lingula', 'lingula of left lung'],
  ['right pulmonary artery', 'rpa'],
  ['left pulmonary artery', 'lpa'],
  ['left main bronchus', 'left primary bronchus', 'lmb'],
  ['right main bronchus', 'right primary bronchus', 'rmb'],
  ['right ventricle', 'rv'],
  ['left ventricle', 'lv'],
  ['right atrium', 'ra'],
  ['left atrium', 'la'],
  ['flexor retinaculum', 'transverse carpal ligament'],
  ['adrenal gland', 'adrenal glands', 'suprarenal gland', 'suprarenal glands', 'adrenal', 'suprarenal'],
  ['celiac trunk', 'celiac artery', 'celiac axis'],
  ['left renal vein', 'lrv'],
  ['urinary bladder', 'bladder'],
  ['cervix', 'uterine cervix', 'cervix uteri'],
  ['manubrium', 'manubrium of sternum', 'manubrium sterni'],
  ['diaphragm', 'thoracic diaphragm'],
  ['renal columns', 'renal column', 'columns of bertin', 'column of bertin', 'bertin columns'],
  ['right flexor carpi ulnaris', 'right fcu', 'r fcu'],
  ['aortic valve', 'aortic semilunar valve'],
  ['gluteus maximus', 'glute max'],
  ['gluteus medius', 'glute med'],
];

function normalizeRecallTokens(value: string): string[] {
  return value
    .toLowerCase()
    // Vertebral levels are commonly written with a separator, e.g. C-1.
    .replace(/\b([ctl])\s*[-.]\s*(\d{1,2})\b/g, '$1$2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0 && !RECALL_ARTICLES.has(token))
    .map((token) => RECALL_SPELLING[token] ?? token);
}

// Treating any tissue word as optional accepted e.g. "left circumflex vein"
// for "left circumflex artery". Match explicit aliases first, and allow
// conventional muscle/bone suffixes only for known structures.
const optionalMuscle =
  /^(?:right )?(?:trapezius|erector spinae|supraspinatus|infraspinatus|subscapularis|biceps brachii|pronator teres|flexor carpi ulnaris|gluteus maximus|gluteus medius|rectus femoris|gastrocnemius|rectus abdominis|lateral rectus|inferior rectus|superior oblique|diaphragm|left internal (?:abdominal )?oblique)$/;
const optionalBone =
  /^(?:right )?(?:atlas|axis|sacrum|scaphoid|trapezium|clavicle|humerus|scapula|femur|tibia|talus|calcaneus|temporal|occipital)$/;

function recallTokensMatch(a: string[], b: string[]): boolean {
  const canonical = (tokens: string[]) => {
    const phrase = tokens.join(' ');
    const stem = tokens.slice(0, -1).join(' ');
    const last = tokens.at(-1);
    if (last === 'muscle' && optionalMuscle.test(stem)) return stem;
    if (last === 'bone' && optionalBone.test(stem)) return stem;
    return phrase;
  };
  return !!a.length && !!b.length && canonical(a) === canonical(b);
}

export function recallNeedsSide(answer: string) {
  const unsided = answer.replace(/^(right|left) /i, '');
  return unsided !== answer && !matchRecallAnswer(unsided, answer);
}

// A picking question can accept several meshes for one named structure.
export function recallPrompt(question: PracticalQuestion) {
  const prompt = question.recallPrompt ?? question.prompt.replace(/\b(Select|Locate|Identify|select|locate|identify)\b/, verb =>
    verb[0] === verb[0].toUpperCase() ? 'Name' : 'name',
  );
  return recallNeedsSide(question.answer) ? prompt + ' Include the side.' : prompt;
}

export function matchRecallAnswer(typed: string, answer: string, aliases?: string[]): boolean {
  const typedTokens = normalizeRecallTokens(typed);
  if (!typedTokens.length) return false;
  const baseTargets = [answer, ...(aliases ?? [])].map(normalizeRecallTokens).filter((t) => t.length > 0);
  const expanded: string[][] = [...baseTargets];
  for (const group of RECALL_SYNONYMS) {
    const groupTokens = group.map(normalizeRecallTokens);
    if (baseTargets.some((target) => groupTokens.some((member) => recallTokensMatch(target, member)))) {
      expanded.push(...groupTokens);
    }
  }
  return expanded.some((candidate) => recallTokensMatch(typedTokens, candidate));
}

export type LessonSceneOptions = {
  recallMode?: boolean;
  randomizeAngle?: boolean;
};

export function reviewAngleShift(run: Session): number {
  if (run.phase !== 'quiz') return 0;
  if (run.recallRound) {
    const question = run.lesson.questions[run.order[run.index]];
    if (!question.correctIds?.length) return 0;
    const direction = (run.recallRound + run.order[run.index]) % 2 ? 1 : -1;
    return direction * (Math.floor((run.recallRound - 1) / 2) % 2 ? 28 : 18);
  }
  if (!run.retry && !run.lesson.modules) return 0;
  const seed = (run.lesson.round ?? 1) + run.index + (run.retry ? 1 : 0);
  return seed % 2 === 0 ? 28 : -28;
}

export function lessonScene(run: Session, reset: number, options?: LessonSceneOptions): SceneState {
  const { phase, lesson, index, order } = run;
  const step = phase === 'learn' ? lesson.steps[index] : null;
  const question = lesson.questions[order[index]];
  const target = step ?? question;
  const is3dQuiz = !step && !!question.correctIds?.length;
  const angleShift = options?.randomizeAngle ? reviewAngleShift(run) : 0;
  return {
    ...initial(sourceLesson(run).sex),
    view: 'front',
    only: target.only,
    focus: target.focus ?? target.only,
    focusBounds: target.focusBounds,
    angle: (target.angle ?? 0) + angleShift,
    selected: step ? step.highlight : is3dQuiz && options?.recallMode ? question.correctIds! : [],
    reset,
    hideHints: true,
    monochrome: is3dQuiz,
  };
}

// A spotter may score one landmark within a broader teaching step. Use the
// same selection for the scene and its text, leaving the guided lesson intact.
export function reviewDemonstration(step: PracticalStep, question: PracticalQuestion): PracticalStep {
  const highlight = question.correctIds?.filter((id) => step.only.includes(id));
  if (!highlight?.length) return step;
  if (step.highlight.length === highlight.length && step.highlight.every((id) => highlight.includes(id)))
    return step;

  const neutral = (text: string) => text.replace(/\bhighlighted /gi, '');
  return {
    ...step,
    highlight,
    text: neutral(step.text),
    cue: step.cue && neutral(step.cue),
    clinical: step.clinical && neutral(step.clinical),
  };
}

export function reviewScene(run: Session, stepIndex: number, reset: number): SceneState {
  const lesson = sourceLesson(run);
  const scene = lessonScene(begin(lesson, 'learn', stepIndex), reset);
  const question = run.lesson.questions[run.order[run.index]];
  return { ...scene, selected: reviewDemonstration(lesson.steps[stepIndex], question).highlight };
}

// Only keep a mounted whole-body scene. A cached manifest alone does not
// establish that its geometry is loaded. Mixed rounds can change reference.
export function canReuseExplorer(
  lesson: LessonSet, activeKey: string, atlas: Atlas | null, ready: boolean,
): boolean {
  return ready && !lesson.modules && activeKey === lesson.sex && !!atlas && verifiedScene(lesson, atlas);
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
