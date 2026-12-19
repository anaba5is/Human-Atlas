import assert from 'node:assert/strict';
import { PRACTICALS } from '../app/practicals.ts';
import { reviewMap } from '../app/question-links.ts';
import { reviewIndex } from '../app/curriculum.ts';
import { begin, lessonScene, mixedSet, reviewDemonstration, reviewScene, sourceLesson } from '../app/studio.ts';

function check(run) {
  const lesson = sourceLesson(run);
  const question = run.lesson.questions[run.order[run.index]];
  const questionIndex = lesson.questions.indexOf(question);
  assert.notEqual(questionIndex, -1, `${lesson.id}: question belongs to source lesson`);
  const stepIndex = reviewIndex(lesson, questionIndex);
  const expected = lessonScene(begin(lesson, 'learn', stepIndex), 17);
  const actual = reviewScene(run, stepIndex, 17);
  const original = lesson.steps[stepIndex];
  const saved = structuredClone(original);
  const shown = reviewDemonstration(original, question);
  assert.deepEqual(original, saved, 'Review must not mutate the guided lesson');
  assert.deepEqual([...shown.highlight].sort(), [...actual.selected].sort());
  if (original.highlight.some(id => !shown.highlight.includes(id))) {
    assert.doesNotMatch([shown.text, shown.cue, shown.clinical].join(' '), /\bhighlighted\b/i);
  }
  const targets = question.correctIds?.filter((id) => expected.only.includes(id)) ?? [];
  if (question.correctIds?.length) {
    assert.ok(targets.length, `${lesson.id} question ${questionIndex + 1}: no accepted target in review scene`);
    assert.deepEqual([...actual.selected].sort(), [...targets].sort(), `${lesson.id} question ${questionIndex + 1}: selected targets`);
  } else {
    assert.deepEqual(actual.selected, expected.selected, `${lesson.id} question ${questionIndex + 1}: non-spotter selection`);
  }
  assert.deepEqual({ ...actual, selected: expected.selected }, expected,
    `${lesson.id} question ${questionIndex + 1}: preserve teaching scene and camera`);
}

for (const lab of PRACTICALS) {
  const map = reviewMap[lab.id];
  assert.equal(map?.length, lab.questions.length, `${lab.id}: review count`);
  for (const [i, step] of map.entries()) {
    assert.ok(Number.isInteger(step) && step >= 1 && step <= lab.steps.length,
      `${lab.id} question ${i + 1}: invalid review step`);
    // Reverse retry order verifies the question is selected through run.order.
    const run = begin(lab, 'quiz', 0, lab.questions.map((_, n) => n).reverse());
    run.index = run.order.indexOf(i);
    check(run);
  }
}
for (let round = 0; round < 5; round++) {
  const mixed = mixedSet(PRACTICALS, round);
  const run = begin(mixed, 'quiz', 0, mixed.questions.map((_, i) => i).reverse());
  for (let i = 0; i < run.order.length; i++) {
    run.index = i;
    check(run);
  }
}
console.log(`Validated review scenes for ${PRACTICALS.length} male and female labs and five mixed rounds.`);
