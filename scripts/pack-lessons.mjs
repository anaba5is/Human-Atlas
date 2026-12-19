// Run after Vite copies the complete Explorer models. An optional output
// directory makes it possible to validate packs without touching a build.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync, gunzipSync } from "node:zlib";
import { assembleMaleJoints } from "../app/male-joints.ts";
import { assembleMaleCns } from "../app/male-cns.ts";
import { assembleMaleThoraxNerves } from "../app/male-thorax-nerves.ts";
import { assembleThorax } from "../app/thorax-fit.ts";
import { prepareAtlas } from "../app/discovery.ts";
import { verifiedScene } from "../app/studio.ts";
import { studyPackFor } from "../app/study-pack.ts";
import { PRACTICALS } from "../app/practicals.ts";

// Production packs must use the cleaned mesh offsets shipped by the Explorer.
const source = fileURLToPath(
  new URL(process.argv[2] ? "../public/models/" : "../dist/models/", import.meta.url),
);
const output = resolve(process.argv[2] ?? fileURLToPath(new URL("../dist/", import.meta.url)));
mkdirSync(join(output, "models"), { recursive: true });

// The WebGL loader reads three independent, mesh-local typed arrays. Keep
// positions and indices 32-bit aligned, including after an odd normal count.
function sections(part) {
  return [
    ["positions", part.vertexCount * 3 * Float32Array.BYTES_PER_ELEMENT],
    ["normals", part.vertexCount * 3 * Int16Array.BYTES_PER_ELEMENT],
    ["indices", part.indexCount * Uint32Array.BYTES_PER_ELEMENT],
  ];
}

function slice(bytes, offset, size, label) {
  assert(Number.isSafeInteger(offset) && offset >= 0, label + " invalid offset");
  assert(
    Number.isSafeInteger(size) && size > 0 && offset + size <= bytes.length,
    label + " invalid size",
  );
  return bytes.subarray(offset, offset + size);
}

