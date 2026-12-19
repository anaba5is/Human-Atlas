import type { Atlas, Part } from "./anatomy.ts";
import nerves from "./male-thorax-nerves.json" with { type: "json" };

export const maleThoraxNerveIds = nerves.parts.map((p) => p.id);
export const isEstimatedThoraxNerve = (id: string) =>
  maleThoraxNerveIds.includes(id) || nerves.concepts.some((c) => c.id === id);

// Optional teaching composite. Only the phrenic courses require a new donor
// fit. Source catalogues, native structures and earlier guides stay intact.
export function assembleMaleThoraxNerves<T extends Atlas>(atlas: T, includePhrenic = true): T {
  if (atlas.sex !== "male" || !atlas.scope?.startsWith("Adult male reference anatomy"))
    return atlas;
  const added = nerves.parts.filter(
    (p) =>
      (includePhrenic || p.id.startsWith("FIT:recurrent-laryngeal-")) &&
      !atlas.parts.some((existing) => existing.id === p.id),
  );
  if (!added.length) return atlas;
  const chunks = [...atlas.chunks];
  const append = (chunk: typeof nerves.chunk) => {
    const index = chunks.findIndex((c) => c.url === chunk.url);
    if (index !== -1) return index;
    return chunks.push(chunk) - 1;
  };
  const updates = new Map<string, Part>();
  if (includePhrenic) {
    for (const layer of nerves.layers) {
      const chunk = append(layer.chunk);
      for (const p of layer.parts) {
        const original = atlas.parts.find((candidate) => candidate.id === p.id);
        if (
          !original ||
          original.indexCount !== p.indexCount ||
          original.vertexCount !== p.vertexCount
        )
          throw new Error("Incompatible phrenic registration for " + p.id);
        updates.set(p.id, { ...original, ...p, chunk } as Part);
      }
    }
  }
  const chunk = append(nerves.chunk);
  const parts = added.map((p) => ({ ...p, chunk }) as Part);
  const ids = new Set(added.map((p) => p.id));
  const concepts = nerves.concepts.filter((c) => c.elements.every((id) => ids.has(id)));
  const triangles = parts.reduce((sum, p) => sum + p.indexCount / 3, 0);
  return {
    ...atlas,
    chunks,
    parts: [...atlas.parts.map((p) => updates.get(p.id) ?? p), ...parts],
    concepts: [...atlas.concepts, ...concepts],
    triangles: atlas.triangles + triangles,
    ...("sourceTriangles" in atlas && typeof atlas.sourceTriangles === "number"
      ? { sourceTriangles: atlas.sourceTriangles + triangles }
      : {}),
  };
}
