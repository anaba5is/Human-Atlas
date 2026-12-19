import joints from './male-joints.json' with { type: 'json' };
import type { Atlas, Part } from './anatomy.ts';

// Keep the ShareAlike adaptation independently replaceable. Only the full
// reference body gets these surfaces, never a reduced practical bundle.
export function assembleMaleJoints<T extends Atlas>(atlas: T): T {
  if (atlas.sex !== 'male' || !atlas.scope?.startsWith('Adult male reference anatomy') ||
      atlas.chunks.some(c => c.url === joints.chunk.url)) return atlas;
  const parts = joints.parts.map(p => ({ ...p, chunk: atlas.chunks.length }) as Part);
  const triangles = parts.reduce((n, p) => n + p.indexCount / 3, 0);
  return {
    ...atlas,
    parts: [...atlas.parts, ...parts],
    concepts: [...atlas.concepts, ...joints.concepts],
    chunks: [...atlas.chunks, joints.chunk],
    triangles: atlas.triangles + triangles,
    ...('sourceTriangles' in atlas && typeof atlas.sourceTriangles === 'number'
      ? { sourceTriangles: atlas.sourceTriangles + triangles } : {}),
  };
}
