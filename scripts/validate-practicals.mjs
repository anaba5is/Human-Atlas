import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector3,
} from 'three';
import { PRACTICALS } from '../app/practicals.ts';
import { Navigation } from '../app/scene-math.ts';

const models = new URL('../public/models/', import.meta.url);
const atlas = JSON.parse(readFileSync(new URL('atlas-female.json', models)));
const parts = new Map(atlas.parts.map((p) => [p.id, p]));
const chunks = new Map();
const meshes = new Map();
const material = new MeshBasicMaterial({ side: DoubleSide });
const bounds = (id) => new Box3(...parts.get(id).bounds.map((x) => new Vector3().fromArray(x)));
const ray = new Raycaster();

// Disambiguate the actual pieces used for scoring, independently of their
// numeric offsets. A future HRA release can reuse an ID for a different part.
const targets = new Map([
  ['Right middle lobe', [/^Right (medial|lateral) bronchopulmonary segment$/, 2]],
  ['Lingula of the left upper lobe', [/^Lingula (superior|inferior) bronchopulmonary segment$/, 2]],
  ['Right pulmonary artery', [/^Pulmonary artery \(right\)$/, 1]],
  ['Right ventricle', [/^Right ventricle$/, 1]],
  ['Left atrium', [/^Left cardiac atrium$/, 1]],
  ['Aortic valve', [/^Aortic valve$/, 1]],
  ['Renal columns', [/^Renal column \(right\)$/, 1]],
  ['Minor calyx', [/^Minor calyx [a-j] \(right\)$/, 10]],
  ['Renal pelvis', [/^Renal pelvis \(right\)$/, 1]],
  ['Rectum', [/^Rectum$/, 1]],
  ['Cervix', [/^Cervix$/, 1]],
  ['Left ovary', [/^Left ovary$/, 1]],
]);

function getMesh(id) {
  if (meshes.has(id)) return meshes.get(id);
  const p = parts.get(id);
  if (!chunks.has(p.chunk)) {
    const url = new URL(atlas.chunks[p.chunk].url.split('/').pop(), models);
    chunks.set(p.chunk, readFileSync(url));
  }
  const file = chunks.get(p.chunk);
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new BufferAttribute(new Float32Array(file.buffer, file.byteOffset + p.positions, p.vertexCount * 3), 3),
  );
  geometry.setIndex(
    new BufferAttribute(new Uint32Array(file.buffer, file.byteOffset + p.indices, p.indexCount), 1),
  );
  geometry.boundingBox = bounds(id);
  const mesh = new Mesh(geometry, material);
  mesh.name = id;
  meshes.set(id, mesh);
  return mesh;
}

// Try actual first hits on a sample of triangle centers. This catches buried
// highlights and targets too small to tap in the starting view, even if the
// manifest, answers and camera bounding boxes all agree.
function findHit(scene, wanted, { width, height, insets }, radius) {
  const nav = new Navigation();
  nav.resize(width, height, insets);
  nav.fit((scene.focus ?? scene.only).map(bounds), 'detail', 'front', scene.angle);
  nav.step(0, true);
  const visible = scene.only.map(getMesh);
  const center = new Vector3(),
    vertex = new Vector3();
  const hit = (x, y) => {
    if (x < insets.left || x >= width - insets.right || y < insets.top || y >= height - insets.bottom)
      return false;
    ray.setFromCamera({ x: (x / width) * 2 - 1, y: 1 - (y / height) * 2 }, nav.camera);
    return wanted.includes(ray.intersectObjects(visible, false)[0]?.object.name);
  };
  for (const id of wanted) {
    const { index, attributes } = getMesh(id).geometry;
    const step = Math.max(1, Math.floor(index.count / 3 / 160));
    for (let i = 0; i < index.count; i += 3 * step) {
      center.set(0, 0, 0);
      for (let n = 0; n < 3; n++)
        center.add(vertex.fromBufferAttribute(attributes.position, index.getX(i + n)));
      center.multiplyScalar(1 / 3).project(nav.camera);
      const x = Math.round(((1 + center.x) * width) / 2);
      const y = Math.round(((1 - center.y) * height) / 2);
      if (hit(x, y) && hit(x - radius, y) && hit(x + radius, y) && hit(x, y - radius) && hit(x, y + radius))
        return [x, y];
    }
  }
}

