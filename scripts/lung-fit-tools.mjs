// Shared thoracic geometry for offline measurements. Binary positions are in
// metres. Surface distance and section routines work in millimetres.
import assert from "node:assert/strict";
import { Vector3, Triangle } from "three";
import fs from "node:fs";
import { assembleThorax } from "../app/thorax-fit.ts";
import { assembleMaleJoints } from "../app/male-joints.ts";
import { assembleMaleCns } from "../app/male-cns.ts";
import { assembleMaleThoraxNerves } from "../app/male-thorax-nerves.ts";
const models = new URL("../public/models/", import.meta.url);

const base = JSON.parse(fs.readFileSync(new URL("atlas.json", models)));
const reference = assembleMaleCns(assembleMaleJoints(assembleThorax(base)));
const buffers = new Map();
export function loadFit({ includePhrenic = true, fixture = {} } = {}) {
  const atlas = assembleMaleThoraxNerves(reference, includePhrenic);
  function geo(p) {
    if (Object.hasOwn(fixture, p.id)) {
      const { pos, idx } = fixture[p.id];
      assert.ok(
        pos.length > 0 && !(pos.length % 3) && pos.every(Number.isFinite),
        "Invalid positions for " + p.id,
      );
      assert.ok(
        idx.length > 0 &&
          !(idx.length % 3) &&
          idx.every((i) => Number.isInteger(i) && i >= 0 && i < pos.length / 3),
        "Invalid indices for " + p.id,
      );
      return { pos: Float32Array.from(pos), idx: Uint32Array.from(idx) };
    }
    const file = atlas.chunks[p.chunk].url.split("/").pop();
    if (!buffers.has(file)) buffers.set(file, fs.readFileSync(new URL(file, models)));
    const b = buffers.get(file);
    return {
      pos: new Float32Array(b.buffer, b.byteOffset + p.positions, p.vertexCount * 3),
      idx: new Uint32Array(b.buffer, b.byteOffset + p.indices, p.indexCount),
    };
  }
  function mesh(p) {
    const { pos, idx } = geo(p);
    const vertices = Array.from({ length: pos.length / 3 }, (_, i) =>
      new Vector3().fromArray(pos, i * 3).multiplyScalar(1000),
    );
    return { vertices, indices: idx };
  }
  function shellFor(side) {
    const sign = side === "Right" ? -1 : 1;
    const shell = mesh(atlas.parts.find((p) => p.id === "ZA:pleura"));
    const parts = components(shell)
      .filter((f) => sign * f.reduce((n, t) => n + t[0].x + t[1].x + t[2].x, 0) > 0)
      .sort((a, b) => Math.abs(volume(b)) - Math.abs(volume(a)));
    assert.ok(parts.length && Math.abs(volume(parts[0])) > 1000, `${side} shell missing`);
    const surface = parts[0];
    const edgeCounts = new Map();
    const pointKey = (v) =>
      v
        .toArray()
        .map((x) => Math.round(x * 100000))
        .join(",");
    for (const face of surface)
      for (let i = 0; i < 3; i++) {
        const key = [pointKey(face[i]), pointKey(face[(i + 1) % 3])].sort().join("|");
        edgeCounts.set(key, (edgeCounts.get(key) ?? 0) + 1);
      }
    assert.ok(
      [...edgeCounts.values()].every((n) => n === 2),
      `${side} shell has unmatched edges`,
    );

    return surface;
  }
  return { atlas, geo, mesh, shellFor };
}
export const { atlas, geo, mesh, shellFor } = loadFit();

export function windingTester(pos, idx) {
  const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3)
    for (let k = 0; k < 3; k++) {
      box[k] = Math.min(box[k], pos[i + k]);
      box[k + 3] = Math.max(box[k + 3], pos[i + k]);
    }
  return (x, y, z) => {
    if (x < box[0] || y < box[1] || z < box[2] || x > box[3] || y > box[4] || z > box[5]) return 0;
    let w = 0;
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3,
        b = idx[t + 1] * 3,
        c = idx[t + 2] * 3;
      const ax = pos[a] - x,
        ay = pos[a + 1] - y,
        az = pos[a + 2] - z;
      const bx = pos[b] - x,
        by = pos[b + 1] - y,
        bz = pos[b + 2] - z;
      const cx = pos[c] - x,
        cy = pos[c + 1] - y,
        cz = pos[c + 2] - z;
      const la = Math.hypot(ax, ay, az),
        lb = Math.hypot(bx, by, bz),
        lc = Math.hypot(cx, cy, cz);
      const det = ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
      const div =
        la * lb * lc +
        (ax * bx + ay * by + az * bz) * lc +
        (bx * cx + by * cy + bz * cz) * la +
        (cx * ax + cy * ay + cz * az) * lb;
      w += 2 * Math.atan2(det, div);
    }
    return w / (4 * Math.PI);
  };
}

