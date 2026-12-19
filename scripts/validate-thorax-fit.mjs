import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import { Box3, Triangle, Vector3 } from "three";
import { assembleThorax, fittedThoraxIds } from "../app/thorax-fit.ts";
import { studyInThorax, thoraxTopics } from "../app/thorax-topics.ts";
import { prepareAtlas, searchAtlas, getRegions, nativeCatalog } from "../app/discovery.ts";
import { withGuides, hiddenGuides, guides, isGuide } from "../app/guides.ts";
import { abdomenLayerElements } from "../app/abdomen-layers.ts";
import { thoraxLayerElements } from "../app/thorax-layers.ts";
import { initial, visibleIds } from "../app/studio.ts";
import { provenanceOf } from "../app/anatomy.ts";
import { medicalCard } from "../app/medical-notes.ts";

const built = process.argv.includes("--built");
const root = new URL(built ? "../dist/models/" : "../public/models/", import.meta.url);
const read = (name) => readFileSync(new URL(basename(name), root));
const raw = JSON.parse(read("atlas.json"));
const full = built ? raw : assembleThorax(raw);
assert.equal(assembleThorax(full), full);
const female = JSON.parse(read("atlas-female.json"));
assert.equal(assembleThorax(female), female);
if (built) {
  const study = JSON.parse(read("study-male.json"));
  assert.equal(assembleThorax(study), study);
  assert.ok(!study.parts.some((p) => fittedThoraxIds.includes(p.id)));
}
const male = prepareAtlas(full),
  atlas = withGuides(male);
const chunk = full.chunks.find((c) => c.url.endsWith("male-thorax-fit.bin"));
const rawChunk = read(chunk.url),
  packed = read(chunk.gzip);
assert.equal(rawChunk.length, chunk.bytes);
assert.equal(packed.length, chunk.gzipBytes);
assert.ok(gunzipSync(packed).equals(rawChunk));
const native = nativeCatalog(atlas);
const normal = visibleIds(atlas, { ...initial("male"), hidden: hiddenGuides() });
const chest = getRegions(atlas).find((r) => r.id === "thorax").elements;
const stages = Array.from({ length: 8 }, (_, depth) => thoraxLayerElements(atlas, depth));
assert.equal(thoraxTopics.length, 10);
assert.equal(thoraxTopics.filter((t) => t.modeled).length, 3);
assert.deepEqual(
  new Set(thoraxTopics.filter((t) => t.modeled).map((t) => t.id)),
  new Set(fittedThoraxIds),
);
for (const t of thoraxTopics) {
  const target = searchAtlas(atlas, t.title)[0];
  assert.equal(target.id, t.id);
  const before = {
    ...initial("male"),
    only: chest,
    moveHistory: [{ id: "FJ2541" }],
    offsets: { FJ2541: [0.01, 0, 0] },
  };
  const scene = studyInThorax(atlas, before, chest, target);
  assert.equal(scene.moveHistory, before.moveHistory);
  assert.equal(scene.offsets, before.offsets);
  assert.ok(target.elements.every((id) => scene.only.includes(id) && scene.selected.includes(id)));
  assert.ok(chest.every((id) => scene.only.includes(id)));
  assert.ok(
    !scene.only.some((id) => isGuide(id) && scene.only.includes(id.replace("GUIDE:", "FIT:"))),
  );
  assert.equal(studyInThorax(native, before, chest, target), before);
}
const buffers = new Map();
function surface(id) {
  const p = male.parts.find((p) => p.id === id);
  assert.ok(p, id);
  if (!buffers.has(p.chunk)) buffers.set(p.chunk, read(male.chunks[p.chunk].url));
  const b = buffers.get(p.chunk);
  const xyz = new Float32Array(b.buffer, b.byteOffset + p.positions, 3 * p.vertexCount);
  const vertices = Array.from({ length: p.vertexCount }, (_, i) =>
    new Vector3().fromArray(xyz, i * 3).multiplyScalar(1000),
  );
  return { vertices, indices: new Uint32Array(b.buffer, b.byteOffset + p.indices, p.indexCount) };
}
for (const id of fittedThoraxIds) {
  const p = male.parts.find((p) => p.id === id);
  assert.equal(provenanceOf("male", id), "approximate");
  assert.ok(chest.includes(id) && normal.includes(id) && !native.parts.some((p) => p.id === id));
  assert.ok(medicalCard(p.name)?.reading);
  // The reservoir must have exactly one peel owner. Cross-region inspection
  // above should still work after moving it into the abdominal dissection.
  const abdominal = id === "FIT:cisterna-chyli" && abdomenLayerElements(male, 0).includes(id);
  const depth = abdominal ? -1 : id === "FIT:ligamentum-arteriosum" ? 6 : 7;
  stages.forEach((stage, i) => assert.equal(stage.includes(id), i <= depth, id + " stage " + i));
  const old = guides.find((g) => g.target.id === id.replace("FIT:", "GUIDE:"));
  assert.ok(hiddenGuides(old).includes(id));
  const { vertices: v, indices: f } = surface(id);
  const edges = new Set();
  let volume = 0;
  for (let i = 0; i < f.length; i += 3) {
    const [a, b, c] = f.subarray(i, i + 3);
    for (const [x, y] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      assert.ok(v[x] && v[y] && x !== y);
      const edge = x * v.length + y;
      assert.ok(!edges.has(edge));
      edges.add(edge);
    }
    assert.ok(new Triangle(v[a], v[b], v[c]).getArea() > 1e-7);
    volume += v[a].dot(new Vector3().crossVectors(v[b], v[c])) / 6;
  }
  for (const e of edges) assert.ok(edges.has((e % v.length) * v.length + Math.floor(e / v.length)));
  assert.equal(v.length - edges.size / 2 + f.length / 3, 2);
  assert.ok(volume > 0);
}
const duct = surface("FIT:thoracic-duct").vertices;
const sac = surface("FIT:cisterna-chyli").vertices;
const cord = surface("FIT:ligamentum-arteriosum").vertices;
assert.deepEqual(sac.slice(-12), duct.slice(0, 12));
const rings = (points) =>
  Array.from({ length: points.length / 12 }, (_, i) => {
    const ring = points.slice(i * 12, i * 12 + 12);
    const center = ring.reduce((a, b) => a.add(b), new Vector3()).divideScalar(12);
    return { center, radius: Math.max(...ring.map((x) => x.distanceTo(center))) };
  });
