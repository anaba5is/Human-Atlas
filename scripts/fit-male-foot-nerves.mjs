// Regional Z-Anatomy (CC BY-SA 4.0) fit, version 1. Never edit source assets.
// The existing thorax fit leaves toe branches above the feet. Register all
// 26 foot bone centers on each side, preserving every vertex above the calf.
import assert from "node:assert/strict";
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync, gunzipSync } from "node:zlib";
import { Box3, Matrix3, Triangle, Vector3 } from "three";
import fits from "./foot-landmarks.json" with { type: "json" };

const src = realpathSync(fileURLToPath(new URL("../public/models/", import.meta.url)));
const chunkName = "zanatomy-nerves-male.bin";
const source = (name) => readFileSync(resolve(src, name));
function mapPoint(v, rows, tip) {
  if (v.y >= 0.365) return v.clone();
  const u = Math.min(1, (0.365 - v.y) / 0.205);
  const weight = u * u * (3 - 2 * u);
  const dst = new Vector3(...rows.map(([x, y, z, t]) => x * v.x + y * v.y + z * v.z + t));
  const p = v.clone().lerp(dst, weight);
  // A 0.4 mm medial adjustment at the left fourth toe clears the dermis.
  if (tip) {
    const k = Math.min(1, Math.max(0, (p.z - 0.07) / 0.025));
    const l = Math.min(1, Math.max(0, (p.x - 0.145) / 0.015));
    p.x -= 0.0004 * k * k * (3 - 2 * k) * l * l * (3 - 2 * l);
  }
  return p;
}

// Bucket the foot skin by XY. Require crossings of both dermal boundaries
// fore and aft, consistent with scripts/validate-female-fit.mjs.
function skinTest(atlas) {
  const p = atlas.parts.find((p) => p.id === "FJ2810");
  const b = source(basename(atlas.chunks[p.chunk].url));
  const xyz = new Float32Array(b.buffer, b.byteOffset + p.positions, p.vertexCount * 3);
  const ids = new Uint32Array(b.buffer, b.byteOffset + p.indices, p.indexCount);
  const buckets = new Map(),
    cell = (x) => Math.floor(x * 100);
  for (let j = 0; j < ids.length; j += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromArray(xyz, ids[j + k] * 3));
    const box = new Box3().setFromPoints([a, b, c]);
    if (box.min.y > 0.37) continue;
    const tri = new Triangle(a, b, c);
    for (let x = cell(box.min.x); x <= cell(box.max.x); x++)
      for (let y = cell(box.min.y); y <= cell(box.max.y); y++) {
        const key = x * 1000 + y;
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(tri);
      }
  }
  return (p) => {
    let front = 0,
      back = 0;
    const x = p.x + 1.7e-10,
      y = p.y + 1.1e-10;
    for (const { a, b, c } of buckets.get(cell(x) * 1000 + cell(y)) ?? []) {
      const ux = b.x - a.x,
        uy = b.y - a.y,
        vx = c.x - a.x,
        vy = c.y - a.y,
        det = ux * vy - uy * vx;
      if (!det) continue;
      const u = ((x - a.x) * vy - (y - a.y) * vx) / det;
      const v = ((y - a.y) * ux - (x - a.x) * uy) / det;
      if (u < 0 || v < 0 || u + v > 1) continue;
      if (a.z + (b.z - a.z) * u + (c.z - a.z) * v > p.z) front++;
      else back++;
    }
    return front >= 2 && back >= 2;
  };
}

