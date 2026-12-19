import type { Atlas, Part } from "./anatomy.ts";
import cns from "./male-cns.json" with { type: "json" };

export const maleCnsIds = cns.parts.map((p) => p.id);

// Append only to the full male reference. Loading this module has no side effects.
export function assembleMaleCns<T extends Atlas>(atlas: T): T {
  if (
    atlas.sex !== "male" ||
    !atlas.scope?.startsWith("Adult male reference anatomy") ||
    atlas.chunks.some((c) => c.url === cns.chunk.url)
  )
    return atlas;
  const parts = cns.parts.map((p) => ({ ...p, chunk: atlas.chunks.length }) as Part);
  // FMA7647 in BodyParts3D otherwise selects just its short central canal.
  // Keep the saved ID and the original canal available in the combined body.
  const cord = cns.concepts.find((c) => c.id === "ZA:cns-spinal-cord")!;
  const existing = atlas.concepts.map((c) =>
    c.id === "FMA7647" ? { ...c, elements: [...new Set([...c.elements, ...cord.elements])] } : c,
  );
  const count = parts.reduce((sum, p) => sum + p.indexCount / 3, 0);
  return {
    ...atlas,
    parts: [...atlas.parts, ...parts],
    concepts: [...existing, ...cns.concepts],
    chunks: [...atlas.chunks, cns.chunk],
    triangles: atlas.triangles + count,
    ...("sourceTriangles" in atlas && typeof atlas.sourceTriangles === "number"
      ? { sourceTriangles: atlas.sourceTriangles + count }
      : {}),
  };
}
