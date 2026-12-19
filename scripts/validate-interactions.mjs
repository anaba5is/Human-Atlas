import { gzipSync } from "node:zlib";
import { loadModelChunk } from "../app/model-download.ts";
import { HD_CAPACITY } from "../app/scene-math.ts";
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  CELL,
  createExplosionLayout,
  inventoryAt,
  inventoryOrder,
  separation,
} from '../app/explosion-layout.ts';
import { PointerTap } from '../app/pointer-tap.ts';
import { atlasTools } from '../app/agent-tools.ts';

for (const file of ['atlas.json', 'atlas-female.json']) {
  const atlas = JSON.parse(await readFile(new URL(`../public/models/${file}`, import.meta.url)));
  const groups = [
    atlas.parts,
    ...[...new Set(atlas.parts.map((p) => p.system))].map((system) =>
      atlas.parts.filter((p) => p.system === system),
    ),
  ];
  for (const group of groups)
    for (const aspect of [0.46, 1, 1.7]) {
      const layout = createExplosionLayout(group, aspect),
        cells = [...layout.cells.values()];
      assert.equal(cells.length, group.length);
      assert.deepEqual(
        layout.order,
        inventoryOrder(group.toReversed()),
        'Inventory order must not depend on mesh loading order',
      );
      for (const p of group) {
        const tile = layout.cells.get(p.id);
        assert(tile && Number.isFinite(tile.scale) && tile.scale > 0);
        assert.equal(inventoryAt(layout, tile.x, tile.y)?.id, p.id);
        assert.equal(inventoryAt(layout, tile.x - 0.45 * CELL, tile.y - 0.45 * CELL)?.id, p.id);
        const [lo, hi] = p.bounds;
        const dims = lo.map((n, i) => (hi[i] - n) * tile.scale);
        assert(Math.max(dims[0], dims[1]) <= CELL * 0.64, 'Mesh overlaps edge or caption');
        assert(Math.max(dims[0], dims[1], dims[2] / 2) >= CELL * 0.62, 'Microscopic inventory item');
      }
      assert.equal(inventoryAt(layout, -layout.width / 2 - 0.01, 0), undefined);
      assert.equal(inventoryAt(layout, 0, layout.height / 2 + 0.01), undefined);
      for (let i = 0; i < cells.length; i++) {
        const a = cells[i];
        assert.ok(Math.abs(a.x) + a.width / 2 <= layout.width / 2 + 1e-8);
        assert.ok(Math.abs(a.y) + a.height / 2 <= layout.height / 2 + 1e-8);
        for (let j = i + 1; j < cells.length; j++) {
          const b = cells[j];
          assert.ok(
            Math.abs(a.x - b.x) >= (a.width + b.width) / 2 - 1e-8 ||
              Math.abs(a.y - b.y) >= (a.height + b.height) / 2 - 1e-8,
            'Exploded pieces overlap',
          );
        }
      }
    }
  const shifts = separation(atlas.parts);
  // Anatomical systems move as intact rigid groups. Supplemental bones and
  // muscles must travel with the tissue they complete.
  const family = (p) =>
    p.system === 'borrowed' ? 'skeletal' : p.system === 'donor-muscle' ? 'muscular' : p.system;
  const reference = new Map();
  const grouped = separation(atlas.parts, 'system');
  for (const [i, p] of atlas.parts.entries()) {
    const group = family(p);
    assert(grouped[i].every(Number.isFinite));
    if (!reference.has(group)) reference.set(group, grouped[i]);
    assert.deepEqual(grouped[i], reference.get(group), group + ' scattered during a system spread');
  }
  assert.deepEqual(reference.get('skeletal'), [0, 0, 0]);
  assert.equal(new Set([...reference.values()].map((v) => v.join(','))).size, reference.size);
  const fixed = atlas.parts
    .filter((p) => p.system === 'cardiac')
    .slice(0, 2)
    .map((p) => p.id);
  assert.equal(fixed.length, 2);
  for (const mode of ['system', 'part']) {
    const held = separation(atlas.parts, mode, fixed);
    assert(
      held.some((v) => Math.hypot(...v) > 0.01),
      'Nothing opened around the reference',
    );
    for (const [i, p] of atlas.parts.entries()) {
      if (fixed.includes(p.id) || (mode === 'system' && p.system === 'cardiac')) {
        assert.deepEqual(held[i], [0, 0, 0], 'Anchor moved: ' + p.id);
      }
    }
  }
  for (const group of groups.slice(1)) {
    assert.deepEqual(separation(group, 'system'), separation(group, 'part'), 'Single-system fallback failed');
  }
  // Filtering a region must not move the origin to a whole-body coordinate.
  const local = atlas.parts.filter((p) => p.system === 'cardiac');
  const moved = local.map((p) => ({ ...p, bounds: p.bounds.map((c) => c.map((v) => v + 10)) }));
  const localOffsets = separation(local, 'part', fixed);
  for (const [i, v] of separation(moved, 'part', fixed).entries()) {
    assert(
      v.every((n, a) => Math.abs(n - localOffsets[i][a]) < 1e-10),
      'Spread depends on world origin',
    );
  }
  for (const axis of [0, 1, 2]) {
    // Exploding cannot swap anatomical sides or reverse neighboring levels.
    const sorted = atlas.parts
      .map((p, i) => [(p.bounds[0][axis] + p.bounds[1][axis]) / 2, shifts[i][axis]])
      .sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < sorted.length; i++) assert(sorted[i][1] >= sorted[i - 1][1] - 1e-9);
  }
  for (const [width, height] of [
    [1110, 640],
    [632, 670],
    [332, 523],
  ]) {
    const layout = createExplosionLayout(atlas.parts, width / height, width);
    assert(width / layout.columns >= 100 && width / layout.columns < 134);
    assert.equal(layout.rows, Math.ceil(atlas.parts.length / layout.columns));
    assert.equal(layout.cells.size, atlas.parts.length);
  }
  let selected = null;
  const [find, inspect] = atlasTools(atlas, (c) => {
    selected = c;
  });
  const results = find.execute({ query: 'femur' });
  assert.equal(find.execute({ query: 'IVC' })[0].name, 'Inferior vena cava');
  assert.equal(find.execute({ query: 'breastbone' })[0].name, 'Sternum');
  assert.ok(results.length > 0);
  inspect.execute({ id: results[0].id });
  const previous = selected;
  assert.throws(() => inspect.execute({ id: 'nonexistent-structure' }));
  assert.equal(selected, previous);
  assert.throws(() => find.execute({ query: ' ' }));
  console.log(`${file}: packing at desktop/mobile aspect ratios and search/inspection contracts passed.`);
}
const tap = new PointerTap();
tap.down(1, 10, 10, 5);
assert.equal(tap.up(1, 12, 11), true);
tap.down(1, 10, 10, 5);
tap.move(1, 40, 10);
assert.equal(tap.up(1, 10, 10), false);
tap.down(1, 10, 10, 12);
tap.down(2, 20, 20, 12);
assert.equal(tap.up(2, 20, 20), false);
assert.equal(tap.up(1, 10, 10), false);
tap.down(1, 10, 10, 5);
tap.cancel(1);
assert.equal(tap.up(1, 10, 10), false);
tap.down(1, 10, 10, 5);
assert.equal(tap.up(1, 10, 10), true);
assert.equal(createExplosionLayout([]).cells.size, 0);
console.log('Tap, drag, multitouch, cancellation, and empty-view checks passed.');

