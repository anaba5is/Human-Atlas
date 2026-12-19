import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRACTICALS } from '../app/practicals.ts';
import { orderedLabs } from '../app/curriculum.ts';
import { landmarkDrills } from '../app/landmark-drills.ts';
import { practiceItems, practiceSession, practiceState, linkedPractice } from '../app/practice-round.ts';
import { pickLandmark, drillView } from '../app/drill-state.ts';
import { canReuseExplorer, lessonScene, verifiedScene } from '../app/studio.ts';
import { displayName, prepareAtlas } from '../app/discovery.ts';
import { assembleMaleJoints } from '../app/male-joints.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves } from '../app/male-thorax-nerves.ts';
import { assembleThorax } from '../app/thorax-fit.ts';

const read = (name) => JSON.parse(readFileSync(new URL(`../public/models/${name}`, import.meta.url)));
const models = {
  male: prepareAtlas(
    assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(assembleThorax(read('atlas.json'))))),
  ),
  female: prepareAtlas(read('atlas-female.json')),
};
const parts = Object.fromEntries(
  Object.entries(models).map(([sex, atlas]) => [sex, new Map(atlas.parts.map((p) => [p.id, p]))]),
);
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const savedScores = JSON.stringify({
  'rotator-cuff': { score: 3, best: 4, attempts: 2, misses: [1], streak: 1, nextReview: 12345 },
});
let storageWrites = 0;
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: () => savedScores,
    setItem: () => {
      storageWrites++;
    },
  },
});
const expectedItems = (lab, scope, maleOnly, step) => {
  const units =
    scope === 'block'
      ? orderedLabs.filter((x) => x.blockId === lab.blockId && (!maleOnly || x.sex === 'male'))
      : [lab];
  return units.flatMap((x) =>
    landmarkDrills
      .filter((d) => d.labId === x.id && (scope !== 'step' || d.step === step))
      .sort((a, b) => a.step - b.step),
  );
};
const key = (d) => `${d.labId}:${d.step}:${d.prompt}`;
assert.equal(new Set(landmarkDrills.map(key)).size, landmarkDrills.length, 'Ambiguous UI item identity');
let roundPositions = 0,
  linkChecks = 0,
  duplicateLabels = 0;
