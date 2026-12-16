// Build the standalone Visible Human Female osteology atlas. See
// https://bonehub.github.io/Educational-Atlas/ for the CC BY 4.0 source.
// 1. node scripts/build-bonehub-source.mjs /path/to/empty-scratch-folder
// 2. node scripts/build-bonehub.mjs /path/to/empty-scratch-folder
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import files from './build-bonehub-source.json' with { type: 'json' };
import { digest, directory, revision } from './build-bonehub-source.mjs';

const output = new URL('../public/models/', import.meta.url);
const input = process.argv[2];
if (!input) throw Error('Specify the verified BoneHub mesh folder.');
const nameFor = (base) => {
  const word = base.toLowerCase().split('_');
  const side = ['left', 'right'].includes(word.at(-1)) ? word.pop() + ' ' : '';
  const key = word.join('_');
  const digits = ['', 'thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'];
  const toes = ['', 'great toe', 'second toe', 'third toe', 'fourth toe', 'little toe'];
  let name = key.replaceAll('_', ' ');
  if (key === 'skull_cranial_maxilla') name = 'cranium and maxilla';
  if (key === 'skull_mandible') name = 'mandible';
  if (key === 'sacrum') name = 'sacrum and coccyx';
  if (key === 'hip') name = 'hip bone';
  if (word[0] === 'vertebra') {
    const region = { c: 'cervical', t: 'thoracic', l: 'lumbar' }[word[1][0]];
    assert.ok(region);
    name = region + ' vertebra ' + word[1].slice(1);
  }
  if (word[0] === 'phalange') {
    const digit = (word[1] === 'foot' ? toes : digits)[Number(word[2])];
    assert.ok(digit);
    name = digit + ' phalanges';
  }
  const full = side + name;
  return full[0].toUpperCase() + full.slice(1);
};
const bounds = (positions) => {
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i++) {
    const v = positions[i],
      k = i % 3;
    assert.ok(Number.isFinite(v));
    if (v < lo[k]) lo[k] = v;
    if (v > hi[k]) hi[k] = v;
  }
  return [lo, hi];
};
const midpoint = (mesh, k) => (mesh.bounds[0][k] + mesh.bounds[1][k]) * 0.5;
const idOf = (key) => 'BH:' + key;
function readMesh([path, hash]) {
  const file = path.split('/').at(-1);
  const base = file.slice(0, -4);
  const b = readFileSync(join(input, file));
  assert.equal(digest(b), hash, 'Source revision mismatch: ' + file);
  const count = b.readUInt32LE(80);
  assert.equal(b.length, 84 + 50 * count, 'Expected binary STL: ' + file);
  const vertices = [],
    index = [],
    lookup = new Map();
  let signedVolume = 0;
  // BoneHub viewer.js states +X left, -Y anterior and +Z superior.
  // This proper rotation gives +X left, +Y superior and +Z anterior.
  function vertex(offset) {
    return [b.readFloatLE(offset), b.readFloatLE(offset + 8), -b.readFloatLE(offset + 4)];
  }
  function add(v) {
    const key = v.join(',');
    if (!lookup.has(key)) {
      lookup.set(key, vertices.length / 3);
      vertices.push(...v);
    }
    index.push(lookup.get(key));
  }
  for (let i = 84; i < b.length; i += 50) {
    const a = vertex(i + 12),
      q = vertex(i + 24),
      r = vertex(i + 36);
    const x = q[0] - a[0],
      y = q[1] - a[1],
      z = q[2] - a[2];
    const u = r[0] - a[0],
      v = r[1] - a[1],
      w = r[2] - a[2];
    const nx = y * w - z * v,
      ny = z * u - x * w,
      nz = x * v - y * u;
    if (nx * nx + ny * ny + nz * nz < 1e-20) continue;
    signedVolume += a[0] * nx + a[1] * ny + a[2] * nz;
    add(a);
    add(q);
    add(r);
  }
  assert.ok(signedVolume > 0 && index.length > 0, 'Check triangle orientation: ' + file);
  return { base, vertices, index, sourceTriangles: count, bounds: bounds(vertices) };
}
const meshes = files.map(readMesh);
assert.equal(meshes.length, 143);
const byKey = new Map(meshes.map((m) => [m.base, m]));
assert.equal(byKey.size, meshes.length);
const minY = Math.min(...meshes.map((m) => m.bounds[0][1]));
const maxY = Math.max(...meshes.map((m) => m.bounds[1][1]));
const minZ = Math.min(...meshes.map((m) => m.bounds[0][2]));
const maxZ = Math.max(...meshes.map((m) => m.bounds[1][2]));
const height = (maxY - minY) / 1000;
assert.ok(height > 1.65 && height < 1.8);
const hipL = byKey.get('HIP_LEFT'),
  hipR = byKey.get('HIP_RIGHT');
