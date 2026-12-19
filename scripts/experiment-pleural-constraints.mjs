// Scratch-only parietal-shell displacement experiments. No assets are written.
import assert from "node:assert/strict";
import { Vector3, Triangle, Box3 } from "three";
import { loadFit, signedDistance } from "./lung-fit-tools.mjs";
import { crosses, validateGeometry } from "./thorax-contact-tools.mjs";

assert.equal(process.argv.length, 2, "This experiment takes no arguments");
const testA = [new Vector3(-1, -1, 0), new Vector3(1, -1, 0), new Vector3(0, 1, 0)];
const testB = [new Vector3(0, 0, -1), new Vector3(0, 0, 1), new Vector3(0.5, 0, 1)];
assert.ok(crosses(testA, testB));
assert.ok(
  !crosses(
    testA,
    testB.map((v) => v.clone().add(new Vector3(0, 0, 10))),
  ),
);
const addedItems = (before, after) => [...after].filter((x) => !before.has(x));
const newlyClose = (before, after) => before >= 1 && after < 1;
const priorPairs = new Set(),
  negativePairs = new Set(crosses(testA, testB) ? ["test"] : []);
assert.equal(addedItems(priorPairs, negativePairs).length, 1, "new crossing control");
assert.equal(addedItems(negativePairs, negativePairs).length, 0, "unchanged crossing control");
assert.ok(
  newlyClose(1.1, 0.9) && !newlyClose(0.9, 0.8) && !newlyClose(1.1, 1.2),
  "proximity control",
);
assert.throws(() =>
  validateGeometry({ pos: [0, 0, 0, 0.001, 0, 0, 0, 0.001, 0], idx: [0, 1, 3] }, "bad index"),
);
const tri = new Triangle(),
  nearestPoint = new Vector3();
const controlSurface = new Triangle(...testA);
const controlDistance = (point) =>
  controlSurface.closestPointToPoint(point, new Vector3()).distanceTo(point);
