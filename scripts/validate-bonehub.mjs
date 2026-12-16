// Runs offline against the shipped independent reference. An optional argument
// designates a folder of source STLs for rechecking all 143 Git blob IDs.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import files from './build-bonehub-source.json' with { type: 'json' };
import { digest, directory, revision } from './build-bonehub-source.mjs';

const root = new URL('../public/', import.meta.url);
const atlas = JSON.parse(readFileSync(new URL('models/bonehub.json', root), 'utf8'));
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
assert.equal(atlas.version, 'Visible Human Female · BoneHub');
assert.equal(atlas.sex, 'female');
assert.equal(atlas.source, 'https://doi.org/10.57967/hf/10464');
assert.equal(atlas.license, 'https://creativecommons.org/licenses/by/4.0/');
assert.equal(atlas.sourceRevision, revision);
assert.equal(atlas.sourceFolder, directory);
assert.equal(files.length, 143);
assert.equal(
  sha256(JSON.stringify(files)),
  '38cb64d612016e6561710e83df1b671dae0256ca7266da1a0098978eed0a9406',
  'Pinned female source list changed',
);
const source = process.argv[2];
const fromSource = new Map(
  files.map(([path, hash]) => {
    const [folder, filename] = path.split('/');
    assert.match(filename, /^[A-Z0-9_]+\.stl$/);
    assert.match(hash, /^[\da-f]{40}$/);
    if (source) assert.equal(digest(readFileSync(join(source, filename))), hash, filename);
    return ['BH:' + filename.slice(0, -4), folder];
  }),
);
assert.equal(fromSource.size, 143);
assert.equal(atlas.parts.length, 143);
assert.equal(atlas.concepts.length, 170);
assert.equal(atlas.sourceTriangles, 364682);
assert.equal(atlas.triangles, 364640);
const parts = new Map(atlas.parts.map((p) => [p.id, p]));
const groups = new Map(atlas.concepts.map((c) => [c.id, c.elements]));
assert.deepEqual(new Set(parts.keys()), new Set(fromSource.keys()));
assert.equal(atlas.concepts.length, groups.size);
assert.equal(new Set(atlas.concepts.map((c) => c.name)).size, groups.size);
const hashes = [
  '614905d7564d97270932aa76315d5809faebee1250758a8d632f2456fe432922',
  '215920e33f6ddd8feba77cdebd21077093dc7db91c1dc4e6e7322dc343b74764',
  '6a7ac49c6f5e253a92f3bb5dd59a013657e87d28f715ab5906c64bf0cffabd83',
  '5f56f2d3b1f702973d25da14fd90b6429a94321951aa21dddc8f546f62bb682c',
];
assert.equal(atlas.chunks.length, hashes.length);
const buffers = atlas.chunks.map((chunk, i) => {
  assert.equal(chunk.url, 'models/bonehub-' + i + '.bin');
  assert.equal(chunk.gzip, chunk.url + '.gz');
  const b = readFileSync(new URL(chunk.url, root));
  const compressed = readFileSync(new URL(chunk.gzip, root));
  assert.equal(b.length, chunk.bytes);
  assert.equal(compressed.length, chunk.gzipBytes);
  assert.equal(sha256(b), chunk.sha256);
  assert.equal(chunk.sha256, hashes[i], 'Unexpected raw bone geometry');
  assert.equal(sha256(compressed), chunk.gzipSha256);
  assert.ok(gunzipSync(compressed).equals(b), 'Compressed and uncompressed versions differ');
  return b;
});
let triangles = 0,
  vertices = 0;
const ends = buffers.map(() => 0);
for (const p of parts.values()) {
  assert.equal(p.system, 'skeletal');
  assert.equal(p.conceptId, p.id);
  assert.deepEqual(groups.get(p.id), [p.id]);
  assert.ok(p.name && p.vertexCount >= 3 && p.indexCount > 0 && p.indexCount % 3 === 0);
  const b = buffers[p.chunk];
  assert.ok(b && Number.isInteger(p.chunk));
  assert.equal(p.positions, ends[p.chunk]);
  assert.equal(p.normals, p.positions + 12 * p.vertexCount);
  assert.equal(p.indices, Math.ceil((p.normals + 6 * p.vertexCount) / 4) * 4);
  ends[p.chunk] = p.indices + 4 * p.indexCount;
  assert.ok(ends[p.chunk] <= b.length);
  const positions = new Float32Array(b.buffer, b.byteOffset + p.positions, p.vertexCount * 3);
  const normals = new Int16Array(b.buffer, b.byteOffset + p.normals, p.vertexCount * 3);
  const ids = new Uint32Array(b.buffer, b.byteOffset + p.indices, p.indexCount);
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i++) {
    const k = i % 3,
      v = positions[i];
    assert.ok(Number.isFinite(v), p.id + ' nonfinite coordinate');
    lo[k] = Math.min(lo[k], v);
    hi[k] = Math.max(hi[k], v);
    if (k === 0)
      assert.ok(
        Math.abs(Math.hypot(normals[i], normals[i + 1], normals[i + 2]) - 32767) < 1,
        p.id + ' invalid unit normal',
      );
  }
  assert.deepEqual(p.bounds, [lo, hi], p.id + ' bounds drift');
  assert.ok(
    lo[1] >= 0 && hi[1] < 1.72 && lo[0] > -0.3 && hi[0] < 0.3 && lo[2] > -0.2 && hi[2] < 0.2,
    p.id + ' units or translation drift',
  );
  for (const id of ids) assert.ok(id < p.vertexCount);
  assert.equal(new Set(ids).size, p.vertexCount);
  vertices += p.vertexCount;
  triangles += p.indexCount / 3;
}
assert.deepEqual(
  ends,
  buffers.map((b) => b.length),
);
assert.equal(triangles, atlas.triangles);
assert.equal(vertices, 182463);
for (const c of atlas.concepts) {
  assert.ok(c.name.trim() && c.elements.length);
  assert.equal(c.elements.length, new Set(c.elements).size);
  assert.ok(c.elements.every((id) => parts.has(id)));
  if (parts.has(c.id)) assert.equal(c.name, parts.get(c.id).name);
}

