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
import { landmarkDrills } from '../app/landmark-drills.ts';
import { assembleMaleJoints } from '../app/male-joints.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves } from '../app/male-thorax-nerves.ts';
import { assembleThorax } from '../app/thorax-fit.ts';
import { provenanceOf } from '../app/anatomy.ts';
import { Navigation } from '../app/scene-math.ts';

const root = new URL('../public/models/', import.meta.url);
const read = (file) => JSON.parse(readFileSync(new URL(file, root)));
const models = {
  male: assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(assembleThorax(read('atlas.json'))))),
  female: read('atlas-female.json'),
};
const index = Object.fromEntries(
  Object.entries(models).map(([sex, atlas]) => [
    sex,
    new Map(
      atlas.parts.map((part) => [part.id, { ...part, file: atlas.chunks[part.chunk].url.split('/').pop() }]),
    ),
  ]),
);
const expected = new Map([
  ['FJ1508', /^Right teres minor$/],
  ['ZA:knee-medial-meniscus-r', /^Right medial meniscus$/],
  ['ZA:knee-lateral-meniscus-r', /^Right lateral meniscus$/],
  ['ZA:knee-lcl-r', /^Right fibular collateral ligament$/],
  ['HRAF0564', /^Renal papilla g \(right\)$/],
  ['FJ2426', /^Left posterior cusp of aortic valve$/],
  ['FJ2431', /^Right posterior cusp of aortic valve$/],
  ['FJ2435', /^Anterior cusp of aortic valve$/],
  ['FJ1459', /^Right serratus anterior$/],
  ['FJ1536', /^Right rhomboid major$/],
  ['FJ1419', /^Right gluteus medius$/],
  ['FJ1437', /^Right soleus$/],
]);
const chunks = new Map(),
  meshes = new Map(),
  material = new MeshBasicMaterial({ side: DoubleSide });
function mesh(part) {
  if (meshes.has(part.id)) return meshes.get(part.id);
  if (!chunks.has(part.file)) chunks.set(part.file, readFileSync(new URL(part.file, root)));
  const file = chunks.get(part.file),
    geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new BufferAttribute(
      new Float32Array(file.buffer, file.byteOffset + part.positions, part.vertexCount * 3),
      3,
    ),
  );
  geometry.setIndex(
    new BufferAttribute(new Uint32Array(file.buffer, file.byteOffset + part.indices, part.indexCount), 1),
  );
  geometry.boundingBox = new Box3(...part.bounds.map((v) => new Vector3().fromArray(v)));
  const result = new Mesh(geometry, material);
  result.name = part.id;
  meshes.set(part.id, result);
  return result;
}
const bounds = (part) => new Box3(...part.bounds.map((v) => new Vector3().fromArray(v)));
const ray = new Raycaster();
function hit(step, parts, targetId, frame, radius = 4) {
  const nav = new Navigation();
  nav.resize(frame.width, frame.height, frame.insets);
  const boxes = step.focusBounds
    ? [new Box3(...step.focusBounds.map((x) => new Vector3(...x)))]
    : (step.focus ?? step.only).map((id) => bounds(parts.get(id)));
  nav.fit(boxes, 'detail', 'front', step.angle ?? 0);
  nav.step(0, true);
  const visible = step.only.map((id) => mesh(parts.get(id)));
  const { index, attributes } = mesh(parts.get(targetId)).geometry;
  const every = Math.max(1, Math.floor(index.count / 3 / 160));
  const center = new Vector3(),
    vertex = new Vector3();
  const point = (x, y) => {
    if (
      x < frame.insets.left ||
      x >= frame.width - frame.insets.right ||
      y < frame.insets.top ||
      y >= frame.height - frame.insets.bottom
    )
      return false;
    ray.setFromCamera({ x: (x / frame.width) * 2 - 1, y: 1 - (y / frame.height) * 2 }, nav.camera);
    return ray.intersectObjects(visible, false)[0]?.object.name === targetId;
  };
  for (let i = 0; i < index.count; i += 3 * every) {
    center.set(0, 0, 0);
    for (let j = 0; j < 3; j++)
      center.add(vertex.fromBufferAttribute(attributes.position, index.getX(i + j)));
    center.multiplyScalar(1 / 3).project(nav.camera);
    const x = Math.round(((1 + center.x) * frame.width) / 2),
      y = Math.round(((1 - center.y) * frame.height) / 2);
    if (
      point(x, y) &&
      point(x - radius, y) &&
      point(x + radius, y) &&
      point(x, y - radius) &&
      point(x, y + radius)
    )
      return true;
  }
  return false;
}
const frames = [
  { width: 320, height: 568, insets: { left: 5, right: 40, top: 64, bottom: 284 } },
  { width: 390, height: 844, insets: { left: 5, right: 40, top: 64, bottom: 422 } },
  { width: 844, height: 390, insets: { left: 7, right: 408, top: 55, bottom: 14 } },
  { width: 1280, height: 720, insets: { left: 26, right: 493, top: 78, bottom: 56 } },
  { width: 1440, height: 900, insets: { left: 26, right: 542, top: 78, bottom: 56 } },
];
const failures = [],
  keys = new Set(),
  prompts = new Set();
