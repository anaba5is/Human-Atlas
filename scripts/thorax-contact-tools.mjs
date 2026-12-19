// Discrete non-coplanar triangle crossings; coordinates and epsilon are mm.
import { Ray, Vector3 } from "three";

export function crossingPoints(a, b) {
  const ray = new Ray(),
    hit = new Vector3(),
    found = [];
  function test(p, q, t) {
    const direction = q.clone().sub(p),
      length = direction.length();
    if (length < 1e-10) return;
    ray.set(p, direction.multiplyScalar(1 / length));
    if (!ray.intersectTriangle(t[0], t[1], t[2], false, hit)) return;
    const d = hit.distanceTo(p);
    if (d > 1e-7 && d < length - 1e-7 && !found.some((v) => v.distanceToSquared(hit) < 1e-14))
      found.push(hit.clone());
  }
  for (let i = 0; i < 3; i++) {
    test(a[i], a[(i + 1) % 3], b);
    test(b[i], b[(i + 1) % 3], a);
  }
  return found;
}
export const crosses = (a, b) => crossingPoints(a, b).length > 0;

// Validate once per mesh before building spatial indices or running comparisons.
export function validateGeometry({ pos, idx }, label = "mesh") {
  if (!pos || !idx || !pos.length || !idx.length || pos.length % 3 || idx.length % 3)
    throw new Error(label + ": empty or malformed geometry");
  for (const value of pos)
    if (!Number.isFinite(value)) throw new Error(label + ": non-finite position");
  for (const i of idx)
    if (!Number.isInteger(i) || i < 0 || i >= pos.length / 3)
      throw new Error(label + ": invalid index");
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    const ux = pos[b] - pos[a],
      uy = pos[b + 1] - pos[a + 1],
      uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a],
      vy = pos[c + 1] - pos[a + 1],
      vz = pos[c + 2] - pos[a + 2];
    if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) < 1e-16)
      throw new Error(label + ": degenerate triangle");
  }
}