const id = (stem) => 'BH:' + stem;
const center = (stem, k) => parts.get(id(stem)).bounds.reduce((v, xyz) => v + xyz[k] / 2, 0);
const group = (stem, expected) => {
  assert.deepEqual(new Set(groups.get(id(stem))), new Set(expected), stem + ' membership drift');
};
const folders = (...labels) => [...fromSource.keys()].filter((k) => labels.includes(fromSource.get(k)));
const sequence = (prefix, n, suffix = '') =>
  Array.from({ length: n }, (_, i) => id(prefix + (i + 1) + suffix));
const lower = (series) => {
  for (let i = 1; i < series.length; i++)
    assert.ok(
      center(series[i - 1].slice(3), 1) > center(series[i].slice(3), 1),
      series[i] + ' numbering drift',
    );
};
const vertebrae = [];
for (const [prefix, n] of [
  ['C', 7],
  ['T', 12],
  ['L', 6],
]) {
  const series = sequence('VERTEBRA_' + prefix, n);
  group('SPINE_' + prefix, series);
  vertebrae.push(...series);
}
lower(vertebrae);
group('SPINE', [...vertebrae, id('SACRUM')]);
group('SKULL', folders('SKULL'));
group('PELVIS', [id('HIP_LEFT'), id('HIP_RIGHT'), id('SACRUM')]);
group('THORAX', [...folders('THORAX'), ...sequence('VERTEBRA_T', 12)]);
group('RIB_CAGE', folders('THORAX'));
group('RIBS', [...sequence('RIB_', 12, '_LEFT'), ...sequence('RIB_', 12, '_RIGHT')]);
const axial = folders('SKULL', 'SPINAL_COLUMN', 'THORAX');
group('AXIAL', axial);
group(
  'APPENDICULAR',
  [...parts.keys()].filter((k) => !axial.includes(k)),
);
assert.ok(center('STERNUM', 2) > center('VERTEBRA_T5', 2));
assert.ok(center('SKULL_CRANIAL_MAXILLA', 1) > center('SKULL_MANDIBLE', 1));

let pairs = 0;
for (const key of parts.keys()) {
  if (!key.endsWith('_LEFT')) continue;
  const left = key.slice(3),
    right = left.replace(/_LEFT$/, '_RIGHT');
  assert.ok(center(left, 0) > 0 && center(right, 0) < 0, key + ' laterality reversed');
  pairs++;
}
assert.equal(pairs, 57);
for (const side of ['LEFT', 'RIGHT']) {
  const suffix = '_' + side;
  const labeled = (stems) => stems.map((k) => id(k + suffix));
  lower(sequence('RIB_', 12, suffix));
  const carpals = labeled([
    'CAPITATE',
    'HAMATE',
    'LUNATE',
    'PISIFORM',
    'SCAPHOID',
    'TRAPEZIUM',
    'TRAPEZOID',
    'TRIQUETRUM',
  ]);
  const tarsals = labeled([
    'TALUS',
    'CALCANEUS',
    'CUBOID',
    'NAVICULAR',
    'MEDIAL_CUNEIFORM',
    'INTERMEDIATE_CUNEIFORM',
    'LATERAL_CUNEIFORM',
  ]);
  group('CARPALS' + suffix, carpals);
  group('TARSALS' + suffix, tarsals);
  group('HAND' + suffix, [
    ...carpals,
    ...sequence('METACARPAL_', 5, suffix),
    ...sequence('PHALANGE_HAND_', 5, suffix),
  ]);
  group('FOOT' + suffix, [
    ...tarsals,
    ...sequence('METATARSAL_', 5, suffix),
    ...sequence('PHALANGE_FOOT_', 5, suffix),
  ]);
  group('FOREARM' + suffix, labeled(['RADIUS', 'ULNA']));
  group('SHOULDER' + suffix, labeled(['SCAPULA', 'CLAVICLE']));
  group('UPPER_LIMB' + suffix, folders('UPPER_EXTREMITY' + suffix, 'HAND' + suffix));
  group('LOWER_LIMB' + suffix, folders('LOWER_EXTREMITY' + suffix, 'FOOT' + suffix));
  for (const prefix of ['METACARPAL_', 'METATARSAL_', 'PHALANGE_HAND_', 'PHALANGE_FOOT_']) {
    const digits = sequence(prefix, 5, suffix).map((k) => Math.abs(center(k.slice(3), 0)));
    for (let j = 1; j < digits.length; j++)
      assert.ok(digits[j] > digits[j - 1], prefix + side + ' digit order drift in source pose');
  }
  assert.match(parts.get(id('PHALANGE_HAND_1' + suffix)).name, /thumb/);
  assert.match(parts.get(id('PHALANGE_FOOT_1' + suffix)).name, /great toe/);
  assert.ok(center('PATELLA' + suffix, 2) > center('FEMUR' + suffix, 2));
  assert.ok(Math.abs(center('FIBULA' + suffix, 0)) > Math.abs(center('TIBIA' + suffix, 0)));
}
console.log(
  'BoneHub female: 143 source meshes, ' +
    pairs +
    ' side pairs, ' +
    groups.size +
    ' concepts, ' +
    triangles +
    ' triangles. All checksums, buffers, orientation, numbering, groups and bounds passed.',
);
