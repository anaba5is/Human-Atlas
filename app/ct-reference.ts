import type { SceneState } from "./anatomy.ts";

// CT is registered to an assembled reference. Never imply a displaced
// structure or an illustrative marker was segmented in the scan.
export function canPairCT(scene: SceneState, grabbing: boolean) {
  if (grabbing) return false;
  if (scene.isolate) return true;
  return !scene.explode && !Object.values(scene.offsets ?? {}).some((v) => v.some((n) => n !== 0));
}

export function ctFootprint(
  frame: { width: number; height: number; xMin: number; xMax: number; zMin: number; zMax: number },
  bounds: [number[], number[]],
) {
  const [lo, hi] = bounds;
  const { width, height, xMin, xMax, zMin, zMax } = frame;
  if (hi[0] <= xMin || lo[0] >= xMax || hi[2] <= zMin || lo[2] >= zMax) return null;
  const x = (v: number) => Math.min(width, Math.max(0, ((v - xMin) * width) / (xMax - xMin)));
  const y = (v: number) => Math.min(height, Math.max(0, ((zMax - v) * height) / (zMax - zMin)));
  const left = x(lo[0]),
    top = y(hi[2]),
    right = x(hi[0]),
    bottom = y(lo[2]);
  return {
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
    cx: (left + right) / 2,
    cy: (top + bottom) / 2,
  };
}
