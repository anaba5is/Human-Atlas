import type { Sex } from "./anatomy.ts";
import type { Practical } from "./practicals.ts";

/** Match actual meshes, never substrings of a structure name. A highlighted
 * target takes priority over a landmark that only happens to be in the scene. */
export function relatedStudy(labs: Practical[], sex: Sex, ids: string[]) {
  if (!ids.length || ids.length > 150) return [];
  const selected = new Set(ids);
  const coverage = (elements: string[]) =>
    elements.filter((id) => selected.has(id)).length / selected.size;
  const candidates = [];
  for (const lesson of labs) {
    if (lesson.sex !== sex) continue;
    let best;
    for (const [index, step] of lesson.steps.entries()) {
      const visible = coverage(step.only);
      if (!visible) continue;
      const emphasized = coverage(step.highlight);
      const focused = coverage(step.focus ?? []);
      // Large concepts can span several lesson scenes. Avoid suggesting an
      // unrelated lab just because a single small component appears there.
      if (visible < 0.25 && !emphasized) continue;
      const score = emphasized * 4 + focused * 2 + visible;
      if (!best || score > best.score) best = { lesson, index, score };
    }
    if (best) candidates.push(best);
  }
  return candidates.sort((a, b) => b.score - a.score).slice(0, 2);
}
