import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { assembleMaleJoints } from "../app/male-joints.ts";
import { assembleMaleCns } from "../app/male-cns.ts";
import { assembleMaleThoraxNerves } from "../app/male-thorax-nerves.ts";
import { assembleThorax } from "../app/thorax-fit.ts";
import { assembleEar, earIds } from "../app/male-ear.ts";
import { earMatches, earViews } from "../app/ear-views.ts";
import { displayName, prepareAtlas, searchAtlas } from "../app/discovery.ts";
import { withGuides, hiddenGuides } from "../app/guides.ts";
import { thoraxTopics, thoraxTopicFor } from "../app/thorax-topics.ts";
import { landmarkCases } from "../app/landmark-practice.ts";
import { medicalCard } from "../app/medical-notes.ts";
import { PRACTICALS } from "../app/practicals.ts";
import { provenanceOf } from "../app/anatomy.ts";

const root = new URL("../public/models/", import.meta.url);
const data = (name) => readFileSync(new URL(name.split("/").pop(), root));
const raw = JSON.parse(data("atlas.json"));
const atlas = withGuides(
  prepareAtlas(assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(assembleThorax(raw))))),
);
const names = new Map(atlas.parts.map((p) => [p.id, p.name]));
for (const [query, id] of Object.entries({
  phrenic: "FIT:phrenic",
  "recurrent laryngeal nerves": "FIT:recurrent-laryngeal",
  "right RLN": "FIT:recurrent-laryngeal-r",
  "left phrenic nerve": "FIT:phrenic-l",
  "phrenic diagram": "GUIDE:phrenic",
  "recurrent laryngeal nerves diagram": "GUIDE:recurrent-laryngeal",
})) {
  const result = searchAtlas(atlas, query)[0];
  assert.equal(result?.id, id, query);
  if (id.startsWith("FIT:")) {
    const topic = thoraxTopicFor(result);
    assert.ok(topic?.modeled);
    assert.ok(result.elements.every((k) => hiddenGuides(topic.guide).includes(k)));
  }
}
const diagrams = thoraxTopics.filter((t) => !t.modeled);
assert.equal(diagrams.length, Object.keys(landmarkCases).length);
for (const t of diagrams) {
  const training = landmarkCases[t.guide.id];
  assert.ok(training?.options.includes(training.answer), t.id);
  assert.equal(new Set(training.options).size, 3);
  for (const id of training.options) {
    assert.ok(names.has(id) && t.guide.elements.includes(id), id);
    assert.ok(!id.startsWith("GUIDE:"));
  }
}
const teaching = new Set();
for (const lab of PRACTICALS.filter((l) => l.sex === "male")) {
  for (const step of lab.steps) {
    for (const id of step.only) {
      const name = names.get(id);
      assert.ok(name, lab.id + " " + id);
      const card = medicalCard(displayName(name)) ?? medicalCard(name);
      assert.ok(card?.function || card?.summary, lab.id + " missing card " + name);
      teaching.add(name);
    }
  }
  for (const q of lab.questions) {
    // The original pericardium spotter explicitly tests the derived envelope.
    // Keep the estimated nerve routes and guide markers out of scored taps.
    for (const id of q.correctIds ?? []) {
      if (provenanceOf("male", id) === "approximate")
        assert.deepEqual([lab.id, id], ["pericardium-pleural-spaces", "FIT:fibrous-pericardium"]);
    }
  }
}
const ear = assembleEar({
  sex: "male",
  scope: "Ear",
  parts: [],
  chunks: [],
  concepts: [],
  triangles: 0,
});
assert.equal(ear.parts.length, 12);
assert.equal(assembleEar(ear), ear);
assert.ok(earIds.every((id) => !names.has(id)));
const chunk = ear.chunks[0],
  rawEar = data(chunk.url);
assert.equal(rawEar.length, chunk.bytes);
assert.ok(gunzipSync(data(chunk.gzip)).equals(rawEar));
for (const s of ["l", "r"]) {
  const group = ear.concepts.find((c) => c.id === "ZA:ear-" + s);
  assert.equal(group.elements.length, 6);
  for (const [k, title] of earViews) {
    const id = "ZA:ear-" + k + "-" + s;
    assert.equal(earMatches((s === "l" ? "left " : "right ") + title)[0]?.id, id);
    assert.ok(group.elements.includes(id));
    const p = ear.parts.find((part) => part.id === id);
    assert.ok(p.bounds.every((v) => (s === "l" ? v[0] > 0 : v[0] < 0)));
    assert.ok(p.indices + p.indexCount * 4 <= rawEar.length);
    const indices = new Uint32Array(rawEar.buffer, rawEar.byteOffset + p.indices, p.indexCount);
    assert.ok(indices.every((i) => i < p.vertexCount));
  }
}
console.log(
  "Checked",
  teaching.size,
  "male teaching labels, search and diagram priority,",
  diagrams.length,
  "landmark exercises and both ear assemblies.",
);