function pack(sex, filename) {
  const raw = JSON.parse(readFileSync(join(source, filename), "utf8"));
  const atlas =
    process.argv[2] && sex === "male"
      ? assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(assembleThorax(raw))))
      : raw;
  assert.equal(atlas.sex, sex);
  const lessons = PRACTICALS.filter((lesson) => lesson.sex === sex);
  const required = new Set();
  const blocksById = new Map();
  const originals = new Map(atlas.parts.map((part) => [part.id, part]));
  for (const lesson of lessons) {
    for (const scene of [...lesson.steps, ...lesson.questions]) {
      for (const ids of [scene.only, scene.focus, scene.highlight, scene.correctIds]) {
        for (const id of ids ?? []) {
          assert(originals.has(id), lesson.id + " references a missing " + sex + " mesh " + id);
          required.add(id);
          assert(lesson.blockId, lesson.id);
          if (!blocksById.has(id)) blocksById.set(id, new Set());
          blocksById.get(id).add(lesson.blockId);
        }
      }
    }
  }
  // Reuse already-packed context surfaces in the male thorax block. Do not
  // expand the mesh inventory solely for these optional context layers.
  if (sex === "male") {
    assert.ok(
      lessons.some((lesson) => lesson.blockId === "thorax"),
      "Missing thorax block",
    );
    for (const id of ["FJ2428", "FJ3340", "FJ3231"]) {
      assert.ok(
        required.has(id) && blocksById.get(id)?.has("foundations"),
        `Missing foundations context mesh: ${id}`,
      );
      blocksById.get(id).add("thorax");
    }
  }
  assert(required.size, "No lesson meshes found for " + sex);
  // Include the outer body silhouette so Guided Lab's "Body context" toggle works in production packs.
  const skinId = sex === "female" ? "HRAF0003" : "FJ2810";
  assert.ok(originals.has(skinId), `Missing ${sex} body-context skin: ${skinId}`);
  required.add(skinId);

  const chunks = new Map();
  function readChunk(index) {
    if (!chunks.has(index)) {
      const info = atlas.chunks[index];
      const bytes = readFileSync(join(source, basename(info.url)));
      assert.equal(bytes.length, info.bytes, info.url);
      chunks.set(index, bytes);
    }
    return chunks.get(index);
  }

  // Do not call prepareAtlas or fitFemaleChunk here. Supplemental meshes
  // retain their source coordinates and receive their fitting once at runtime.
  const stem = "models/study-" + sex;
  const usage = new Map();
  const parts = atlas.parts.filter((p) => required.has(p.id)).map((p) => ({ ...p }));
  // Coalesce small shared sets with the silhouette to limit requests on
  // constrained networks. Larger cross-block sets stay independently cached.
  const groups = new Map();
  for (const p of parts) {
    // Skin must stay in the shared chunk even if a lesson references it.
    const key = p.id === skinId ? "" : [...(blocksById.get(p.id) ?? [])].sort().join("+");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  for (const [key, group] of groups) {
    const bytes = group.reduce((sum, p) => sum + p.vertexCount * 18 + p.indexCount * 4, 0);
    const bucket = key.includes("+") && bytes < 192 * 1024 ? "" : key;
    if (!usage.has(bucket)) usage.set(bucket, []);
    usage.get(bucket).push(...group);
  }
  const packedChunks = [];
  for (const [key, group] of usage) {
    const buffers = [];
    let offset = 0;
    for (const p of group) {
      const original = originals.get(p.id);
      const sourceBytes = readChunk(original.chunk);
      p.chunk = packedChunks.length;
      for (const [field, size] of sections(original)) {
        const padding = (4 - (offset % 4)) % 4;
        if (padding) buffers.push(Buffer.alloc(padding));
        offset += padding;
        p[field] = offset;
        buffers.push(slice(sourceBytes, original[field], size, p.id + " " + field));
        offset += size;
      }
    }
    const binary = Buffer.concat(buffers, offset);
    const compressed = gzipSync(binary, { level: 9 });
    const url = stem + "-" + (key || "shared") + ".bin";
    const gzip = url + ".gz";
    writeFileSync(join(output, url), binary);
    writeFileSync(join(output, gzip), compressed);
    packedChunks.push({
      url,
      gzip,
      bytes: binary.length,
      gzipBytes: compressed.length,
      ...(key ? { blocks: key.split("+") } : {}),
    });
  }

  // Avoid claiming a broad group is complete just because one of its
  // members appears in a lesson. Preserve every mesh's original concept ID.
  const direct = new Set(parts.map((p) => p.conceptId));
  const concepts = atlas.concepts.flatMap((concept) => {
    const elements = concept.elements.filter((id) => required.has(id));
    if (!elements.length) return [];
    if (elements.length === concept.elements.length) return [concept];
    return direct.has(concept.id) ? [{ ...concept, elements, partial: true }] : [];
  });
  const manifest = {
    version: atlas.version,
    source: atlas.source,
    sex,
    scope: "Study subset of " + atlas.version,
    sourceManifest: "models/" + filename,
    lessonIds: lessons.map((lesson) => lesson.id),
    parts,
    concepts,
    chunks: packedChunks,
    triangles: parts.reduce((sum, p) => sum + p.indexCount / 3, 0),
  };
  const path = join(output, stem + ".json");
  writeFileSync(path, JSON.stringify(manifest));

  // Verify the serialized offsets against the actual files, not just the
  // source array lengths. Every geometry stream must be byte-identical.
  const saved = JSON.parse(readFileSync(path, "utf8"));
  const serialized = saved.chunks.map((info) => {
    const raw = readFileSync(join(output, info.url));
    const zipped = readFileSync(join(output, info.gzip));
    assert.equal(raw.length, info.bytes);
    assert.equal(zipped.length, info.gzipBytes);
    assert(gunzipSync(zipped).equals(raw), info.url + " compressed geometry differs");
    return raw;
  });
  const total = saved.chunks.reduce((n, c) => n + c.gzipBytes, 0);
  const savedById = new Map(saved.parts.map((p) => [p.id, p]));
  assert.equal(studyPackFor(saved), saved);
  assert.equal(studyPackFor(saved, "unknown-block"), saved);
  for (const block of new Set(lessons.map((l) => l.blockId))) {
    const local = studyPackFor(saved, block);
    const ids = new Set(local.parts.map((p) => p.id));
    assert.ok(ids.has(skinId), block);
    if (sex === "male" && (block === "thorax" || block === "foundations")) {
      for (const id of ["FJ2428", "FJ3340", "FJ3231"])
        assert.ok(ids.has(id), block + " missing context mesh " + id);
    }
    for (const p of local.parts) {
      assert.equal(local.chunks[p.chunk].url, saved.chunks[savedById.get(p.id).chunk].url);
    }
    const prepared = prepareAtlas(local);
    for (const l of lessons.filter((l) => l.blockId === block)) {
      assert.ok(verifiedScene(l, prepared), l.id + " invalid prepared lesson");
      for (const s of [...l.steps, ...l.questions])
        assert.ok(
          s.only.every((id) => ids.has(id)),
          l.id,
        );
    }
    const bytes = local.chunks.reduce((n, c) => n + c.gzipBytes, 0);
    assert.ok(bytes < total, block + " includes all geometry");
    console.log(sex, block, bytes, "gzip bytes", local.chunks.length, "requests");
  }
  assert.equal(saved.parts.length, required.size);
  assert.deepEqual(new Set(saved.parts.map((p) => p.id)), required);
  for (const p of saved.parts) {
    const raw = serialized[p.chunk];
    const original = originals.get(p.id);
    const chunk = readChunk(original.chunk);
    for (const [field, size] of sections(original)) {
      const label = p.id + " " + field;
      assert.equal(p[field] % 4, 0, label + " misaligned");
      assert(
        slice(raw, p[field], size, label).equals(slice(chunk, original[field], size, label)),
        label,
      );
    }
  }
  const originalSize = atlas.chunks.reduce((n, chunk) => n + chunk.gzipBytes, 0);
  console.log(
    "Verified " +
      stem +
      ".json for " +
      lessons.length +
      " practicals, " +
      parts.length +
      " meshes, " +
      total +
      " gzip bytes (" +
      ((100 * total) / originalSize).toFixed(1) +
      "% of full geometry).",
  );
}

pack("female", "atlas-female.json");
pack("male", "atlas.json");