const centerX = (hipL.bounds[0][0] + hipR.bounds[1][0]) / 2;
const origin = [centerX, minY, (minZ + maxZ) / 2];
// Check both the acquisition coordinates and all 57 side-specific pairs.
let pairs = 0;
for (const m of meshes.filter((m) => m.base.endsWith('_LEFT'))) {
  const other = byKey.get(m.base.replace(/_LEFT$/, '_RIGHT'));
  assert.ok(other && midpoint(m, 0) > midpoint(other, 0), m.base + ' laterality mismatch');
  pairs++;
}
assert.ok(midpoint(byKey.get('STERNUM'), 2) > midpoint(byKey.get('VERTEBRA_T5'), 2), 'Reversed front/back');
assert.ok(
  midpoint(byKey.get('SKULL_MANDIBLE'), 1) > midpoint(byKey.get('VERTEBRA_C6'), 1),
  'Reversed vertical',
);
console.log(
  'Checked',
  pairs,
  'bilateral mesh pairs. Height',
  height.toFixed(4),
  'm, center X',
  centerX.toFixed(1),
  'mm.',
);
// Preserve source surface detail. Weld coincident vertices within each mesh
// only. Recompute area-weighted normals and pack signed 16-bit components.
function smooth(positions, indices) {
  const acc = new Float64Array(positions.length);
  const fallback = new Float64Array(positions.length);
  const weights = new Float64Array(positions.length / 3);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3,
      b = indices[i + 1] * 3,
      c = indices[i + 2] * 3;
    const x = positions[b] - positions[a],
      y = positions[b + 1] - positions[a + 1],
      z = positions[b + 2] - positions[a + 2];
    const u = positions[c] - positions[a],
      v = positions[c + 1] - positions[a + 1],
      w = positions[c + 2] - positions[a + 2];
    const nx = y * w - z * v,
      ny = z * u - x * w,
      nz = x * v - y * u;
    const area2 = nx * nx + ny * ny + nz * nz;
    for (const k of [a, b, c]) {
      acc[k] += nx;
      acc[k + 1] += ny;
      acc[k + 2] += nz;
      if (area2 > weights[k / 3]) {
        weights[k / 3] = area2;
        fallback[k] = nx;
        fallback[k + 1] = ny;
        fallback[k + 2] = nz;
      }
    }
  }
  const normal = new Int16Array(acc.length);
  for (let j = 0; j < acc.length; j += 3) {
    // Some scanner facets are back-to-back. Use the largest contributing
    // face when opposing normal vectors cancel exactly.
    const n = Math.hypot(acc[j], acc[j + 1], acc[j + 2]) > 1e-14 ? acc : fallback;
    const size = Math.hypot(n[j], n[j + 1], n[j + 2]);
    assert.ok(size > 0);
    for (let k = 0; k < 3; k++) normal[j + k] = Math.round((32767 * n[j + k]) / size);
  }
  return normal;
}
const parts = [],
  concepts = [],
  chunks = [];
let buffers = [],
  size = 0,
  triangles = 0,
  sourceTriangles = 0;
function append(arr) {
  const padding = (4 - (size % 4)) % 4;
  if (padding) {
    buffers.push(Buffer.alloc(padding));
    size += padding;
  }
  const offset = size;
  buffers.push(Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength));
  size += arr.byteLength;
  return offset;
}
function flush() {
  if (!size) return;
  const file = 'bonehub-' + chunks.length + '.bin';
  const raw = Buffer.concat(buffers);
  const zipped = gzipSync(raw, { level: 9 });
  assert.ok(gunzipSync(zipped).equals(raw));
  writeFileSync(new URL(file, output), raw);
  writeFileSync(new URL(file + '.gz', output), zipped);
  const sha256 = (data) => createHash('sha256').update(data).digest('hex');
  chunks.push({
    url: 'models/' + file,
    bytes: raw.length,
    gzip: 'models/' + file + '.gz',
    gzipBytes: zipped.length,
    sha256: sha256(raw),
    gzipSha256: sha256(zipped),
  });
  buffers = [];
  size = 0;
}
for (const m of meshes) {
  const name = nameFor(m.base),
    id = idOf(m.base);
  const positions = Float32Array.from(m.vertices, (v, k) => (v - origin[k % 3]) / 1000);
  const indices = new Uint32Array(m.index);
  const normals = smooth(m.vertices, indices);
  if (size + positions.byteLength + indices.byteLength + normals.byteLength > 2_500_000) flush();
  const part = {
    id,
    name,
    conceptId: id,
    system: 'skeletal',
    chunk: chunks.length,
    positions: append(positions),
    normals: append(normals),
    indices: append(indices),
    vertexCount: positions.length / 3,
    indexCount: indices.length,
    bounds: bounds(positions),
  };
  parts.push(part);
  concepts.push({ id, name, elements: [id] });
  triangles += indices.length / 3;
  sourceTriangles += m.sourceTriangles;
}
flush();
const sourceSets = new Map(files.map(([path]) => [path.split('/')[1].slice(0, -4), path.split('/')[0]]));
const from = (...sets) => meshes.filter((m) => sets.includes(sourceSets.get(m.base))).map((m) => m.base);
const matching = (keys, pattern) => keys.filter((key) => pattern.test(key));
function add(key, name, keys) {
  assert.ok(keys.length > 0);
  assert.ok(keys.every((k) => byKey.has(k)));
  assert.equal(keys.length, new Set(keys).size);
  concepts.push({ id: idOf(key), name, elements: keys.map(idOf) });
}
const spine = from('SPINAL_COLUMN'),
  ribs = from('THORAX').filter((k) => k.startsWith('RIB_'));
