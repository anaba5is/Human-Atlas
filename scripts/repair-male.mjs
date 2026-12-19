import { assembleMaleJoints } from '../app/male-joints.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves } from '../app/male-thorax-nerves.ts';
import { assembleThorax } from '../app/thorax-fit.ts';
import { fitFeet } from "./fit-male-foot-nerves.mjs";
// Remove only exactly collinear triangles. The topology audit also flags
// near-coincident vertices after a 0.01 mm weld. Those faces stay intact.
// Run after Vite copies public and before packing the lessons. Only the
// build output is changed. --verify checks an existing build against public.
import assert from "node:assert/strict";
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync, gunzipSync } from "node:zlib";

const src = realpathSync(fileURLToPath(new URL("../public/models/", import.meta.url)));
const dir = realpathSync(resolve(process.argv[3] || "dist/models"));
assert.ok(
  ["--write", "--verify"].includes(process.argv[2]),
  "Use --write or --verify [dist/models]",
);
const write = process.argv[2] === "--write";
assert.notEqual(dir, src, "Refusing to modify source assets");
const source = (name) => resolve(src, basename(name));
const file = (name) => resolve(dir, basename(name));
const original = JSON.parse(readFileSync(source("atlas.json")));
const atlas = assembleMaleThoraxNerves(
  assembleMaleCns(assembleMaleJoints(assembleThorax(structuredClone(original)))),
);
assert.equal(atlas.sex, "male");

// Products can cancel under ordinary floating-point arithmetic. Every
// binary32 value is an integer multiple of 2^-149, so use exact integers
// to confirm the uncommon candidate faces before discarding any index.
function zeroArea(v, a, b, c) {
  const x = v[b] - v[a],
    y = v[b + 1] - v[a + 1],
    z = v[b + 2] - v[a + 2];
  const u = v[c] - v[a],
    w = v[c + 1] - v[a + 1],
    t = v[c + 2] - v[a + 2];
  if (y * t !== z * w || z * u !== x * t || x * w !== y * u) return false;
  const int = (i) => BigInt(v[i] * 2 ** 149);
  const delta = (i) => [0, 1, 2].map((k) => int(i + k) - int(a + k));
  const [X, Y, Z] = delta(b),
    [U, W, T] = delta(c);
  return Y * T === Z * W && Z * U === X * T && X * W === Y * U;
}
// Two right eye source objects include detached fragments on the opposite
// cornea/choroid. Transfer the complete triangles with their own vertices
// and per-vertex normals. A third object has only a stale contralateral bound.
const eyePairs = [
  ["FJ1289", "FJ1340"],
  ["FJ1285", "FJ1337"],
];
function eyeStreams(buf, p) {
  return {
    pos: new Float32Array(buf.buffer, buf.byteOffset + p.positions, 3 * p.vertexCount),
    norm: new Int16Array(buf.buffer, buf.byteOffset + p.normals, 3 * p.vertexCount),
    idx: new Uint32Array(buf.buffer, buf.byteOffset + p.indices, p.indexCount),
  };
}
function measuredBounds(pos) {
  const lo = [Infinity, Infinity, Infinity],
    hi = lo.map((x) => -x);
  for (let i = 0; i < pos.length; i++) {
    const k = i % 3;
    lo[k] = Math.min(lo[k], pos[i]);
    hi[k] = Math.max(hi[k], pos[i]);
  }
  return [lo, hi];
}
function alignEyes(buf, parts) {
  const get = (id) => parts.find((p) => p.id === id);

  for (const [left, right] of eyePairs) {
    const target = [get(left), get(right)];
    const result = target.map(() => ({ pos: [], norm: [], idx: [] }));
    for (const p of target) {
      const { pos, norm, idx } = eyeStreams(buf, p);
      const remap = new Map();
      for (let i = 0; i < pos.length; i += 3) {
        const side = pos[i] > 0 ? 0 : 1;
        const out = result[side];
        remap.set(i / 3, out.pos.length / 3);
        out.pos.push(pos[i], pos[i + 1], pos[i + 2]);
        out.norm.push(norm[i], norm[i + 1], norm[i + 2]);
      }
      for (let i = 0; i < idx.length; i += 3) {
        const side = pos[3 * idx[i]] > 0 ? 0 : 1;
        for (const v of idx.subarray(i, i + 3)) {
          assert.equal(pos[3 * v] > 0, side === 0, "Eye triangle spans the midline");
          result[side].idx.push(remap.get(v));
        }
      }
    }
    // Pack both into their combined storage while keeping each unrelated
    // byte stream intact. The transferred counts preserve 32-bit alignment.
    const deltas = result.map(
      (out, k) =>
        18 * (out.pos.length / 3 - target[k].vertexCount) +
        4 * (out.idx.length - target[k].indexCount),
    );
    assert.equal(deltas[0] + deltas[1], 0);
    assert.equal(deltas[0] % 4, 0);
    const start = target[0].positions;
    const end = target[1].indices + 4 * target[1].indexCount;
    const between = buf.subarray(target[0].indices + 4 * target[0].indexCount, target[1].positions);
    const storage = Buffer.alloc(end - start);
    let cursor = 0;
    for (const [index, p] of target.entries()) {
      if (index) {
        between.copy(storage, cursor);
        cursor += between.length;
      }
      const out = result[index];
      p.vertexCount = out.pos.length / 3;
      p.indexCount = out.idx.length;
      p.bounds = measuredBounds(out.pos);
      assert.ok(index === 0 ? p.bounds[0][0] > 0 : p.bounds[1][0] < 0, p.id);
      for (const [name, array] of [
        ["positions", Float32Array.from(out.pos)],
        ["normals", Int16Array.from(out.norm)],
        ["indices", Uint32Array.from(out.idx)],
      ]) {
        cursor = (cursor + 3) & ~3;
        p[name] = start + cursor;
        Buffer.from(array.buffer).copy(storage, cursor);
        cursor += array.byteLength;
      }
    }
    assert.equal(cursor, storage.length);
    for (const p of parts) {
      if (
        p.positions > start &&
        p.positions < target[1].positions - deltas[0] &&
        !target.includes(p)
      ) {
        for (const k of ["positions", "normals", "indices"]) p[k] += deltas[0];
      }
    }
    storage.copy(buf, start);
  }
}
// Compare oriented triangles expanded to exact position and normal bytes.
// Reindexing and side reassignment are the only permitted changes here.
function eyeFaces(buf, parts, ids) {
  const keys = [];
  for (const id of ids) {
    const p = parts.find((p) => p.id === id);
    const { pos, idx } = eyeStreams(buf, p);
    const corner = (i) =>
      buf.toString("hex", p.positions + 12 * i, p.positions + 12 * i + 12) +
      buf.toString("hex", p.normals + 6 * i, p.normals + 6 * i + 6);
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = idx.subarray(i, i + 3);
      if (!zeroArea(pos, 3 * a, 3 * b, 3 * c)) keys.push(corner(a) + corner(b) + corner(c));
    }
  }
  return keys.sort();
}

