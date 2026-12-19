import { medicalCard } from '../app/medical-notes.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prepareAtlas, searchAtlas } from '../app/discovery.ts';
import { withGuides } from '../app/guides.ts';
import { findNeighbors, neighborPartId, registerNeighborSurface } from '../app/neighbors.ts';

// Synthetic millimetre boxes make the direction and lower bound unambiguous.
function part(id, x, y, z, name = id) {
  return {
    id,
    conceptId: id,
    name,
    system: 'nervous',
    bounds: [-1, 1].map((side) => [x, y, z].map((value) => (value + side) / 1000)),
  };
}
const concept = (p) => ({ id: p.id, name: p.name, elements: [p.id] });
for (const side of [-1, 1]) {
  const target = part('origin', 8 * side, 0, 0);
  const parts = [
    target,
    part('Anterior', 8 * side, 0, 10),
    part('Posterior', 8 * side, 0, -10),
    part('Superior', 8 * side, 10, 0),
    part('Inferior', 8 * side, -10, 0),
    part('Medial', 4 * side, 0, 0),
    part('Lateral', 12 * side, 0, 0),
  ];
  const atlas = { parts, concepts: parts.map(concept) };
  const rows = findNeighbors(atlas, concept(target));
  assert.equal(rows.length, 6);
  for (const row of rows) {
    assert.equal(row.direction, row.concept.name);
    assert.equal(row.relation, undefined);
    assert.equal(row.distanceMm, ['Medial', 'Lateral'].includes(row.direction) ? 2 : 8);
  }
  assert.deepEqual(findNeighbors(atlas, concept(target), new Set()), []);
  assert.deepEqual(findNeighbors(atlas, concept(target), new Set([target.id])), []);
  assert.equal(neighborPartId(atlas, rows[0], new Set()), undefined);
}

// Oblique relations trigger when the secondary axis is >= 55% of primary and >= 4 mm,
// while preserving the 6-way primary direction bucket.
for (const side of [-1, 1]) {
  const target = part('origin', 20 * side, 0, 0);
  const obliqueParts = [
    target,
    part('al', 27 * side, 0, 10, 'Anterolateral'),
    part('pm', 13 * side, 0, -10, 'Posteromedial'),
    part('sl', 27 * side, 10, 0, 'Superolateral'),
    part('im', 13 * side, -10, 0, 'Inferomedial'),
    part('belowRatio', 30 * side, 0, 4, 'BelowRatio'),
    part('belowMm', 15 * side, 0, 3.5, 'BelowMm'),
  ];
  const obliqueAtlas = { parts: obliqueParts, concepts: obliqueParts.map(concept) };
  const byId = new Map(
    findNeighbors(obliqueAtlas, concept(target), undefined, 6).map((n) => [n.concept.id, n]),
  );
  assert.equal(byId.get('al')?.direction, 'Anterior');
  assert.equal(byId.get('al')?.relation, 'Anterolateral');
  assert.equal(byId.get('pm')?.direction, 'Posterior');
  assert.equal(byId.get('pm')?.relation, 'Posteromedial');
  assert.equal(byId.get('sl')?.direction, 'Superior');
  assert.equal(byId.get('sl')?.relation, 'Superolateral');
  assert.equal(byId.get('im')?.direction, 'Inferior');
  assert.equal(byId.get('im')?.relation, 'Inferomedial');
  assert.equal(byId.get('belowRatio')?.direction, 'Lateral');
  assert.equal(byId.get('belowRatio')?.relation, undefined);
  assert.equal(byId.get('belowMm')?.direction, 'Medial');
  assert.equal(byId.get('belowMm')?.relation, undefined);
}

const origin = part('origin', 0, 0, 0);
const a = part('a', -90, 10, 0);
const b = part('b', 90, 10, 0);
const target = concept(origin);
const grouped = { id: 'group', name: 'Nerve bundle', elements: ['a', 'b'] };
const wide = { parts: [origin, a, b], concepts: [target, grouped] };
// Union bounding boxes bridge the empty space between these two components.
assert.deepEqual(findNeighbors(wide, target), []);
assert.deepEqual(findNeighbors(wide, grouped), []);
const near = part('a', 0, 10, 0, 'Branch of bundle');
const atlas = { parts: [origin, near, b, part('GUIDE:demo', 0, 0, 5)], concepts: [target, grouped] };
const neighbor = findNeighbors(atlas, target).find((n) => n.concept.id === 'group');
assert.ok(neighbor);
assert.equal(neighbor.distanceMm, 8);
assert.equal(neighbor.direction, 'Superior');
assert.equal(neighborPartId(atlas, neighbor), 'a');
assert.equal(neighborPartId(atlas, neighbor, new Set()), undefined);
assert.deepEqual(findNeighbors(atlas, target, new Set(['origin', 'b'])), []);
assert.deepEqual(
  findNeighbors(atlas, target, new Set(['origin', 'a'])).map((n) => n.concept.id),
  ['a'],
);

// Laterality in a name alone must not exclude midline-adjacent heart chambers.
const chambers = [part('left', 10, 0, 0, 'Left atrium'), part('right', -15, 0, 0, 'Right atrium')];
assert.equal(findNeighbors({ parts: chambers, concepts: [] }, concept(chambers[0])).length, 1);

