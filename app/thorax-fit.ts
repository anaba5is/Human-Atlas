import fit from "./thorax-fit.json" with { type: "json" };
import type { Atlas, Part } from "./anatomy.ts";

export const fittedThoraxIds = fit.parts.map((p) => p.id);
export const isThoraxFit = (id: string) => fittedThoraxIds.includes(id);

// Used by the build, dev staging and source audit. Never modify a source
// manifest, existing part offsets, female anatomy or a reduced study pack.
export function assembleThorax<T extends Atlas>(source: T): T {
  if (
    source.sex !== "male" ||
    !source.scope?.startsWith("Adult male reference anatomy") ||
    source.parts.some((p) => isThoraxFit(p.id))
  )
    return source;
  const parts = fit.parts.map((p) => ({ ...p, chunk: source.chunks.length }) as Part);
  const extra = parts.reduce((n, p) => n + p.indexCount / 3, 0);
  return {
    ...source,
    parts: [...source.parts, ...parts],
    concepts: [...source.concepts, ...parts.map(({ id, name }) => ({ id, name, elements: [id] }))],
    chunks: [...source.chunks, fit.chunk],
    triangles: source.triangles + extra,
    ...("sourceTriangles" in source && typeof source.sourceTriangles === "number"
      ? { sourceTriangles: source.sourceTriangles + extra }
      : {}),
  };
}
