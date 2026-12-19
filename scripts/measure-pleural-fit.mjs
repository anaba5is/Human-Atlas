// Measure vertex-to-surface distances on the assembled male atlas, in mm.
import fs from "node:fs";
import { parseArgs } from "node:util";
import assert from "node:assert/strict";
import { Vector3, Triangle, BoxGeometry } from "three";
import { assembleThorax } from "../app/thorax-fit.ts";
import { assembleMaleJoints } from "../app/male-joints.ts";
import { assembleMaleCns } from "../app/male-cns.ts";
import { assembleMaleThoraxNerves } from "../app/male-thorax-nerves.ts";
const dir = new URL("../public/models/", import.meta.url);
const { values: options } = parseArgs({
  options: {
    fixture: { type: "string" },
    "without-phrenic": { type: "boolean" },
    right: { type: "boolean" },
  },
});
const base = JSON.parse(fs.readFileSync(new URL("atlas.json", dir)));
const atlas = assembleMaleThoraxNerves(
  assembleMaleCns(assembleMaleJoints(assembleThorax(base))),
  !options["without-phrenic"],
);
const buffers = atlas.chunks.map((c) => fs.readFileSync(new URL(c.url.split("/").pop(), dir)));
const fixture = options.fixture ? JSON.parse(fs.readFileSync(options.fixture)) : {};
const side = options.right ? "Right" : "Left";
const sign = options.right ? -1 : 1;
function mesh(p) {
  if (fixture[p.id])
    return {
      vertices: Array.from({ length: fixture[p.id].pos.length / 3 }, (_, i) =>
        new Vector3(...fixture[p.id].pos.slice(3 * i, 3 * i + 3)).multiplyScalar(1000),
      ),
      indices: Uint32Array.from(fixture[p.id].idx),
    };
  const b = buffers[p.chunk];
  const raw = new Float32Array(b.buffer, b.byteOffset + p.positions, p.vertexCount * 3);
  return {
    vertices: Array.from(
      { length: p.vertexCount },
      (_, i) => new Vector3(raw[i * 3] * 1000, raw[i * 3 + 1] * 1000, raw[i * 3 + 2] * 1000),
    ),
    indices: new Uint32Array(b.buffer, b.byteOffset + p.indices, p.indexCount),
  };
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
function volume(faces) {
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
function signedDistance(p, faces) {
  let d = Infinity;
  const triangle = new Triangle(),
    q = new Vector3();
  for (const [a, b, c] of faces)
    d = Math.min(d, triangle.set(a, b, c).closestPointToPoint(p, q).distanceToSquared(p));
  return (Math.abs(solidAngle(p, faces)) > 0.5 ? -1 : 1) * Math.sqrt(d);
}
// Independent analytic cube checks verify sign and millimetre scale.
const cube = new BoxGeometry(2, 2, 2),
  pos = cube.getAttribute("position"),
  idx = cube.index,
  test = [];
for (let i = 0; i < idx.count; i += 3)
  test.push([0, 1, 2].map((j) => new Vector3().fromBufferAttribute(pos, idx.getX(i + j))));
assert.ok(Math.abs(signedDistance(new Vector3(0, 0, 0), test) + 1) < 1e-9);
assert.ok(Math.abs(signedDistance(new Vector3(3, 0, 0), test) - 2) < 1e-9);
cube.dispose();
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
console.log(
  `${side} parietal shell: ${surface.length} triangles, signed volume ${(volume(surface) / 1e6).toFixed(3)} L. Positive distance = exterior; negative = interior.`,
);
function summary(name, vertices) {
  const vals = vertices.map((p) => ({ p, d: signedDistance(p, surface) }));
  const outside = vals.filter((x) => x.d > 0).sort((a, b) => a.d - b.d);
  const q = (t) =>
    outside.length ? outside[Math.floor((outside.length - 1) * t)].d.toFixed(2) : "0.00";
  const worst = outside.at(-1);
  console.log(
    `${name}: ${outside.length}/${vals.length} outside; exterior mm p50 ${q(0.5)}, p90 ${q(0.9)}, p99 ${q(0.99)}, max ${q(1)}${
      worst
        ? "; max xyz mm " +
          worst.p
            .toArray()
            .map((x) => x.toFixed(2))
            .join(", ")
        : ""
    }`,
  );
}
const lungs = atlas.parts.filter(
  (p) => p.id.startsWith("FIT:lung-") && p.name.startsWith(side + " "),
);
assert.equal(
  lungs.length,
  options.right ? 14 : 13,
  "Review lung inventory before comparing baselines",
);
const visceral = atlas.parts.find((p) => p.id === "FIT:visceral-pleura-" + side[0].toLowerCase());
const all = [],
  anterior = [];
for (const p of [...lungs, visceral]) {
  const v = mesh(p).vertices;
  summary(`${p.id} ${p.name}`, v);
  if (p !== visceral) all.push(...v);
  // Preserve the original restricted anterior subset for longitudinal comparisons.
  if (/^FIT:lung-0[1-4]$/.test(p.id)) {
    const subset = v.filter((q) => q.y > 1300 && q.z > 0);
    summary(`${p.id} anterior y>1300 z>0`, subset);
    anterior.push(...subset);
  }
}
summary(`All ${side.toLowerCase()} lung vertices (including duplicated seams)`, all);
if (!options.right) summary("Upper lung anterior y>1300 z>0", anterior);