// Cover an unavailable compressed variant, stale service-worker/HTTP cache,
// and a reference switch while a response is already being decoded.
const payload = Uint8Array.of(42, 84, 126, 168);
const chunk = { bytes: payload.length, url: '/models/example.bin', gzip: '/models/example.bin.gz' };
for (const [caseIndex, first] of [
  () => new Response(gzipSync(payload)),
  () => new Response(payload, { headers: { 'Content-Encoding': 'gzip' } }),
  () => new Response(null, { status: 404 }),
  () => new Response(Uint8Array.of(0x1f, 0x8b, 0)),
  () => new Response(payload.slice(0, 2)),
  () => { throw new TypeError('Network unavailable'); },
].entries()) {
  const calls = [];
  const stop = new AbortController();
  const result = await loadModelChunk(chunk, stop.signal, (path, init) => {
    calls.push(path);
    assert.equal(init.signal, stop.signal);
    if (calls.length === 1) return first();
    assert.equal(init.cache, 'reload');
    return new Response(payload);
  });
  assert.deepEqual(new Uint8Array(result), payload);
  assert.equal(calls[0], 'models/example.bin.gz');
  assert.deepEqual(calls, caseIndex < 2 ? ['models/example.bin.gz'] : ['models/example.bin.gz', 'models/example.bin']);
}
const switchAtlas = new AbortController();
let calls = 0;
await assert.rejects(loadModelChunk(chunk, switchAtlas.signal, () => {
  calls++;
  switchAtlas.abort();
  return new Response(payload);
}), { name: 'AbortError' });
assert.equal(calls, 1, 'An obsolete reference must never retry its raw chunk');
await assert.rejects(loadModelChunk(chunk, new AbortController().signal, () => new Response(payload.slice(0, 2))), /incomplete/);
const hd = JSON.parse(await readFile(new URL('../public/models/hd/index.json', import.meta.url)));
assert.ok(Object.keys(hd).length <= HD_CAPACITY, 'All advertised HD upgrades must fit in one session');
console.log('Compressed and raw model fallback, canceled handoff and HD capacity checks passed.');