const changes = [];
let total = 0,
  stale = 0;
for (const [chunk, info] of atlas.chunks.entries()) {
  if (!/^body-\d+\.bin$/.test(basename(info.url))) continue;
  const raw = readFileSync(source(info.url));
  assert.equal(raw.length, info.bytes);
  const gz = readFileSync(source(info.gzip));
  assert.equal(gz.length, info.gzipBytes);
  assert.ok(raw.equals(gunzipSync(gz)), info.url);
  const parts = atlas.parts.filter((p) => p.chunk === chunk).sort((a, b) => a.indices - b.indices);
  let start = 0,
    removed = 0;
  const ranges = [];
  for (const p of parts) {
    const xyz = new Float32Array(raw.buffer, raw.byteOffset + p.positions, 3 * p.vertexCount);
    const ids = new Uint32Array(raw.buffer, raw.byteOffset + p.indices, p.indexCount);
    // The source bounds predate simplification. Some extend into the
    // opposite side despite all surviving vertices lying on one side.
    const measured = measuredBounds(xyz);
    if (
      measured.some((point, side) => point.some((x, k) => Math.abs(x - p.bounds[side][k]) > 0.0005))
    ) {
      p.bounds = measured;
      stale++;
    }
    assert.equal(ids.length % 3, 0);
    const shift = removed * 12;
    assert.ok(p.positions >= start && p.positions < p.normals && p.normals < p.indices);
    for (let j = 0; j < ids.length; j += 3) {
      if (!zeroArea(xyz, ids[j] * 3, ids[j + 1] * 3, ids[j + 2] * 3)) continue;
      const end = p.indices + 4 * j;
      ranges.push(raw.subarray(start, end));
      start = end + 12;
      p.indexCount -= 3;
      removed++;
    }
    assert.ok(p.indexCount >= 3, p.id);
    for (const field of ["positions", "normals", "indices"]) p[field] -= shift;
  }
  if (!removed && chunk !== 0) continue;
  total += removed;
  const next = Buffer.concat([...ranges, raw.subarray(start)]);
  assert.equal(next.length, raw.length - removed * 12);
  if (chunk === 0) alignEyes(next, parts);
  const packed = gzipSync(next, { level: 9 });
  assert.ok(next.equals(gunzipSync(packed)));
  info.bytes = next.length;
  info.gzipBytes = packed.length;
  changes.push([info.url, next], [info.gzip, packed]);
}
atlas.triangles -= total;
assert.equal(
  atlas.triangles,
  atlas.parts.reduce((n, p) => n + p.indexCount / 3, 0),
);