assert.ok(
  newlyClose(controlDistance(new Vector3(0, 0, 1.1)), controlDistance(new Vector3(0, 0, 0.9))),
  "geometric proximity control",
);
const key = (v) => v.toArray().join(",");
function closest(point, faces) {
  let result,
    d = Infinity;
  for (const [a, b, c] of faces) {
    const q = tri.set(a, b, c).closestPointToPoint(point, nearestPoint),
      dist = q.distanceToSquared(point);
    if (dist < d) {
      result = q.clone();
      d = dist;
    }
  }
  assert.ok(result);
  return result;
}
function face(pos, idx, i) {
  return [idx[i], idx[i + 1], idx[i + 2]].map(
    (k) => new Vector3(pos[k * 3] * 1000, pos[k * 3 + 1] * 1000, pos[k * 3 + 2] * 1000),
  );
}
function normal(a) {
  return new Vector3().crossVectors(a[1].clone().sub(a[0]), a[2].clone().sub(a[0]));
}
const normalCheck = [new Vector3(0, 0, 0), new Vector3(1, 0, 0), new Vector3(0, 1, 0)];
assert.ok(
  normal(normalCheck).dot(normal([normalCheck[0], normalCheck[2], normalCheck[1]])) < 0,
  "inverted-face control",
);
const cellSize = 15;
function cells(box, fn) {
  const lo = box.min.toArray().map((x) => Math.floor(x / cellSize)),
    hi = box.max.toArray().map((x) => Math.floor(x / cellSize));
  for (let x = lo[0]; x <= hi[0]; x++)
    for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) fn(`${x},${y},${z}`);
}
function obstacleGrid(view, phrenicView) {
  const p = view.atlas.parts.filter(
    (p) =>
      p.id === "FJ3131" ||
      p.id === "FIT:phrenic-l" ||
      p.id === "FIT:recurrent-laryngeal-l" ||
      /^(Left (first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) rib)$/.test(
        p.name,
      ),
  );
  assert.ok(
    p.some((x) => x.id === "FJ3131") && p.filter((x) => x.name.endsWith(" rib")).length === 12,
  );
  const phrenic = phrenicView.atlas.parts.find((x) => x.id === "FIT:phrenic-l");
  assert.ok(phrenic);
  const selected = p.map((part) => ({ part, owner: view }));
  if (!p.some((part) => part.id === phrenic.id))
    selected.push({ part: phrenic, owner: phrenicView });
  const grid = new Map(),
    obstacles = [];
  for (const { part, owner } of selected) {
    const { pos, idx } = owner.geo(part);
    validateGeometry({ pos, idx }, part.id);
    for (let i = 0; i < idx.length; i += 3) {
      const f = face(pos, idx, i),
        box = new Box3().setFromPoints(f),
        j = obstacles.push({ part: part.id, id: `${part.id}:${i / 3}`, f, box }) - 1;
      cells(box, (k) => {
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(j);
      });
    }
  }
  return { grid, obstacles, ids: selected.map((x) => x.part.id) };
}
// Track lung/visceral crossing-pair migration separately from external obstacles.
function lungGrid(view) {
  const grid = new Map(),
    obstacles = [];
  const selected = view.atlas.parts.filter(
    (p) =>
      (p.id.startsWith("FIT:lung-") && p.name.startsWith("Left ")) ||
      p.id === "FIT:visceral-pleura-l",
  );
  assert.equal(selected.length, 14);
  for (const part of selected) {
    const { pos, idx } = view.geo(part);
    validateGeometry({ pos, idx }, part.id);
    for (let i = 0; i < idx.length; i += 3) {
      const f = face(pos, idx, i),
        box = new Box3().setFromPoints(f),
        j = obstacles.push({ id: `${part.id}:${i / 3}`, f, box }) - 1;
      cells(box, (k) => {
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(j);
      });
    }
  }
  return { grid, obstacles };
}
function lungCrossings(shell, candidate, { grid, obstacles }) {
  const before = new Set(),
    after = new Set();
  for (let i = 0; i < shell.faces.length; i++) {
    const old = shell.faces[i],
      next = candidate.faces[i];
    if (!old.f.some((v, j) => v.distanceTo(next.f[j]) >= 0.001)) continue;
    const box = new Box3().setFromPoints([...old.f, ...next.f]),
      aBox = new Box3().setFromPoints(old.f),
      bBox = new Box3().setFromPoints(next.f),
      near = new Set();
    cells(box, (k) => {
      for (const j of grid.get(k) ?? []) near.add(j);
    });
    for (const j of near) {
      const o = obstacles[j],
        id = `${old.id}|${o.id}`;
      if (aBox.intersectsBox(o.box) && crosses(old.f, o.f)) before.add(id);
      if (bBox.intersectsBox(o.box) && crosses(next.f, o.f)) after.add(id);
    }
  }
  return {
    before: before.size,
    after: after.size,
    added: addedItems(before, after).length,
    removed: addedItems(after, before).length,
    examples: addedItems(before, after).slice(0, 3),
  };
}
// Check moved left-shell faces against the remaining parietal components.
function otherShellGrid(shell) {
  const grid = new Map(),
    obstacles = [],
    left = new Set(shell.faces.map((f) => f.id));
  for (let i = 0; i < shell.geo.idx.length; i += 3) {
    if (left.has(i / 3)) continue;
    const f = face(shell.geo.pos, shell.geo.idx, i),
      box = new Box3().setFromPoints(f),
      j = obstacles.push({ id: `pleura:${i / 3}`, f, box }) - 1;
    cells(box, (k) => {
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(j);
    });
  }
  return { grid, obstacles };
}
function assess(shell, candidate, obstacles) {
  const old = shell.faces,
    next = candidate.faces,
    before = new Set(),
    after = new Set(),
    selfBefore = new Set(),
    selfAfter = new Set();
  let faceFlips = 0,
    minCos = 1,
    movedFaces = 0,
    newClose = 0,
    priorClose = 0,
    afterClose = 0;
  const closeExamples = [];
  const { grid, obstacles: obs } = obstacles;
  for (let i = 0; i < old.length; i++) {
    const a = old[i].f,
      b = next[i].f,
      an = normal(a),
      bn = normal(b),
      cos = an.dot(bn) / (an.length() * bn.length());
    if (!Number.isFinite(cos) || cos <= 0) faceFlips++;
    else minCos = Math.min(minCos, cos);
    if (!a.some((v, j) => v.distanceTo(b[j]) >= 0.001)) continue;
    movedFaces++;
    const box = new Box3().setFromPoints([...a, ...b]),
      near = new Set();
    cells(box, (k) => {
      for (const j of grid.get(k) ?? []) near.add(j);
    });
    const aBox = new Box3().setFromPoints(a),
      bBox = new Box3().setFromPoints(b);
    for (const j of near) {
      const o = obs[j],
        id = `${old[i].id}|${o.id}`;
      if (aBox.intersectsBox(o.box) && crosses(a, o.f)) before.add(id);
      if (bBox.intersectsBox(o.box) && crosses(b, o.f)) after.add(id);
    }
  }
  for (let i = 0; i < old.length; i++)
    for (let j = i + 1; j < old.length; j++) {
      const a = old[i],
        b = old[j],
        na = next[i],
        nb = next[j];
      if ([...a.keys].some((k) => b.keys.has(k))) continue;
      if (
        !a.f.some((v, k) => v.distanceTo(na.f[k]) >= 0.001) &&
        !b.f.some((v, k) => v.distanceTo(nb.f[k]) >= 0.001)
      )
        continue;
      const id = `${a.id}|${b.id}`;
      if (
        new Box3().setFromPoints(a.f).intersectsBox(new Box3().setFromPoints(b.f)) &&
        crosses(a.f, b.f)
      )
        selfBefore.add(id);
      if (
        new Box3().setFromPoints(na.f).intersectsBox(new Box3().setFromPoints(nb.f)) &&
        crosses(na.f, nb.f)
      )
        selfAfter.add(id);
    }
  // Unsigned vertex-to-obstacle triangle proximity; coincident seam vertices are deduplicated.
  for (const [id, a] of shell.vertices) {
    const b = candidate.vertices.get(id);
    if (a.distanceTo(b) < 0.001) continue;
    const box = new Box3().setFromPoints([a, b]).expandByScalar(5),
      near = new Set();
    cells(box, (k) => {
      for (const j of grid.get(k) ?? []) near.add(j);
    });
    let da = Infinity,
      db = Infinity,
      closestId;
    for (const j of near) {
      const o = obs[j];
      if (!box.intersectsBox(o.box)) continue;
      tri.set(...o.f);
      da = Math.min(da, tri.closestPointToPoint(a, nearestPoint).distanceTo(a));
      const gap = tri.closestPointToPoint(b, nearestPoint).distanceTo(b);
      if (gap < db) {
        db = gap;
        closestId = o.id;
      }
    }
    if (da < 1) priorClose++;
    if (db < 1) afterClose++;
    if (newlyClose(da, db)) {
      newClose++;
      if (closeExamples.length < 3)
        closeExamples.push({
          xyz: b.toArray().map((x) => +x.toFixed(2)),
          obstacle: closestId,
          before: +da.toFixed(3),
          after: +db.toFixed(3),
        });
    }
  }
  const added = addedItems(before, after),
    removed = addedItems(after, before);
  const addedByPart = {};
  for (const x of added) {
    const id = x.split("|")[1].replace(/:\d+$/, "");
    addedByPart[id] = (addedByPart[id] ?? 0) + 1;
  }
  return {
    faceFlips,
    minCos: +minCos.toFixed(6),
    movedFaces,
    obstacles: {
      before: before.size,
      after: after.size,
      added: added.length,
      removed: removed.length,
      addedByPart,
      examples: added.slice(0, 3),
    },
    self: {
      before: selfBefore.size,
      after: selfAfter.size,
      added: addedItems(selfBefore, selfAfter).length,
    },
    proximity: {
      beforeBelow1: priorClose,
      afterBelow1: afterClose,
      newBelow1: newClose,
      examples: closeExamples,
    },
  };
}
function shellData(view) {
  const p = view.atlas.parts.find((p) => p.id === "ZA:pleura");
  assert.ok(p);
  const geo = view.geo(p);
  validateGeometry(geo, "ZA:pleura");
  const surface = view.shellFor("Left"),
    keys = new Set(surface.flat().map(key)),
    vertices = new Map(),
    faces = [];
  for (let i = 0; i < geo.idx.length; i += 3) {
    const f = face(geo.pos, geo.idx, i);
    if (!f.every((v) => keys.has(key(v)))) continue;
    const ids = f.map(key);
    ids.forEach((id, j) => vertices.set(id, f[j]));
    faces.push({ id: i / 3, f, keys: new Set(ids) });
  }
  assert.equal(faces.length, surface.length, "left shell triangle inventory");
  return { part: p, geo, faces, vertices, surface, keys };
}
// Freeze vertices on existing crossings or within 2 mm of obstacles, plus one ring.
function protectedMask(shell, { grid, obstacles }) {
  const seeds = new Set();
  for (const f of shell.faces) {
    const box = new Box3().setFromPoints(f.f),
      near = new Set();
    cells(box, (k) => {
      for (const j of grid.get(k) ?? []) near.add(j);
    });
    if ([...near].some((j) => box.intersectsBox(obstacles[j].box) && crosses(f.f, obstacles[j].f)))
      for (const id of f.keys) seeds.add(id);
  }
  for (const [id, point] of shell.vertices) {
    const box = new Box3().setFromPoints([point]).expandByScalar(2),
      near = new Set();
    cells(box, (k) => {
      for (const j of grid.get(k) ?? []) near.add(j);
    });
    for (const j of near) {
      const o = obstacles[j];
      if (!box.intersectsBox(o.box)) continue;
      if (
        tri
          .set(...o.f)
          .closestPointToPoint(point, nearestPoint)
          .distanceTo(point) < 2
      ) {
        seeds.add(id);
        break;
      }
    }
  }
  const frozen = new Set(seeds);
  for (const f of shell.faces)
    if ([...f.keys].some((k) => seeds.has(k))) for (const k of f.keys) frozen.add(k);
  return { seeds: seeds.size, frozen };
}
function shifted(view, shell, center, direction, amplitude, sigma, frozen = new Set()) {
  const pos = Float32Array.from(shell.geo.pos),
    idx = shell.geo.idx;
  for (let i = 0; i < pos.length; i += 3) {
    const v = new Vector3(pos[i] * 1000, pos[i + 1] * 1000, pos[i + 2] * 1000);
    if (!shell.keys.has(key(v)) || frozen.has(key(v))) continue;
    const amount = amplitude * Math.exp(-v.distanceToSquared(center) / (2 * sigma * sigma));
    v.addScaledVector(direction, amount);
    pos[i] = v.x / 1000;
    pos[i + 1] = v.y / 1000;
    pos[i + 2] = v.z / 1000;
  }
  for (let i = 0; i < pos.length; i += 3) {
    const old = new Vector3(
      shell.geo.pos[i] * 1000,
      shell.geo.pos[i + 1] * 1000,
      shell.geo.pos[i + 2] * 1000,
    );
    if (!shell.keys.has(key(old)))
      assert.ok(
        pos[i] === shell.geo.pos[i] &&
          pos[i + 1] === shell.geo.pos[i + 1] &&
          pos[i + 2] === shell.geo.pos[i + 2],
        "non-left shell moved",
      );
  }
  validateGeometry({ pos, idx }, "candidate ZA:pleura");
  const fixture = { "ZA:pleura": { pos: Array.from(pos), idx: Array.from(idx) } };
  const test = loadFit({ includePhrenic: view.includePhrenic, fixture });
  const surface = test.shellFor("Left");
  assert.equal(surface.length, shell.surface.length);
  // Parietal-only fixture must preserve lungs, visceral pleura, sampled airways and fitted nerves.
  for (const part of view.atlas.parts.filter(
    (p) =>
      p.id.startsWith("FIT:lung-") ||
      p.id.startsWith("FIT:visceral-pleura-") ||
      /segmental bronchial tree$|lingular bronchial tree$/i.test(p.name) ||
      p.id.startsWith("FIT:phrenic-") ||
      p.id.startsWith("FIT:recurrent-laryngeal-"),
  )) {
    const other = test.atlas.parts.find((p) => p.id === part.id);
    assert.ok(other, part.id);
    const a = view.geo(part),
      b = test.geo(other);
    assert.deepEqual(a.pos, b.pos, part.id);
    assert.deepEqual(a.idx, b.idx, part.id);
  }

  const faces = shell.faces.map(({ id, keys }) => ({ id, keys, f: face(pos, idx, id * 3) }));
  const vertices = new Map();
  for (const f of faces) for (let j = 0; j < 3; j++) vertices.set([...f.keys][j], f.f[j]);
  assert.equal(vertices.size, shell.vertices.size);
  return { surface, faces, vertices };
}
function fixedSamples(view, selected) {
  return selected.map(([id, i]) => {
    const p = view.atlas.parts.find((p) => p.id === id);
    assert.ok(p, id);
    const { pos } = view.geo(p);
    assert.ok(i + 2 < pos.length);
    return new Vector3(pos[i] * 1000, pos[i + 1] * 1000, pos[i + 2] * 1000);
  });
}
function measure(points, surface) {
  let outside = 0,
    max = -Infinity;
  const values = [],
    outsideSet = new Set(),
    distances = [];
  for (const [index, p] of points.entries()) {
    const d = signedDistance(p, surface);
    assert.ok(Number.isFinite(d));
    distances.push(d);
    max = Math.max(max, d);
    if (d > 0) {
      outside++;
      outsideSet.add(index);
      values.push(d);
    }
  }
  values.sort((a, b) => a - b);
  const result = {
    samples: points.length,
    outside,
    max: +max.toFixed(3),
    p90: +(values[Math.floor((values.length - 1) * 0.9)] ?? 0).toFixed(3),
  };
  Object.defineProperty(result, "outsideSet", { value: outsideSet });
  Object.defineProperty(result, "distances", { value: distances });
  return result;
}
const reference = loadFit(),
  selectAnterior = [],
  selectPosterior = [],
  selectAll = [];
