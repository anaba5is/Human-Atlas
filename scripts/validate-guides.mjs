import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { guideFor, guideIds, guideNotes, guides, isGuide, withGuides } from '../app/guides.ts';
import { prepareAtlas, nativeCatalog, searchAtlas } from '../app/discovery.ts';
import { provenanceOf } from '../app/anatomy.ts';
import { initial, visibleIds } from '../app/studio.ts';
import { resolveGroup } from '../app/dissection.ts';
const read = (name) => readFileSync(new URL('../public/models/' + basename(name), import.meta.url));
const male = prepareAtlas(JSON.parse(read('atlas.json')));
const female = prepareAtlas(JSON.parse(read('atlas-female.json')));
assert.equal(withGuides(female), female);
const atlas = withGuides(male);
assert.equal(withGuides(atlas), atlas);
assert.equal(guides.length, 10);
assert.equal(guideIds.length, 21);
assert.ok(!male.parts.some((p) => isGuide(p.id)));
assert.ok(!nativeCatalog(atlas).concepts.some((c) => isGuide(c.id)));
const normal = visibleIds(atlas, { ...initial('male'), hidden: guideIds });
assert.deepEqual(normal, visibleIds(male, initial('male')));
const ids = new Set(atlas.parts.map((p) => p.id));
assert.equal(ids.size, atlas.parts.length);
const files = atlas.chunks.map((chunk, i) => {
  if (i < male.chunks.length) return;
  const buf = read(chunk.url),
    gz = read(chunk.gzip);
  assert.equal(buf.length, chunk.bytes);
  assert.equal(gz.length, chunk.gzipBytes);
  assert.ok(gunzipSync(gz).equals(buf));
  return buf;
});
for (const g of guides) {
  assert.ok(
    g.elements.every((id) => ids.has(id)),
    g.title,
  );
  assert.ok(g.elements.some((id) => !isGuide(id)));
  assert.equal(guideFor(searchAtlas(atlas, g.title)[0])?.id, g.id, g.title);
  assert.ok(g.target.elements.every(isGuide));
}
assert.deepEqual(new Set(guides.flatMap((g) => g.target.elements)), new Set(guideIds));
for (const p of atlas.parts.filter((p) => isGuide(p.id))) {
  assert.equal(provenanceOf('male', p.id), 'approximate');
  assert.equal(p.fittedSource, 'Illustrative');
  assert.equal(new URL(guideNotes[p.id].url).protocol, 'https:');
  assert.equal(resolveGroup(atlas, p.id, 'organ').concept.id, p.id);
  const f = files[p.chunk];
  const xyz = new Float32Array(f.buffer, f.byteOffset + p.positions, 3 * p.vertexCount);
  const faces = new Uint32Array(f.buffer, f.byteOffset + p.indices, p.indexCount);
  assert.ok(
    xyz.every(
      (x, i) => Number.isFinite(x) && x >= p.bounds[0][i % 3] - 1e-6 && x <= p.bounds[1][i % 3] + 1e-6,
    ),
  );
  assert.ok(faces.every((i) => i < p.vertexCount));
  assert.ok(faces.length > 0 && faces.length % 3 === 0);
  const edges = new Map();
  for (let j = 0; j < faces.length; j++) {
    const a = faces[j],
      b = faces[j % 3 === 2 ? j - 2 : j + 1];
    assert.notEqual(a, b);
    const k = Math.min(a, b) * p.vertexCount + Math.max(a, b);
    const [count, dir] = edges.get(k) ?? [0, 0];
    edges.set(k, [count + 1, dir + (a < b ? 1 : -1)]);
  }
  for (const [count, dir] of edges.values()) assert.ok(count === 2 && dir === 0, p.id);
}
console.log(
  'Verified 10 illustrative topics, 21 closed guides, contextual landmarks, search, and source separation.',
);
