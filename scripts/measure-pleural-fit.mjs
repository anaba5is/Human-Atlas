// Measure vertex-to-surface distances on the assembled male atlas, in mm.
import fs from "node:fs";
import { parseArgs } from "node:util";
import assert from "node:assert/strict";
import { Vector3, BoxGeometry } from "three";
import { loadFit, signedDistance, volume } from "./lung-fit-tools.mjs";
const { values: options } = parseArgs({
  options: {
    fixture: { type: "string" },
    "without-phrenic": { type: "boolean" },
    right: { type: "boolean" },
    check: { type: "boolean" },
  },
});
const fixture = options.fixture ? JSON.parse(fs.readFileSync(options.fixture)) : {};
const { atlas, mesh, shellFor } = loadFit({ includePhrenic: !options["without-phrenic"], fixture });
const side = options.right ? "Right" : "Left";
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
const surface = shellFor(side);
console.log(
  `${side} parietal shell: ${surface.length} triangles, signed volume ${(volume(surface) / 1e6).toFixed(3)} L. Positive distance = exterior; negative = interior.`,
);
// Numerical tolerances guard against deterioration of this fit. They have
// no clinical interpretation. Check counts separately to expose resampling.
const limits = options.right
  ? { lung: [5740, 2017, 19.14], visceral: [3002, 1902, 20.03] }
  : { lung: [4865, 1338, 26.68], visceral: [3002, 1491, 28.16], anterior: [516, 92, 8.12] };
const measured = new Map();
function summary(name, vertices, limit) {
  if (options.check && !limit) return;
  const vals = vertices.map((p) => {
    if (!measured.has(p)) measured.set(p, signedDistance(p, surface));
    return { p, d: measured.get(p) };
  });
  assert.ok(
    vals.every((x) => Number.isFinite(x.d)),
    name + " has non-finite distances",
  );
  const outside = vals.filter((x) => x.d > 0).sort((a, b) => a.d - b.d);
  const q = (t) =>
    outside.length ? outside[Math.floor((outside.length - 1) * t)].d.toFixed(2) : "0.00";
  const worst = outside.at(-1);
  if (options.check) {
    const [samples, exterior, max] = limit;
    assert.equal(
      vals.length,
      samples,
      name + " sample set changed. Review the fit before updating the baseline.",
    );
    assert.ok(
      outside.length <= exterior,
      name + " exterior vertex count increased to " + outside.length,
    );
    assert.ok(
      (worst?.d ?? 0) <= max + 0.01,
      name + " maximum projection increased to " + q(1) + " mm",
    );
  }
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
  summary(`${p.id} ${p.name}`, v, p === visceral ? limits.visceral : undefined);
  if (p !== visceral) all.push(...v);
  // Preserve the original restricted anterior subset for longitudinal comparisons.
  if (/^FIT:lung-0[1-4]$/.test(p.id)) {
    const subset = v.filter((q) => q.y > 1300 && q.z > 0);
    summary(`${p.id} anterior y>1300 z>0`, subset);
    anterior.push(...subset);
  }
}
summary(`All ${side.toLowerCase()} lung vertices (including duplicated seams)`, all, limits.lung);
if (!options.right) summary("Upper lung anterior y>1300 z>0", anterior, limits.anterior);
