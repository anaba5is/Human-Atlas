// Mesh-level curriculum inventory. No semantic inference is made from prose.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { PRACTICALS } from "../app/practicals.ts";
import { applied } from "../app/lessons/applied.ts";
import { landmarkDrills } from "../app/landmark-drills.ts";
import { BLOCKS } from "../app/course-content.ts";
import { assembleMaleJoints } from "../app/male-joints.ts";
import { assembleMaleCns } from "../app/male-cns.ts";
import { assembleMaleThoraxNerves } from "../app/male-thorax-nerves.ts";
import { assembleThorax } from "../app/thorax-fit.ts";
import { displayName, prepareAtlas } from "../app/discovery.ts";
import { withGuides } from "../app/guides.ts";
import { provenanceOf } from "../app/anatomy.ts";

const read = (name) =>
  JSON.parse(readFileSync(new URL(`../public/models/${name}`, import.meta.url)));
const models = {
  male: withGuides(
    prepareAtlas(
      assembleMaleThoraxNerves(
        assembleMaleCns(assembleMaleJoints(assembleThorax(read("atlas.json")))),
      ),
    ),
  ),
  female: read("atlas-female.json"),
};
const parts = Object.fromEntries(
  Object.entries(models).map(([sex, model]) => [sex, new Map(model.parts.map((p) => [p.id, p]))]),
);
const unique = (items) => [...new Set(items)].sort();
const normalize = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
const difference = (a, b) => a.filter((id) => !b.includes(id));
const name = (sex, id) => parts[sex].get(id).name;
const describe = (sex, id) => ({
  id,
  name: name(sex, id),
  displayName: displayName(name(sex, id)),
  provenance: provenanceOf(sex, id),
});
const drillsByLab = new Map();
for (const drill of landmarkDrills) {
  const lab = PRACTICALS.find((item) => item.id === drill.labId);
  assert.ok(lab, `Unknown drill lab ${drill.labId}`);
  assert.ok(
    Number.isInteger(drill.step) && drill.step >= 1 && drill.step <= lab.steps.length,
    `${drill.labId}: invalid drill step`,
  );
  assert.ok(
    drill.prompt.trim() && drill.answer.trim() && drill.explanation.trim() && drill.ids.length,
    `${drill.labId}: incomplete drill`,
  );
  assert.equal(new Set(drill.ids).size, drill.ids.length, `${drill.labId}: duplicate drill ID`);
  for (const id of drill.ids) {
    assert.ok(parts[lab.sex].has(id), `${drill.labId}: unknown drill ID ${id}`);
    assert.ok(
      lab.steps[drill.step - 1].only.includes(id),
      `${drill.labId}: drill ID ${id} absent from step ${drill.step}`,
    );
  }
  drillsByLab.set(lab.id, [...(drillsByLab.get(lab.id) ?? []), drill]);
}
const labs = [];
const assigned = BLOCKS.flatMap((block) => block.lessons);
assert.equal(new Set(assigned).size, assigned.length, "A lab appears in multiple blocks");
assert.deepEqual(
  [...assigned].sort(),
  PRACTICALS.map((lab) => lab.id).sort(),
  "Every practical must belong to one block",
);
for (const block of BLOCKS)
  for (const id of block.lessons) {
    const lab = PRACTICALS.find((item) => item.id === id);
    const validate = (ids, field) => {
      for (const item of ids ?? [])
        assert.ok(parts[lab.sex].has(item), `${id}: unknown ${field} ${item}`);
    };
    for (const s of lab.steps) {
      validate(s.only, "step.only");
      validate(s.highlight, "step.highlight");
      validate(s.focus, "step.focus");
      assert.ok(
        s.highlight.every((part) => s.only.includes(part)),
        `${id}: highlight absent from step`,
      );
    }
    for (const q of lab.questions) {
      validate(q.only, "question.only");
      validate(q.correctIds, "question.correctIds");
      validate(q.focus, "question.focus");
      assert.ok(
        (q.correctIds ?? []).every((part) => q.only.includes(part)),
        `${id}: answer absent from question`,
      );
    }
    const highlighted = unique(lab.steps.flatMap((s) => s.highlight));
    const shown = unique(lab.steps.flatMap((s) => s.only));
    const accepted = unique(lab.questions.flatMap((q) => q.correctIds ?? []));
    const spotters = lab.questions
      .filter((q) => q.correctIds?.length)
      .map((q) => ({
        questionIndex: lab.questions.indexOf(q) + 1,
        answer: q.answer,
        alternatives: q.correctIds.map((part) => describe(lab.sex, part)),
        sourceNameAlias: q.correctIds.length === 1 ? name(lab.sex, q.correctIds[0]) : null,
      }));
    const choices = lab.questions
      .filter((q) => q.options?.length)
      .map((q) => ({
        questionIndex: lab.questions.indexOf(q) + 1,
        answer: q.answer,
        exactHighlightedNames: highlighted.filter((part) =>
          [name(lab.sex, part), displayName(name(lab.sex, part))].some(
            (n) => normalize(n) === normalize(q.answer),
          ),
        ),
      }));
    const exactChoices = unique(choices.flatMap((q) => q.exactHighlightedNames));
    const drills = drillsByLab.get(id) ?? [];
    const practice = unique(drills.flatMap((d) => d.ids));
    labs.push({
      id,
      title: lab.title,
      sex: lab.sex,
      block: block.id,
      highlighted,
      contextOnly: difference(shown, highlighted),
      accepted,
      drills,
      practice,
      practiceNotSpotter: difference(practice, accepted),
      highlightedNotSpotter: difference(highlighted, accepted),
      spotterNotHighlighted: difference(accepted, highlighted),
      noSpotterOrExactChoice: difference(highlighted, unique([...accepted, ...exactChoices])),
      highlightedWithout3d: difference(highlighted, unique([...accepted, ...practice])),
      estimates: highlighted.filter((part) => provenanceOf(lab.sex, part) === "approximate"),
      spotters,
      choices,
    });
  }
