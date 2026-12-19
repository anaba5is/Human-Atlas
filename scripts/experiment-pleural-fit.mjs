// Scratch-only bounded registration experiments. Never writes model assets.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { Vector3, Triangle, Box3 } from "three";
import { crosses, validateGeometry } from "./thorax-contact-tools.mjs";
import {
  atlas,
  geo,
  windingTester,
  voxelInterior,
  surface,
  signedDistance,
} from "./lung-fit-tools.mjs";

assert.equal(process.argv.length, 2, "This experiment takes no arguments");
const root = path.resolve(import.meta.dirname, "..");
const lungParts = atlas.parts.filter((p) => p.id.startsWith("FIT:lung"));
const movingParts = atlas.parts.filter(
  (p) => /^FIT:lung-(0[0-9]|1[0-2])$/.test(p.id) || p.id === "FIT:visceral-pleura-l",
);
const base = new Map(movingParts.map((p) => [p.id, geo(p)]));
for (const p of atlas.parts.filter(
  (p) =>
    lungParts.includes(p) ||
    /segmental bronchial tree$|lingular bronchial tree$/i.test(p.name) ||
    p.id === "ZA:pleura",
))
  validateGeometry(geo(p), p.id);
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "pleural-experiment-"));
const triangle = new Triangle(),
  close = new Vector3();
function closest(p, faces) {
  let d = Infinity,
    result;
  for (const [a, b, c] of faces) {
    const q = triangle.set(a, b, c).closestPointToPoint(p, close),
      next = q.distanceToSquared(p);
    if (next < d) {
      d = next;
      result = q.clone();
    }
  }
  return result;
}
const posterior = new Vector3(52.34, 1219.4, -14.52);
const posteriorDirection = closest(posterior, surface).sub(posterior).normalize();
const anterior = new Vector3(90.76, 1366.49, 22.27);
const candidates = [
  { name: "control", center: anterior, sigma: 25, displacement: new Vector3(0, 0, 0) },
  ...[1, 2, 3].map((n) => ({
    name: `anterior-25-${n}`,
    center: anterior,
    sigma: 25,
    displacement: new Vector3(0, 0, -n),
  })),
  ...[1, 2].map((n) => ({
    name: `anterior-12-${n}`,
    center: anterior,
    sigma: 12,
    displacement: new Vector3(0, 0, -n),
  })),
  ...[1, 2].map((n) => ({
    name: `posterior-20-${n}`,
    center: posterior,
    sigma: 20,
    displacement: posteriorDirection.clone().multiplyScalar(n),
  })),
];
function fixture(candidate) {
  const data = {};
  let maxShift = 0,
    minCos = 1,
    invalid = 0;
  for (const p of movingParts) {
    const original = base.get(p.id),
      pos = Float32Array.from(original.pos),
      idx = original.idx;
    for (let i = 0; i < pos.length; i += 3) {
      const v = new Vector3(pos[i] * 1000, pos[i + 1] * 1000, pos[i + 2] * 1000);
      const delta = candidate.displacement
        .clone()
        .multiplyScalar(
          Math.exp(-v.distanceToSquared(candidate.center) / (2 * candidate.sigma ** 2)),
        );
      maxShift = Math.max(maxShift, delta.length());
      v.add(delta);
      pos[i] = v.x / 1000;
      pos[i + 1] = v.y / 1000;
      pos[i + 2] = v.z / 1000;
    }
    for (let i = 0; i < idx.length; i += 3) {
      const n = (arr) => {
        const points = [idx[i], idx[i + 1], idx[i + 2]].map(
          (k) => new Vector3(...arr.subarray(3 * k, 3 * k + 3)),
        );
        return new Vector3().crossVectors(
          points[1].clone().sub(points[0]),
          points[2].clone().sub(points[0]),
        );
      };
      const before = n(original.pos),
        after = n(pos),
        cos = before.dot(after) / (before.length() * after.length());
      if (!Number.isFinite(cos) || cos <= 0) invalid++;
      else minCos = Math.min(minCos, cos);
    }
    validateGeometry({ pos, idx }, p.id + " candidate");
    data[p.id] = { pos: Array.from(pos), idx: Array.from(idx) };
  }
  return { data, maxShift, minCos, invalid };
}
function geometry(p, data) {
  const x = data[p.id];
  return x ? { pos: Float32Array.from(x.pos), idx: Uint32Array.from(x.idx) } : geo(p);
}
function bounds(meshes) {
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (const { pos } of meshes)
    for (let i = 0; i < pos.length; i += 3)
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], pos[i + k]);
        hi[k] = Math.max(hi[k], pos[i + k]);
      }
  return { lo: lo.map((x) => x * 1000), hi: hi.map((x) => x * 1000) };
}
function classify(data) {
  const lung = lungParts.map((p) => {
    const m = geometry(p, data);
    return {
      ...m,
      key: p.name.toLowerCase().replace(/ bronchopulmonary segment$/, ""),
      w: windingTester(m.pos, m.idx),
    };
  });
  const inside = voxelInterior(lung),
    out = new Map();
  for (const p of atlas.parts.filter((p) =>
    /segmental bronchial tree$|lingular bronchial tree$/i.test(p.name),
  )) {
    const { pos } = geo(p);
    for (let i = 0; i < pos.length; i += 6) {
      const x = pos[i],
        y = pos[i + 1],
        z = pos[i + 2];
      let best = null,
        score = 0.05;
      const scores = [];
      for (const s of lung) {
        const w = s.w(x, y, z);
        if (w > 0.05) scores.push([s.key, w]);
        if (w > score) {
          best = s.key;
          score = w;
        }
      }
      scores.sort((a, b) => b[1] - a[1]);
      out.set(`${p.id}:${i / 3}`, {
        inside: inside(x, y, z),
        best,
        score,
        top: scores.slice(0, 2),
        xyz: [x * 1000, y * 1000, z * 1000],
        tree: p.name,
      });
    }
  }
  return { out, bounds: bounds(lung) };
}
// Discrete triangle crossing screen against nearby rigid structures. Coplanar
// contacts and clearance without intersection require independent review.
const obstacleParts = atlas.parts.filter(
  (p) =>
    p.id === "FJ3131" ||
    p.id === "FIT:phrenic-l" ||
    /^(Left (first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) rib)$/.test(
      p.name,
    ),
);
const cellSize = 15,
  grid = new Map(),
  obstacle = [];
