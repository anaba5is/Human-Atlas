// Check both assembled reference catalogues, not only a hand-built fixture.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assembleThorax } from "../app/thorax-fit.ts";
import { assembleMaleJoints } from "../app/male-joints.ts";
import { assembleMaleCns } from "../app/male-cns.ts";
import { assembleMaleThoraxNerves } from "../app/male-thorax-nerves.ts";
import { getRegions, nativeCatalog, prepareAtlas } from "../app/discovery.ts";
import { thoraxLayerElements, thoraxLayers } from "../app/thorax-layers.ts";

assert.ok(
  process.argv.length === 2 || (process.argv.length === 3 && process.argv[2] === "--built"),
);
const dir = new URL(
  process.argv[2] === "--built" ? "../dist/models/" : "../public/models/",
  import.meta.url,
);
const read = (name) => JSON.parse(readFileSync(new URL(name, dir), "utf8"));
const rawMale = read("atlas.json");
const male = prepareAtlas(
  assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(assembleThorax(rawMale)))),
);
const female = prepareAtlas(read("atlas-female.json"));

function verify(atlas, expectedIds) {
  const parts = new Map(atlas.parts.map((p) => [p.id, p]));
  const labels = thoraxLayers(atlas.sex);
  const lists = labels.map((_, depth) => thoraxLayerElements(atlas, depth));
  const stages = lists.map((ids, i) => {
    const set = new Set(ids);
    assert.equal(set.size, ids.length, `${atlas.sex} stage ${i} duplicates`);
    assert.ok(ids.length && ids.every((id) => parts.has(id)), `${atlas.sex} stage ${i} invalid ID`);
    if (i)
      assert.ok(
        ids.every((id) => lists[i - 1].includes(id)) && ids.length < lists[i - 1].length,
        `${atlas.sex} stage ${i} not a decreasing subset`,
      );
    return set;
  });
  for (const [id, depth] of expectedIds) {
    assert.ok(parts.has(id), `${atlas.sex} missing source ${id}`);
    for (let i = 0; i < stages.length; i++)
      assert.equal(
        stages[i].has(id),
        i <= depth,
        `${atlas.sex} ${id} at depth ${i}, expected peel ${depth}`,
      );
  }
  return stages;
}
const series = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => `FJ${a + i}`);
const coronary = [
  ...series(2657, 2665),
  "FJ2670",
  "FJ2676",
  ...series(2701, 2713),
  ...series(2727, 2729),
  ...series(2732, 2736),
];
assert.equal(coronary.length, 32);
const maleParts = new Map(male.parts.map((part) => [part.id, part]));
for (const [ids, pattern, system] of [
  [series(2657, 2665), /^Anterior interventricular vein$/, "venous"],
  [["FJ2670", "FJ2676"], /^Right conus artery$/, "arterial"],
  [["FJ2701", "FJ2702", ...series(2706, 2713)], /^Posterior vein of left ventricle$/, "venous"],
  [series(2703, 2705), /^Left marginal vein$/, "venous"],
  [series(2727, 2729), /^Right marginal vein$/, "venous"],
  [series(2732, 2734), /^Septal branch of anterior interventricular artery$/, "arterial"],
  [
    ["FJ2735", "FJ2736"],
    /^(First|Second) septal branch of right posterior interventricular artery$/,
    "arterial",
  ],
])
  for (const id of ids) {
    assert.match(maleParts.get(id)?.name ?? "", pattern, id + " source label");
    assert.equal(maleParts.get(id)?.system, system, id + " source system");
  }
