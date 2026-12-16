// Exercise the study state machine without a browser or persistent profile.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRACTICALS } from '../app/practicals.ts';
import {
  begin,
  initial,
  lessonScene,
  mixedSet,
  readLocal,
  recordSession,
  sourceLesson,
  verifiedScene,
  visibleIds,
  writeLocal,
} from '../app/studio.ts';

const load = (file) => JSON.parse(readFileSync(new URL('../public/models/' + file, import.meta.url)));
const models = { female: load('atlas-female.json'), male: load('atlas.json') };
const ids = new Set(PRACTICALS.map((lesson) => lesson.id));
assert.equal(ids.size, PRACTICALS.length);
assert(!ids.has('mixed'));
const snapshot = structuredClone(PRACTICALS);
let views = 0;

function verifyView(session, target, expectedLesson) {
  const lesson = sourceLesson(session);
  assert.equal(lesson.id, expectedLesson.id);
  const atlas = models[lesson.sex];
  assert(verifiedScene(lesson, atlas), lesson.id);
  const scene = lessonScene(session, ++views);
  const learning = session.phase === 'learn';
  assert.deepEqual(visibleIds(atlas, scene), target.only);
  assert.deepEqual(scene.focus, target.focus ?? target.only);
  assert.deepEqual(scene.selected, learning ? target.highlight : []);
  assert.equal(scene.angle, target.angle ?? 0);
  assert.equal(scene.reset, views);
  assert.equal(scene.hideHints, true);
  assert.equal(scene.monochrome, !learning && !!target.correctIds?.length);
  // Mixed sets switch the active reference as questions change. Using the
  // first question's model for every scene would transfer the wrong layers.
  const defaults = initial(lesson.sex);
  assert.deepEqual(scene.visible, defaults.visible);
  assert.equal(scene.skinOpacity, defaults.skinOpacity);
}

function finish(session, missed) {
  const attempts = session.order.map((question) => ({
    ok: !missed.includes(question),
    label: missed.includes(question) ? 'Revealed' : session.lesson.questions[question].answer,
  }));
  return { ...session, phase: 'results', index: session.order.length - 1, attempts };
}

for (const lesson of PRACTICALS) {
  const atlas = models[lesson.sex];
  const other = lesson.sex === 'female' ? 'male' : 'female';
  assert(!verifiedScene(lesson, { ...atlas, sex: other }));
  const removed = lesson.steps[0].only[0];
  assert(!verifiedScene(lesson, { ...atlas, parts: atlas.parts.filter((p) => p.id !== removed) }));
  assert.equal(begin(lesson, 'learn', -2).index, 0);
  assert.equal(begin(lesson, 'learn', 1e6).index, lesson.steps.length - 1);
  assert.equal(begin(lesson, 'learn', 1.9).index, 1);
  let record;
  for (const [index, step] of lesson.steps.entries()) {
    const run = begin(lesson, 'learn', index);
    verifyView(run, step, lesson);
    record = recordSession(record, run, 100 + index);
    assert.equal(record.step, index);
    assert.equal(record.read, index === lesson.steps.length - 1);
    assert.equal(record.score, undefined);
  }

  const quiz = begin(lesson, 'quiz');
  assert.equal(quiz.retry, false);
  assert.deepEqual(begin(lesson, 'quiz', 0, []).order, quiz.order);
  for (const [index, question] of lesson.questions.entries()) {
    verifyView({ ...quiz, index }, question, lesson);
  }
  const full = recordSession(record, finish(quiz, []), 200);
  assert.equal(full.score, quiz.order.length);
  assert.equal(full.best, full.score);
  assert.equal(full.attempts, 1);
  assert.deepEqual(full.misses, []);
  const failed = recordSession(full, finish(quiz, quiz.order), 201);
  assert.equal(failed.score, 0);
  assert.equal(failed.best, full.score);
  assert.equal(failed.attempts, 2);
  assert.equal(failed.read, true);
  assert.deepEqual(failed.misses, quiz.order);
  assert.deepEqual(full.misses, [], 'Recording a new attempt modified the previous one');
}