function cells(box, fn) {
  const lo = box.min.toArray().map((x) => Math.floor(x / cellSize)),
    hi = box.max.toArray().map((x) => Math.floor(x / cellSize));
  for (let x = lo[0]; x <= hi[0]; x++)
    for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) fn(`${x},${y},${z}`);
}
function faceAt(pos, idx, i) {
  return [idx[i], idx[i + 1], idx[i + 2]].map(
    (k) => new Vector3(pos[3 * k] * 1000, pos[3 * k + 1] * 1000, pos[3 * k + 2] * 1000),
  );
}
for (const p of obstacleParts) {
  const { pos, idx } = geo(p);
  validateGeometry({ pos, idx }, p.id);
  for (let i = 0; i < idx.length; i += 3) {
    const f = faceAt(pos, idx, i),
      box = new Box3().setFromPoints(f),
      o = { id: `${p.id}:${i / 3}`, part: p.id, f, box },
      j = obstacle.push(o) - 1;
    cells(box, (key) => {
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push(j);
    });
  }
}
const testTriangle = [new Vector3(-1, -1, 0), new Vector3(1, -1, 0), new Vector3(0, 1, 0)];
const testCross = [new Vector3(0, 0, -1), new Vector3(0, 0, 1), new Vector3(0.5, 0, 1)];
assert.ok(crosses(testTriangle, testCross), "crossing control");
assert.ok(
  !crosses(
    testTriangle,
    testCross.map((v) => v.clone().add(new Vector3(0, 0, 10))),
  ),
  "separated control",
);
function collisions(data) {
  const before = new Set(),
    after = new Set();
  for (const p of movingParts) {
    const old = base.get(p.id),
      candidate = geometry(p, data),
      idx = old.idx;
    for (let i = 0; i < idx.length; i += 3) {
      const a = faceAt(old.pos, idx, i),
        b = faceAt(candidate.pos, idx, i);
      // Include every triangle with any vertex displaced >= 0.01 mm; report scope.
      if (!a.some((v, j) => v.distanceTo(b[j]) >= 0.01)) continue;
      const bbox = new Box3().setFromPoints([...a, ...b]),
        candidates = new Set();
      cells(bbox, (key) => {
        for (const j of grid.get(key) ?? []) candidates.add(j);
      });
      const boxA = new Box3().setFromPoints(a),
        boxB = new Box3().setFromPoints(b);
      for (const j of candidates) {
        const o = obstacle[j],
          key = `${p.id}:${i / 3}|${o.id}`;
        if (boxA.intersectsBox(o.box) && crosses(a, o.f)) before.add(key);
        if (boxB.intersectsBox(o.box) && crosses(b, o.f)) after.add(key);
      }
    }
  }
  const added = [...after].filter((x) => !before.has(x)),
    removed = [...before].filter((x) => !after.has(x));
  return {
    before: before.size,
    after: after.size,
    added: added.length,
    removed: removed.length,
    examples: added.slice(0, 3),
  };
}
// Sample unsigned vertex-to-triangle clearance for the same moved vertices.
// This is not signed separation and cannot exclude triangle-interior collisions.
function clearance(data) {
  const totals = {
    vertices: 0,
    beforeBelow1: 0,
    afterBelow1: 0,
    newBelow1: 0,
    beforeMin: Infinity,
    afterMin: Infinity,
  };
  for (const p of movingParts) {
    const a = base.get(p.id).pos,
      b = data[p.id].pos;
    for (let i = 0; i < a.length; i += 3) {
      const x = new Vector3(a[i] * 1000, a[i + 1] * 1000, a[i + 2] * 1000),
        y = new Vector3(b[i] * 1000, b[i + 1] * 1000, b[i + 2] * 1000);
      if (x.distanceTo(y) < 0.01) continue;
      totals.vertices++;
      const box = new Box3().setFromPoints([x, y]).expandByScalar(5),
        near = new Set();
      cells(box, (k) => {
        for (const j of grid.get(k) ?? []) near.add(j);
      });
      let db = Infinity,
        da = Infinity;
      for (const j of near) {
        const o = obstacle[j];
        if (!o.box.intersectsBox(box)) continue;
        triangle.set(...o.f);
        db = Math.min(db, triangle.closestPointToPoint(x, close).distanceTo(x));
        da = Math.min(da, triangle.closestPointToPoint(y, close).distanceTo(y));
      }
      if (db < 1) totals.beforeBelow1++;
      if (da < 1) totals.afterBelow1++;
      if (db >= 1 && da < 1) totals.newBelow1++;
      totals.beforeMin = Math.min(totals.beforeMin, db);
      totals.afterMin = Math.min(totals.afterMin, da);
    }
  }
  for (const k of ["beforeMin", "afterMin"])
    totals[k] = Number.isFinite(totals[k]) ? +totals[k].toFixed(4) : null;
  return totals;
}
// Detect changed, nonadjacent lung-triangle crossings within the left lung.
// Shared-coordinate triangles are excluded; coplanar cases are not detected.
function selfCrossings(data) {
  const faces = [],
    buckets = new Map();
  for (const p of movingParts.filter((p) => p.id.startsWith("FIT:lung-"))) {
    const old = base.get(p.id),
      next = geometry(p, data),
      idx = old.idx;
    for (let i = 0; i < idx.length; i += 3) {
      const a = faceAt(old.pos, idx, i),
        b = faceAt(next.pos, idx, i),
        box = new Box3().setFromPoints([...a, ...b]);
      const keys = new Set(
        a.map((v) =>
          v
            .toArray()
            .map((x) => Math.round(x * 10000))
            .join(","),
        ),
      );
      const moved = a.some((v, j) => v.distanceTo(b[j]) >= 0.01);
      const item = { id: `${p.id}:${i / 3}`, a, b, box, keys, moved },
        j = faces.push(item) - 1;
      cells(box, (k) => {
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k).push(j);
      });
    }
  }
  const before = new Set(),
    after = new Set();
  for (let i = 0; i < faces.length; i++) {
    const f = faces[i],
      neighbours = new Set();
    cells(f.box, (k) => {
      for (const j of buckets.get(k) ?? []) if (j > i) neighbours.add(j);
    });
    for (const j of neighbours) {
      const g = faces[j];
      if (
        !(f.moved || g.moved) ||
        !f.box.intersectsBox(g.box) ||
        [...f.keys].some((k) => g.keys.has(k))
      )
        continue;
      const id = `${f.id}|${g.id}`;
      if (
        new Box3().setFromPoints(f.a).intersectsBox(new Box3().setFromPoints(g.a)) &&
        crosses(f.a, g.a)
      )
        before.add(id);
      if (
        new Box3().setFromPoints(f.b).intersectsBox(new Box3().setFromPoints(g.b)) &&
        crosses(f.b, g.b)
      )
        after.add(id);
    }
  }
  return {
    before: before.size,
    after: after.size,
    added: [...after].filter((x) => !before.has(x)).length,
    removed: [...before].filter((x) => !after.has(x)).length,
  };
}
const original = classify({});
assert.equal(original.out.size, 8767, "airway sample inventory changed");
function treeKey(name) {
  let m = name.match(/^(left|right) (.+?) segmental bronchial tree$/i);
  if (m) return `${m[1]} ${m[2]}`.toLowerCase();
  m = name.match(/^(superior|inferior) lingular bronchial tree$/i);
  if (m) return `left lingula ${m[1].toLowerCase()}`;
  m = name.match(/^(lateral|medial) segmental bronchial tree$/i);
  return m ? `right ${m[1].toLowerCase()}` : null;
}
function treeCounts(state) {
  const groups = {};
  for (const q of state.out.values()) {
    const key = treeKey(q.tree);
    if (!key) continue;
    const a = (groups[q.tree] ??= { n: 0, inside: 0, own: 0 });
    a.n++;
    a.inside += +q.inside;
    a.own += +(q.inside && q.best === key);
  }
  return groups;
}
const originalCounts = treeCounts(original);
// Fix the region using original indices; candidate movement cannot change membership.
const selected = [];
for (const p of movingParts.filter((p) => /^FIT:lung-0[1-4]$/.test(p.id))) {
  const v = base.get(p.id).pos;
  for (let i = 0; i < v.length; i += 3)
    if (v[i + 1] * 1000 > 1300 && v[i + 2] > 0) selected.push([p.id, i]);
}
assert.equal(selected.length, 516);
const posteriorSelected = [];
for (const p of movingParts) {
  const v = base.get(p.id).pos;
  for (let i = 0; i < v.length; i += 3)
    if (new Vector3(v[i] * 1000, v[i + 1] * 1000, v[i + 2] * 1000).distanceTo(posterior) < 25)
      posteriorSelected.push([p.id, i]);
}
assert.equal(posteriorSelected.length, 108, "posterior sample inventory changed");
function fixedStats(data, selection) {
  assert.ok(selection.length, "empty fixed sample");
  let outside = 0,
    max = -Infinity;
  const values = [];
  for (const [id, i] of selection) {
    const p = data[id].pos,
      v = new Vector3(p[i] * 1000, p[i + 1] * 1000, p[i + 2] * 1000);
    const d = signedDistance(v, surface);
    assert.ok(Number.isFinite(d), "non-finite distance");
    if (d > 0) {
      outside++;
      values.push(d);
    }
    max = Math.max(max, d);
  }
  values.sort((a, b) => a - b);
  return {
    samples: selection.length,
    outside,
    max: +max.toFixed(3),
    p90: +(values[Math.floor((values.length - 1) * 0.9)] ?? 0).toFixed(3),
  };
}
function run(script, file) {
  const r = spawnSync(process.execPath, [path.join(root, "scripts", script), "--fixture", file], {
    encoding: "utf8",
  });
  if (r.error) throw r.error;
  return { status: r.status, output: (r.stdout + r.stderr).trim() };
}
try {
  console.log("Scratch directory:", scratch);
  console.log(
    "Fixed original anterior vertices:",
    selected.length,
    "posterior neighborhood:",
    posteriorSelected.length,
    "airway samples:",
    original.out.size,
    "posterior correction direction:",
    posteriorDirection.toArray().map((v) => +v.toFixed(4)),
  );
  for (const c of candidates) {
    const f = fixture(c),
      file = path.join(scratch, c.name + ".json");
    fs.writeFileSync(file, JSON.stringify(f.data));
    // Use the exact serialized fixture read by both subprocesses in every local check.
    const saved = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.deepEqual(Object.keys(saved).sort(), movingParts.map((p) => p.id).sort());
    const measured = run("measure-pleural-fit.mjs", file),
      airway = run("validate-lung-registration.mjs", file);
    assert.ok(airway.status === 0 || airway.status === 1, "airway validator did not complete");
    if (measured.status !== 0) throw Error(measured.output);
    const state = classify(saved),
      changes = [];
    for (const [id, b] of original.out) {
      const a = state.out.get(id);
      if (a.inside !== b.inside || a.best !== b.best)
        changes.push({
          id,
          tree: b.tree,
          xyz: b.xyz.map((x) => +x.toFixed(3)),
          before: { inside: b.inside, top: b.top.map(([k, v]) => [k, +v.toFixed(9)]) },
          after: { inside: a.inside, top: a.top.map(([k, v]) => [k, +v.toFixed(9)]) },
        });
    }
    const lostSamples = [];
    for (const [id, b] of original.out) {
      const a = state.out.get(id),
        key = treeKey(b.tree);
      if ((b.inside && !a.inside) || (b.inside && b.best === key && !(a.inside && a.best === key)))
        lostSamples.push(id);
    }
    const changedGroups = {};
    for (const change of changes)
      changedGroups[change.tree] = (changedGroups[change.tree] ?? 0) + 1;
    const counts = treeCounts(state),
      treeDeltas = {};
    for (const [name, a] of Object.entries(counts)) {
      const b = originalCounts[name];
      if (a.inside !== b.inside || a.own !== b.own)
        treeDeltas[name] = { n: a.n, inside: a.inside - b.inside, own: a.own - b.own };
    }
    const collision = collisions(saved),
      self = selfCrossings(saved),
      proximity = clearance(saved);
    const fixed = fixedStats(saved, selected),
      fixedPosterior = fixedStats(saved, posteriorSelected),
      delta = state.bounds.lo.map((v, i) => +(v - original.bounds.lo[i]).toFixed(6)),
      hiDelta = state.bounds.hi.map((v, i) => +(v - original.bounds.hi[i]).toFixed(6));
    const rejected =
      airway.status !== 0 ||
      f.invalid > 0 ||
      collision.added > 0 ||
      self.added > 0 ||
      proximity.newBelow1 > 0 ||
      lostSamples.length > 0 ||
      Object.values(treeDeltas).some((t) => t.inside < 0 || t.own < 0);
    if (c.name === "control") {
      assert.equal(rejected, false, "zero-displacement control failed");
      assert.equal(fixed.outside, 92, "baseline anterior coverage changed");
      assert.ok(Math.abs(fixed.max - 8.121) < 0.01, "baseline anterior maximum changed");
    }
    if (c.name === "anterior-25-2") {
      assert.ok(rejected, "negative control was not rejected");
      assert.equal(airway.status, 1, "basal negative control did not fail");
      const hit = changes.find((x) => x.id === "FJ2442:116");
      assert.ok(
        hit &&
          hit.before.inside &&
          hit.after.inside &&
          hit.before.top[0][0] === "left medial basal" &&
          hit.after.top[0][0] === "left anterior basal",
        "expected medial basal ranking change missing",
      );
    }
    console.log(
      JSON.stringify({
        candidate: c.name,
        rejected,
        maxShiftMm: +f.maxShift.toFixed(3),
        normalFlips: f.invalid,
        minNormalCos: +f.minCos.toFixed(6),
        fixedAnterior: fixed,
        fixedPosterior,
        collision,
        self,
        proximity,
        lungLoShiftMm: delta,
        lungHiShiftMm: hiDelta,
        airwayStatus: airway.status,
        airway: airway.output.split("\n"),
        treeDeltas,
        lostSampleCount: lostSamples.length,
        changedCount: changes.length,
        changedGroups,
        changedSamples: changes.filter((x) => /left medial basal/i.test(x.tree)),
      }),
    );
  }
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}