function transform(buf, p, id, inside) {
  const pos = new Float32Array(
    buf.buffer,
    buf.byteOffset + p.positions,
    3 * (p.verts ?? p.vertexCount),
  );
  const normals = new Int16Array(buf.buffer, buf.byteOffset + p.normals, pos.length);
  const side = id.at(-1);
  const map = (v) => mapPoint(v, fits[side].matrix, id === "ZA:nerve-superficial-fibular-l");
  const box = new Box3();
  let oldOutside = 0;
  for (let k = 0; k < pos.length; k += 3) {
    const v = new Vector3().fromArray(pos, k);
    if (v.y < 0.365) {
      if (!inside(v)) oldOutside++;
      // Inverse transpose of the local differential for packed smooth normals.
      const [a, b, c] = ["x", "y", "z"].map((axis) => {
        const d = new Vector3();
        d[axis] = 1e-6;
        return map(v.clone().add(d))
          .sub(map(v.clone().sub(d)))
          .multiplyScalar(5e5);
      });
      const J = new Matrix3().set(a.x, b.x, c.x, a.y, b.y, c.y, a.z, b.z, c.z);
      assert.ok(J.determinant() > 0, id + " folded transform");
      const n = new Vector3()
        .fromArray(normals, k)
        .applyMatrix3(J.invert().transpose())
        .normalize();
      for (const [j, value] of n.toArray().entries()) normals[k + j] = Math.round(value * 32767);
      map(v).toArray(pos, k);
      v.fromArray(pos, k);
      assert.ok(inside(v), id + " outside skin: " + v.toArray());
    }
    assert.ok(side === "l" ? v.x > 0 : v.x < 0, id);
    box.expandByPoint(v);
  }
  assert.ok(oldOutside > 0 && box.min.y > 0 && box.min.y < 0.035, id + " unexpected ankle fit");
  return [box.min.toArray(), box.max.toArray()];
}

export function fitFeet(atlas, dir, write = false) {
  assert.notEqual(realpathSync(dir), src);
  const output = (name, bytes) => {
    const target = resolve(dir, name);
    if (write) writeFileSync(target, bytes);
    else assert.ok(readFileSync(target).equals(bytes), name + " failed replay");
  };
  const inside = skinTest(JSON.parse(source("atlas.json")));
  for (const { matrix, landmarks } of Object.values(fits)) {
    const errors = Object.entries(landmarks).map(([id, point]) => {
      const [a, b] = atlas.parts.find((p) => p.id === id).bounds;
      return (
        mapPoint(new Vector3(...point), matrix, false).distanceTo(
          new Vector3(...a).lerp(new Vector3(...b), 0.5),
        ) * 1000
      );
    });
    assert.equal(errors.length, 26);
    const rms = Math.sqrt(errors.reduce((sum, x) => sum + x * x, 0) / 26);
    assert.ok(rms < 0.75 && Math.max(...errors) < 2.4, "Foot landmark mismatch");
  }
  const hdIndex = "hd/index.json",
    hd = JSON.parse(source(hdIndex));
  const raw = source(chunkName),
    chunk = atlas.chunks.findIndex((c) => basename(c.url) === chunkName);
  let count = 0,
    hdCount = 0;
  for (const p of atlas.parts) {
    if (!/^ZA:nerve-(tibial|deep-fibular|superficial-fibular)-[lr]$/.test(p.id)) continue;
    assert.equal(p.chunk, chunk);
    p.bounds = transform(raw, p, p.id, inside);
    count++;
    const h = hd[p.id];
    if (h) {
      const file = "hd/" + h.file;
      const buf = gunzipSync(source(file));
      transform(buf, h, p.id, inside);
      const packed = gzipSync(buf, { level: 9 });
      h.gzipBytes = packed.length;
      output(file, packed);
      hdCount++;
    }
  }
  assert.equal(count, 6);
  assert.equal(hdCount, 3);
  const packed = gzipSync(raw, { level: 9 });
  atlas.chunks[chunk].gzipBytes = packed.length;
  output(chunkName, raw);
  output(chunkName + ".gz", packed);
  output(hdIndex, Buffer.from(JSON.stringify(hd, null, 2) + "\n"));
  console.log(
    "Verified bilateral foot alignment on 52 skeletal landmarks, 6 base and 3 HD nerves.",
  );
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = realpathSync(process.argv[2] ?? "dist/models");
  const path = resolve(dir, "atlas.json");
  const atlas = JSON.parse(readFileSync(path));
  fitFeet(atlas, dir, true);
  writeFileSync(path, JSON.stringify(atlas));
}
