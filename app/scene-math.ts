import { Box3, MathUtils, PerspectiveCamera, Vector3, type Raycaster, type Vector2, type Plane, type Intersection } from 'three';
import type { SceneState, View } from './anatomy';

export type Insets = { left: number; right: number; top: number; bottom: number };
type Aperture = { x: number; y: number; width: number; height: number; focal: number };
export interface ComparisonPose {
  yaw: number;
  pitch: number;
  relativeDistance: number;
  offset: Vector3;
}
type Pose = { center: Vector3; distance: number; yaw: number; pitch: number };
const radians = MathUtils.degToRad;
const clamp = MathUtils.clamp;
const limit = radians(79);
const flightDuration = 0.38;
const pose = (): Pose => ({ center: new Vector3(), distance: 1, yaw: 0, pitch: 0 });

/** A grab moves in a plane through the actual surface hit, parallel to the
 * screen. Off-center panel framing and tilted views require no special case. */
export function partDrag(
  camera: PerspectiveCamera,
  width: number,
  height: number,
  hit: Vector3,
  initial: Vector3,
) {
  const depth = hit.clone().sub(camera.position).dot(camera.getWorldDirection(new Vector3()));
  const projection = camera.projectionMatrix.elements;
  const right = new Vector3()
    .setFromMatrixColumn(camera.matrixWorld, 0)
    .multiplyScalar((2 * depth) / (width * projection[0]));
  const down = new Vector3()
    .setFromMatrixColumn(camera.matrixWorld, 1)
    .multiplyScalar((-2 * depth) / (height * projection[5]));
  return (dx: number, dy: number) => initial.clone().addScaledVector(right, dx).addScaledVector(down, dy);
}

// The model uses Y up. The CSS cube uses Y down.
export function cubeRotation(x: number, y: number, z: number) {
  return { pitch: -Math.asin(clamp(y, -1, 1)), yaw: -Math.atan2(x, z) };
}

// All coordinates are CSS pixels, including on high-DPI devices. The canvas still
// spans the whole stage. Only its optical center moves to the unoccupied region.
export function aperture(width: number, height: number, insets: Insets, fov: number): Aperture {
  const { left, right, top, bottom } = insets;
  return {
    x: clamp((width + left - right) / 2, 0, width),
    y: clamp((height + top - bottom) / 2, 0, height),
    width: Math.max(1, width - left - right),
    height: Math.max(1, height - top - bottom),
    focal: height / (2 * Math.tan(radians(fov) / 2)),
  };
}

function axes({ yaw, pitch }: Pose) {
  const front = new Vector3().setFromSphericalCoords(1, Math.PI / 2 - pitch, yaw);
  const right = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  return { front, right, up: new Vector3().crossVectors(front, right) };
}

// For each frustum plane, find the corner nearest to it. This bounds every
// mesh, including its depth, without pretending the whole body is a sphere.
export function fitDistance(boxes: readonly Box3[], frame: Aperture, view: Pose, fill: number) {
  const { front, right, up } = axes(view);
  const { center } = view;
  let required = 0.008;
  const normal = new Vector3();
  for (const axis of [right, up]) {
    const scale = (2 * frame.focal) / (fill * (axis === right ? frame.width : frame.height));
    for (const side of [-1, 1]) {
      normal.copy(front).addScaledVector(axis, side * scale);
      const { x, y, z } = normal;
      for (const { min, max } of boxes) {
        const depth =
          x * ((x < 0 ? min.x : max.x) - center.x) +
          y * ((y < 0 ? min.y : max.y) - center.y) +
          z * ((z < 0 ? min.z : max.z) - center.z);
        required = Math.max(required, depth);
      }
    }
  }
  return required;
}

// Explicit focus increments reset and supplies a fresh focus array. Ordinary
// selection, dragging and orientation changes must never replay that request.
export function dissectionFocus(previous: SceneState, next: SceneState, fitAll: boolean) {
  const ids = next.focus;
  if (
    fitAll || !next.dissection || next.isolate || next.hideHints ||
    previous.reset === next.reset || previous.focus === ids ||
    !ids?.length || ids.length !== next.selected.length
  ) return;
  const selected = new Set(next.selected);
  if (ids.every(id => selected.has(id))) return selected;
}

