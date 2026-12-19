// Non-coplanar surface-crossing inventory; positions and output are mm.
import assert from "node:assert/strict";
import { Box3, Vector3 } from "three";
import { loadFit } from "./lung-fit-tools.mjs";
import { crossingPoints, validateGeometry } from "./thorax-contact-tools.mjs";

assert.equal(process.argv.length, 2, "This audit takes no arguments");
const valid = { pos: [0, 0, 0, 0.001, 0, 0, 0, 0.001, 0], idx: [0, 1, 2] };
validateGeometry(valid, "control");
for (const bad of [
  { ...valid, idx: [0, 1, 3] },
  { ...valid, pos: [NaN, ...valid.pos.slice(1)] },
  { ...valid, idx: [0, 1, 1] },
  { ...valid, idx: [0, 1] },
])
  assert.throws(() => validateGeometry(bad, "bad control"));
const pt = (x, y, z) => new Vector3(x, y, z);
const a = [pt(-1, -1, 0), pt(1, -1, 0), pt(0, 1, 0)];
const b = [pt(0, 0, -1), pt(0, 0, 1), pt(0.5, 0, 1)];
assert.ok(
  crossingPoints(a, b).some((p) => p.distanceTo(pt(0, 0, 0)) < 1e-9),
  "crossing control",
);
assert.equal(
  crossingPoints(
    a,
    b.map((p) => p.clone().add(pt(0, 0, 10))),
  ).length,
  0,
  "separation control",
);
assert.equal(
  crossingPoints(
    a,
    a.map((p) => p.clone().add(pt(0, 0, 0.001))),
  ).length,
  0,
  "near parallel surfaces do not cross",
);
assert.equal(crossingPoints(a, a).length, 0, "coplanar pairs are intentionally not detected");
const base = loadFit({ includePhrenic: false }),
  combined = loadFit();
const obstacleParts = combined.atlas.parts.filter(
  (p) =>
    p.id === "FJ3131" ||
    /^(Left|Right) (first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) rib$/.test(
      p.name,
    ),
);
assert.equal(obstacleParts.length, 25, "expected diaphragm and 24 separate ribs");
const size = 15,
  grid = new Map(),
  obstacles = [];
function cells(box, callback) {
  const lo = box.min.toArray().map((x) => Math.floor(x / size)),
    hi = box.max.toArray().map((x) => Math.floor(x / size));
  for (let x = lo[0]; x <= hi[0]; x++)
    for (let y = lo[1]; y <= hi[1]; y++)
      for (let z = lo[2]; z <= hi[2]; z++) callback(`${x},${y},${z}`);
}
function face(pos, idx, i) {
  return [idx[i], idx[i + 1], idx[i + 2]].map((k) =>
    pt(pos[3 * k] * 1000, pos[3 * k + 1] * 1000, pos[3 * k + 2] * 1000),
  );
}
for (const p of obstacleParts) {
  const { pos, idx } = combined.geo(p);
  validateGeometry({ pos, idx }, p.id);
  const old = base.geo(base.atlas.parts.find((q) => q.id === p.id));
  assert.deepEqual(pos, old.pos, p.id + " obstacle positions changed");
  assert.deepEqual(idx, old.idx, p.id + " obstacle indices changed");
  for (let i = 0; i < idx.length; i += 3) {
    const f = face(pos, idx, i),
      box = new Box3().setFromPoints(f),
      j = obstacles.push({ part: p, f, box }) - 1;
    cells(box, (k) => {
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(j);
    });
  }
}
const round = (p) => p.toArray().map((x) => +x.toFixed(2));
function summarize(entry) {
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity],
    unique = new Set();
  for (const p of entry.points) {
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], p.getComponent(k));
      max[k] = Math.max(max[k], p.getComponent(k));
    }
    unique.add(
      p
        .toArray()
        .map((x) => Math.round(x * 10))
        .join(","),
    );
  }
  const low = entry.points.reduce((a, b) => (a.y < b.y ? a : b)),
    high = entry.points.reduce((a, b) => (a.y > b.y ? a : b));
  return {
    surface: entry.p.id,
    name: entry.p.name,
    obstacle: entry.o.id,
    obstacleName: entry.o.name,
    pairs: entry.count,
    points01mm: unique.size,
    boundsMm: [min.map((x) => +x.toFixed(2)), max.map((x) => +x.toFixed(2))],
    lowY: round(low),
    highY: round(high),
  };
}
function audit(view, side) {
  const targets = view.atlas.parts.filter(
    (p) =>
      (p.id.startsWith("FIT:lung-") && p.name.startsWith(side + " ")) ||
      p.id === `FIT:visceral-pleura-${side === "Left" ? "l" : "r"}`,
  );
  assert.equal(targets.length, side === "Left" ? 14 : 15, side + " target inventory changed");
  const groups = new Map();
  for (const p of targets) {
    const { pos, idx } = view.geo(p);
    validateGeometry({ pos, idx }, p.id);
    for (let i = 0; i < idx.length; i += 3) {
      const f = face(pos, idx, i),
        box = new Box3().setFromPoints(f),
        nearby = new Set();
      cells(box, (k) => {
        for (const j of grid.get(k) ?? []) nearby.add(j);
      });
      for (const j of nearby) {
        const o = obstacles[j];
        if (o.part.id !== "FJ3131" && !o.part.name.startsWith(side + " ")) continue;
        if (!box.intersectsBox(o.box)) continue;
        const points = crossingPoints(f, o.f);
        if (!points.length) continue;
        const key = p.id + "|" + o.part.id;
        if (!groups.has(key)) groups.set(key, { p, o: o.part, count: 0, points: [] });
        const g = groups.get(key);
        g.count++;
        g.points.push(...points);
      }
    }
  }
  return [...groups.values()].map(summarize).sort((x, y) => y.pairs - x.pairs);
}
function geometryDiff(side) {
  const parts = combined.atlas.parts.filter(
    (p) =>
      (p.id.startsWith("FIT:lung-") && p.name.startsWith(side + " ")) ||
      p.id === `FIT:visceral-pleura-${side === "Left" ? "l" : "r"}`,
  );
  return parts.map((p) => {
    const prior = base.atlas.parts.find((q) => q.id === p.id),
      a = base.geo(prior),
      b = combined.geo(p);
    assert.equal(a.idx.length, b.idx.length);
    assert.equal(a.pos.length, b.pos.length);
    validateGeometry(a, p.id + " before");
    validateGeometry(b, p.id + " after");
    let max = 0,
      changed = 0;
    for (let i = 0; i < a.idx.length; i++) assert.equal(a.idx[i], b.idx[i], p.id + " connectivity");
    for (let i = 0; i < a.pos.length; i += 3) {
      const d =
        Math.hypot(a.pos[i] - b.pos[i], a.pos[i + 1] - b.pos[i + 1], a.pos[i + 2] - b.pos[i + 2]) *
        1000;
      if (d > 1e-6) changed++;
      max = Math.max(max, d);
    }
    return { id: p.id, changedVertices: changed, maxShiftMm: +max.toFixed(3) };
  });
}
for (const side of ["Left", "Right"]) {
  const before = audit(base, side),
    after = audit(combined, side);
  const previous = new Map(before.map((x) => [x.surface + "|" + x.obstacle, x]));
  console.log(
    JSON.stringify({
      side,
      geometry: geometryDiff(side),
      withoutOverlay: before,
      withOverlay: after.map((x) => ({
        ...x,
        withoutPairs: previous.get(x.surface + "|" + x.obstacle)?.pairs ?? 0,
      })),
    }),
  );
}
