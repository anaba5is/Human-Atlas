import assert from 'node:assert/strict';
import { chapters, orderedLabs, parseProgressBackup, reviewIndex, resumePoint } from '../app/curriculum.ts';
import { PRACTICALS } from '../app/practicals.ts';
import { reviewMap, connections } from '../app/question-links.ts';
import { initial, mixedSet } from '../app/studio.ts';
import { spread, movePiece, undoMove, holdSelection, held } from '../app/dissection.ts';

const allIds = PRACTICALS.map((l) => l.id);
assert.equal(new Set(chapters.map((b) => b.id)).size, chapters.length);
assert.deepEqual(chapters.flatMap((b) => b.lessons).sort(), [...allIds].sort());
assert.equal(orderedLabs.length, allIds.length);
assert.equal(resumePoint({}), chapters[0].id);
const firstLab = orderedLabs[0];
const saved = { [firstLab.id]: { step: 2, score: 4, misses: [1], total: 5, streak: 0 } };
assert.deepEqual(parseProgressBackup(saved), saved);
assert.deepEqual(parseProgressBackup({ app: 'Anatomy-Studio', version: 1, records: saved }), saved);
assert.deepEqual(parseProgressBackup({ ...saved, removed: { step: 1 } }), saved);
for (const invalid of [
  {},
  [],
  null,
  { records: {} },
  { app: 'other', records: saved },
  { version: 2, records: saved },
  { removed: { score: 2 } },
  { [firstLab.id]: { step: -1 } },
  ...[
    { score: 8 },
    { score: 2.5 },
    { score: -1 },
    { score: 1, misses: [1, 1] },
    { score: 1, misses: [5] },
    { score: 1, misses: [-1] },
    { step: firstLab.steps.length },
    { score: 1, streak: -1 },
    { score: 1, round: 1 },
  ].map((item) => ({ [firstLab.id]: item })),
])
  assert.equal(parseProgressBackup(invalid), null, JSON.stringify(invalid));
const links = new Set();
let sections = 0,
  reviews = 0,
  modelChecks = 0;
for (const block of chapters) {
  assert(block.labs.length > 0);
  assert.equal(block.labs[0].sex, 'male', block.id + ' should start with the male reference');
  assert(block.sections.length >= 4 && block.systems.length > 0 && block.sources.length >= 2);
  for (const s of block.sections) {
    assert(s.title && s.text.trim().split(/\s+/).length >= 40);
    sections++;
  }
  for (const s of [...block.sources, ...block.labs.flatMap((l) => l.sources)]) {
    assert.equal(new URL(s.url).protocol, 'https:');
    links.add(s.url);
  }
}
for (const lab of orderedLabs) {
  assert(connections[lab.id]?.length > 35, lab.id);
  assert.equal(reviewMap[lab.id].length, lab.questions.length);
  for (const [i, q] of lab.questions.entries()) {
    const step = lab.steps[reviewIndex(lab, i)];
    assert(step?.text && step?.title, lab.id + ' Q' + (i + 1));
    if (q.correctIds) {
      assert(
        q.correctIds.some((id) => step.only.includes(id)),
        lab.id + ' missing answer in teaching view ' + q.answer,
      );
      modelChecks++;
    }
    reviews++;
  }
}
for (const labs of [orderedLabs, orderedLabs.filter((l) => l.sex === 'male')]) {
  const seen = new Set();
  for (let round = 0; round < 5; round++) {
    const mix = mixedSet(labs, round);
    for (const [i, q] of mix.questions.entries()) {
      const unit = mix.modules[i],
        lessonStep = reviewIndex(unit, unit.questions.indexOf(q));
      assert(unit.steps[lessonStep]);
      seen.add(q.prompt);
    }
  }
  assert.equal(
    seen.size,
    labs.reduce((n, l) => n + l.questions.length, 0),
  );
}
const base = initial('male');
let s = spread(base, 0.3);
assert(s.dissection && s.moveParts && s.spreadBy === 'system');
s = movePiece(s, 'a', [0.1, 0.15, 0]);
const moved = s;
s = movePiece(s, 'a', [0.25, 0, 0]);
s = movePiece(s, 'b', [0, 0.01, 0.05]);
assert.deepEqual(undoMove(undoMove(s)).offsets, moved.offsets);
assert.deepEqual(moved.offsets.a, [0.1, 0.15, 0]);
s = holdSelection({ ...s, selected: ['a'] });
assert(held(s));
assert(!s.offsets.a && s.offsets.b);
assert.equal(holdSelection(s).anchor, undefined);
const grid = spread(s, 1);
assert.equal(movePiece(grid, 'b', [9, 9, 9]), grid);
assert.deepEqual(spread(grid, 0.4).offsets, s.offsets);
const together = spread(s, 0);
assert(!together.offsets && !together.moveParts && !together.anchor);
assert.equal(spread({ ...base, only: ['a'] }, 0.25).spreadBy, 'part');
assert.equal(movePiece(s, 'a', [NaN, 0, 0]), s);
console.log(
  'Course verified:',
  chapters.length,
  'blocks,',
  sections,
  'readings,',
  orderedLabs.length,
  'labs,',
  reviews,
  'review links,',
  modelChecks,
  '3D answers,',
  links.size,
  'distinct source URLs. Both tracks and dissection controls passed.',
);
