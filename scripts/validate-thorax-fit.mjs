import { assembleMaleCns, maleCnsIds } from "../app/male-cns.ts";
import { assembleMaleJoints } from "../app/male-joints.ts";
import { assembleMaleThoraxNerves, maleThoraxNerveIds } from "../app/male-thorax-nerves.ts";
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import { Box3, BoxGeometry, Triangle, Vector3, Ray } from "three";
import { crossingPoints } from "./thorax-contact-tools.mjs";
import { PRACTICALS } from "../app/practicals.ts";
import { landmarkDrills } from "../app/landmark-drills.ts";
import { assembleThorax, fittedThoraxIds } from "../app/thorax-fit.ts";
import { studyInThorax, thoraxTopics } from "../app/thorax-topics.ts";
import { prepareAtlas, searchAtlas, getRegions, nativeCatalog } from "../app/discovery.ts";
import { withGuides, hiddenGuides, guides, isGuide } from "../app/guides.ts";
import { abdomenLayerElements } from "../app/abdomen-layers.ts";
import { backLayerElements } from "../app/region-layers.ts";
import { thoraxLayerElements } from "../app/thorax-layers.ts";
import { initial, visibleIds } from "../app/studio.ts";
import { provenanceOf, thoraxFitNote } from "../app/anatomy.ts";
import { medicalCard } from "../app/medical-notes.ts";

for (const id of ['ZA:pleura', 'FIT:visceral-pleura-l', 'FIT:visceral-pleura-r']) {
  assert.match(thoraxFitNote('male', [id]), /cross in places/);
  assert.equal(thoraxFitNote('female', [id]), undefined);
}
assert.match(thoraxFitNote('male', ['FJ2539', 'FIT:lung-13']), /segment boundaries/);
assert.equal(thoraxFitNote('male', ['FJ2539']), undefined);
assert.match(thoraxFitNote('male', ['FJ1931', 'FIT:thoracic-duct']), /lymphatic/);
assert.match(thoraxFitNote('male', ['FIT:ligamentum-arteriosum']), /vascular landmarks/);
for (const id of maleThoraxNerveIds) assert.match(thoraxFitNote('male', [id]), /estimated path/);

