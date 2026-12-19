// Focused check using the same assembly, voxel fill and winding metric as the anatomy audit.
import fs from "node:fs";
import { loadFit, windingTester, voxelInterior } from "./lung-fit-tools.mjs";
// Optional geometry overrides permit scratch negative controls without modifying assets.
const arg = process.argv.slice(2);
if (arg.length && (arg.length !== 2 || arg[0] !== "--fixture"))
  throw new Error("Usage: node scripts/validate-lung-registration.mjs [--fixture path]");
const fixture = arg.length ? JSON.parse(fs.readFileSync(arg[1])) : {};
const { atlas, geo } = loadFit({ fixture });
const lung = atlas.parts
  .filter((p) => p.id.startsWith("FIT:lung"))
  .map((p) => {
    const { pos, idx } = geo(p);
    return {
      key: p.name.toLowerCase().replace(/ bronchopulmonary segment$/, ""),
      w: windingTester(pos, idx),
      pos,
      idx,
    };
  });
const inside = voxelInterior(lung);
// Baselines at b25485c; 0.5 percentage-point tolerance matches audit --check.
const baseline = [
  {
    name: "Left anterior basal segmental bronchial tree",
    key: "left anterior basal",
    own: 156 / 219,
    lung: 1,
  },
  {
    name: "Left medial basal segmental bronchial tree",
    key: "left medial basal",
    own: 102 / 141,
    lung: 138 / 141,
  },
];
let failed = false;
for (const expected of baseline) {
  let n = 0,
    hits = 0,
    contained = 0;
  for (const p of atlas.parts.filter((p) => p.name === expected.name)) {
    const { pos } = geo(p);
    for (let i = 0; i < pos.length; i += 6) {
      const [x, y, z] = pos.subarray(i, i + 3);
      n++;
      if (!inside(x, y, z)) continue;
      contained++;
      let best = null,
        score = 0.05;
      for (const s of lung) {
        const w = s.w(x, y, z);
        if (w > score) {
          best = s;
          score = w;
        }
      }
      if (best?.key === expected.key) hits++;
    }
  }
  if (!n) throw new Error("Missing airway tree: " + expected.name);
  const own = hits / n,
    whole = contained / n;
  console.log(
    `${expected.key}: named ${(own * 100).toFixed(2)}% (${hits}/${n}); whole lung ${(whole * 100).toFixed(2)}% (${contained}/${n})`,
  );
  if (own < expected.own - 0.005 || whole < expected.lung - 0.005) {
    console.error(
      `Regression: ${expected.key} falls more than 0.5 percentage points below baseline`,
    );
    failed = true;
  }
}
if (failed) process.exitCode = 1;
