// Test the displayed selection, source ID lookup, geometric side and
// source preservation together. Male atlas +X is the patient's left.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { nativeCatalog, prepareAtlas, searchAtlas } from "../app/discovery.ts";
import { correctMaleLaterality } from "../app/male-laterality.ts";

const root = new URL("../public/models/", import.meta.url);
const raw = JSON.parse(readFileSync(new URL("atlas.json", root), "utf8"));
const original = JSON.stringify(raw);
const atlas = prepareAtlas(raw);
const parts = new Map(atlas.parts.map((p) => [p.id, p]));
const source = new Map(raw.parts.map((p) => [p.id, p]));
const byId = (id) => searchAtlas(atlas, id)[0];
const native = nativeCatalog(atlas);
const cache = new Map();
function coordinates(p) {
  if (!cache.has(p.chunk))
    cache.set(p.chunk, readFileSync(new URL(basename(raw.chunks[p.chunk].url), root)));
  const b = cache.get(p.chunk);
  return new Float32Array(b.buffer, b.byteOffset + p.positions, p.vertexCount * 3);
}
const changed = new Set();
for (const [left, right] of [
  ["FJ1469M", "FJ1469"],
  ["FJ1736", "FJ1735"],
  ["FJ2742", "FJ2754"],
  ["FJ3589", "FJ3493"],
]) {
  for (const id of [left, right]) {
    changed.add(id);
    const p = parts.get(id);
    const counterpart = source.get(id === left ? right : left);
    assert.equal(p.name, counterpart.name);
    assert.equal(p.conceptId, counterpart.conceptId);
    assert.deepEqual(byId(p.conceptId).elements, [id]);
    assert.equal(byId(p.name).id, p.conceptId);
    assert.equal(byId(id).id, p.conceptId);
    const xyz = coordinates(p);
    let matching = 0;
    for (let i = 0; i < xyz.length; i += 3) {
      const x = xyz[i] * (id === left ? 1 : -1);
      // The left middle constrictor reaches across the midline at its raphe.
      assert.ok(x > (id === "FJ2742" ? -0.0015 : 0), id);
      if (x > 0) matching++;
    }
    assert.ok(matching / p.vertexCount >= 0.8, id);
  }
}
assert.ok(!native.parts.some((p) => p.id === "FJ1469M"));
assert.deepEqual(searchAtlas(native, "FMA37388")[0].elements, ["FJ1469"]);
assert.ok(!native.concepts.some((c) => c.id === "FMA37389"));
const thigh = parts.get("FJ2190");
changed.add(thigh.id);
assert.equal(thigh.conceptId, "REVIEW:FJ2190");
assert.deepEqual(byId(thigh.id).elements, [thigh.id]);
assert.ok(thigh.bounds[0][0] > 0);
assert.ok(thigh.bounds[0][1] > parts.get("FJ3260").bounds[1][1]);
assert.ok(thigh.bounds[1][1] < parts.get("FJ3259").bounds[1][1]);
assert.deepEqual(byId("Right fibular vein").elements, ["FJ2194", "FJ2200"]);
for (const id of ["FMA44885", "FMA44558", "FMA44330", "FMA44324", "FMA44323"])
  assert.ok(!byId(id).elements.includes(thigh.id));
// Reduced lesson manifests may omit a partner's original FMA concept.
for (const id of changed) {
  const only = [source.get(id)];
  const subset = correctMaleLaterality({
    ...raw,
    parts: only,
    concepts: raw.concepts
      .filter((c) => c.id === only[0].conceptId)
      .map((c) => ({ ...c, elements: [id] })),
  });
  assert.deepEqual(subset.parts[0].name, parts.get(id).name);
  assert.equal(subset.concepts.length, 1);
  assert.equal(subset.concepts[0].id, subset.parts[0].conceptId);
  assert.deepEqual(subset.concepts[0].elements, [id]);
}
assert.equal(parts.get("FJ1450").name, "External anal sphincter");
assert.equal(parts.get("FJ1450").conceptId, "FMA21930");
assert.equal(parts.get("FJ2041").name, "Right anterior segmental renal artery");
assert.equal(parts.get("FJ2044").name, "Right anterior segmental renal artery");
assert.equal(
  parts.get("BP43:FJ4285").name,
  "Lateral proper palmar digital branch of left median nerve to left middle finger",
);
assert.equal(parts.get("FJ1560").name, "Left intermediate tendon of digastric");
assert.equal(JSON.stringify(raw), original);
assert.deepEqual(correctMaleLaterality(atlas), atlas);
console.log(
  "Verified four bilateral male label pairs, isolated thigh vessel, native filtering and source IDs.",
);