const pelvis = ['HIP_LEFT', 'HIP_RIGHT', 'SACRUM'];
add('SKULL', 'Skull', from('SKULL'));
add('SPINE', 'Vertebral column', spine);
for (const [code, name] of [
  ['C', 'Cervical'],
  ['T', 'Thoracic'],
  ['L', 'Lumbar'],
]) {
  add(
    'SPINE_' + code,
    name + ' spine',
    spine.filter((k) => k.startsWith('VERTEBRA_' + code)),
  );
}
add('RIBS', 'Ribs', ribs);
add('THORAX', 'Thorax', [...from('THORAX'), ...matching(spine, /^VERTEBRA_T/)]);
add('RIB_CAGE', 'Rib cage', from('THORAX'));
add('PELVIS', 'Pelvis', pelvis);
for (const side of ['LEFT', 'RIGHT']) {
  const label = side === 'LEFT' ? 'Left' : 'Right';
  const arm = from('UPPER_EXTREMITY_' + side),
    leg = from('LOWER_EXTREMITY_' + side);
  const hand = from('HAND_' + side),
    foot = from('FOOT_' + side);
  const keys = (...names) => names.map((n) => n + '_' + side);
  add('UPPER_LIMB_' + side, label + ' upper limb', [...arm, ...hand]);
  add('LOWER_LIMB_' + side, label + ' lower limb', [...leg, ...foot]);
  add('HAND_' + side, label + ' hand', hand);
  add('FOOT_' + side, label + ' foot', foot);
  add('SHOULDER_' + side, label + ' shoulder girdle', keys('CLAVICLE', 'SCAPULA'));
  add('FOREARM_' + side, label + ' forearm', keys('RADIUS', 'ULNA'));
  add(
    'CARPALS_' + side,
    label + ' carpal bones',
    hand.filter((k) => !/PHALANGE|METACARPAL/.test(k)),
  );
  add(
    'TARSALS_' + side,
    label + ' tarsal bones',
    foot.filter((k) => !/PHALANGE|METATARSAL/.test(k)),
  );
}
add('AXIAL', 'Axial skeleton', from('SKULL', 'SPINAL_COLUMN', 'THORAX'));
add(
  'APPENDICULAR',
  'Appendicular skeleton',
  meshes.map((m) => m.base).filter((k) => !['SKULL', 'SPINAL_COLUMN', 'THORAX'].includes(sourceSets.get(k))),
);
assert.equal(new Set(concepts.map((c) => c.id)).size, concepts.length);
assert.equal(new Set(concepts.map((c) => c.name)).size, concepts.length);
const atlas = {
  version: 'Visible Human Female · BoneHub',
  sex: 'female',
  source: 'https://doi.org/10.57967/hf/10464',
  scope:
    'Standalone CT-derived bone model in its source pose. Elbow coverage is incomplete. Costal cartilage is absent. Each digit groups its phalanges.',
  sourceRevision: revision,
  sourceFolder: directory,
  license: 'https://creativecommons.org/licenses/by/4.0/',
  credit:
    'Seyed Hamidreza Alavi and Malte Asseln, Visible Human Full-Skeleton 3D Bone Models (2026). Source CT aligned by Andreassen et al. (2023), doi:10.1038/s41597-022-01905-2.',
  adaptations:
    'Female educational viewer meshes rotated to Y-up, translated, converted from millimeters to meters, welded by coincident vertex within each part and packed with recomputed normals. No corrective posing or fabricated anatomy.',
  parts,
  concepts,
  chunks,
  triangles,
  sourceTriangles,
};
writeFileSync(new URL('bonehub.json', output), JSON.stringify(atlas));
console.log(
  parts.length,
  'parts,',
  concepts.length,
  'concepts,',
  triangles,
  'of',
  sourceTriangles,
  'triangles,',
  chunks.length,
  'chunks,',
  chunks.reduce((n, c) => n + c.gzipBytes, 0),
  'gzip bytes.',
);