if (write) {
  for (const [name, bytes] of changes) writeFileSync(file(name), bytes);
  writeFileSync(file("atlas.json"), JSON.stringify(atlas));
}

// Verify serialized offsets and every retained index against source.
// Non-geometry metadata and all unaffected chunks must be identical.
if (!write) fitFeet(atlas, dir);
const built = JSON.parse(readFileSync(file("atlas.json")));
assert.deepEqual(built, atlas);
for (const [ci, info] of built.chunks.entries()) {
  if (!/^body-\d+\.bin$/.test(basename(info.url))) continue;
  const after = readFileSync(file(info.url));
  const before = readFileSync(source(info.url));
  const zipped = readFileSync(file(info.gzip));
  assert.equal(after.length, info.bytes);
  assert.equal(zipped.length, info.gzipBytes);
  assert.ok(after.equals(gunzipSync(zipped)), info.gzip);
  if (ci === 0)
    for (const pair of eyePairs)
      assert.deepEqual(eyeFaces(before, original.parts, pair), eyeFaces(after, built.parts, pair));
  if (ci !== 0 && before.length === after.length) {
    assert.ok(before.equals(after), info.url + " changed unexpectedly");
    continue;
  }
  for (const [index, p] of built.parts.entries()) {
    if (p.chunk !== ci || eyePairs.some((pair) => pair.includes(p.id))) continue;
    const originalPart = original.parts[index];
    const unchanged = (field, size) =>
      assert.ok(
        before
          .subarray(originalPart[field], originalPart[field] + size)
          .equals(after.subarray(p[field], p[field] + size)),
        p.id + " modified " + field,
      );
    unchanged("positions", p.vertexCount * 12);
    unchanged("normals", p.vertexCount * 6);
    const xyz = new Float32Array(
      before.buffer,
      before.byteOffset + originalPart.positions,
      p.vertexCount * 3,
    );
    let next = p.indices;
    for (
      let i = originalPart.indices;
      i < originalPart.indices + originalPart.indexCount * 4;
      i += 12
    ) {
      const abc = [0, 4, 8].map((k) => before.readUInt32LE(i + k) * 3);
      if (zeroArea(xyz, ...abc)) continue;
      assert.ok(
        before.subarray(i, i + 12).equals(after.subarray(next, next + 12)),
        p.id + " changed a nondegenerate face",
      );
      next += 12;
    }
    assert.equal(next, p.indices + p.indexCount * 4);
  }
}
console.log(
  "Verified male build against source:",
  total,
  "zero-area faces removed. All other faces preserved.",
  stale,
  "stale source bounds refreshed.",
);

// The standalone lesson packer can also run against unmodified source files.
// A production pack must be built after cleanup, from these same buffers.
if (!write) {
  const pack = JSON.parse(readFileSync(file("study-male.json")));
  const lookup = new Map(built.parts.map((p) => [p.id, p]));
  const lessons = pack.chunks.map(chunk => {
    const buffer = readFileSync(file(chunk.url));
    assert.ok(gunzipSync(readFileSync(file(chunk.gzip))).equals(buffer));
    return buffer;
  });
  const chunks = new Map();
  for (const p of pack.parts) {
    const lesson = lessons[p.chunk];
    const base = lookup.get(p.id);
    assert.equal(p.indexCount, base.indexCount, p.id + " has stale lesson geometry");
    if (!chunks.has(base.chunk))
      chunks.set(base.chunk, readFileSync(file(built.chunks[base.chunk].url)));
    assert.deepEqual(p.bounds, base.bounds, p.id + " has stale lesson bounds");
    const bytes = p.indexCount * 4;
    assert.ok(
      lesson
        .subarray(p.indices, p.indices + bytes)
        .equals(chunks.get(base.chunk).subarray(base.indices, base.indices + bytes)),
      p.id,
    );
  }
  console.log("Verified cleaned geometry in", pack.parts.length, "male lesson meshes.");
}