const femaleParts = new Map(female.parts.map((part) => [part.id, part]));
assert.equal(femaleParts.get("HRAF0731")?.name, "Descending aorta a");
assert.equal(femaleParts.get("HRAF0732")?.name, "Descending aorta b");
assert.equal(femaleParts.get("HRAF0814")?.name, "Thymus lobe (left)");
assert.equal(femaleParts.get("HRAF0815")?.name, "Thymus lobe (right)");
const maleExpected = [
  ...["FJ1451", "FJ1451M", "FJ1454", "FJ1454M", "FJ1455", "FJ1455M"].map((id) => [id, 0]),
  ...[
    "FJ3231",
    "FJ3340",
    "FJ1937",
    "FJ1972",
    "ZA:intercostal-nerves-l",
    "ZA:intercostal-nerves-r",
  ].map((id) => [id, 1]),
  ["ZA:pleura", 2],
  ...["FIT:visceral-pleura-l", "FIT:visceral-pleura-r"].map((id) => [id, 3]),
  ...["FJ2541", "FJ2450", "FJ2539", "FJ3150", "FJ3151", "ZA:lymph-prepericardial"].map((id) => [
    id,
    4,
  ]),
  ...["FIT:fibrous-pericardium", "FIT:phrenic-l", "FIT:phrenic-r", "ZA:lymph-pericardial-lat"].map(
    (id) => [id, 5],
  ),
  ...[
    "FJ2924",
    "FJ3019",
    "FJ3482",
    "FJ3583",
    "ZA:vagus-l",
    "ZA:vagus-r",
    "FIT:recurrent-laryngeal-l",
    "FIT:recurrent-laryngeal-r",
    ...coronary,
  ].map((id) => [id, 6]),
  ...["FJ1931", "FJ2563", "FJ3416", "FJ3434", "FIT:thoracic-duct", "ZA:lymph-paratracheal"].map(
    (id) => [id, 7],
  ),
];
const femaleExpected = [
  ...["HRAF0006", "HRAF0014"].map((id) => [id, 0]),
  ...[
    "HRAF0823",
    "BH:RIB_4_LEFT",
    "BH:RIB_4_RIGHT",
    "BH:COSTAL_CARTILAGES_LEFT",
    "BH:COSTAL_CARTILAGES_RIGHT",
  ].map((id) => [id, 1]),
  ...["HRAF0776", "HRAF0778", "HRAF0814", "HRAF0815"].map((id) => [id, 2]),
  ...[
    "HRAF0616",
    "HRAF0618",
    "FIT:brachiocephalic-vein-left",
    "FIT:brachiocephalic-vein-right",
  ].map((id) => [id, 3]),
  ...["HRAF0731", "HRAF0831", "HRAF0842", "FIT:diaphragm", "FIT:esophagus"].map((id) => [id, 4]),
];
const m = verify(male, maleExpected),
  f = verify(female, femaleExpected);
// Name-like structures elsewhere or with the wrong tissue system must not be
// swept into the cardiac layer by the new targeted matching rule.
const synthetic = {
  ...male,
  parts: [
    ...male.parts,
    { ...maleParts.get("FJ2703"), id: "TEST:marginal", name: "Left marginal vein of liver" },
    { ...maleParts.get("FJ2670"), id: "TEST:wrong-system", system: "digestive" },
  ],
};
for (const id of ["TEST:marginal", "TEST:wrong-system"])
  assert.ok(!thoraxLayerElements(synthetic, 0).includes(id), id);
assert.ok(!m[0].has("FIT:cisterna-chyli"));
assert.ok(!f[0].has("HRAF0732"), "distal descending aorta is not a thorax-only part");
const missing = getRegions(male)
  .find((r) => r.id === "thorax")
  .elements.filter((id) => !m[0].has(id))
  .sort();
assert.deepEqual(missing, ["FJ3485", "FJ3486", "FIT:cisterna-chyli"].sort());
const femaleRegion = getRegions(female).find((r) => r.id === "thorax").elements;
assert.ok(femaleRegion.every((id) => f[0].has(id)));
// In native-only mode no supplemental structures leak back through regional groups.
for (const atlas of [male, female]) {
  const native = nativeCatalog(atlas),
    allowed = new Set(native.parts.map((p) => p.id));
  for (let i = 0; i < thoraxLayers(atlas.sex).length; i++) {
    const ids = thoraxLayerElements(native, i);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(
      ids.every((id) => allowed.has(id)),
      `${atlas.sex} native depth ${i}`,
    );
  }
}
console.log(
  `Verified male ${m.length} and female ${f.length} stages, ${coronary.length} coronary branch meshes, bilateral structures, native filtering, and expected omissions.`,
);