function aggregate(sex, selected) {
  const combine = (key) => unique(selected.flatMap((l) => l[key]));
  const highlighted = combine("highlighted"),
    accepted = combine("accepted"),
    practice = combine("practice");
  const choiceMatches = unique(
    selected.flatMap((lab) => lab.choices.flatMap((q) => q.exactHighlightedNames)),
  );
  const context = difference(
    unique(selected.flatMap((l) => [...l.highlighted, ...l.contextOnly])),
    highlighted,
  );
  const highlightsByLab = selected.reduce((n, l) => n + l.highlighted.length, 0);
  return {
    sex,
    labs: selected.length,
    highlighted,
    context,
    accepted,
    practice,
    drillCount: selected.reduce((count, lab) => count + lab.drills.length, 0),
    practiceNotSpotter: difference(practice, accepted),
    highlightedWithout3d: difference(highlighted, unique([...accepted, ...practice])),
    highlightedNotSpotter: difference(highlighted, accepted),
    spotterNotHighlighted: difference(accepted, highlighted),
    noSpotterOrExactChoice: difference(highlighted, unique([...accepted, ...choiceMatches])),
    highlightsByLab,
    estimates: highlighted.filter((id) => provenanceOf(sex, id) === "approximate"),
  };
}
const rows = [];
for (const block of BLOCKS)
  for (const sex of ["male", "female"]) {
    const selected = labs.filter((l) => l.block === block.id && l.sex === sex);
    rows.push({ block: block.id, ...aggregate(sex, selected) });
  }
