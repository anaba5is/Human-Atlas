import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Box3, Vector3, Euler, PerspectiveCamera, Vector2, Plane, Raycaster } from 'three';
import { Navigation, dissectionFocus, cubeRotation, partDrag, firstVisibleHit, setPickRay } from '../app/scene-math.ts';
import { CELL, createExplosionLayout, inventoryAt, SYSTEM_SPREAD, EXPLORE_END, separation } from '../app/explosion-layout.ts';

const frames = [
  [1440, 900, { left: 305, right: 82, top: 88, bottom: 122 }],
  [1240, 760, { left: 257, right: 390, top: 72, bottom: 108 }],
  [390, 844, { left: 12, right: 54, top: 95, bottom: 142 }],
  [320, 568, { left: 10, right: 44, top: 78, bottom: 120 }],
  [844, 390, { left: 50, right: 245, top: 78, bottom: 64 }],
];

function screenPoint(camera, point, [w, h]) {
  const p = point.clone().project(camera);
  assert(Math.abs(p.z) < 1, 'Target clipped by depth range');
  return [((1 + p.x) * w) / 2, ((1 - p.y) * h) / 2];
}

function checkBounds(camera, boxes, frame) {
  const [w, h, { left, right, top, bottom }] = frame;
  const point = new Vector3();
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  for (const { min, max } of boxes) {
    for (let i = 0; i < 8; i++) {
      point.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z);
      const [x, y] = screenPoint(camera, point, frame);
      assert(x > left && x < w - right && y > top && y < h - bottom, 'Content outside camera insets');
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  return [(x1 - x0) / (w - left - right), (y1 - y0) / (h - top - bottom)];
}

function settle(nav) {
  for (let i = 0; i < 140; i++) {
    if (!nav.step(1 / 60)) return;
  }
  assert.fail('An idle camera should settle and stop drawing');
}

let fits = 0;
let drags = 0;
for (const frame of frames) {
  const [w, h] = frame;
  const scope = new Box3(new Vector3(-0.18, 0.76, -0.13), new Vector3(0.25, 1.2, 0.15));
  for (const view of ['front', 'side', 'back', 'three-quarter', 'superior', 'inferior']) {
    const nav = new Navigation();
    nav.resize(...frame);
    nav.fit([scope], 'separated', view);
    nav.zoom(0.68);
    settle(nav);
    const camera = nav.camera;
    const look = camera.getWorldDirection(new Vector3());
    const target = scope.getCenter(new Vector3());
    const startDistance = camera.position.distanceTo(target);
    for (const depth of [-0.07, 0, 0.07]) {
      const hit = target.clone().addScaledVector(look, depth);
      const base = new Vector3(0.014, 0.022, -0.015);
      const drag = partDrag(camera, w, h, hit, base);
      const [startX, startY] = screenPoint(camera, hit, frame);
      for (const [dx, dy] of [
        [33, -15],
        [-33, 15],
        [0, 0],
        [12, 40],
      ]) {
        const delta = drag(dx, dy).sub(base);
        assert(Math.abs(look.dot(delta)) < 1e-8, 'Drag changed depth');
        const [x, y] = screenPoint(camera, hit.clone().add(delta), frame);
        assert(Math.hypot(x - startX - dx, y - startY - dy) < 1e-6, 'Part slipped away from pointer');
        drags++;
      }
      assert.deepEqual(drag(0, 0), base, 'Repeated drags accumulated a displacement');
    }
    nav.fit([scope], 'separated', view, undefined, false, true);
    settle(nav);
    assert(Math.abs(camera.position.distanceTo(target) - startDistance) < 1e-7, 'Spread reset manual zoom');
    nav.rotate(85, 12);
    nav.step(0.01);
    nav.hold();
    const frozen = camera.position.clone();
    settle(nav);
    assert(frozen.distanceTo(camera.position) < 1e-8, 'Camera continued moving during a grab');
    const turned = camera.getWorldDirection(new Vector3());
    nav.fit([scope], 'separated', 'front', undefined, false, true);
    settle(nav);
    assert(turned.distanceTo(camera.getWorldDirection(new Vector3())) < 1e-6, 'Spread reset manual orbit');
  }
}
console.log('Verified ' + drags + ' part drags at near and far surfaces, including camera stability.');
for (const file of ['atlas.json', 'atlas-female.json']) {
  const { parts } = JSON.parse(readFileSync(new URL('../public/models/' + file, import.meta.url)));
  const boxes = parts.map((p) => new Box3(...p.bounds.map((a) => new Vector3().fromArray(a))));
  const nav = new Navigation();
  for (const frame of frames) {
    nav.resize(...frame);
    for (const view of ['front', 'three-quarter', 'side', 'back']) {
      nav.fit(boxes, 'body', view);
      settle(nav);
      const [width, height] = checkBounds(nav.camera, boxes, frame);
      assert(Math.max(width, height) > 0.85, 'Body framed too loosely');
      assert(Math.max(width, height) < 0.945, 'Body framed too tightly');
      fits++;
    }
    // A small target can clip even when a full body fits comfortably.
    for (const box of boxes) {
      nav.fit([box], 'detail', 'front', 25);
      nav.step(0, true);
      checkBounds(nav.camera, [box], frame);
      fits++;
    }
  }
}

const nav = new Navigation();
const frame = frames[1];
const box = new Box3(new Vector3(-0.14, 0.84, -0.12), new Vector3(0.14, 1.14, 0.07));
nav.resize(...frame);
nav.fit([box], 'detail', 'three-quarter', 0);
const front = nav.camera.position.clone();
for (const [face, view, angle, normal] of [
  ['A', 'front', 0, [0, 0, 1]],
  ['P', 'back', 180, [0, 0, -1]],
  ['L', 'side', 90, [1, 0, 0]],
  ['R', 'side', -90, [-1, 0, 0]],
  ['S', 'superior', undefined, [0, -1, 0]],
  ['I', 'inferior', undefined, [0, 1, 0]],
]) {
  nav.fit([box], 'detail', view, angle);
  settle(nav);
  const v = nav.camera.getWorldDirection(new Vector3()).negate();
  const { pitch, yaw } = cubeRotation(v.x, v.y, v.z);
  const faceInView = new Vector3(...normal).applyEuler(new Euler(pitch, yaw, 0));
  assert(faceInView.z > 0.999, 'Orientation cube mislabeled ' + face);
}
for (const [view, sign] of [
  ['superior', 1],
  ['inferior', -1],
]) {
  nav.fit([box], 'detail', view);
  settle(nav);
  checkBounds(nav.camera, [box], frame);
  assert(nav.camera.getWorldDirection(new Vector3()).y * sign < -0.999);
}
nav.fit([box], 'detail', 'front');
settle(nav);
const direction = () => nav.camera.getWorldDirection(new Vector3());
assert(direction().distanceTo(new Vector3(0, 0, -1)) < 1e-6, 'An explicit zero angle must be respected');

// A cursor-anchored zoom preserves a point on the near surface, even with
// different left and right insets. Reopening a panel keeps the manual orbit.
const anchor = new Vector3(0.045, 1.04, 0.07);
const pixel = screenPoint(nav.camera, anchor, frame);
nav.zoom(0.6, ...pixel, anchor);
settle(nav);
const zoomed = screenPoint(nav.camera, anchor, frame);
assert(Math.hypot(pixel[0] - zoomed[0], pixel[1] - zoomed[1]) < 0.01);
nav.orbit(0.31, 0.1);
settle(nav);
const manual = direction();
nav.resize(...frames[2]);
nav.fit([box], 'detail', 'front', 0, true);
settle(nav);
assert(direction().distanceTo(manual) < 1e-6, 'Resize reset the view');
nav.pan(1e5, -1e5);
nav.rotate(3000, 3000);
nav.zoom(0.00001);
settle(nav);
assert(Math.abs(direction().y) < 0.99, 'Camera flipped');
assert(nav.camera.position.toArray().every(Number.isFinite));
nav.resize(...frame);
nav.fit([box], 'detail', 'front');
settle(nav);
assert(nav.camera.position.distanceTo(front) < 1e-6, 'Reset left a residual pan or zoom offset');
// Panning across the central gap between two distant parts should recover a
// visible part at high magnification instead of leaving the whole view blank.
const pair = [-1, 1].map((x) =>
  new Box3().setFromCenterAndSize(new Vector3(x, 0, 0), new Vector3(0.1, 0.1, 0.1)),
);
nav.fit(pair, 'detail', 'front');
nav.setVisible(pair);
nav.zoom(0.1);
settle(nav);
assert(Math.abs(nav.camera.position.x) > 0.75);

// A catalog must be scrollable without a horizontal hunt. The cursor and hit
// grid must agree after zooming, resizing, locating and returning to overview.
const male = JSON.parse(readFileSync(new URL('../public/models/atlas.json', import.meta.url)));
for (const frame of frames) {
  const [w, h, { left, right, top, bottom }] = frame;
  const width = w - left - right,
    height = h - top - bottom;
  const nav = new Navigation();
  nav.resize(...frame);
  const grid = createExplosionLayout(male.parts, width / height, width);
  nav.inventory(grid.width, grid.height, CELL, 'browse');
  const item = (i) => grid.cells.get(grid.order[i].id);
  function checkCell(i) {
    const p = item(i);
    const [px, py] = screenPoint(nav.camera, new Vector3(p.x, p.y, 0), frame);
    assert(
      px >= left && px < w - right && py >= top && py < h - bottom,
      'Inventory target left the aperture',
    );
    const { x, y, scale } = nav.gridProjection();
    assert.equal(inventoryAt(grid, (px - x) / scale, (y - py) / scale)?.id, grid.order[i].id);
    return [px, py];
  }
  assert(nav.gridProjection().scale * CELL >= 96, 'Default thumbnail too small');
  checkCell(0);
  checkCell(grid.columns - 1);
  nav.pan(0, -1e6);
  settle(nav);
  checkCell(grid.order.length - 1);
  nav.inventory(grid.width, grid.height, CELL, 'locate', item(1197));
  settle(nav);
  const before = checkCell(1197);
  const center = new Vector3(item(1197).x, item(1197).y, 0);
  nav.zoom(0.65, ...before, center);
  settle(nav);
  const after = checkCell(1197);
  assert(Math.hypot(before[0] - after[0], before[1] - after[1]) < 0.01, 'Zoom drifted off inventory item');
  nav.zoom(1 / 0.65, ...after, center);
  settle(nav);
  checkCell(1197);
  const overview = createExplosionLayout(male.parts, width / height);
  nav.inventory(overview.width, overview.height, CELL, 'fit');
  const area = new Box3(
    new Vector3(-overview.width / 2, -overview.height / 2, 0),
    new Vector3(overview.width / 2, overview.height / 2, 0),
  );
  checkBounds(nav.camera, [area], frame);
  nav.fit([box], 'detail', 'three-quarter');
  settle(nav);
  checkBounds(nav.camera, [box], frame);
  assert.equal(nav.camera.zoom, 1, 'Inventory zoom carried into anatomy');
}

// One finger moves before the other. Even a pure pan therefore generates
// alternating increases and decreases in reported pinch separation.
const phone = [390, 844, { left: 12, right: 12, top: 95, bottom: 350 }];
let gestures = 0;
for (const angle of [0, 25, -40]) {
  for (const samples of [1, 5, 10, 50]) {
    for (const spread of [0, 20, -15]) {
      for (const first of [0, 1]) {
        const touch = new Navigation();
        touch.resize(...phone);
        touch.fit([box], 'detail', 'front', angle);
        touch.zoom(0.55);
        settle(touch);
        const hit = box
          .getCenter(new Vector3())
          .addScaledVector(touch.camera.getWorldDirection(new Vector3()), -0.035);
        const [x, y] = screenPoint(touch.camera, hit, phone);
        const fingers = [
          [x - 50, y],
          [x + 50, y],
        ];
        const pinch = touch.beginPinch(x, y, 100, hit);
        const before = touch.camera.position.distanceTo(box.getCenter(new Vector3()));
        for (let n = 1; n <= samples; n++) {
          for (const i of [first, 1 - first]) {
            const side = i === 0 ? -1 : 1;
            const t = n / samples;
            fingers[i] = [x + 50 * t + side * (50 + spread * t), y - 10 * t];
            const [[ax, ay], [bx, by]] = fingers;
            pinch((ax + bx) / 2, (ay + by) / 2, Math.hypot(ax - bx, ay - by));
            touch.step(1 / 120);
          }
        }
        settle(touch);
        const [endX, endY] = screenPoint(touch.camera, hit, phone);
        assert(Math.hypot(endX - x - 50, endY - y + 10) < 0.01, 'Touch anchor moved away from the fingers');
        const direction = touch.camera.getWorldDirection(new Vector3());
        const after = hit.clone().sub(touch.camera.position).dot(direction);
        assert(Math.abs(after - ((before - 0.035) * 100) / (100 + 2 * spread)) < 1e-6, 'Pinch scale drifted');
        gestures++;
      }
    }
  }
}
console.log(
  'Navigation verified in ' +
    fits +
    ' camera fits and ' +
    gestures +
    ' two-finger gestures, including cursor zoom, resize, orbit limits and reset.',
);

// Screen targets ease in, finish on time across refresh rates, and yield to a grab.
for (const fps of [30, 60, 120]) {
  const flight = new Navigation();
  flight.resize(...frames[0]);
  const a = new Box3(new Vector3(-1, -1, -1), new Vector3(1, 1, 1));
  const b = a.clone().translate(new Vector3(1, 0, 0));
  flight.fit([a], 'detail', 'front');
  flight.fit([b], 'detail', 'front');
  let last = 0;
  for (let i = 1; i <= fps * 0.4; i++) {
    flight.step(1 / fps);
    const x = flight.camera.position.x;
    assert(x >= last && x <= 1);
    if (i === 1) assert(x < 1 / (fps * 0.38));
    last = x;
  }
  assert.equal(last, 1);
  flight.fit([a], 'detail', 'front');
  flight.step(0.12);
  const stopped = flight.camera.position.clone();
  flight.hold();
  flight.step(0.2);
  assert(flight.camera.position.distanceTo(stopped) < 1e-9);
  flight.fit([a], 'detail', 'front');
  assert.equal(flight.step(0, true), false);
  assert.equal(flight.camera.position.x, 0);
}

// Exercise the same translated boxes and insets used by the system spread.
for (const file of ['atlas.json', 'atlas-female.json']) {
  const { parts } = JSON.parse(readFileSync(new URL('../public/models/' + file, import.meta.url)));
  const shifts = separation(parts, 'system');
  for (const amount of [SYSTEM_SPREAD / EXPLORE_END, 1]) {
    const boxes = parts.map((p, i) => new Box3(...p.bounds.map(v => new Vector3(...v)))
      .translate(new Vector3(...shifts[i]).multiplyScalar(amount)));
    for (const frame of frames) {
      for (const view of ['front', 'side', 'three-quarter']) {
        const camera = new Navigation();
        camera.resize(...frame);
        camera.fit(boxes, 'separated', view);
        settle(camera);
        checkBounds(camera.camera, boxes, frame);
      }
    }
  }
}

// Near and far clipping are optical-axis distances, even at an offset lens.
// A removed face must not intercept a tap aimed at a visible deeper face.
{
  const camera = new PerspectiveCamera(63, 1.6, 0.1, 10);
  camera.position.set(2, 1, 3);
  camera.lookAt(0, 0, 0);
  camera.setViewOffset(1280, 800, -150, 30, 1280, 800);
  camera.updateMatrixWorld();
  const ray = new Raycaster();
  const pointer = new Vector2(-0.85, 0.7);
  setPickRay(ray, pointer, camera);
  assert.ok(ray.near > camera.near && ray.far > camera.far);
  for (const [distance, z] of [[ray.near, -1], [ray.far, 1]]) {
    const projected = ray.ray.at(distance, new Vector3()).project(camera);
    assert.ok(Math.abs(projected.z - z) < 1e-9);
  }
  const hits = [0.5, 1.2, 2.5].map(distance => ({distance, point: ray.ray.at(distance,new Vector3())}));
  const clip = new Plane().setFromNormalAndCoplanarPoint(ray.ray.direction, ray.ray.at(1,new Vector3()));
  assert.equal(firstVisibleHit(hits, Infinity, clip), hits[1]);
  assert.equal(firstVisibleHit(hits, 0.9, clip), undefined);
  assert.equal(firstVisibleHit(hits, Infinity, clip.negate()), hits[0]);
  assert.equal(firstVisibleHit(hits, Infinity), hits[0]);
  console.log('Off-axis picking and clipped surface ordering passed.');
}


{
  const initial = { reset: 10, dissection: true, selected: ['a', 'b'] };
  const focus = { ...initial, reset: 11, focus: ['b', 'a'] };
  assert.ok(dissectionFocus(initial, focus, false)?.has('a'));
  assert.equal(dissectionFocus(initial, focus, true), undefined);
  assert.equal(dissectionFocus(focus, { ...focus, reset: 12, view: 'side' }, false), undefined);
  assert.equal(dissectionFocus(focus, { ...focus, selected: ['a'] }, false), undefined);
  assert.ok(dissectionFocus(focus, { ...focus, reset: 12, focus: [...focus.focus] }, false));
  for (const frame of frames) {
    const nav = new Navigation();
    nav.resize(...frame);
    const body = new Box3(new Vector3(-.25,0,-.1),new Vector3(.25,1.7,.15));
    const moved = new Box3(new Vector3(.7,.63,.12),new Vector3(.85,.77,.2));
    nav.fit([body, moved], 'separated', 'front');
    nav.orbit(.7, .26);
    settle(nav);
    const look = nav.camera.getWorldDirection(new Vector3());
    nav.fit([body, moved], 'separated', 'front', undefined, false, false, true);
    nav.focusMoved([moved]);
    settle(nav);
    const [x,y] = screenPoint(nav.camera, moved.getCenter(new Vector3()), frame);
    assert.ok(Math.hypot(x-nav.viewport.x, y-nav.viewport.y) < 1e-4);
    assert.ok(look.distanceTo(nav.camera.getWorldDirection(new Vector3())) < 1e-6);
    nav.fit([body, moved], 'separated', 'front');
    settle(nav);
    const center = body.clone().union(moved).getCenter(new Vector3());
    const [cx,cy] = screenPoint(nav.camera, center, frame);
    assert.ok(Math.hypot(cx-nav.viewport.x,cy-nav.viewport.y)<1e-4, 'Fit must leave the close-up');
  }
}
