import assert from 'node:assert/strict';
import { PRACTICALS } from '../app/practicals.ts';
import { studyContextIds } from '../app/study-context.ts';
import { begin, lessonScene, visibleIds, mixedSet, sourceLesson } from '../app/studio.ts';
import { landmarkDrills } from '../app/landmark-drills.ts';
import { drillView } from '../app/drill-state.ts';

function check(lesson, scene, internal) {
  const prior = structuredClone(scene);
  const skin = lesson.sex === 'male' ? 'FJ2810' : 'HRAF0003';
  const ids = studyContextIds(lesson, scene, internal);
  assert.ok(ids.includes(skin), lesson.id + ' missing body contour');
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(scene, prior, 'Context must preserve camera and selection');
  assert.ok(scene.only.length);
  const visible = new Set(visibleIds({}, scene));
  for (const id of ids) assert.ok(!visible.has(id), lesson.id + ' repeats a visible mesh ' + id);
  if (!internal) assert.deepEqual(ids, [skin], lesson.id + ' question reveals a landmark');
  assert.deepEqual(studyContextIds(lesson, { ...scene, isolate: true }, internal), []);
}
for (const lesson of PRACTICALS) {
  for (const i of lesson.steps.keys()) {
    const run = begin(lesson, 'learn', i);
    const scene = lessonScene(run, 0);
    check(lesson, scene, true);
    for (const item of landmarkDrills.filter((d) => d.labId === lesson.id && d.step === i + 1)) {
      check(lesson, drillView(run, scene, { item }), true);
    }
  }
  for (const i of lesson.questions.keys()) {
    const run = begin(lesson, 'quiz');
    run.index = i;
    check(lesson, lessonScene(run, 0), false);
    check(lesson, lessonScene(run, 0, { recallMode: true }), false);
  }
}
for (let round = 0; round < 5; round++) {
  const run = begin(mixedSet(PRACTICALS, round), 'quiz');
  for (const i of run.order.keys()) {
    run.index = i;
    check(sourceLesson(run), lessonScene(run, 0), false);
  }
}
console.log(
  'Verified orientation contours for guided steps, practice, scored questions, recall and mixed rounds.',
);