export function voxelInterior(meshes, size = 0.002) {
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (const { pos } of meshes)
    for (let i = 0; i < pos.length; i += 3)
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], pos[i + k]);
        hi[k] = Math.max(hi[k], pos[i + k]);
      }
  for (let k = 0; k < 3; k++) {
    lo[k] -= 2 * size;
    hi[k] += 2 * size;
  }
  const dim = lo.map((l, k) => Math.ceil((hi[k] - l) / size) + 1);
  const at = (i, j, k) => (i * dim[1] + j) * dim[2] + k;
  const grid = new Uint8Array(dim[0] * dim[1] * dim[2]); // 1 surface, 2 exterior
  const mark = (x, y, z) => {
    grid[
      at(
        Math.floor((x - lo[0]) / size),
        Math.floor((y - lo[1]) / size),
        Math.floor((z - lo[2]) / size),
      )
    ] = 1;
  };
  for (const { pos, idx } of meshes)
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3,
        b = idx[t + 1] * 3,
        c = idx[t + 2] * 3;
      const edge = Math.max(
        Math.hypot(pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]),
        Math.hypot(pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]),
        Math.hypot(pos[c] - pos[b], pos[c + 1] - pos[b + 1], pos[c + 2] - pos[b + 2]),
      );
      const steps = Math.max(1, Math.ceil(edge / (size * 0.5)));
      for (let u = 0; u <= steps; u++)
        for (let v = 0; v <= steps - u; v++) {
          const s = u / steps,
            r = v / steps,
            q = 1 - s - r;
          mark(
            q * pos[a] + s * pos[b] + r * pos[c],
            q * pos[a + 1] + s * pos[b + 1] + r * pos[c + 1],
            q * pos[a + 2] + s * pos[b + 2] + r * pos[c + 2],
          );
        }
    }
  const stack = [at(0, 0, 0)];
  grid[stack[0]] = 2;
  while (stack.length) {
    const n = stack.pop();
    const k = n % dim[2],
      j = Math.floor(n / dim[2]) % dim[1],
      i = Math.floor(n / (dim[1] * dim[2]));
    for (const [di, dj, dk] of [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ]) {
      const a = i + di,
        b = j + dj,
        c = k + dk;
      if (a < 0 || b < 0 || c < 0 || a >= dim[0] || b >= dim[1] || c >= dim[2]) continue;
      const m = at(a, b, c);
      if (grid[m] === 0) {
        grid[m] = 2;
        stack.push(m);
      }
    }
  }
  let interior = 0;
  for (const g of grid) if (g !== 2) interior++;
  const inside = (x, y, z) => {
    const i = Math.floor((x - lo[0]) / size),
      j = Math.floor((y - lo[1]) / size),
      k = Math.floor((z - lo[2]) / size);
    if (i < 0 || j < 0 || k < 0 || i >= dim[0] || j >= dim[1] || k >= dim[2]) return false;
    return grid[at(i, j, k)] !== 2;
  };
  inside.litres = interior * size ** 3 * 1000;
  return inside;
}

// Components are welded by position because exported normals can split vertices.
function components(m) {
  const parent = m.vertices.map((_, i) => i),
    seen = new Map();
  function find(i) {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  }
  function join(a, b) {
    parent[find(a)] = find(b);
  }
  m.vertices.forEach((v, i) => {
    const key = v
      .toArray()
      .map((x) => Math.round(x * 100000))
      .join(",");
    if (seen.has(key)) join(i, seen.get(key));
    else seen.set(key, i);
  });
  for (let i = 0; i < m.indices.length; i += 3) {
    join(m.indices[i], m.indices[i + 1]);
    join(m.indices[i], m.indices[i + 2]);
  }
  const groups = new Map();
  for (let i = 0; i < m.indices.length; i += 3) {
    const k = find(m.indices[i]);
    if (!groups.has(k)) groups.set(k, []);
    groups
      .get(k)
      .push([m.indices[i], m.indices[i + 1], m.indices[i + 2]].map((j) => m.vertices[j]));
  }
  return [...groups.values()];
}
export function volume(faces) {
  let v = 0;
  for (const [a, b, c] of faces) v += a.dot(new Vector3().crossVectors(b, c)) / 6;
  return v;
}
function solidAngle(p, faces) {
  let w = 0;
  const x = new Vector3(),
    y = new Vector3(),
    z = new Vector3(),
    cross = new Vector3();
  for (const [a, b, c] of faces) {
    x.subVectors(a, p);
    y.subVectors(b, p);
    z.subVectors(c, p);
    w +=
      2 *
      Math.atan2(
        x.dot(cross.crossVectors(y, z)),
        x.length() * y.length() * z.length() +
          x.dot(y) * z.length() +
          y.dot(z) * x.length() +
          z.dot(x) * y.length(),
      );
  }
  return w / (4 * Math.PI);
}
export function signedDistance(p, faces) {
  let d = Infinity;
  const triangle = new Triangle(),
    q = new Vector3();
  for (const [a, b, c] of faces)
    d = Math.min(d, triangle.set(a, b, c).closestPointToPoint(p, q).distanceToSquared(p));
  return (Math.abs(solidAngle(p, faces)) > 0.5 ? -1 : 1) * Math.sqrt(d);
}

export const surface = shellFor("Left");