const path = rings(duct),
  reservoir = rings(sac);
assert.ok(reservoir.every((p) => p.center.x < 0));
const crossing = path.find((p) => p.center.x >= 0);
assert.ok(crossing.center.y > 1315 && crossing.center.y < 1355);
assert.ok(
  path.at(-1).center.x > 0 && path.at(-1).center.y < Math.max(...path.map((p) => p.center.y)),
);
const near = new Vector3(),
  tri = new Triangle(),
  box = new Box3();
function faces(id, fn) {
  const { vertices: v, indices: f } = surface(id);
  for (let i = 0; i < f.length; i += 3) fn(tri.set(v[f[i]], v[f[i + 1]], v[f[i + 2]]));
}
function contact(id, pts, limit) {
  const gaps = pts.map(() => Infinity);
  faces(id, (t) =>
    pts.forEach(
      (p, i) => (gaps[i] = Math.min(gaps[i], t.closestPointToPoint(p, near).distanceTo(p))),
    ),
  );
  assert.ok(Math.max(...gaps) < limit, id + " attachment gap " + Math.max(...gaps));
}
contact("FJ2924", cord.slice(0, 32), 0.002);
contact("FJ3411", cord.slice(-32), 0.002);
for (const k of [3485, 3486, 3482]) contact("FJ" + k, [path.at(-1).center], 0.5);

// Distance to a triangle cannot decrease faster than travel along the
// centerline. Subdivide only close calls until the entire tube clears it.
function safe(a, b, r, t, depth = 0) {
  const mid = a.clone().lerp(b, 0.5);
  const gap = t.closestPointToPoint(mid, near).distanceTo(mid) - r;
  if (gap > a.distanceTo(b) / 2) return true;
  return gap > 0 && depth < 12 && safe(a, mid, r, t, depth + 1) && safe(mid, b, r, t, depth + 1);
}
function check(route, ids) {
  const pieces = route.slice(1).map((row, i) => {
    const a = route[i].center,
      b = row.center,
      r = Math.max(route[i].radius, row.radius);
    return { a, b, r, bounds: new Box3().setFromPoints([a, b]).expandByScalar(r) };
  });
  const extent = new Box3();
  pieces.forEach((p) => extent.union(p.bounds));
  for (const id of ids)
    faces(id, (t) => {
      box.setFromPoints([t.a, t.b, t.c]);
      if (!box.intersectsBox(extent)) return;
      for (const { a, b, r, bounds } of pieces)
        if (bounds.intersectsBox(box)) assert.ok(safe(a, b, r, t), id + " at " + a.toArray());
    });
}
const obstacles = male.parts
  .filter(
    (p) =>
      [
        "skeletal",
        "digestive",
        "arterial",
        "venous",
        "respiratory",
        "cardiac",
        "connective",
        "muscular",
        "nervous",
        "lymphatic",
      ].includes(p.system) && !fittedThoraxIds.includes(p.id) && !["FJ3485", "FJ3486", "FJ3482"].includes(p.id),
  )
  .filter(
    (p) =>
      p.bounds[0][0] < 0.05 &&
      p.bounds[1][0] > -0.01 &&
      p.bounds[1][1] > 1.1 &&
      p.bounds[0][1] < 1.46,
  )
  .map((p) => p.id);
for (const system of ["nervous", "lymphatic", "muscular"]) {
  assert.ok(male.parts.some(p => p.system === system && obstacles.includes(p.id)), system);
}
check(path, obstacles);
check(reservoir, obstacles);
check(path.slice(0, -3), ["FJ3485", "FJ3486", "FJ3482"]);
console.log(
  "Verified all ten thorax targets, three reconstructed surfaces, both ligament attachments and lymphatic clearance against",
  obstacles.length,
  "adjacent meshes.",
);
