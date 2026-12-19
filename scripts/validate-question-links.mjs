import assert from 'node:assert/strict';
import { PRACTICALS } from '../app/practicals.ts';
import { reviewMap } from '../app/question-links.ts';

const labs = PRACTICALS.filter((lab) => lab.sex === 'male');
assert.equal(labs.length, 50, 'Expected 50 male labs');
for (const lab of labs) {
  const map = reviewMap[lab.id];
  assert.equal(map?.length, lab.questions.length, `${lab.id}: review count`);
  for (const [i, step] of map.entries()) {
    assert.ok(Number.isInteger(step) && step >= 1 && step <= lab.steps.length,
      `${lab.id} question ${i + 1}: invalid review step`);
  }
}

// These spotters previously reviewed a different highlighted structure.
for (const [id, number] of [
  ['forearm-elbow', 2], ['forearm-elbow', 3], ['wrist-hand', 2],
  ['cardiac-flow', 2], ['csf-pathways', 1],
]) {
  const lab = labs.find((item) => item.id === id);
  const question = lab.questions[number - 1];
  const step = lab.steps[reviewMap[id][number - 1] - 1];
  assert.ok(question.correctIds?.some((target) => step.highlight.includes(target)),
    `${id} question ${number}: review must highlight an accepted target`);
}

// Report remaining spotter reviews without an exact highlighted target for
// editorial review; a related view may still be intentional.
const unresolved = [];
for (const lab of labs) {
  for (const [i, question] of lab.questions.entries()) {
    if (!question.correctIds?.length) continue;
    const step = lab.steps[reviewMap[lab.id][i] - 1];
    if (!question.correctIds.some((id) => step.highlight.includes(id))) {
      unresolved.push(`${lab.id} ${i + 1}: ${question.answer}`);
    }
  }
}
console.log(`Validated review maps for ${labs.length} male labs. ${unresolved.length} spotter reviews need editorial review:\n${unresolved.join('\n')}`);
