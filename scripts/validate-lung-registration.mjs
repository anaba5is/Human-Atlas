// Focused check using the same assembly, voxel fill and winding metric as the anatomy audit.
import fs from 'node:fs';
import { assembleThorax } from '../app/thorax-fit.ts';
import { assembleMaleJoints } from '../app/male-joints.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves } from '../app/male-thorax-nerves.ts';
const models = new URL('../public/models/', import.meta.url);
const atlas = assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(assembleThorax(JSON.parse(fs.readFileSync(new URL('atlas.json', models)))))));
const buffers = atlas.chunks.map(c => fs.readFileSync(new URL(c.url.split('/').pop(), models)));
// Optional geometry overrides permit scratch negative controls without modifying assets.
const arg = process.argv.slice(2);
if (arg.length && (arg.length !== 2 || arg[0] !== '--fixture')) throw new Error('Usage: node scripts/validate-lung-registration.mjs [--fixture path]');
const fixture = arg.length ? JSON.parse(fs.readFileSync(arg[1])) : {};
const geo = p => {
  if (fixture[p.id]) return { pos: Float32Array.from(fixture[p.id].pos), idx: Uint32Array.from(fixture[p.id].idx) };
  const b = buffers[p.chunk];
  return { pos: new Float32Array(b.buffer, b.byteOffset + p.positions, p.vertexCount * 3), idx: new Uint32Array(b.buffer, b.byteOffset + p.indices, p.indexCount) };
};

function windingTester(pos, idx) {
  const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) {
    box[k] = Math.min(box[k], pos[i + k]);
    box[k + 3] = Math.max(box[k + 3], pos[i + k]);
  }
  return (x, y, z) => {
    if (x < box[0] || y < box[1] || z < box[2] || x > box[3] || y > box[4] || z > box[5]) return 0;
    let w = 0;
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ax = pos[a] - x, ay = pos[a + 1] - y, az = pos[a + 2] - z;
      const bx = pos[b] - x, by = pos[b + 1] - y, bz = pos[b + 2] - z;
      const cx = pos[c] - x, cy = pos[c + 1] - y, cz = pos[c + 2] - z;
      const la = Math.hypot(ax, ay, az), lb = Math.hypot(bx, by, bz), lc = Math.hypot(cx, cy, cz);
      const det = ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
      const div = la * lb * lc + (ax * bx + ay * by + az * bz) * lc + (bx * cx + by * cy + bz * cz) * la + (cx * ax + cy * ay + cz * az) * lb;
      w += 2 * Math.atan2(det, div);
    }
    return w / (4 * Math.PI);
  };
}

function voxelInterior(meshes, size = 0.002) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const { pos } of meshes) for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) {
    lo[k] = Math.min(lo[k], pos[i + k]);
    hi[k] = Math.max(hi[k], pos[i + k]);
  }
  for (let k = 0; k < 3; k++) { lo[k] -= 2 * size; hi[k] += 2 * size; }
  const dim = lo.map((l, k) => Math.ceil((hi[k] - l) / size) + 1);
  const at = (i, j, k) => (i * dim[1] + j) * dim[2] + k;
  const grid = new Uint8Array(dim[0] * dim[1] * dim[2]); // 1 surface, 2 exterior
  const mark = (x, y, z) => { grid[at(Math.floor((x - lo[0]) / size), Math.floor((y - lo[1]) / size), Math.floor((z - lo[2]) / size))] = 1; };
  for (const { pos, idx } of meshes) for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const edge = Math.max(Math.hypot(pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]), Math.hypot(pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]), Math.hypot(pos[c] - pos[b], pos[c + 1] - pos[b + 1], pos[c + 2] - pos[b + 2]));
    const steps = Math.max(1, Math.ceil(edge / (size * 0.5)));
    for (let u = 0; u <= steps; u++) for (let v = 0; v <= steps - u; v++) {
      const s = u / steps, r = v / steps, q = 1 - s - r;
      mark(q * pos[a] + s * pos[b] + r * pos[c], q * pos[a + 1] + s * pos[b + 1] + r * pos[c + 1], q * pos[a + 2] + s * pos[b + 2] + r * pos[c + 2]);
    }
  }
  const stack = [at(0, 0, 0)];
  grid[stack[0]] = 2;
  while (stack.length) {
    const n = stack.pop();
    const k = n % dim[2], j = Math.floor(n / dim[2]) % dim[1], i = Math.floor(n / (dim[1] * dim[2]));
    for (const [di, dj, dk] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const a = i + di, b = j + dj, c = k + dk;
      if (a < 0 || b < 0 || c < 0 || a >= dim[0] || b >= dim[1] || c >= dim[2]) continue;
      const m = at(a, b, c);
      if (grid[m] === 0) { grid[m] = 2; stack.push(m); }
    }
  }
  let interior = 0;
  for (const g of grid) if (g !== 2) interior++;
  const inside = (x, y, z) => {
    const i = Math.floor((x - lo[0]) / size), j = Math.floor((y - lo[1]) / size), k = Math.floor((z - lo[2]) / size);
    if (i < 0 || j < 0 || k < 0 || i >= dim[0] || j >= dim[1] || k >= dim[2]) return false;
    return grid[at(i, j, k)] !== 2;
  };
  inside.litres = interior * size ** 3 * 1000;
  return inside;
}

const lung = atlas.parts.filter(p => p.id.startsWith('FIT:lung')).map(p => {
  const {pos, idx} = geo(p);
  return { key: p.name.toLowerCase().replace(/ bronchopulmonary segment$/, ''), w: windingTester(pos, idx), pos, idx };
});
const inside = voxelInterior(lung);
// Baselines at b25485c; 0.5 percentage-point tolerance matches audit --check.
const baseline = [
  { name: 'Left anterior basal segmental bronchial tree', key: 'left anterior basal', count: 219, own: 156 / 219, lung: 1 },
  { name: 'Left medial basal segmental bronchial tree', key: 'left medial basal', count: 141, own: 102 / 141, lung: 138 / 141 },
];
let failed = false;
for (const expected of baseline) {
  let n = 0, hits = 0, contained = 0;
  for (const p of atlas.parts.filter(p => p.name === expected.name)) {
    const {pos} = geo(p);
    for (let i = 0; i < pos.length; i += 6) {
      const [x, y, z] = pos.subarray(i, i + 3);
      n++;
      if (!inside(x, y, z)) continue;
      contained++;
      let best = null, score = 0.05;
      for (const s of lung) { const w = s.w(x, y, z); if (w > score) { best = s; score = w; } }
      if (best?.key === expected.key) hits++;
    }
  }
  if (!n) throw new Error('Missing airway tree: ' + expected.name);
  const own = hits / n, whole = contained / n;
  console.log(`${expected.key}: named ${(own * 100).toFixed(2)}% (${hits}/${n}); whole lung ${(whole * 100).toFixed(2)}% (${contained}/${n})`);
  if (own < expected.own - 0.005 || whole < expected.lung - 0.005) {
    console.error(`Regression: ${expected.key} falls more than 0.5 percentage points below baseline`);
    failed = true;
  }
}
if (failed) process.exitCode = 1;
