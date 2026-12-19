import type { Atlas, Concept, SceneState } from "./anatomy.ts";
import { guides, isGuide, isComparison } from "./guides.ts";
import { isThoraxFit } from "./thorax-fit.ts";

export const thoraxTopics = guides
  .filter((g) => g.id !== "guide-right-neck" && !isComparison(g.target.id))
  .map((g) => {
    const fit = g.target.id.replace("GUIDE:", "FIT:");
    const modeled = isThoraxFit(fit);
    return {
      id: modeled ? fit : g.target.id,
      title: g.title,
      modeled,
      guide: g,
    };
  })
  .sort((a, b) => Number(b.modeled) - Number(a.modeled));

export function thoraxTopicFor(c: Concept) {
  return thoraxTopics.find(
    (t) =>
      t.id === c.id ||
      (!t.modeled &&
        c.elements.length &&
        c.elements.every((id) => t.guide.target.elements.includes(id))),
  );
}

// Preserve the dissection and the current peel depth. Only add the selected
// topic and its reference landmarks. Never show two versions of the same fit.
export function studyInThorax(
  atlas: Atlas,
  scene: SceneState,
  base: string[],
  target: Concept,
): SceneState {
  const topic = thoraxTopicFor(target);
  if (!topic || atlas.sex !== "male") return scene;
  const present = new Set(atlas.parts.map((p) => p.id));
  const context = topic.guide.elements.map((id) => {
    const fit = id.replace("GUIDE:", "FIT:");
    return isGuide(id) && isThoraxFit(fit) ? fit : id;
  });
  if (!target.elements.every((id) => present.has(id))) return scene;
  const only = [...new Set([...base, ...context])].filter((id) => present.has(id));
  return {
    ...scene,
    only,
    selected: target.elements,
    focus: [...target.elements],
    rotate: false,
    pan: false,
    isolate: false,
    clip: undefined,
    reset: scene.reset + 1,
  };
}
