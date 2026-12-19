// Run after Vite copies the complete Explorer models. An optional output
// directory makes it possible to validate packs without touching a build.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
import { PRACTICALS } from '../app/practicals.ts';

// Production packs must use the cleaned mesh offsets shipped by the Explorer.
const source = fileURLToPath(new URL(process.argv[2] ? '../public/models/' : '../dist/models/', import.meta.url));
const output = resolve(process.argv[2] ?? fileURLToPath(new URL('../dist/', import.meta.url)));
mkdirSync(join(output, 'models'), { recursive: true });

// The WebGL loader reads three independent, mesh-local typed arrays. Keep
// positions and indices 32-bit aligned, including after an odd normal count.
function sections(part) {
  return [
    ['positions', part.vertexCount * 3 * Float32Array.BYTES_PER_ELEMENT],
    ['normals', part.vertexCount * 3 * Int16Array.BYTES_PER_ELEMENT],
    ['indices', part.indexCount * Uint32Array.BYTES_PER_ELEMENT],
  ];
}

function slice(bytes, offset, size, label) {
  assert(Number.isSafeInteger(offset) && offset >= 0, label + ' invalid offset');
  assert(Number.isSafeInteger(size) && size > 0 && offset + size <= bytes.length, label + ' invalid size');
  return bytes.subarray(offset, offset + size);
}

function pack(sex, filename) {
  const atlas = JSON.parse(readFileSync(join(source, filename), 'utf8'));
  assert.equal(atlas.sex, sex);
  const lessons = PRACTICALS.filter((lesson) => lesson.sex === sex);
  const required = new Set();
  const originals = new Map(atlas.parts.map((part) => [part.id, part]));
  for (const lesson of lessons) {
    for (const scene of [...lesson.steps, ...lesson.questions]) {
      for (const ids of [scene.only, scene.focus, scene.highlight, scene.correctIds]) {
        for (const id of ids ?? []) {
          assert(originals.has(id), lesson.id + ' references a missing ' + sex + ' mesh ' + id);
          required.add(id);
        }
      }
    }
  }
  assert(required.size, 'No lesson meshes found for ' + sex);
  // Include the outer body silhouette so Guided Lab's "Body context" toggle works in production packs.
  const skinId = sex === 'female' ? 'HRAF0003' : 'FJ2810';
  if (originals.has(skinId)) required.add(skinId);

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
  const buffers = [];
  let offset = 0;
  const parts = atlas.parts
    .filter((p) => required.has(p.id))
    .map((original) => {
      const chunk = readChunk(original.chunk);
      const packed = { ...original, chunk: 0 };
      for (const [field, size] of sections(original)) {
        const padding = (4 - (offset % 4)) % 4;
        if (padding) buffers.push(Buffer.alloc(padding));
        offset += padding;
        packed[field] = offset;
        buffers.push(slice(chunk, original[field], size, original.id + ' ' + field));
        offset += size;
      }
      return packed;
    });
  const binary = Buffer.concat(buffers, offset);
  const compressed = gzipSync(binary, { level: 9 });
  const stem = 'models/study-' + sex;
  const url = stem + '.bin';
  const gzip = url + '.gz';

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
    scope: 'Study subset of ' + atlas.version,
    sourceManifest: 'models/' + filename,
    lessonIds: lessons.map((lesson) => lesson.id),
    parts,
    concepts,
    chunks: [{ url, bytes: binary.length, gzip, gzipBytes: compressed.length }],
    triangles: parts.reduce((sum, p) => sum + p.indexCount / 3, 0),
  };
  const path = join(output, stem + '.json');
  writeFileSync(join(output, url), binary);
  writeFileSync(join(output, gzip), compressed);
  writeFileSync(path, JSON.stringify(manifest));

  // Verify the serialized offsets against the actual files, not just the
  // source array lengths. Every geometry stream must be byte-identical.
  const saved = JSON.parse(readFileSync(path, 'utf8'));
  const [info] = saved.chunks;
  const raw = readFileSync(join(output, info.url));
  const zipped = readFileSync(join(output, info.gzip));
  assert.equal(raw.length, info.bytes);
  assert.equal(zipped.length, info.gzipBytes);
  assert(gunzipSync(zipped).equals(raw), sex + ' compressed lesson pack differs');
  assert.equal(saved.parts.length, required.size);
  assert.deepEqual(new Set(saved.parts.map((p) => p.id)), required);
  for (const p of saved.parts) {
    assert.equal(p.chunk, 0);
    const original = originals.get(p.id);
    const chunk = readChunk(original.chunk);
    for (const [field, size] of sections(original)) {
      const label = p.id + ' ' + field;
      assert.equal(p[field] % 4, 0, label + ' misaligned');
      assert(slice(raw, p[field], size, label).equals(slice(chunk, original[field], size, label)), label);
    }
  }
  const originalSize = atlas.chunks.reduce((n, chunk) => n + chunk.gzipBytes, 0);
  console.log(
    'Verified ' +
      stem +
      '.json for ' +
      lessons.length +
      ' practicals, ' +
      parts.length +
      ' meshes, ' +
      compressed.length +
      ' gzip bytes (' +
      ((100 * compressed.length) / originalSize).toFixed(1) +
      '% of full geometry).',
  );
}

pack('female', 'atlas-female.json');
pack('male', 'atlas.json');