const totals = ["male", "female"].map((sex) =>
  aggregate(
    sex,
    labs.filter((lab) => lab.sex === sex),
  ),
);
const table = [
  "| Block | Reference | Labs | Highlighted | Context only | Accepted IDs | Highlighted without spotter | No spotter or exact choice | Spotter not highlighted | Approximate highlighted |",
  "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ...rows.map(
    (r) =>
      `| ${r.block} | ${r.sex} | ${r.labs} | ${r.highlighted.length} | ${r.context.length} | ${r.accepted.length} | ${r.highlightedNotSpotter.length} | ${r.noSpotterOrExactChoice.length} | ${r.spotterNotHighlighted.length} | ${r.estimates.length} |`,
  ),
  ...totals.map(
    (r) =>
      `| **All blocks (union)** | **${r.sex}** | **${r.labs}** | **${r.highlighted.length}** | **${r.context.length}** | **${r.accepted.length}** | **${r.highlightedNotSpotter.length}** | **${r.noSpotterOrExactChoice.length}** | **${r.spotterNotHighlighted.length}** | **${r.estimates.length}** |`,
  ),
].join("\n");
const practiceTable = [
  "| Block | Reference | Unscored drills | Unique practice IDs | Practice IDs not scored as spotters | Highlighted IDs without either |",
  "| --- | --- | ---: | ---: | ---: | ---: |",
  ...rows.map(
    (r) =>
      `| ${r.block} | ${r.sex} | ${r.drillCount} | ${r.practice.length} | ${r.practiceNotSpotter.length} | ${r.highlightedWithout3d.length} |`,
  ),
  ...totals.map(
    (r) =>
      `| **All blocks (union)** | **${r.sex}** | **${r.drillCount}** | **${r.practice.length}** | **${r.practiceNotSpotter.length}** | **${r.highlightedWithout3d.length}** |`,
  ),
].join("\n");
const repeat = totals
  .map(
    (r) =>
      `- ${r.sex}: ${r.highlightsByLab} lab–mesh highlight occurrences, ${r.highlighted.length} distinct meshes; ${r.highlightsByLab - r.highlighted.length} occurrences repeat a mesh highlighted in another lab.`,
  )
  .join("\n");
const labelStats = totals
  .map((r) => {
    const labels = new Map();
    for (const id of r.highlighted) {
      const label = normalize(displayName(name(r.sex, id)));
      labels.set(label, (labels.get(label) ?? 0) + 1);
    }
    return `- ${r.sex}: ${labels.size} distinct normalized highlighted display labels; ${[...labels.values()].filter((n) => n > 1).length} labels belong to multiple mesh IDs.`;
  })
  .join("\n");
const spotterStats = totals
  .map((r) => {
    const selected = labs.filter((lab) => lab.sex === r.sex).flatMap((lab) => lab.spotters);
    return `- ${r.sex}: ${selected.length} spotter questions, ${selected.filter((q) => q.alternatives.length > 1).length} with multiple acceptable IDs; ${selected.filter((q) => q.sourceNameAlias && normalize(q.sourceNameAlias) !== normalize(q.answer)).length} single-ID questions have a source-name alias different from the displayed answer.`;
  })
  .join("\n");
const exactChoiceStats = totals
  .map((r) => {
    const selected = labs.filter((lab) => lab.sex === r.sex);
    const ids = unique(
      selected.flatMap((lab) => lab.choices.flatMap((q) => q.exactHighlightedNames)),
    );
    return `- ${r.sex}: ${ids.length} highlighted mesh IDs have an exact normalized source/display-name match to a multiple-choice answer in the same lab; this conservative comparison does not resolve clinical synonyms.`;
  })
  .join("\n");