const male = withGuides(
  prepareAtlas(JSON.parse(readFileSync(new URL('../public/models/atlas.json', import.meta.url)))),
);
for (const query of [
  'right index finger',
  'left hand',
  'left abducens nerve',
  'heart',
  'trachea',
  'left eye',
]) {
  const selected = searchAtlas(male, query)[0];
  const rows = findNeighbors(male, selected);
  assert.ok(rows.length > 0 && rows.length <= 6, query);
  for (const row of rows) {
    assert.ok(row.distanceMm <= 35, query);
    assert.ok(
      row.concept.elements.every((id) => !id.startsWith('GUIDE:') && !selected.elements.includes(id)),
    );
    assert.ok(row.concept.elements.includes(neighborPartId(male, row)));
    if (/left abducens|left eye/.test(query)) assert.doesNotMatch(row.concept.name, /\bright\b/i);
  }
}

// Deduplication must happen after visibility, including near-identical source labels.
const first = part('hidden', 0, 10, 0, 'Sensory branch');
const second = part('shown', 0, 14, 0, 'Sensory branch');
const duplicates = { parts: [origin, first, second], concepts: [concept(first), concept(second)] };
const filtered = findNeighbors(duplicates, target, new Set(['origin', 'shown']));
assert.deepEqual(
  filtered.map((n) => n.partId),
  ['shown'],
);
assert.deepEqual(findNeighbors(duplicates, target, new Set(['shown'])), []);
console.log('Neighbor directions, visibility, component bounds, guide exclusions and click targets passed.');

// Exercise the actual catalogue names used by the same inspector. Airway
// trees, lung tissue and successive portions of a duct have distinct cards.
for (const [pattern, key, wrong, minimum] of [
  [/tributary of .*hepatic biliary tree/i, 'intrahepatic biliary tree', 'common hepatic duct', 12],
  [/segmental bronchial tree$/i, 'segmental bronchial tree', 'bronchopulmonary segment', 92],
  [/lingular bronchial tree$/i, 'lingular bronchial tree', 'lingula', 6],
  [/^mesoappendix$/i, 'mesoappendix', 'mesentery', 1],
  [/^left hepatic duct$/i, 'left hepatic duct', 'common hepatic duct', 1],
  [/^right hepatic duct$/i, 'right hepatic duct', 'common hepatic duct', 1],
  [/^descending aorta$/i, 'descending aorta', 'descending thoracic aorta', 1],
  [/^abdominal aorta$/i, 'abdominal aorta', 'descending thoracic aorta', 1],
]) {
  const card = medicalCard(key);
  assert.ok(card?.reading?.url.startsWith('https://www.ncbi.nlm.nih.gov/books/NBK'));
  assert.notEqual(card, medicalCard(wrong));
  const parts = male.parts.filter((p) => pattern.test(p.name));
  assert.ok(parts.length >= minimum, key);
  for (const p of parts) assert.equal(medicalCard(p.name), card, p.name);
}
assert.equal(medicalCard('Left lingula inferior bronchopulmonary segment'), medicalCard('lingula'));
assert.equal(medicalCard('Right medial bronchopulmonary segment'), medicalCard('bronchopulmonary segment'));
console.log('Biliary, bronchial, mesoappendix and aortic inspector card checks passed.');

// Two diagonal strips can be close in bounding boxes while the facing
// vertices are far apart. Sampling should reverse the ranking.
const strip = {
  ...part('strip', 0, 0, 0),
  bounds: [
    [-0.02, -0.02, 0],
    [0.02, 0.02, 0],
  ],
};
const corner = part('corner', 20, -20, 3);
const central = part('central', 0, 0, 11);
const eye = { parts: [strip, corner, central], concepts: [] };
const selection = concept(strip);
const firstRow = () => findNeighbors(eye, selection, undefined, 1)[0];
assert.equal(firstRow().partId, 'corner');
const xyz = new Float32Array([-0.02, -0.02, 0, 0, 0, 0, 0.02, 0.02, 0]);
registerNeighborSurface(strip, xyz);
xyz.fill(2);
registerNeighborSurface(corner, new Float32Array([0.02, -0.02, 0.003]));
assert.ok(!firstRow().sampled);
registerNeighborSurface(central, new Float32Array([0, 0, 0.011]));
assert.ok(firstRow().sampled);
assert.equal(firstRow().partId, 'central');
assert.equal(firstRow().distanceMm, 11);
const local = findNeighbors(eye, selection, new Set(['strip', 'corner']))[0];
assert.equal(local.distanceMm, 28.4);
assert.equal(local.relation, 'Inferolateral');
registerNeighborSurface(central, new Float32Array([NaN, 0, 0]));
assert.ok(!firstRow().sampled);

// Exercise the reference-pose coordinates from the same buffers as scene.tsx.
const chunks = new Map();
for (const p of male.parts) {
  if (p.id.startsWith('GUIDE:')) continue;
  if (!chunks.has(p.chunk)) {
    const file = male.chunks[p.chunk].url.split('/').pop();
    chunks.set(p.chunk, readFileSync(new URL('../public/models/' + file, import.meta.url)));
  }
  const b = chunks.get(p.chunk);
  registerNeighborSurface(p, new Float32Array(b.buffer, b.byteOffset + p.positions, p.vertexCount * 3));
}
for (const query of ['trachea', 'left eye', 'heart', 'right index finger']) {
  const selected = searchAtlas(male, query)[0];
  const result = findNeighbors(male, selected);
  assert.ok(result.length && result.every((r) => r.sampled && r.distanceMm <= 35), query);
  assert.deepEqual(findNeighbors(male, selected), result);
}
console.log('Sample-based neighbor ranking, oblique directions, fallback and real geometry passed.');