for (const drill of landmarkDrills) {
  const lab = PRACTICALS.find((l) => l.id === drill.labId);
  assert.ok(lab, `Unknown lab ${drill.labId}`);
  assert.ok(
    Number.isInteger(drill.step) && drill.step > 0 && drill.step <= lab.steps.length,
    `${drill.labId}: invalid step`,
  );
  assert.ok(
    drill.prompt.trim() && drill.answer.trim() && drill.explanation.trim() && drill.ids.length,
    `${drill.labId}: incomplete drill`,
  );
  assert.ok(!prompts.has(drill.prompt), `${drill.labId}: duplicate prompt`);
  prompts.add(drill.prompt);
  assert.equal(new Set(drill.ids).size, drill.ids.length, `${drill.labId}: duplicate target`);
  const step = lab.steps[drill.step - 1],
    parts = index[lab.sex];
  assert.ok(
    step.only.some((id) => !drill.ids.includes(id)),
    `${drill.labId}: no other visible structure`,
  );
  for (const id of drill.ids) {
    const key = `${drill.labId}:${drill.step}:${id}`;
    assert.ok(!keys.has(key), `Duplicate drill target ${key}`);
    keys.add(key);
    const part = parts.get(id);
    assert.ok(part && step.only.includes(id), `${key}: target missing from step/reference`);
    assert.ok(expected.get(id)?.test(part.name), `${key}: unexpected structure ${part.name}`);
    assert.notEqual(part.system, 'integumentary', `${key}: skin target`);
    assert.notEqual(provenanceOf(lab.sex, id), 'approximate', `${key}: estimated target`);
    assert.ok(!id.startsWith('GUIDE:'), `${key}: diagram target`);
    // An accepted alternative may be hidden at the starting angle. Check it
    // there or after a simple orbit; require a larger initial target below.
    for (const frame of frames) {
      if (
        ![0, -45, 45].some((offset) =>
          hit({ ...step, angle: (step.angle ?? 0) + offset }, parts, id, frame, 1),
        )
      )
        failures.push(`${key}: no 1px first-hit after sampled orbit at ${frame.width}x${frame.height}`);
    }
  }
  for (const frame of frames) {
    if (!drill.ids.some((id) => hit(step, parts, id, frame, 4)))
      failures.push(
        `${drill.labId}:${drill.step}: no target with a 4px first-hit at ${frame.width}x${frame.height}`,
      );
  }
}
if (failures.length) {
  console.error('No sampled first-hit at the starting camera:\n' + failures.join('\n'));
  if (!process.argv.includes('--report')) process.exitCode = 1;
} else
  console.log(
    `Verified ${landmarkDrills.length} drills and ${keys.size} targets across ${frames.length} viewport frames.`,
  );