// Representative study-panel apertures. Keep the reservations in step with
// the .studio.is-studying breakpoints in globals.css.
const frames = [
  { width: 320, height: 568, insets: { left: 5, right: 40, top: 64, bottom: 284 } },
  { width: 390, height: 844, insets: { left: 5, right: 40, top: 64, bottom: 422 } },
  { width: 844, height: 390, insets: { left: 7, right: 408, top: 55, bottom: 14 } },
  { width: 1280, height: 720, insets: { left: 26, right: 493, top: 78, bottom: 56 } },
  { width: 1440, height: 900, insets: { left: 26, right: 542, top: 78, bottom: 56 } },
];
const report = process.argv.includes('--report');
const failures = [];
const prompts = new Set();
assert(PRACTICALS.length > 0);
assert.equal(new Set(PRACTICALS.map((p) => p.id)).size, PRACTICALS.length);
for (const lesson of PRACTICALS) {
  assert.match(lesson.id, /^[a-z0-9-]+$/);
  assert.equal(lesson.sex, atlas.sex);
  assert(lesson.steps.length && lesson.questions.length && lesson.sources.length);
  for (const source of lesson.sources) {
    assert(source.title.trim());
    assert.equal(new URL(source.url).protocol, 'https:');
  }
  for (const scene of [...lesson.steps, ...lesson.questions]) {
    const quiz = 'prompt' in scene;
    const label = lesson.id + ' / ' + (quiz ? scene.answer : scene.title);
    const shown = new Set(scene.only);
    assert(shown.size && shown.size === scene.only.length, label);
    for (const id of shown) assert(parts.has(id), label + ' missing ' + id);
    if (scene.focus) assert(scene.focus.length && scene.focus.every((id) => shown.has(id)), label);
    assert(Number.isFinite(scene.angle ?? 0), label);
    if (quiz) {
      assert(scene.prompt.trim() && scene.answer.trim() && scene.explanation.trim(), label);
      assert(!prompts.has(scene.prompt), label);
      prompts.add(scene.prompt);
      if (!scene.correctIds) {
        assert(scene.options?.length > 1 && scene.options.every((s) => s.trim()), label);
        assert.equal(new Set(scene.options).size, scene.options.length, label);
        assert(Number.isInteger(scene.correctIndex), label);
        assert.equal(scene.options[scene.correctIndex], scene.answer, label);
        continue;
      }
      assert(scene.options === undefined && scene.correctIndex === undefined, label);
      assert(targets.has(scene.answer), 'Audit the model answer for ' + label);
      const [expectedName, count] = targets.get(scene.answer);
      assert.equal(scene.correctIds.length, count, label);
      for (const id of scene.correctIds) assert.match(parts.get(id)?.name ?? '', expectedName, label);
    } else {
      assert(scene.title.trim() && scene.text.trim(), label);
    }
    const wanted = quiz ? scene.correctIds : scene.highlight;
    assert(
      wanted.length && new Set(wanted).size === wanted.length && wanted.every((id) => shown.has(id)),
      label,
    );
    if (quiz) assert(wanted.length < shown.size, 'No distractors for ' + label);
    for (const frame of frames) {
      const hit = findHit(scene, wanted, frame, quiz ? 12 : 2);
      if (report) console.log(frame.width, label, hit ?? 'No hit');
      if (!hit) failures.push(frame.width + 'px ' + label);
    }
  }
}
assert.deepEqual(failures, [], 'Recheck orientation, occlusion or tap area for ' + failures.join(', '));
console.log(
  'Verified',
  PRACTICALS.length,
  'practicals and',
  prompts.size,
  'questions, including model picks on phone and desktop.',
);
