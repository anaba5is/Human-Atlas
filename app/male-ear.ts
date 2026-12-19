import type { Atlas, Part } from './anatomy.ts';
import ear from './male-ear.json' with { type: 'json' };

export const earIds = ear.parts.map((p) => p.id);

// Only call for the isolated teaching view. The reference temporal bones
// lack the cavities for these tissues. Keep the default atlas immutable.
export function assembleEar<T extends Atlas>(atlas: T): T {
  if (atlas.sex !== 'male' || atlas.chunks.some((chunk) => chunk.url === ear.chunk.url)) return atlas;
  const parts = ear.parts.map((p) => ({ ...p, chunk: atlas.chunks.length }) as Part);
  const count = parts.reduce((n, p) => n + p.indexCount / 3, 0);
  return {
    ...atlas,
    parts: [...atlas.parts, ...parts],
    concepts: [...atlas.concepts, ...ear.concepts],
    chunks: [...atlas.chunks, ear.chunk],
    triangles: atlas.triangles + count,
    ...('sourceTriangles' in atlas && typeof atlas.sourceTriangles === 'number'
      ? { sourceTriangles: atlas.sourceTriangles + count } : {}),
  };
}
