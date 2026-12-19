import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathwaysFor, routeIds } from '../app/pathways-data.ts';
import { prepareAtlas, nativeCatalog } from '../app/discovery.ts';
import { assembleMaleJoints } from '../app/male-joints.ts';
import { assembleThorax } from '../app/thorax-fit.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves } from '../app/male-thorax-nerves.ts';

const read = (filename) => JSON.parse(readFileSync(new URL('../public/models/' + filename, import.meta.url)));
const male = prepareAtlas(assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(assembleThorax(read('atlas.json'))))));
const female = prepareAtlas(read('atlas-female.json'));
const concept = (...elements) => ({ id: elements[0], elements, name: 'test' });

function check(atlas) {
  const paths = new Set(),
    pairs = new Set();
  const byId = new Map(atlas.parts.map((p) => [p.id, p]));
  for (const p of atlas.parts) {
    for (const route of pathwaysFor(atlas, concept(p.id))) {
      const ids = routeIds(route);
      assert(ids.includes(p.id));
      assert(ids.every((id) => byId.has(id) && !id.startsWith('GUIDE:')));
      assert(route.stages.every((s) => s.ids.length && s.name && s.text));
      if (route.kind === 'Compare') {
        const [a, b] = ids.map((id) => byId.get(id));
        assert.match(a.name, /\bleft\b/i);
        assert.match(b.name, /\bright\b/i);
        assert.equal(a.system, b.system);
        assert.equal(a.name.toLowerCase().replace(/\bleft\b/, 'right'), b.name.toLowerCase());
        pairs.add(ids.join(','));
      } else {
        paths.add(route);
        assert.equal(atlas.sex, 'male');
        assert.ok(route.source.endsWith('/'));
        if (route.name.includes(' · ')) {
          const side = route.name.startsWith('Right') ? /\bright\b/i : /\bleft\b/i;
          for (const id of ids) assert.match(byId.get(id).name, side, route.name);
        }
        if (route.kind === 'Nerve') {
          assert(route.lesion.question.endsWith('?') && route.lesion.result.length > 40);
          assert(route.lesion.ids.every((id) => ids.includes(id) && byId.get(id).system === 'muscular'));
        }
        if (route.kind === 'Attachments') {
          const [origin, muscle, insertion] = route.stages;
          assert(
            [...origin.ids, ...insertion.ids].every(
              (id) => byId.get(id).system === 'skeletal' || /^FJ1405M?$/.test(id),
            ),
          );
          assert(muscle.ids.every((id) => byId.get(id).system === 'muscular'));
        }
      }
    }
  }
  return { paths: [...paths], pairs: pairs.size };
}

const { paths, pairs } = check(male);
for (const [kind, count] of [
  ['Nerve', 20],
  ['Flow', 12],
  ['Attachments', 18],
])
  assert.equal(paths.filter((r) => r.kind === kind).length, count);
assert.ok(pairs >= 600);
const left = pathwaysFor(male, concept('FJ1467M', 'FJ1468M', 'FJ1513M'));
assert.deepEqual(left.find((r) => r.kind === 'Compare').stages[1].ids, ['FJ1467', 'FJ1468', 'FJ1513']);
const artery = paths.find((r) => r.name === 'Right · Radial artery');
assert.deepEqual(routeIds(artery), ['FJ3579', 'FJ2268', 'FJ2271', 'FJ2294']);
const native = check(nativeCatalog(male));
assert(!native.paths.some((r) => r.kind === 'Nerve'));
const second = check(female);
assert(!second.paths.length);
assert.ok(second.pairs > 0);
assert.deepEqual(pathwaysFor(male, concept('unavailable')), []);
console.log(
  'Verified',
  paths.length,
  'routes and',
  pairs,
  'male and',
  second.pairs,
  'female bilateral pairs. Native filtering and lesion targets passed.',
);