const built = process.argv.includes("--built");
const pub = new URL("../public/models/", import.meta.url);
const root = built ? new URL("../dist/models/", import.meta.url) : pub;
const read = (name, dir = root) => readFileSync(new URL(basename(name), dir));
const raw = JSON.parse(read("atlas.json"));
const full = built ? raw : assembleThorax(raw);
assert.equal(assembleThorax(full), full);
const female = JSON.parse(read("atlas-female.json"));
assert.equal(assembleThorax(female), female);
if (built) {
  const study = JSON.parse(read("study-male.json"));
  assert.equal(assembleThorax(study), study);
  // The ligament is an estimated landmark for the left recurrent loop.
  // Do not let fitted thorax markers become assessment or drill targets.
  const landmark = "FIT:ligamentum-arteriosum";
  const fitted = study.parts.filter((p) => fittedThoraxIds.includes(p.id));
  assert.deepEqual(fitted.map((p) => p.id), [landmark]);
  assert.equal(provenanceOf("male", landmark), "approximate");
  const contexts = PRACTICALS.flatMap(lab => lab.steps.flatMap((step, i) =>
    step.only.includes(landmark) ? [[lab.id, i + 1]] : [],
  ));
  assert.deepEqual(contexts, [["mediastinal-nerve-routes", 4]]);
  for (const lab of PRACTICALS) {
    for (const step of lab.steps) assert.ok(!step.highlight.includes(landmark));
    for (const q of lab.questions) assert.ok(!q.only.some(id => fittedThoraxIds.includes(id)));
  }
  for (const item of landmarkDrills) assert.ok(!item.ids.some(id => fittedThoraxIds.includes(id)));
}
const male = prepareAtlas(assembleMaleThoraxNerves(assembleMaleCns(full))),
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
assert.equal(thoraxTopics.filter((t) => t.modeled).length, 5);
assert.deepEqual(
  new Set(thoraxTopics.filter((t) => t.modeled).map((t) => t.id)),
  new Set([...fittedThoraxIds, "FIT:phrenic", "FIT:recurrent-laryngeal"]),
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
const buffers = new WeakMap();
function surface(id, source = male) {
  const p = source.parts.find((p) => p.id === id);
  assert.ok(p, id);
  const info = source.chunks[p.chunk];
  if (!buffers.has(info))
    buffers.set(
      info,
      read(info.url, built && source !== male && source !== full ? pub : root),
    );
  const b = buffers.get(info);
  const xyz = new Float32Array(b.buffer, b.byteOffset + p.positions, 3 * p.vertexCount);
  const vertices = Array.from({ length: p.vertexCount }, (_, i) =>
    new Vector3().fromArray(xyz, i * 3).multiplyScalar(1000),
  );
  return { vertices, indices: new Uint32Array(b.buffer, b.byteOffset + p.indices, p.indexCount) };
}
// These meshes are registered from different donors. Bound the existing
// discrepancy and keep the nerve comparison below the crossing region.
function contactFaces(id) {
  const {vertices, indices} = surface(id);
  const faces = [];
  for (let i = 0; i < indices.length; i += 3) {
    const points = [0, 1, 2].map(k => vertices[indices[i + k]]);
    faces.push({points, box: new Box3().setFromPoints(points)});
  }
  return faces;
}
const nerveView = PRACTICALS.find(lab => lab.id === "mediastinal-nerve-routes").steps[2];
for (const [nerve, vessel, limit] of [
  ["ZA:vagus-r", "FJ2539", 28],
  ["ZA:vagus-l", "FJ2450", 33],
  ["ZA:vagus-l", "FJ3411", 26],
]) {
  const other = contactFaces(vessel);
  let count = 0;
  for (const a of contactFaces(nerve)) {
    for (const b of other) {
      if (!a.box.intersectsBox(b.box)) continue;
      const hits = crossingPoints(a.points,b.points);
      if (!hits.length) continue;
      count++;
      if (nerve === "ZA:vagus-r")
        assert.ok(hits.every(p => p.y > nerveView.focusBounds[1][1] * 1000),
          "The vagus close-up includes the known bronchial crossing");
    }
  }
  assert.ok(count <= limit, nerve + " / " + vessel + " crossing pairs increased to " + count);
  if (count) assert.match(thoraxFitNote("male", [nerve]), /intersects/);
  console.log(nerve, vessel, count, "crossing triangle pairs");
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
function faces(id, fn, source = male) {
  const { vertices: v, indices: f } = surface(id, source);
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
function check(route, ids, source = male) {
  const pieces = route.slice(1).map((row, i) => {
    const a = route[i].center,
      b = row.center,
      r = Math.max(route[i].radius, row.radius);
    return { a, b, r, bounds: new Box3().setFromPoints([a, b]).expandByScalar(r) };
  });
  const extent = new Box3();
  pieces.forEach((p) => extent.union(p.bounds));
  const catalog = new Map(source.parts.map((p) => [p.id, p]));
  for (const id of ids) {
    const bounds = catalog.get(id).bounds;
    const envelope = new Box3(...bounds.map((v) => new Vector3(...v).multiplyScalar(1000)));
    if (!extent.intersectsBox(envelope.expandByScalar(0.05))) continue;
    faces(
      id,
      (t) => {
        box.setFromPoints([t.a, t.b, t.c]);
        if (!box.intersectsBox(extent)) return;
        for (const { a, b, r, bounds } of pieces)
          if (bounds.intersectsBox(box)) assert.ok(safe(a, b, r, t), id + " at " + a.toArray());
      },
      source,
    );
  }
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
      ].includes(p.system) &&
      !fittedThoraxIds.includes(p.id) &&
      !["FJ3485", "FJ3486", "FJ3482"].includes(p.id),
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
  assert.ok(
    male.parts.some((p) => p.system === system && obstacles.includes(p.id)),
    system,
  );
}
check(path, obstacles);
check(reservoir, obstacles);
check(path.slice(0, -3), ["FJ3485", "FJ3486", "FJ3482"]);
console.log(
  "Verified all ten thorax targets, five reconstructed topics, both ligament attachments and lymphatic clearance against",
  obstacles.length,
  "adjacent meshes.",
);

// Test the CNS and bilateral thoracic nerve supplements against the complete
// assembly. In --built mode, dist/models/atlas.json already contains them.
const base = built
  ? assembleMaleJoints(
      assembleThorax(JSON.parse(readFileSync(new URL("../public/models/atlas.json", import.meta.url)))),
    )
  : full;
const cns = assembleMaleCns(base);
const recurrentOnly = assembleMaleThoraxNerves(cns, false);
const combined = built ? full : assembleMaleThoraxNerves(cns);
assert.equal(assembleMaleCns(cns), cns);
assert.equal(assembleMaleCns(combined), combined);
assert.equal(assembleMaleThoraxNerves(combined), combined);
assert.equal(assembleMaleCns(female), female);
assert.equal(assembleMaleThoraxNerves(female), female);
assert.equal(maleCnsIds.length, 19);
assert.equal(maleThoraxNerveIds.length, 4);
assert.equal(combined.parts.length, base.parts.length + 23);
assert.equal(new Set(combined.parts.map((p) => p.id)).size, combined.parts.length);
assert.equal(
  combined.triangles,
  combined.parts.reduce((n, p) => n + p.indexCount / 3, 0),
);
for (const c of combined.chunks.slice(base.chunks.length)) {
  const raw = read(c.url),
    zipped = read(c.gzip);
  assert.equal(raw.length, c.bytes);
  assert.equal(zipped.length, c.gzipBytes);
  assert.ok(gunzipSync(zipped).equals(raw), c.url);
}
for (const p of combined.parts.slice(0, base.parts.length)) {
  const old = base.parts.find((q) => q.id === p.id);
  if (combined.chunks[p.chunk].url === base.chunks[old.chunk].url) continue;
  assert.match(p.id, /^(FIT:lung-\d+|FIT:visceral-pleura-[lr]|ZA:pleura)$/);
  const a = surface(p.id, base),
    b = surface(p.id, combined);
  assert.deepEqual(a.indices, b.indices);
  assert.equal(a.vertices.length, b.vertices.length);
  a.vertices.forEach((v, i) => {
    assert.equal(v.y, b.vertices[i].y);
    assert.equal(v.z, b.vertices[i].z);
    assert.ok(v.distanceTo(b.vertices[i]) < 18);
  });
}
for (const id of [...maleCnsIds, ...maleThoraxNerveIds]) {
  const { vertices: v, indices: f } = surface(id, combined);
  const edges = new Set();
  let volume = 0;
  for (let i = 0; i < f.length; i += 3) {
    const a = f[i],
      b = f[i + 1],
      c = f[i + 2];
    assert.ok(new Triangle(v[a], v[b], v[c]).getArea() > 1e-7, id);
    volume += v[a].dot(new Vector3().crossVectors(v[b], v[c])) / 6;
    for (const [u, w] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const e = u * v.length + w;
      assert.ok(!edges.has(e), id);
      edges.add(e);
    }
  }
  assert.ok(volume > 0, id);
  for (const e of edges)
    assert.ok(edges.has((e % v.length) * v.length + Math.floor(e / v.length)), id);
}
function distance(id, point) {
  let gap = Infinity;
  faces(
    id,
    (t) => {
      gap = Math.min(gap, t.closestPointToPoint(point, near).distanceTo(point));
    },
    combined,
  );
  return gap;
}
function rayDistance(id, point, x, y = 0, z = 0) {
  const ray = new Ray(point, new Vector3(x, y, z));
  let gap = Infinity;
  faces(
    id,
    (t) => {
      if (ray.intersectTriangle(t.a, t.b, t.c, false, near))
        gap = Math.min(gap, near.distanceTo(point));
    },
    combined,
  );
  return gap;
}
const cordGroup = cns.concepts.find((c) => c.id === "FMA7647");
assert.ok(cordGroup.elements.includes("FJ1737") && cordGroup.elements.length === 4);
const spinal = surface("ZA:cns-cord-white", combined).vertices;
const lumbar = surface("ZA:cns-cauda-equina", combined).vertices;
assert.ok(Math.abs(Math.min(...spinal.map((p) => p.y)) - meshMidpoint("FJ3212")) < 2);
assert.ok(
  Math.abs(
    Math.max(...spinal.map((p) => p.y)) - Math.min(...surface("FJ1769").vertices.map((p) => p.y)),
  ) < 2,
);
assert.ok(lumbar.every((p) => p.y > 985 && p.y < 1125) && lumbar.some((p) => p.y < 995));
function meshMidpoint(id) {
  const [a, b] = combined.parts.find((p) => p.id === id).bounds;
  return (a[1] + b[1]) * 500;
}
for (const id of maleCnsIds) {
  const part = cns.parts.find((p) => p.id === id);
  if (id.endsWith("-l") || id.endsWith("-r")) {
    const sign = id.endsWith("-l") ? 1 : -1;
    assert.ok(sign * (part.bounds[0][0] + part.bounds[1][0]) > 0, id);
  }
  assert.equal(part.system, id.includes("sinus") ? "venous" : "nervous");
  assert.equal(provenanceOf("male", id), "registered");
  assert.ok(medicalCard(part.name)?.reading, part.name);
}
for (const id of maleThoraxNerveIds) {
  const part = combined.parts.find((p) => p.id === id);
  assert.equal(provenanceOf("male", id), "approximate", id);
  assert.ok(medicalCard(part.name)?.reading, part.name);
}
const catalog = prepareAtlas(combined);
const thoraxPericardium = thoraxLayerElements(catalog, 5);
const thoraxHeart = thoraxLayerElements(catalog, 6);
const thoraxPosterior = thoraxLayerElements(catalog, 7);
for (const id of ["FIT:phrenic-l", "FIT:phrenic-r"]) {
  assert.ok(thoraxPericardium.includes(id) && !thoraxHeart.includes(id), id + " thorax layer");
}
for (const id of ["FIT:recurrent-laryngeal-l", "FIT:recurrent-laryngeal-r"]) {
  assert.ok(thoraxHeart.includes(id) && !thoraxPosterior.includes(id), id + " thorax layer");
}
const backDeep = backLayerElements(catalog, 3);
for (const id of [
  "ZA:cns-cord-white",
  "ZA:cns-cord-anterior-horns",
  "ZA:cns-cord-posterior-horns",
  "ZA:cns-cauda-equina",
]) {
  assert.ok(backDeep.includes(id), id + " back layer 3");
}
for (const [query, id] of [
  ["spinal cord", "FMA7647"],
  ["cauda equina", "ZA:cns-cauda-equina"],
  ["dural venous sinuses", "ZA:cns-dural-sinuses"],
  ["left cavernous sinus", "ZA:cns-cavernous-sinus-l"],
  ["right recurrent laryngeal nerve", "FIT:recurrent-laryngeal-r"],
  ["left phrenic nerve", "FIT:phrenic-l"],
])
  assert.ok(
    searchAtlas(catalog, query).some((c) => c.id === id),
    query,
  );
assert.ok(
  !nativeCatalog(catalog).parts.some(
    (p) => maleThoraxNerveIds.includes(p.id) || maleCnsIds.includes(p.id),
  ),
);

// A path wholly inside an obstacle can pass a surface-only test. Establish
// exteriority at the first point by oriented solid angle. The continuous
// capsule test above then rules out entry anywhere along the curve.
function isExterior(point, visitFaces) {
  let angle = 0;
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    cross = new Vector3();
  visitFaces((t) => {
    a.subVectors(t.a, point).normalize();
    b.subVectors(t.b, point).normalize();
    c.subVectors(t.c, point).normalize();
    angle += 2 * Math.atan2(a.dot(cross.crossVectors(b, c)), 1 + a.dot(b) + b.dot(c) + c.dot(a));
  });
  return Math.abs(angle) < 2 * Math.PI;
}
function exterior(point, id, source) {
  const p = source.parts.find((p) => p.id === id);
  if (
    id === "FJ2810" ||
    point.toArray().some((x, i) => x < 1000 * p.bounds[0][i] || x > 1000 * p.bounds[1][i])
  )
    return;
  assert.ok(isExterior(point, (visit) => faces(id, visit, source)), id + " encloses route origin");
}

// Exercise the containment guard with a closed surface: a route shifted
// wholly inside an obstacle does not intersect its surface, but must fail.
const testBox = new BoxGeometry(2, 2, 2);
const pos = testBox.getAttribute("position"), idx = testBox.index;
const visitBox = (visit) => {
  for (let i = 0; i < idx.count; i += 3) {
    const point = (j) => new Vector3().fromBufferAttribute(pos, idx.getX(i + j));
    visit(new Triangle(point(0), point(1), point(2)));
  }
};
assert.ok(isExterior(new Vector3(2, 0, 0), visitBox));
assert.ok(!isExterior(new Vector3(0, 0, 0), visitBox), "enclosed regression must fail");
testBox.dispose();

// The clearance checks above only detect crossings; also reject a duct or
// reservoir that starts inside an adjacent mesh. Venous attachment is exempt.
for (const route of [path, reservoir])
  for (const id of obstacles) exterior(route[0].center, id, male);

for (const id of maleThoraxNerveIds) {
  const { vertices: v } = surface(id, combined);
  assert.equal(v.length % 12, 0);
  const course = rings(v);

  const sign = id.endsWith("-l") ? 1 : -1;
  const recurrent = id.includes("recurrent");
  assert.ok(course.every((p) => p.center.x * sign > 0 && p.radius > 0.34 && p.radius < 0.57));
  const all = combined.parts.map((p) => p.id).filter((k) => k !== id);
  assert.ok(all.length > 529);
  for (const key of all) exterior(course[0].center, key, combined);
  check(course, all, combined);
  const start = course[0].center,
    end = course.at(-1).center;
  if (recurrent) {
    check(
      course,
      recurrentOnly.parts.filter((p) => p.id !== id).map((p) => p.id),
      recurrentOnly,
    );
    assert.ok(distance(sign > 0 ? "ZA:vagus-l" : "ZA:vagus-r", start) < 1.5, id);
    assert.ok(distance("FJ2769", end) < 2.5, id);
    const turn = course.reduce((a, b) => (a.center.y < b.center.y ? a : b)).center;
    assert.ok(turn.y < start.y - 3 && end.y > turn.y + 30);
    if (sign > 0) {
      assert.ok(
        course.some(
          ({ center: q }) => q.z < -17 && q.x > 23 && q.y < 1368 && distance("FJ3411", q) < 5,
        ),
      );
      assert.ok(
        course.some(
          ({ center: q }) => q.z < -17 && q.x > 23 && distance("FIT:ligamentum-arteriosum", q) < 6,
        ),
      );
    } else {
      assert.ok(turn.y < 1412 && distance("FJ3579", turn) < 7);
      const bend = course
        .filter(({ center: q }) => Math.abs(q.y - 1420) < 1)
        .map((p) => p.center.z);
      assert.ok(Math.max(...bend) > 6 && Math.min(...bend) < -2);
    }
    const ascent = course.slice(course.findIndex((p) => p.center === turn));
    const levels =
      sign > 0 ? [1380, 1390, 1400, 1410, 1425, 1435, 1445, 1455, 1465] : [1435, 1445, 1455, 1465];
    for (const y of levels) {
      const q = ascent.find((p) => p.center.y >= y).center;
      assert.ok(
        distance("FJ2541", q) < 5 && distance("FJ2563", q) < 6,
        id + " tracheoesophageal groove " + y,
      );
    }
    const artery = sign > 0 ? "FJ3411" : "FJ3579";
    assert.ok(
      course.some(({ center: q }) => q.y < turn.y + 6 && rayDistance(artery, q, 0, 1, 0) < 8),
      id + " arterial loop",
    );
    const ascending = ascent.filter((p) => p.center.y >= 1427 && p.center.y < 1450);
    assert.ok(ascending.length > 30);
    assert.ok(ascending.every(({ center: q }) => Math.abs(q.x) < 17 && q.z < 0));
  } else {
    const scalene = sign > 0 ? "FJ1570" : "FJ1592";
    assert.ok(distance(scalene, start) < 2);
    for (const y of [1478, 1470, 1460, 1450]) {
      const q = course.find((p) => p.center.y <= y).center;
      assert.ok(rayDistance(scalene, q, 0, 0, -1) < 5, id + " anterior scalene " + y);
    }
    assert.ok(distance("FJ3131", end) < 0.8);
    const hilum = combined.parts.find((p) => p.name === (sign > 0 ? "Left hilum" : "Right hilum"));
    assert.ok(hilum);
    const root = course.filter(({ center: q }) => q.y > 1310 && q.y < 1340);
    assert.ok(root.length > 50 && root.every(({ center: q }) => q.z > hilum.bounds[1][2] * 1000));
    for (const y of [1280, 1300, 1320, 1340]) {
      const q = course.find((p) => p.center.y <= y).center;
      const medial = rayDistance("FIT:fibrous-pericardium", q, -sign);
      const lateral = rayDistance("ZA:pleura", q, sign);
      assert.ok(
        medial > 0.56 && medial < 15 && lateral > 0.56 && lateral < 7,
        id + " mediastinal interval " + y,
      );
    }
  }
  console.log(id, course.length, "rings checked against", all.length, "other atlas records.");
}

// The local pulmonary fit must also preserve clearance of the previously
// reconstructed duct and reservoir. Never shift a native part in the fit.
const overlays = combined.parts.filter(
  (p, i) => i < base.parts.length && combined.chunks[p.chunk].url !== base.chunks[base.parts[i].chunk].url,
);
check(
  path,
  overlays.map((p) => p.id),
  combined,
);
check(
  reservoir,
  overlays.map((p) => p.id),
  combined,
);
for (const p of [...overlays, ...combined.parts.slice(base.parts.length)]) {
  const { vertices } = surface(p.id, combined);
  const bounds = new Box3().setFromPoints(vertices);
  assert.ok(bounds.min.distanceTo(new Vector3(...p.bounds[0]).multiplyScalar(1000)) < 0.001, p.id);
  assert.ok(bounds.max.distanceTo(new Vector3(...p.bounds[1]).multiplyScalar(1000)) < 0.001, p.id);
}
if (built) {
  const study = JSON.parse(read("study-male.json"));
  assert.equal(assembleMaleCns(study), study);
  assert.equal(assembleMaleThoraxNerves(study), study);
}