for (const p of reference.atlas.parts.filter((p) => /^FIT:lung-(0[1-4])$/.test(p.id))) {
  const { pos } = reference.geo(p);
  for (let i = 0; i < pos.length; i += 3)
    if (pos[i + 1] * 1000 > 1300 && pos[i + 2] > 0) selectAnterior.push([p.id, i]);
}
const postTarget = new Vector3(58.56, 1218.33, -13.64);
for (const p of reference.atlas.parts.filter(
  (p) => /^FIT:lung-(0[0-9]|1[0-2])$/.test(p.id) || p.id === "FIT:visceral-pleura-l",
)) {
  const { pos } = reference.geo(p);
  for (let i = 0; i < pos.length; i += 3) selectAll.push([p.id, i]);
  for (let i = 0; i < pos.length; i += 3)
    if (
      new Vector3(pos[i] * 1000, pos[i + 1] * 1000, pos[i + 2] * 1000).distanceTo(postTarget) < 25
    )
      selectPosterior.push([p.id, i]);
}
assert.equal(selectAnterior.length, 516);
assert.equal(selectPosterior.length, 95);
assert.equal(selectAll.length, 7867);
for (const includePhrenic of [false, true]) {
  const view = { ...loadFit({ includePhrenic }), includePhrenic },
    shell = shellData(view),
    obstacles = obstacleGrid(view, reference),
    lungObstacles = lungGrid(view),
    otherComponents = otherShellGrid(shell);
  const anterior = fixedSamples(view, selectAnterior),
    posterior = fixedSamples(view, selectPosterior),
    all = fixedSamples(view, selectAll);
  const mask = protectedMask(shell, obstacles);
  const priorA = measure(anterior, shell.surface),
    priorP = measure(posterior, shell.surface),
    priorAll = measure(all, shell.surface);
  const targetA = new Vector3(90.76, 1366.49, 22.27),
    anchorA = closest(targetA, shell.surface),
    dirA = targetA.clone().sub(anchorA).normalize();
  const anchorP = closest(postTarget, shell.surface),
    dirP = postTarget.clone().sub(anchorP).normalize();
  const candidates = [
    { name: "control", anchor: anchorA, dir: dirA, amp: 0, sigma: 20 },
    { name: "inward-control", anchor: anchorA, dir: dirA, amp: -1, sigma: 20 },
    ...[0.1, 0.25, 0.5, 1, 2].map((amp) => ({
      name: `anterior-20-${amp}`,
      anchor: anchorA,
      dir: dirA,
      amp,
      sigma: 20,
    })),
    ...[0.5, 1, 2].map((amp) => ({
      name: `posterior-20-${amp}`,
      anchor: anchorP,
      dir: dirP,
      amp,
      sigma: 20,
    })),
    ...[0.5, 1, 2].map((amp) => ({
      name: `anterior-protected-${amp}`,
      anchor: anchorA,
      dir: dirA,
      amp,
      sigma: 20,
      frozen: mask.frozen,
    })),
    ...[0.5, 1, 2].map((amp) => ({
      name: `posterior-protected-${amp}`,
      anchor: anchorP,
      dir: dirP,
      amp,
      sigma: 20,
      frozen: mask.frozen,
    })),
  ];
  console.log(
    JSON.stringify({
      assembly: includePhrenic ? "overlay" : "original",
      shellFaces: shell.faces.length,
      shellVertices: shell.vertices.size,
      protectedSeeds: mask.seeds,
      protectedVertices: mask.frozen.size,
      priorA,
      priorP,
      priorAll,
      obstacles: obstacles.ids,
      anchorA: anchorA.toArray().map((x) => +x.toFixed(3)),
      dirA: dirA.toArray().map((x) => +x.toFixed(4)),
      anchorP: anchorP.toArray().map((x) => +x.toFixed(3)),
      dirP: dirP.toArray().map((x) => +x.toFixed(4)),
    }),
  );
  for (const c of candidates) {
    const moved = shifted(view, shell, c.anchor, c.dir, c.amp, c.sigma, c.frozen),
      a = measure(anterior, moved.surface),
      p = measure(posterior, moved.surface),
      entire = measure(all, moved.surface),
      s = assess(shell, moved, obstacles),
      lungPairs = lungCrossings(shell, moved, lungObstacles),
      otherShellPairs = lungCrossings(shell, moved, otherComponents),
      becameOutside = addedItems(priorAll.outsideSet, entire.outsideSet),
      becameInside = addedItems(entire.outsideSet, priorAll.outsideSet);
    const worsened = [...priorAll.outsideSet].filter(
      (i) => entire.distances[i] > priorAll.distances[i] + 0.01,
    );
    const worstIncrease = worsened.length
      ? Math.max(...worsened.map((i) => entire.distances[i] - priorAll.distances[i]))
      : 0;
    const reasons = [];
    if (s.faceFlips) reasons.push("face reversal");
    if (s.obstacles.added) reasons.push("new obstacle crossing pairs");
    if (lungPairs.added) reasons.push("new lung crossing pairs");
    if (otherShellPairs.added) reasons.push("new crossing pairs with other pleural components");
    if (worsened.length) reasons.push("existing exterior samples worsened by over 0.01 mm");
    if (becameOutside.length)
      reasons.push("previously enclosed lung or visceral samples now outside");
    if (s.self.added) reasons.push("new self-crossing pairs");
    if (s.proximity.newBelow1) reasons.push("new proximity under 1 mm");
    if (a.max > priorA.max + 0.001 || a.p90 > priorA.p90 + 0.001 || a.outside > priorA.outside)
      reasons.push("anterior discrepancy worsened");
    if (p.max > priorP.max + 0.001 || p.p90 > priorP.p90 + 0.001 || p.outside > priorP.outside)
      reasons.push("posterior discrepancy worsened");
    const rejected = reasons.length > 0;
    const maxShift = Math.max(
      ...[...shell.vertices].map(([id, v]) => v.distanceTo(moved.vertices.get(id))),
    );
    assert.ok(maxShift <= Math.abs(c.amp) + 0.001, "displacement bound exceeded");
    if (c.name === "control") {
      assert.equal(rejected, false);
      assert.deepEqual(a, priorA);
      assert.deepEqual(p, priorP);
    }
    if (c.name === "inward-control") {
      assert.ok(a.max > priorA.max, "inward negative control did not worsen anterior");
      assert.equal(rejected, true);
    }
    console.log(
      JSON.stringify({
        assembly: includePhrenic ? "overlay" : "original",
        candidate: c.name,
        rejected,
        reasons,
        maxShiftMm: +maxShift.toFixed(3),
        anterior: a,
        posterior: p,
        all: entire,
        becameOutside: becameOutside.length,
        becameInside: becameInside.length,
        worsened: worsened.length,
        worstIncreaseMm: +worstIncrease.toFixed(3),
        worsenedExamples: worsened.slice(0, 3).map((i) => ({
          id: selectAll[i][0],
          vertex: selectAll[i][1] / 3,
          xyz: all[i].toArray().map((v) => +v.toFixed(2)),
          before: +priorAll.distances[i].toFixed(3),
          after: +entire.distances[i].toFixed(3),
        })),
        becameOutsideExamples: becameOutside.slice(0, 3).map((i) => ({
          id: selectAll[i][0],
          vertex: selectAll[i][1] / 3,
          xyz: all[i].toArray().map((v) => +v.toFixed(2)),
          before: +priorAll.distances[i].toFixed(3),
          after: +entire.distances[i].toFixed(3),
        })),
        lungPairs,
        otherShellPairs,
        ...s,
      }),
    );
  }
}