assert.ok(
  applied.every((lab) => PRACTICALS.some((item) => item.id === lab.id)),
  "Applied lab missing from practicals",
);
const appliedStats = `Applied labs: ${applied.length}; ${applied.reduce((count, lab) => count + lab.questions.filter((q) => q.correctIds?.length).length, 0)} spotters and ${applied.reduce((count, lab) => count + lab.questions.filter((q) => q.options?.length).length, 0)} multiple-choice questions.`;
const absentRows = labs.flatMap((lab) =>
  lab.spotters.flatMap((q) => {
    const missing = q.alternatives.filter((p) => !lab.highlighted.includes(p.id));
    return missing.length
      ? [
          `| ${lab.sex} | ${lab.id} | ${q.questionIndex} | ${q.answer} | ${missing.map((p) => `\`${p.id}\``).join(", ")} | ${missing.length}/${q.alternatives.length} |`,
        ]
      : [];
  }),
);
const absentTable = [
  "| Reference | Lab | Question | Answer | Accepted IDs not highlighted in this lab | Missing / accepted |",
  "| --- | --- | ---: | --- | --- | ---: |",
  ...absentRows,
].join("\n");
const inventory = Object.fromEntries(
  ["male", "female"].map((sex) => {
    const ids = unique(
      PRACTICALS.filter((lab) => lab.sex === sex).flatMap((lab) => [
        ...lab.steps.flatMap((step) => [...step.only, ...step.highlight, ...(step.focus ?? [])]),
        ...lab.questions.flatMap((q) => [...q.only, ...(q.correctIds ?? []), ...(q.focus ?? [])]),
      ]),
    );
    return [sex, ids.map((id) => describe(sex, id))];
  }),
);
const fingerprint = createHash("sha256")
  .update(
    JSON.stringify({
      practicals: PRACTICALS,
      blocks: BLOCKS.map(({ id, lessons }) => ({ id, lessons })),
      landmarkDrills,
      labs,
      inventory,
    }),
  )
  .digest("hex");
const markerStart = "<!-- coverage:start -->",
  markerEnd = "<!-- coverage:end -->";
const generated = `${markerStart}\n${table}\n\n### Optional unscored 3D practice\n\n${practiceTable}\n\n${repeat}\n\n${labelStats}\n\n${spotterStats}\n\n${exactChoiceStats}\n\n${appliedStats}\n\n### Accepted IDs not highlighted within their lab\n\n${absentTable}\n\nCurriculum and inventory SHA-256: \`${fingerprint}\`.\n${markerEnd}`;
const path = new URL("../docs/learning-coverage.md", import.meta.url);
const args = new Set(process.argv.slice(2));
assert.ok(
  [...args].every((arg) => ["--json", "--write", "--check"].includes(arg)),
  "Usage: node scripts/audit-learning-coverage.mjs [--json|--write|--check]",
);
if (args.has("--json")) {
  console.log(
    JSON.stringify(
      {
        labs: labs.map((l) => ({
          ...l,
          highlighted: l.highlighted.map((id) => describe(l.sex, id)),
          contextOnly: l.contextOnly.map((id) => describe(l.sex, id)),
          accepted: l.accepted.map((id) => describe(l.sex, id)),
          practice: l.practice.map((id) => describe(l.sex, id)),
          practiceNotSpotter: l.practiceNotSpotter.map((id) => describe(l.sex, id)),
          highlightedWithout3d: l.highlightedWithout3d.map((id) => describe(l.sex, id)),
          highlightedNotSpotter: l.highlightedNotSpotter.map((id) => describe(l.sex, id)),
          noSpotterOrExactChoice: l.noSpotterOrExactChoice.map((id) => describe(l.sex, id)),
          spotterNotHighlighted: l.spotterNotHighlighted.map((id) => describe(l.sex, id)),
        })),
        totals,
        rows,
      },
      null,
      2,
    ),
  );
} else {
  const existing = readFileSync(path, "utf8");
  const start = existing.indexOf(markerStart),
    end = existing.indexOf(markerEnd);
  assert.ok(start >= 0 && end > start, "Missing generated coverage markers");
  const next = existing.slice(0, start) + generated + existing.slice(end + markerEnd.length);
  if (args.has("--write")) writeFileSync(path, next);
  else if (args.has("--check"))
    assert.equal(
      existing,
      next,
      "Coverage report is stale: run node scripts/audit-learning-coverage.mjs --write",
    );
  else console.log(generated);
  if (args.has("--check") || args.has("--write")) console.log("Learning coverage report verified.");
}
