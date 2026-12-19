// Read-only verification of the shipped body-context silhouettes.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { gunzipSync } from "node:zlib";
import { PRACTICALS } from "../app/practicals.ts";
import { prepareAtlas } from "../app/discovery.ts";
import { provenanceOf } from "../app/anatomy.ts";
import { studyPackFor } from "../app/study-pack.ts";
import { studyContextIds } from "../app/study-context.ts";

assert.ok(
  process.argv.length <= 3,
  "Usage: node scripts/validate-body-context.mjs [models-directory]",
);
const dir = resolve(process.argv[2] ?? "dist/models");
const read = (name) => JSON.parse(readFileSync(join(dir, name), "utf8"));
const stream = (part, buffer, field, bytes) => {
  const offset = part[field];
  assert.ok(
    Number.isSafeInteger(offset) && offset >= 0 && offset + bytes <= buffer.length,
    part.id + " invalid " + field,
  );
  return buffer.subarray(offset, offset + bytes);
};
function sameSkin(full, study, fullBuffer, studyBuffer) {
  for (const field of [
    "id",
    "name",
    "conceptId",
    "system",
    "fittedSource",
    "bounds",
    "vertexCount",
    "indexCount",
  ])
    assert.deepEqual(study[field], full[field], full.id + " " + field);
  for (const [field, size] of [
    ["positions", full.vertexCount * 12],
    ["normals", full.vertexCount * 6],
    ["indices", full.indexCount * 4],
  ])
    assert.ok(
      stream(full, fullBuffer, field, size).equals(stream(study, studyBuffer, field, size)),
      full.id + " " + field,
    );
}
function skinPart(atlas, id) {
  const found = atlas.parts.filter((p) => p.id === id);
  assert.equal(found.length, 1, `Expected exactly one ${id}`);
  assert.equal(found[0].system, "integumentary", id + " system");
  return found[0];
}
function sharedSkin(atlas, id) {
  const part = skinPart(atlas, id),
    chunk = atlas.chunks[part.chunk];
  assert.ok(chunk, id + " chunk missing");
  assert.equal(chunk.blocks, undefined, id + " must be in an unscoped shared chunk");
  return part;
}
let count = 0,
  contextScenes = 0;
for (const sex of ["male", "female"]) {
  const id = sex === "male" ? "FJ2810" : "HRAF0003";
  const other = sex === "male" ? "HRAF0003" : "FJ2810";
  const full = prepareAtlas(read(sex === "male" ? "atlas.json" : "atlas-female.json"));
  const pack = read(`study-${sex}.json`);
  assert.equal(full.sex, sex);
  assert.equal(pack.sex, sex);
  const source = skinPart(full, id),
    target = sharedSkin(pack, id);
  assert.ok(!pack.parts.some((p) => p.id === other), "Wrong body skin in " + sex + " pack");
  const fullChunk = full.chunks[source.chunk],
    packChunk = pack.chunks[target.chunk];
  const fullBuffer = readFileSync(join(dir, basename(fullChunk.url)));
  const packBuffer = readFileSync(join(dir, basename(packChunk.url)));
  assert.equal(fullBuffer.length, fullChunk.bytes);
  assert.equal(packBuffer.length, packChunk.bytes);
  assert.ok(
    gunzipSync(readFileSync(join(dir, basename(packChunk.gzip)))).equals(packBuffer),
    id + " compressed chunk",
  );
  sameSkin(source, target, fullBuffer, packBuffer);
  assert.equal(provenanceOf(sex, source.id), provenanceOf(sex, target.id));
  const blocks = new Set(PRACTICALS.filter((l) => l.sex === sex).map((l) => l.blockId));
  for (const block of [undefined, ...blocks]) {
    const local = prepareAtlas(studyPackFor(pack, block));
    const skin = sharedSkin(local, id);
    assert.deepEqual(skin.bounds, source.bounds, `${sex} ${block ?? "mixed"} bounds`);
    assert.equal(local.chunks[skin.chunk].url, packChunk.url, `${sex} ${block ?? "mixed"} chunk`);
    const localIds = new Set(local.parts.map((p) => p.id));
    const fullIds = new Set(full.parts.map((p) => p.id));
    for (const lesson of PRACTICALS.filter(
      (l) => l.sex === sex && (!block || l.blockId === block),
    )) {
      for (const step of lesson.steps) {
        for (const context of studyContextIds(lesson, { only: step.only, isolate: false }, true)) {
          assert.ok(fullIds.has(context), `${lesson.id} context ${context} absent from full model`);
          assert.ok(
            localIds.has(context),
            `${lesson.id} context ${context} absent from ${block ?? "mixed"} pack`,
          );
        }
        contextScenes++;
      }
      for (const question of lesson.questions) {
        const context = studyContextIds(lesson, { only: question.only, isolate: false }, false);
        assert.ok(
          context.every((partId) => partId === id),
          `${lesson.id} scored context includes landmarks`,
        );
        for (const partId of context) {
          assert.ok(
            fullIds.has(partId) && localIds.has(partId),
            `${lesson.id} missing scored body context`,
          );
        }
        contextScenes++;
      }
    }
    count++;
  }
  // Negative controls exercise absent/scoped skin and a corrupted geometry stream in memory.
  assert.throws(() => sharedSkin({ ...pack, parts: pack.parts.filter((p) => p.id !== id) }, id));
  const scoped = {
    ...pack,
    chunks: pack.chunks.map((c, i) =>
      i === target.chunk ? { ...c, blocks: ["only-one-block"] } : c,
    ),
  };
  assert.throws(() => sharedSkin(scoped, id));
  const emptyScope = {
    ...pack,
    chunks: pack.chunks.map((c, i) => (i === target.chunk ? { ...c, blocks: [] } : c)),
  };
  assert.throws(() => sharedSkin(emptyScope, id));
  const corrupted = Buffer.from(packBuffer);
  corrupted[target.positions] ^= 1;
  assert.throws(() => sameSkin(source, target, fullBuffer, corrupted));
  console.log(
    `${sex}: ${id}, mixed + ${blocks.size} blocks; skin bytes, bounds and shared chunk verified`,
  );
}
console.log(
  `Verified ${count} study-pack scopes, ${contextScenes} block/mixed context scenes and four negative controls per body.`,
);
