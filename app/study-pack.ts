import type { Atlas } from "./anatomy.ts";

// Each part is stored once. Single-block sessions request only the chunks
// used by that block. A mixed round keeps the full study manifest per body.
export function studyPackFor(atlas: Atlas, block?: string): Atlas {
  if (!block || !atlas.scope?.startsWith("Study subset")) return atlas;
  if (!atlas.chunks.some((c) => c.blocks?.includes(block))) return atlas;
  const indices = new Map<number, number>();
  const chunks = atlas.chunks.filter((chunk, i) => {
    if (chunk.blocks && !chunk.blocks.includes(block)) return false;
    indices.set(i, indices.size);
    return true;
  });
  // A stale or older manifest may have no regional index.
  if (!chunks.length || chunks.length === atlas.chunks.length) return atlas;
  const parts = atlas.parts
    .filter((p) => indices.has(p.chunk))
    .map((p) => ({ ...p, chunk: indices.get(p.chunk)! }));
  const ids = new Set(parts.map((p) => p.id));
  const concepts = atlas.concepts.flatMap((c) => {
    const elements = c.elements.filter((id) => ids.has(id));
    if (!elements.length) return [];
    return elements.length === c.elements.length ? [c] : [{ ...c, elements, partial: true }];
  });
  return {
    ...atlas,
    parts,
    concepts,
    chunks,
    triangles: parts.reduce((n, p) => n + p.indexCount / 3, 0),
  };
}