const coverage = new Map(PRACTICALS.map((lesson) => [lesson.id, new Set()]));
for (let round = 0; round < 5; round++) {
  const mixed = mixedSet(PRACTICALS, round);
  assert.deepEqual(mixed, mixedSet(PRACTICALS, round + 5));
  assert.equal(mixed.round, round);
  assert.equal(mixed.questions.length, ids.size);
  assert.deepEqual(new Set(mixed.modules.map((module) => module.id)), ids);
  const quiz = begin(mixed, 'quiz');
  const bodies = [];
  for (const [index, question] of mixed.questions.entries()) {
    const unit = PRACTICALS.find((lesson) => lesson.questions.includes(question));
    assert(unit, 'Unknown mixed question');
    coverage.get(unit.id).add(question.prompt);
    verifyView({ ...quiz, index }, question, unit);
    bodies.push(unit.sex);
  }
  assert.equal(new Set(bodies).size, 2);
  assert.equal(bodies.filter((sex, i) => i && sex !== bodies[i - 1]).length, 1);

  // Retry a sparse subset spanning both bodies. A second miss must retain
  // the original question index rather than its position in the retry.
  const misses = [1, quiz.order.length - 1];
  const prior = Object.freeze({ attempts: 1, best: mixed.questions.length, lastTest: 42 });
  const scored = recordSession(prior, finish(quiz, misses), 1000);
  assert.equal(scored.score, mixed.questions.length - misses.length);
  assert.equal(scored.round, round);
  assert.equal(scored.attempts, 2);
  assert.equal(scored.lastTest, 1000);
  assert.deepEqual(scored.misses, misses);
  const retry = begin(mixed, 'quiz', 0, scored.misses);
  assert.equal(retry.retry, true);
  assert.deepEqual(retry.order, misses);
  for (const [index, original] of misses.entries()) {
    verifyView({ ...retry, index }, mixed.questions[original], mixed.modules[original]);
  }
  const partial = recordSession(scored, finish(retry, [misses[1]]), 1100);
  assert.deepEqual(partial.misses, [misses[1]]);
  assert.deepEqual(scored.misses, misses);
  const last = begin(mixed, 'quiz', 0, partial.misses);
  const done = recordSession(partial, finish(last, []), 1200);
  assert.deepEqual(done.misses, []);
  for (const key of ['score', 'best', 'attempts', 'round']) {
    assert.equal(done[key], scored[key], 'Retry overwrote ' + key);
  }
  assert.equal(done.lastStudy, 1200);
  assert.equal(done.lastTest, 1200);
}
for (const lesson of PRACTICALS) {
  assert.deepEqual(coverage.get(lesson.id), new Set(lesson.questions.map((q) => q.prompt)));
}
assert.deepEqual(PRACTICALS, snapshot, 'Session activity mutated the source practicals');

// Replace storage only for this Node process and restore its original descriptor.
// This also avoids touching a real Web Storage file on recent Node releases.
const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const data = new Map([['lessons', 'unrelated']]);
function mockStorage(value) {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value });
}
try {
  mockStorage({
    getItem: (name) => data.get(name) ?? null,
    setItem: (name, value) => data.set(name, value),
  });
  const first = PRACTICALS[0].id;
  const second = PRACTICALS[1].id;
  const records = { [first]: { score: 3, misses: [0, 3] }, [second]: { step: 2 } };
  writeLocal('pins', { male: ['m'], female: ['f'] });
  writeLocal('lessons', records);
  assert.equal(data.get('lessons'), 'unrelated');
  assert.deepEqual(JSON.parse(data.get('atlas.studio.lessons')), records);
  const local = readLocal('lessons', {});
  local[first].misses.pop();
  assert.deepEqual(readLocal('lessons', {}), records);
  writeLocal('lessons', { ...local, mixed: { score: 8, round: 3 } });
  assert.deepEqual(readLocal('lessons', {})[second], records[second]);
  assert.deepEqual(readLocal('pins', {}), { male: ['m'], female: ['f'] });
  writeLocal('dark', false);
  assert.equal(readLocal('dark', true), false);
  data.set('atlas.studio.lessons', '{');
  assert.deepEqual(readLocal('lessons', {}), {});
  mockStorage({
    getItem() {
      throw new Error('Storage disabled');
    },
    setItem() {
      throw new Error('Storage full');
    },
  });
  assert.doesNotThrow(() => writeLocal('lessons', records));
  assert.deepEqual(readLocal('lessons', {}), {});
} finally {
  if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
  else delete globalThis.localStorage;
}
console.log(
  'Verified ' + views + ' study views, five mixed rounds, retries, scores and local storage isolation.',
);
