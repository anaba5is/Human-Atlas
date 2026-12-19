import type { Atlas } from "./anatomy.ts";

// Paired source records with byte-identical position, normal and index streams.
// Keep the aliases searchable, but never place a second pickable copy behind
// the first. In particular the larynx lab grades FJ2769, not FJ2440.
export const maleAliases = new Map([
  ["FJ2013", "FJ1846"],
  ["FJ2386", "FJ1916"],
  ["FJ2394", "FJ1924"],
  ["FJ2440", "FJ2769"],
  ["FJ3201", "FJ2772"],
]);

export function canonicalPart(id: string) {
  return maleAliases.get(id) ?? id;
}

export function distinctMaleSurfaces(atlas: Atlas): Atlas {
  if (atlas.sex !== "male") return atlas;
  const present = new Set(atlas.parts.map((p) => p.id));
  const duplicate = new Set(
    [...maleAliases]
      .filter(([id, primary]) => present.has(id) && present.has(primary))
      .map(([id]) => id),
  );
  if (!duplicate.size) return atlas;
  const parts = atlas.parts.filter((p) => !duplicate.has(p.id));
  return {
    ...atlas,
    parts,
    triangles: parts.reduce((n, p) => n + p.indexCount / 3, 0),
    concepts: atlas.concepts.map((c) =>
      c.elements.some((id) => duplicate.has(id))
        ? {
            ...c,
            elements: [
              ...new Set(c.elements.map((id) => (duplicate.has(id) ? canonicalPart(id) : id))),
            ],
          }
        : c,
    ),
  };
}
