import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRACTICALS } from '../app/practicals.ts';
import { assembleMaleJoints } from '../app/male-joints.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves } from '../app/male-thorax-nerves.ts';
import { assembleThorax } from '../app/thorax-fit.ts';
import { matchRecallAnswer } from '../app/studio.ts';

const load = (name) => JSON.parse(readFileSync(new URL(`../public/models/${name}`, import.meta.url)));
const models = {
  female: load('atlas-female.json'),
  male: assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(assembleThorax(load('atlas.json'))))),
};
const spotters = PRACTICALS.flatMap((lab) => lab.questions.filter((q) => q.correctIds?.length)
  .map((q) => ({ lab, q })));
for (const { lab, q } of spotters) {
  const name = q.correctIds.length === 1 ? models[lab.sex].parts.find((p) => p.id === q.correctIds[0])?.name : undefined;
  const aliases = name ? [name] : undefined;
  assert.ok(matchRecallAnswer(q.answer, q.answer, aliases), `${lab.id}: displayed answer`);
  if (name) assert.ok(matchRecallAnswer(name, q.answer, aliases), `${lab.id}: source name`);
  assert.ok(!matchRecallAnswer('', q.answer, aliases), `${lab.id}: empty answer`);
  assert.ok(!matchRecallAnswer(`${q.answer} artery`, q.answer, aliases), `${lab.id}: added tissue`);
  const opposites = { right: 'left', left: 'right', anterior: 'posterior', posterior: 'anterior',
    superior: 'inferior', inferior: 'superior', medial: 'lateral', lateral: 'medial' };
  const opposite = q.answer.replace(/\b(right|left|anterior|posterior|superior|inferior|medial|lateral)\b/i,
    (word) => opposites[word.toLowerCase()]);
  if (opposite !== q.answer) {
    assert.ok(!matchRecallAnswer(opposite, q.answer, aliases), `${lab.id}: opposite ${opposite} accepted for ${q.answer}`);
  }
  for (const other of lab.questions.filter((item) => item.correctIds?.length && item !== q)) {
    if (!other.correctIds.some((id) => q.correctIds.includes(id))) {
      assert.ok(!matchRecallAnswer(other.answer, q.answer, aliases), `${lab.id}: ${other.answer} accepted for ${q.answer}`);
    }
  }
}
// Compare displayed labels across each reference, ignoring repeated labels and
// overlapping target IDs, which may be deliberate uses of the same structure.
for (const { lab, q } of spotters) {
  for (const other of spotters) {
    if (lab.sex !== other.lab.sex || q.answer === other.q.answer ||
        q.correctIds.some((id) => other.q.correctIds.includes(id))) continue;
    assert.ok(!matchRecallAnswer(other.q.answer, q.answer),
      `${lab.id}: ${other.q.answer} accepted for distinct answer ${q.answer}`);
  }
}
for (const [typed, answer] of [
  ['C-1', 'Atlas'], ['C.2', 'Axis'], ['L-4', 'Fourth lumbar vertebra'], ['T-12', 'Twelfth thoracic vertebra'],
  ['right ACL', 'Right anterior cruciate ligament'], ['r ACL', 'Right anterior cruciate ligament'],
  ['right PCL', 'Right posterior cruciate ligament'], ['right MCL', 'Right tibial collateral ligament'],
  ['3rd ventricle', 'Third ventricle'], ['oesophagus', 'Esophagus'], ['left primary bronchus', 'Left main bronchus'],
]) assert.ok(matchRecallAnswer(typed, answer), `${typed} should match ${answer}`);
for (const [typed, answer] of [
  ['C-2', 'Atlas'], ['L-5', 'Fourth lumbar vertebra'], ['T-11', 'Twelfth thoracic vertebra'],
  ['left ACL', 'Right anterior cruciate ligament'], ['ACL', 'Right anterior cruciate ligament'],
  ['right PCL', 'Right anterior cruciate ligament'], ['right LCL', 'Right tibial collateral ligament'],
  ['fourth ventricle', 'Third ventricle'], ['left main bronchus', 'Right main bronchus'],
  ['cranial nerve IV', 'cranial nerve VI'], ['CN 3', 'CN 4'],
  ['left circumflex vein', 'Left circumflex artery'], ['adrenal artery', 'Adrenal gland'],
]) assert.ok(!matchRecallAnswer(typed, answer), `${typed} must not match ${answer}`);
console.log(`Validated ${spotters.length} spotters in ${PRACTICALS.length} labs, including source-name aliases and within-lab answer separation.`);
