import type { Atlas } from "./anatomy";

// Keep source meshes, FJ IDs, geometry and provenance intact. In these four
// bilateral pairs the FMA label on each part contradicts its atlas side.
// Pair ordering below is anatomical left (+X), then right (−X). A broad
// sign heuristic would mislabel asymmetrical organs and crossing vessels.
const pairs = [
  ["FJ1469M", "FJ1469", "FMA37389", "FMA37388", "Left flexor pollicis brevis"],
  ["FJ1736", "FJ1735", "FMA73462", "FMA73461", "Brachium of left superior colliculus"],
  ["FJ2742", "FJ2754", "FMA46634", "FMA46633", "Left middle pharyngeal constrictor"],
  ["FJ3589", "FJ3493", "FMA4950", "FMA4843", "Left ascending lumbar vein"],
];

const labels = new Map<string, { name: string; conceptId: string }>();
const members = new Map<string, string>();
for (const [left, right, leftFma, rightFma, name] of pairs) {
  labels.set(left, { name, conceptId: leftFma });
  labels.set(right, {
    name: name.replace("Left", "Right").replace("left", "right"),
    conceptId: rightFma,
  });
  members.set(leftFma, left);
  members.set(rightFma, right);
}

// FJ2190 is above the left knee. The other right fibular components are
// below the right knee. Retain a selectable vessel without claiming its
// exact identity or inventing connections to a particular drainage tree.
const uncertain = {
  id: "REVIEW:FJ2190",
  name: "Left thigh vessel (identity uncertain)",
  elements: ["FJ2190"],
};
const unsupported = new Set(["FMA44885", "FMA44558", "FMA44330", "FMA44324", "FMA44323"]);

// Verified non-swap label fixes (preserves all source IDs and concept membership):
// - FJ1450 is the right half of the external anal sphincter (matching mirror FJ1450M and FJ2548 bounds),
//   mislabeled with the parent FMA19728 ("superficial perineal muscle") instead of FMA21930.
// - FJ2041/FJ2044 lie at the right kidney (renal segmental arteries) but carry pulmonary FMA8620's label.
// - BP43:FJ4285 omits "left" compared to sibling palmar digital branches BP43:FJ4281/4284/4286.
// - FJ1560 is the left digastric intermediate tendon (mirror of right FJ1581).
const labelFixes = new Map<string, { name: string; conceptId?: string }>([
  ["FJ1450", { name: "External anal sphincter", conceptId: "FMA21930" }],
  ["FJ2041", { name: "Right anterior segmental renal artery" }],
  ["FJ2044", { name: "Right anterior segmental renal artery" }],
  [
    "BP43:FJ4285",
    { name: "Lateral proper palmar digital branch of left median nerve to left middle finger" },
  ],
  ["FJ1560", { name: "Left intermediate tendon of digastric" }],
]);

const conceptNameFixes = new Map<string, string>([
  [
    "BP43:FJ4285",
    "Lateral proper palmar digital branch of left median nerve to left middle finger",
  ],
]);

export function correctMaleLaterality(atlas: Atlas): Atlas {
  if (atlas.sex !== "male") return atlas;
  const ids = new Set(atlas.parts.map((p) => p.id));
  if (
    !ids.has("FJ2190") &&
    !atlas.parts.some((p) => labels.has(p.id) || labelFixes.has(p.id))
  ) {
    return atlas;
  }
  const available = new Set(atlas.concepts.map((c) => c.id));
  const parts = atlas.parts.map((p) => {
    if (p.id === "FJ2190") return { ...p, name: uncertain.name, conceptId: uncertain.id };
    const corrected = labels.get(p.id);
    if (corrected) return { ...p, ...corrected };
    const fixed = labelFixes.get(p.id);
    if (fixed) {
      return fixed.conceptId && available.has(fixed.conceptId)
        ? { ...p, name: fixed.name, conceptId: fixed.conceptId }
        : { ...p, name: fixed.name };
    }
    return p;
  });
  const concepts = atlas.concepts
    .map((c) => {
      const member = members.get(c.id);
      if (member) return { ...c, elements: ids.has(member) ? [member] : [] };
      if (unsupported.has(c.id) && c.elements.includes("FJ2190"))
        return { ...c, elements: c.elements.filter((id) => id !== "FJ2190") };
      const fixedName = conceptNameFixes.get(c.id);
      if (fixedName) return { ...c, name: fixedName };
      return c;
    })
    .filter((c) => c.elements.length);
  // A reduced lesson manifest may include just one half of a pair.
  for (const [id, { name, conceptId }] of labels) {
    if (ids.has(id) && !available.has(conceptId))
      concepts.push({ id: conceptId, name: name.toLowerCase(), elements: [id] });
  }
  if (ids.has("FJ2190") && !available.has(uncertain.id)) concepts.push(uncertain);
  return { ...atlas, parts, concepts };
}
