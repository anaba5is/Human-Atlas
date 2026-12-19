import assert from 'node:assert/strict';
import { PRACTICALS } from '../app/practicals.ts';
import { landmarkDrills } from '../app/landmark-drills.ts';
import { begin, lessonScene } from '../app/studio.ts';
import { drillView, pickLandmark } from '../app/drill-state.ts';

assert.ok(landmarkDrills.length > 0);
for (const item of landmarkDrills) {
  const lab = PRACTICALS.find((l) => l.id === item.labId);
  const run = begin(lab, 'learn', item.step - 1);
  const step = lab.steps[run.index];
  const wrong = step.only.find((id) => !item.ids.includes(id) && !['FJ2810', 'HRAF0003'].includes(id));
  assert.ok(wrong, 'Missing alternative in ' + item.labId);
  const scene = {
    ...lessonScene(run, 7),
    moveParts: true,
    offsets: { [wrong]: [0, 0.02, 0] },
    selected: [wrong],
    focus: [wrong],
    rotate: false,
  };
  const original = structuredClone({ run, scene });
  const start = { item };
  const fresh = drillView(run, scene, start);
  assert.deepEqual(fresh.only, step.only);
  assert.deepEqual(fresh.selected, []);
  assert.ok(fresh.monochrome && fresh.hideHints && !fresh.moveParts && !fresh.offsets);
  assert.equal(fresh.reset, scene.reset);
  const miss = pickLandmark({ ...start, orientation: { view: 'side', angle: -90 } }, wrong);
  assert.equal(drillView(run, scene, miss).view, 'side');
  assert.equal(drillView(run, scene, miss).angle, -90);
  assert.ok(!miss.result);
  assert.deepEqual(drillView(run, scene, miss).selected, [wrong]);
  for (const id of item.ids) {
    const answer = pickLandmark(miss, id);
    assert.equal(answer.result, 'found');
    assert.deepEqual(drillView(run, scene, answer).selected, item.ids);
    assert.equal(pickLandmark(answer, wrong), answer);
  }
  const revealed = { item, result: 'shown' };
  assert.equal(pickLandmark(revealed, wrong), revealed);
  assert.deepEqual(drillView(run, scene, revealed).selected, item.ids);
  assert.deepEqual(drillView(run, scene, start), fresh);
  assert.deepEqual({ run, scene }, original, 'Practice changed the saved step or scene');
}
console.log(
  'Verified unscored selection, retries, reveal and session isolation for ' +
    landmarkDrills.length +
    ' drills.',
);