for (const track of [true, false]) {
  for (const anchor of orderedLabs.filter((lab) => !track || lab.sex === 'male')) {
    for (const scope of ['step', 'lab', 'block']) {
      const stepValues = scope === 'step' ? anchor.steps.map((_, i) => i + 1) : [undefined];
      for (const step of stepValues) {
        const items = practiceItems(anchor, scope, track, step);
        assert.deepEqual(items, expectedItems(anchor, scope, track, step), `${anchor.id}: ${scope} order`);
        for (const [i, item] of items.entries()) {
          const lab = orderedLabs.find((l) => l.id === item.labId);
          const session = practiceSession(item),
            state = practiceState(item, scope);
          assert.equal(session.phase, 'learn');
          assert.equal(session.lesson.id, item.labId);
          assert.equal(session.index + 1, item.step);
          assert.deepEqual(session.attempts, []);
          assert.equal(state.item, item);
          assert.equal(state.scope, scope);
          // Study recomputes its round from the current lab after every move.
          const recomputed = practiceItems(lab, scope, track, item.step);
          assert.deepEqual(recomputed, items, `${anchor.id}: ${scope} changed after moving to ${lab.id}`);
          assert.equal(
            recomputed.findIndex((d) => key(d) === key(item)),
            i,
          );
          const siblings = landmarkDrills.filter((d) => d.labId === item.labId && d.step === item.step);
          assert.equal(state.slot, siblings.indexOf(item) + 1);
          // This is the URL shape written by page.tsx: local step and ordinal.
          const params = new URLSearchParams({ practice: scope, step: String(item.step) });
          if (state.slot > 1) params.set('landmark', String(state.slot));
          const restored = linkedPractice(lab, params, track);
          assert.equal(restored?.item, item, `${anchor.id}: ${scope} link to ${key(item)}`);
          assert.equal(restored?.scope, scope);
          linkChecks++;
          const next = items[i + 1];
          if (next) {
            const nextSession = practiceSession(next);
            assert.equal(nextSession.lesson.id, next.labId);
            assert.equal(nextSession.index + 1, next.step);
            assert.deepEqual(nextSession.attempts, []);
            if (nextSession.lesson.sex !== session.lesson.sex) {
              assert.equal(
                canReuseExplorer(nextSession.lesson, session.lesson.sex, models[session.lesson.sex], true),
                false,
                'Cross-reference transition reused the previous body',
              );
            }
          }
          roundPositions++;
        }
      }
    }
  }
}
for (const lab of PRACTICALS) {
  assert.ok(verifiedScene(lab, models[lab.sex]), `${lab.id}: reference lacks a lesson structure`);
  for (const item of landmarkDrills.filter((x) => x.labId === lab.id)) {
    const step = lab.steps[item.step - 1],
      partMap = parts[lab.sex];
    const byLabel = new Map();
    for (const id of step.only) {
      const part = partMap.get(id);
      assert.ok(part, `${lab.id}: missing ${id}`);
      if (id === 'FJ2810' || id === 'HRAF0003') continue;
      const label = displayName(part.name, 'en');
      byLabel.set(label, [...(byLabel.get(label) ?? []), id]);
    }
    duplicateLabels += [...byLabel.values()].filter((ids) => ids.length > 1).length;
    for (const id of item.ids) {
      const label = displayName(partMap.get(id).name, 'en'),
        candidates = byLabel.get(label);
      assert.ok(candidates?.includes(id), `${key(item)}: target absent from dropdown`);
      assert.ok(
        candidates.every((candidate) => item.ids.includes(candidate)),
        `${key(item)}: target label also names an incorrect mesh`,
      );
      const picked = candidates.find((candidate) => item.ids.includes(candidate)) ?? candidates[0];
      assert.equal(
        pickLandmark(practiceState(item, 'step'), picked).result,
        'found',
        `${key(item)}: unsolvable dropdown`,
      );
    }
    const session = practiceSession(item),
      scene = lessonScene(session, 12);
    const saved = structuredClone({ session, scene });
    let state = practiceState(item, 'step');
    const wrong = step.only.find((id) => !item.ids.includes(id) && id !== 'FJ2810' && id !== 'HRAF0003');
    assert.ok(wrong, `${key(item)}: missing alternative`);
    state = pickLandmark(state, wrong);
    assert.equal(state.result, undefined);
    state = pickLandmark(state, item.ids[0]);
    assert.equal(state.result, 'found');
    assert.deepEqual(drillView(session, scene, state).selected, item.ids);
    assert.deepEqual({ session, scene }, saved, 'Practice mutated source session or scene');
  }
}
// Reused geometry does not collapse distinct authored exercises or URL slots.
const source = landmarkDrills.find((d) => d.labId === 'male-knee-stability' && d.step === 5);
assert.ok(source);
const duplicate = { ...source, prompt: source.prompt + ' (synthetic repeat)', ids: [...source.ids] };
landmarkDrills.push(duplicate);
try {
  const lab = orderedLabs.find((l) => l.id === source.labId);
  const items = practiceItems(lab, 'step', false, source.step);
  assert.ok(items.includes(source) && items.includes(duplicate));
  const state = practiceState(duplicate, 'step');
  assert.ok(state.slot > 1);
  const params = new URLSearchParams({
    practice: 'step',
    step: String(source.step),
    landmark: String(state.slot),
  });
  assert.equal(linkedPractice(lab, params, false)?.item, duplicate);
} finally {
  assert.equal(landmarkDrills.pop(), duplicate);
}
const thorax = orderedLabs.find((l) => l.blockId === 'thorax');
const allThorax = practiceItems(thorax, 'block', false);
const maleThorax = practiceItems(thorax, 'block', true);
assert.ok(
  allThorax.some((d) => practiceSession(d).lesson.sex === 'female'),
  'Cross-reference round has no female item',
);
assert.ok(
  allThorax.some((d) => practiceSession(d).lesson.sex === 'male'),
  'Cross-reference round has no male item',
);
assert.ok(
  maleThorax.every((d) => practiceSession(d).lesson.sex === 'male'),
  'Male-only round contains female item',
);
assert.equal(storageWrites, 0, 'Practice helper wrote to browser storage');
if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
else delete globalThis.localStorage;
const sample = orderedLabs.find((lab) => landmarkDrills.some((d) => d.labId === lab.id));
for (const query of [
  '',
  'practice=',
  'practice=nope',
  'practice=step&step=',
  'practice=step&step=0',
  'practice=step&step=-1',
  'practice=step&step=1.5',
  'practice=step&step=Infinity',
  'practice=step&step=999999',
  'practice=lab&landmark=0',
  'practice=block&landmark=-1',
  'practice=lab&landmark=1.5',
  'practice=lab&landmark=9007199254740992',
  'practice=step&step=1&landmark=999',
  'practice=step&quiz=1',
]) {
  assert.equal(
    linkedPractice(sample, new URLSearchParams(query), false),
    null,
    `${sample.id}: invalid ${query}`,
  );
}
for (const scope of ['lab', 'block']) {
  const first = practiceItems(sample, scope, false)[0];
  assert.equal(linkedPractice(sample, new URLSearchParams(`practice=${scope}`), false)?.item, first);
}
for (const lab of orderedLabs.filter((x) => x.sex === 'female')) {
  for (const scope of ['step', 'lab', 'block'])
    assert.equal(
      linkedPractice(lab, new URLSearchParams(`practice=${scope}`), true),
      null,
      `${lab.id}: male-only link`,
    );
}
console.log(
  `Verified ${landmarkDrills.length} drills, ${roundPositions} round positions and ${linkChecks} share-link recoveries across both tracks; ${duplicateLabels} duplicate dropdown label groups reviewed.`,
);