type Scope = 'body' | 'context' | 'detail' | 'separated' | 'inventory';
export class Navigation {
  private current = pose();
  private goal = pose();
  private bounds = new Box3();
  private visible: readonly Box3[] = [];
  private closest = new Vector3();
  private center = new Vector3();
  private fitted = 1;
  private frame: Aperture;
  private width = 1;
  private height = 1;
  private shiftX = 0;
  private shiftY = 0;
  private speed = 16;
  // A finite ease for deliberate camera flights. Pointer gestures retain fast damping.
  private flight = 0;
  private initialized = false;
  private manualScale = false;
  private kind: Scope = 'body';
  private itemSize = 0;
  private home = 1;
  readonly camera = new PerspectiveCamera(34, 1, 0.0005, 120);

  constructor() {
    this.frame = aperture(1, 1, { left: 0, right: 0, top: 0, bottom: 0 }, this.camera.fov);
  }

  resize(width: number, height: number, reserved: Insets) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.frame = aperture(this.width, this.height, reserved, this.camera.fov);
  }

  get aspect() {
    return this.frame.width / this.frame.height;
  }

  get viewport() {
    return this.frame;
  }

  setVisible(boxes: readonly Box3[]) {
    this.visible = boxes;
  }

  // Stop residual orbit/zoom damping so the point under the finger is fixed.
  hold() {
    this.flight = 0;
    this.goal.center.copy(this.current.center);
    this.goal.yaw = this.current.yaw;
    this.goal.pitch = this.current.pitch;
    this.goal.distance = this.current.distance;
  }

  include(box: Box3) {
    this.bounds.union(box);
  }

  fit(boxes: readonly Box3[], kind: Scope, view: View, angle?: number, keepPose = false, keepOrbit = false, preserveAngle = false) {
    if (!boxes.length) return;
    const goal = this.goal;
    const relative = goal.distance / this.fitted;
    const fromGrid = this.kind === 'inventory';
    const preserveScale = keepPose || (keepOrbit && this.manualScale);
    if (!keepOrbit && !keepPose) this.manualScale = false;
    this.kind = kind;
    this.bounds.makeEmpty();
    for (const box of boxes) this.bounds.union(box);
    this.bounds.getCenter(this.center);
    if (!preserveScale) goal.center.copy(this.center);
    if (!keepPose && !keepOrbit && !preserveAngle) {
      const yaw =
        angle ?? { front: 0, 'three-quarter': 23, side: 90, back: 180, superior: 0, inferior: 0 }[view];
      const turn = radians(yaw) - this.current.yaw;
      goal.yaw = this.current.yaw + Math.atan2(Math.sin(turn), Math.cos(turn));
      goal.pitch =
        view === 'superior'
          ? radians(89.95)
          : view === 'inferior'
            ? radians(-89.95)
            : angle === undefined && view === 'three-quarter'
              ? radians(3)
              : 0;
    }
    const fill = kind === 'body' ? 0.937 : kind === 'inventory' ? 0.95 : kind === 'context' ? 0.68 : 0.875;
    this.fitted = fitDistance(boxes, this.frame, { ...goal, center: this.center }, fill);
    if (kind === 'context') {
      // A tiny nerve or valve should retain its neighbors in an in-place focus.
      this.fitted = Math.max(
        this.fitted,
        (0.24 * this.frame.focal) / Math.min(this.frame.width, this.frame.height),
      );
    }
    goal.distance = this.fitted * (preserveScale ? clamp(relative, 0.001, 3) : 1);
    this.speed = 13;
    this.flight = this.initialized && !keepPose && !keepOrbit ? flightDuration : 0;
    if (!this.initialized || fromGrid) {
      this.initialized = true;
      this.step(0, true);
    }
  }

  /** A one-shot close-up retains the full dissection bounds for pan, zoom
   * and Fit. It never uses pre-drag coordinates or changes the viewing angle. */
  focusMoved(boxes: readonly Box3[]) {
    if (this.kind !== 'separated' || !boxes.length) return;
    const target = new Box3();
    for (const box of boxes) target.union(box);
    target.getCenter(this.goal.center);
    const close = fitDistance(boxes, this.frame, this.goal, 0.76);
    this.goal.distance = this.zoomLimit(close);
    this.manualScale = true;
    this.speed = 13;
    this.flight = flightDuration;
  }

  /** A catalog is a pan-and-zoom surface with a fixed frontal projection.
   * Fit shows the entire grid, while Browse starts on its first readable row. */
  inventory(
    width: number,
    height: number,
    cell: number,
    mode: 'browse' | 'fit' | 'keep' | 'locate',
    target?: { x: number; y: number },
  ) {
    const { goal, frame } = this;
    const entered = this.kind !== 'inventory';
    const zoom = entered ? 1 : goal.distance / this.home;
    this.kind = 'inventory';
    this.itemSize = cell;
    this.bounds.min.set(-width / 2, -height / 2, 0);
    this.bounds.max.set(width / 2, height / 2, 0);
    this.center.set(0, 0, 0);
    this.fitted = (Math.max(width / frame.width, height / frame.height) * frame.focal) / 0.985;
    this.home = Math.min(
      this.fitted,
      Math.max((width * frame.focal) / frame.width / 0.985, (cell * frame.focal) / 270),
    );
    goal.pitch = goal.yaw = 0;
    if (mode === 'fit') {
      goal.center.set(0, 0, 0);
      goal.distance = this.fitted;
    } else if (entered || mode === 'browse') {
      goal.distance = this.home;
      goal.center.set(0, height / 2, 0);
    } else {
      goal.distance = this.zoomLimit(this.home * zoom);
    }
    if (target && mode !== 'fit') {
      if (mode === 'locate') {
        goal.distance = Math.min(goal.distance, this.home);
        goal.center.set(target.x, target.y, 0);
      } else {
        const dx = Math.max(0, (frame.width * goal.distance) / frame.focal - cell) / 2;
        const dy = Math.max(0, (frame.height * goal.distance) / frame.focal - cell) / 2;
        goal.center.x = clamp(goal.center.x, target.x - dx, target.x + dx);
        goal.center.y = clamp(goal.center.y, target.y - dy, target.y + dy);
      }
    }
    this.clampCenter();
    this.speed = 19;
    this.initialized = true;
    // Reflowing a long grid shouldn't fly through hundreds of unrelated rows.
    if (
      entered ||
      mode === 'fit' ||
      mode === 'browse' ||
      goal.center.distanceTo(this.current.center) > ((this.home * frame.height) / frame.focal) * 1.5
    )
      this.step(0, true);
  }

  gridProjection() {
    const scale = this.frame.focal / this.current.distance;
    return {
      x: this.width / 2 - this.shiftX - this.current.center.x * scale,
      y: this.height / 2 - this.shiftY + this.current.center.y * scale,
      scale,
    };
  }

  orbit(yaw: number, pitch: number, immediate = false) {
    if (this.kind === 'inventory') return;
    this.goal.yaw += yaw;
    const pitchLimit = Math.max(Math.abs(this.goal.pitch), limit);
    this.goal.pitch = clamp(this.goal.pitch + pitch, -pitchLimit, pitchLimit);
    this.speed = immediate ? 40 : 16;
  }

  // Matched panes can have different anatomy, dimensions and origins. Share
  // only a relative view, never absolute positions or medical measurements.
  private guidedStep?: string;
  private practicing = false;
  private beforePractice?: ComparisonPose;

  // Capture once, before fitting the exercise. Direct course launches have no
  // guided camera to restore. Discard it if the lab, step or reference changes.
  practiceTransition(step: string | undefined, practicing: boolean) {
    let restore: ComparisonPose | undefined;
    if (!step || step !== this.guidedStep) this.beforePractice = undefined;
    else if (practicing && !this.practicing) this.beforePractice = this.comparisonPose();
    else if (!practicing && this.practicing) {
      restore = this.beforePractice;
      this.beforePractice = undefined;
    }
    this.guidedStep = step;
    this.practicing = practicing;
    return restore;
  }

  comparisonPose(): ComparisonPose {
    return {
      yaw: this.goal.yaw,
      pitch: this.goal.pitch,
      relativeDistance: this.goal.distance / this.fitted,
      offset: this.goal.center.clone().sub(this.center).divideScalar(this.fitted),
    };
  }

  matchComparison(view: ComparisonPose) {
    if (!this.initialized || this.kind === 'inventory') return;
    const turn = view.yaw - this.current.yaw;
    this.goal.yaw = this.current.yaw + Math.atan2(Math.sin(turn), Math.cos(turn));
    this.goal.pitch = view.pitch;
    this.goal.distance = this.zoomLimit(this.fitted * view.relativeDistance);
    this.goal.center.copy(this.center).addScaledVector(view.offset, this.fitted);
    this.clampCenter();
    this.manualScale = true;
    this.speed = 40;
  }

  rotate(dx: number, dy: number) {
    const scale = Math.PI / clamp(Math.min(this.frame.width, this.frame.height), 260, 660);
    this.orbit(-dx * scale, dy * scale, true);
  }

  private clampCenter() {
    const { center, distance } = this.goal;
    if (this.kind === 'inventory') {
      const dx = Math.max(0, this.bounds.max.x - (this.frame.width * distance) / this.frame.focal / 2);
      const dy = Math.max(0, this.bounds.max.y - (this.frame.height * distance) / this.frame.focal / 2);
      center.set(clamp(center.x, -dx, dx), clamp(center.y, -dy, dy), 0);
      return;
    }
    if (!this.bounds.isEmpty()) this.bounds.clampPoint(center, center);
    // At high magnification an overall body box contains empty space, e.g.
    // beside the head. Keep at least one visible part within reach.
    if (!this.visible.length || distance > this.fitted * 0.7) return;
    const margin = (0.3 * Math.min(this.frame.width, this.frame.height) * distance) / this.frame.focal;
    let nearest = Infinity,
      owner = this.visible[0];
    for (const box of this.visible) {
      const gap = box.distanceToPoint(center);
      if (gap <= margin) return;
      if (gap < nearest) {
        nearest = gap;
        owner = box;
      }
    }
    owner.clampPoint(center, this.closest);
    center.lerp(this.closest, 1 - margin / nearest);
  }

  pan(dx: number, dy: number) {
    this.manualScale = this.kind !== 'inventory';
    const { right, up } = axes(this.goal);
    const scale = this.goal.distance / this.frame.focal;
    this.goal.center.addScaledVector(right, -dx * scale).addScaledVector(up, dy * scale);
    this.clampCenter();
    this.speed = 40;
  }

  private zoomLimit(distance: number) {
    if (this.kind === 'inventory') {
      const max = Math.min(this.fitted, 2.3 * this.home);
      const min = Math.min(
        this.home,
        (this.itemSize * this.frame.focal) / Math.min(480, 0.9 * this.frame.width, 0.9 * this.frame.height),
      );
      return clamp(distance, min, max);
    }
    const min = clamp(this.fitted / 55, 0.003, 0.05);
    return clamp(distance, min, this.fitted * 2.8);
  }

  // Browsers report the two fingers independently. Compute each new pose
  // from the start of the gesture so interleaved updates cannot accumulate
  // false zoom or pan, even when the focal point is on the near surface.
  beginPinch(x: number, y: number, span: number, hit?: Vector3) {
    const { yaw, pitch, distance } = this.current;
    const origin = this.current.center.clone();
    const { front, right, up } = axes(this.current);
    const { focal } = this.frame;
    const anchor =
      hit ??
      origin
        .clone()
        .addScaledVector(right, ((x - this.frame.x) * distance) / focal)
        .addScaledVector(up, ((this.frame.y - y) * distance) / focal);
    const depth = distance + origin.dot(front) - anchor.dot(front);
    const initial = Math.max(4, span);
    return (nextX: number, nextY: number, nextSpan: number) => {
      this.manualScale = this.kind !== 'inventory';
      const goal = this.goal;
      goal.yaw = yaw;
      goal.pitch = pitch;
      goal.distance = this.zoomLimit((distance * initial) / Math.max(4, nextSpan));
      const ratio = goal.distance / distance;
      const scale = (depth * ratio) / focal;
      goal.center
        .copy(origin)
        .lerp(anchor, 1 - ratio)
        .addScaledVector(right, (x - nextX) * scale)
        .addScaledVector(up, (nextY - y) * scale);
      this.clampCenter();
      this.speed = 40;
    };
  }

  zoom(factor: number, x?: number, y?: number, point?: Vector3) {
    this.manualScale = this.kind !== 'inventory';
    const goal = this.goal;
    const next = this.zoomLimit(goal.distance * factor);
    if (next === goal.distance) return;
    if (x !== undefined && y !== undefined && (next < goal.distance || this.kind === 'inventory')) {
      // An actual hit anchors the surface under the cursor. If the pointer is
      // between structures, use the focus plane instead of moving into space.
      const t = 1 - next / goal.distance;
      if (point) goal.center.lerp(point, t);
      else {
        const { right, up } = axes(goal);
        const scale = (goal.distance - next) / this.frame.focal;
        goal.center
          .addScaledVector(right, (x - this.frame.x) * scale)
          .addScaledVector(up, (this.frame.y - y) * scale);
      }
    } else if (next > goal.distance && this.kind !== 'inventory') {
      // On the way out, naturally return to a centered overall view.
      goal.center.lerp(
        this.center,
        clamp((next - goal.distance) / Math.max(0.001, this.fitted - goal.distance), 0, 1),
      );
    }
    goal.distance = next;
    this.clampCenter();
    this.speed = 19;
  }

  step(dt: number, snap = false) {
    const goal = this.goal,
      current = this.current;
    let t = snap ? 1 : 1 - Math.exp(-this.speed * dt);
    if (snap || this.speed !== 13) this.flight = 0;
    if (this.flight > 0) {
      // Ratio of remaining smoothstep weights avoids dependence on frame rate.
      const before = this.flight;
      this.flight = Math.max(0, before - dt);
      t = 1 - MathUtils.smoothstep(this.flight, 0, flightDuration) / MathUtils.smoothstep(before, 0, flightDuration);
      if (!this.flight) snap = true;
    }
    const mix = (a: number, b: number, epsilon: number) =>
      Math.abs(a - b) < epsilon || snap ? b : MathUtils.lerp(a, b, t);
    const epsilon = Math.min(goal.distance, current.distance) * 0.00005;
    current.distance = mix(current.distance, goal.distance, epsilon);
    current.yaw = mix(current.yaw, goal.yaw, 0.0001);
    current.pitch = mix(current.pitch, goal.pitch, 0.0001);
    if (current.center.distanceToSquared(goal.center) < epsilon * epsilon || snap)
      current.center.copy(goal.center);
    else current.center.lerp(goal.center, t);
    const tx = this.width / 2 - this.frame.x,
      ty = this.height / 2 - this.frame.y;
    this.shiftX = mix(this.shiftX, tx, 0.05);
    this.shiftY = mix(this.shiftY, ty, 0.05);
    const { camera } = this;
    // Retain real lighting and geometry but suppress edge foreshortening in
    // the inventory. Scaling focal length and distance together holds pixel size.
    camera.zoom = this.kind === 'inventory' ? 48 : 1;
    camera.near =
      this.kind === 'inventory' ? current.distance * 24 : clamp(current.distance * 0.002, 0.0001, 0.007);
    camera.far = Math.max(120, current.distance * (camera.zoom + 3));
    camera.setViewOffset(this.width, this.height, this.shiftX, this.shiftY, this.width, this.height);
    camera.position
      .setFromSphericalCoords(current.distance * camera.zoom, Math.PI / 2 - current.pitch, current.yaw)
      .add(current.center);
    camera.lookAt(current.center);
    camera.updateMatrixWorld();
    return (
      current.distance !== goal.distance ||
      current.yaw !== goal.yaw ||
      current.pitch !== goal.pitch ||
      !current.center.equals(goal.center) ||
      this.shiftX !== tx ||
      this.shiftY !== ty
    );
  }
}


// Texture slots are allocated only after an HD mesh decodes. The asset check
// verifies that the entire published index can be explored in a single session.
export const HD_CAPACITY = 64;

/** Three's ray distances run along each ray, while camera depth is measured
 * along the optical axis. Using camera.near directly fails at the frame edges. */
export function setPickRay(raycaster: Raycaster, pointer: Vector2, camera: PerspectiveCamera) {
  raycaster.setFromCamera(pointer, camera);
  const z = camera.matrixWorldInverse.elements;
  const dir = raycaster.ray.direction;
  const depth = -(z[2] * dir.x + z[6] * dir.y + z[10] * dir.z);
  raycaster.near = camera.near / depth;
  raycaster.far = camera.far / depth;
}

/** A section can remove the front surface while exposing a deeper one. */
export function firstVisibleHit(hits: Intersection[], maxDistance: number, clip?: Plane) {
  for (const hit of hits) {
    if (hit.distance >= maxDistance) break;
    if (!clip || clip.distanceToPoint(hit.point) >= 0) return hit;
  }
}
