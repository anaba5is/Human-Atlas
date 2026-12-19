import assert from 'node:assert/strict';
import { applied } from '../app/lessons/applied.ts';

for (const lab of applied) {
  assert.equal(lab.questions.length, lab.steps.length, `${lab.id}: station count`);
  for (const [i, q] of lab.questions.entries()) {
    const where = `${lab.id} question ${i + 1}`;
    assert.ok(q.explanation?.trim(), `${where}: missing feedback`);
    const answer = q.answer.toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/^right /, '').trim();
    assert.ok(!q.prompt.toLowerCase().includes(answer), `${where}: prompt contains answer`);
    if (q.options) {
      assert.equal(new Set(q.options).size, q.options.length, `${where}: duplicate options`);
      assert.equal(q.options[q.correctIndex], q.answer, `${where}: incorrect option key`);
    } else {
      assert.ok(q.correctIds?.length, `${where}: missing selection target`);
      assert.ok(q.correctIds.every((id) => q.only.includes(id)), `${where}: target not in scene`);
    }
  }
}

// These feedback messages must answer the question and retain the model limit
// when it affects interpretation, rather than merely repeat a navigation cue.
for (const [id, index, terms] of [
  ['cord-localization', 0, ['foramen magnum', 'occipital bone']],
  ['lumbar-access', 0, ['sacrum', 'l5']],
  ['arm-pulses', 1, ['axillary artery', 'brachial artery', 'teres major']],
  ['azygos-collaterals', 3, ['accessory hemiazygos', 'connections vary']],
  ['dural-drainage', 4, ['sigmoid sinus', 'internal jugular vein', 'not modeled continuously']],
]) {
  const lab = applied.find((item) => item.id === id);
  const feedback = lab.questions[index].explanation.toLowerCase();
  for (const term of terms) assert.ok(feedback.includes(term), `${id}: missing ${term}`);
  assert.notEqual(lab.questions[index].explanation, lab.steps[index].text, `${id}: feedback should be independently phrased`);
}
console.log(`Validated ${applied.reduce((n, lab) => n + lab.questions.length, 0)} applied questions across ${applied.length} labs.`);
