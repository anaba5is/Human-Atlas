import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector2,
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
import { setPickRay } from '../app/scene-math.ts';
import { displayName, prepareAtlas } from '../app/discovery.ts';
import { fitFemaleChunk } from '../app/female-fit.ts';

const args = new Set(process.argv.slice(2));
assert.ok(
  [...args].every((arg) => ['--spotters', '--shipped', '--report'].includes(arg)),
  'Unknown argument',
);
const started = performance.now();
const shipped = args.has('--shipped');
const root = new URL(shipped ? '../dist/models/' : '../public/models/', import.meta.url);
const read = (file) => JSON.parse(readFileSync(new URL(file, root)));
const models = shipped
  ? {
      male: prepareAtlas(read('study-male.json')),
      female: prepareAtlas(read('study-female.json')),
    }
  : {
      male: prepareAtlas(
        assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(assembleThorax(read('atlas.json'))))),
      ),
      female: prepareAtlas(read('atlas-female.json')),
    };
const index = Object.fromEntries(
  Object.entries(models).map(([sex, atlas]) => [
    sex,
    new Map(
      atlas.parts.map((part) => [
        part.id,
        { ...part, sex, file: atlas.chunks[part.chunk].url.split('/').pop() },
      ]),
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
  ['FJ3334', /^Right first rib$/],
  ['FJ3242', /^Left second costal cartilage$/],
  ['FJ3335', /^Right second costal cartilage$/],
  ['FJ2563', /^Esophagus$/],
  ['FJ2450', /^Left main bronchus$/],
  ['FIT:lung-14', /^Right lateral bronchopulmonary segment$/],
  ['FIT:lung-15', /^Right medial bronchopulmonary segment$/],
  ['FIT:lung-02', /^Left lingula superior bronchopulmonary segment$/],
  ['FIT:lung-06', /^Left lingula inferior bronchopulmonary segment$/],
  ['FJ2423', /^Cavity of right ventricle$/],
  ['FJ2425', /^Cavity of left atrium$/],
  ['FJ2417', /^Left anterior cusp of pulmonary valve$/],
  ['FJ2427', /^Posterior cusp of pulmonary valve$/],
  ['FJ2434', /^Right anterior cusp of pulmonary valve$/],
  ['FJ2420', /^Anterior leaflet of mitral valve$/],
  ['FJ2432', /^Posterior leaflet of mitral valve$/],
  ['FJ2737', /^Trunk of left coronary artery$/],
  ['FJ2655', /^Coronary sinus$/],
  ['HRAF0717', /^Left anterior descending artery$/],
  ['HRAF0724', /^Right coronary artery$/],
  ['HRAF0706', /^Coronary sinus$/],
  ['HRAF0796', /^Right middle lobar bronchus$/],
  ['HRAF0726', /^Pulmonary artery \(left\)$/],
  ['FJ3427', /^Descending aorta$/],
  ['FJ3417', /^Brachiocephalic artery$/],
  ['FJ3583', /^Right brachiocephalic vein$/],
]);
const chunks = new Map(),
  meshes = new Map(),
  material = new MeshBasicMaterial({ side: DoubleSide });
function mesh(part) {
  if (meshes.has(part.id)) return meshes.get(part.id);
  if (!chunks.has(part.file)) {
    const bytes = readFileSync(new URL(part.file, root));
    if (part.sex === 'female') fitFemaleChunk(models.female, part.chunk, bytes.buffer, bytes.byteOffset);
    chunks.set(part.file, bytes);
  }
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
// Mirrors the skin exclusion in scene.tsx, including its mammary exceptions.
const mammary = new Set([
  'HRAF0004',
  'HRAF0012',
  'HRAF0008',
  'HRAF0018',
  'HRAF0009',
  'HRAF0010',
  'HRAF0016',
  'HRAF0017',
  'HRAF0005',
  'HRAF0006',
  'HRAF0007',
  'HRAF0013',
  'HRAF0014',
  'HRAF0015',
  'HRAF0011',
  'HRAF0019',
]);
const skin = (part) =>
  !mammary.has(part.id) &&
  (part.id === 'HRAF0003' ||
    part.id === 'FJ2810' ||
    /^skin$/i.test(part.name) ||
    part.system === 'integumentary');
function hit(step, parts, targetId, frame, radius = 4) {
  const nav = new Navigation();
  nav.resize(frame.width, frame.height, frame.insets);
  const boxes = step.focusBounds
    ? [new Box3(...step.focusBounds.map((x) => new Vector3(...x)))]
    : (step.focus ?? step.only).map((id) => bounds(parts.get(id)));
  nav.fit(boxes, 'detail', 'front', step.angle ?? 0);
  nav.step(0, true);
  for (const id of step.only) assert.ok(parts.has(id), `Study asset is missing ${id}`);
  const hasSolid = step.only.some((id) => !skin(parts.get(id)));
  const only = step.only.filter((id) => !hasSolid || !skin(parts.get(id)));
  const visible = only.map((id) => {
    const part = parts.get(id);
    assert.ok(part, `Study asset is missing ${id}`);
    return mesh(part);
  });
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
    setPickRay(ray, new Vector2((x / frame.width) * 2 - 1, 1 - (y / frame.height) * 2), nav.camera);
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
if (args.has('--spotters')) {
  const selectedFrames = [frames[0], frames[3]];
  const failures = [],
    partial = [],
    small = [];
  let questions = 0;
  for (const lab of PRACTICALS)
    for (const [i, q] of lab.questions.entries()) {
      if (!q.correctIds?.length) continue;
      questions++;
      const parts = index[lab.sex];
      for (const id of [...q.only, ...(q.focus ?? []), ...q.correctIds])
        assert.ok(parts.has(id), `${lab.id} question ${i + 1}: study asset missing ${id}`);
      for (const frame of selectedFrames) {
        const missed = q.correctIds.filter((id) => !hit(q, parts, id, frame, 1));
        const label = `${lab.id} Q${i + 1} (${q.answer}) ${frame.width}x${frame.height}`;
        if (missed.length === q.correctIds.length) failures.push(`${label}: ${missed.join(', ')}`);
        else if (missed.length) partial.push(`${label}: ${missed.join(', ')}`);
        if (!q.correctIds.some((id) => hit(q, parts, id, frame, 4))) small.push(label);
      }
    }
  console.log(
    `Spotters: ${questions}; frames: ${selectedFrames.map((f) => `${f.width}x${f.height}`).join(', ')}; input: ${shipped ? 'existing dist study packs' : 'public source'}; elapsed: ${((performance.now() - started) / 1000).toFixed(2)}s.`,
  );
  if (shipped)
    for (const sex of ['male', 'female']) {
      const hash = createHash('sha256')
        .update(readFileSync(new URL(`study-${sex}.json`, root)))
        .digest('hex');
      console.log(`study-${sex}.json SHA-256: ${hash}`);
    }
  if (shipped) {
    const geometryHash = createHash('sha256');
    for (const file of [...chunks.keys()].sort()) {
      geometryHash
        .update(file)
        .update('\0')
        .update(readFileSync(new URL(file, root)));
    }
    console.log(`Sampled packed chunks SHA-256 (${chunks.size} files): ${geometryHash.digest('hex')}`);
  }
  console.log(
    `No sampled 1px hit: ${failures.length}; partial alternatives: ${partial.length}; no sampled 4px hit: ${small.length}.`,
  );
  if (partial.length) console.log('Alternatives without a sampled initial 1px hit:\n' + partial.join('\n'));
  if (small.length) console.log('Questions without a sampled initial 4px hit:\n' + small.join('\n'));
  if (failures.length) {
    console.error('Questions without a sampled initial 1px hit:\n' + failures.join('\n'));
    process.exitCode = 1;
  }
} else {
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
    assert.ok(
      !drill.prompt.toLowerCase().includes(drill.answer.toLowerCase()),
      `${drill.labId}: prompt discloses answer`,
    );
    assert.equal(new Set(drill.ids).size, drill.ids.length, `${drill.labId}: duplicate target`);
    const step = lab.steps[drill.step - 1],
      parts = index[lab.sex];
    assert.ok(
      step.only.some((id) => !drill.ids.includes(id)),
      `${drill.labId}: no other visible structure`,
    );
    for (const id of [...step.only, ...drill.ids])
      assert.ok(parts.has(id), `${drill.labId}: unknown structure ${id}`);
    const targetNames = new Set(drill.ids.map((id) => displayName(parts.get(id).name)));
    for (const id of step.only) {
      if (!drill.ids.includes(id))
        assert.ok(
          !targetNames.has(displayName(parts.get(id).name)),
          `${drill.labId}: same-label alternative ${id} is not accepted`,
        );
    }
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
      const alternatives = step.only.filter(
        (id) =>
          !drill.ids.includes(id) &&
          !skin(parts.get(id)) &&
          provenanceOf(lab.sex, id) !== 'approximate' &&
          !id.startsWith('GUIDE:'),
      );
      if (!alternatives.some((id) => hit(step, parts, id, frame, 2)))
        failures.push(
          `${drill.labId}:${drill.step}: no alternative with a 2px first-hit at ${frame.width}x${frame.height}`,
        );
    }
  }
  if (failures.length) {
    console.error('No sampled first-hit at the starting camera:\n' + failures.join('\n'));
    if (!args.has('--report')) process.exitCode = 1;
  } else
    console.log(
      `Verified ${landmarkDrills.length} drills and ${keys.size} targets across ${frames.length} viewport frames (${shipped ? 'existing dist study packs' : 'public source'}).`,
    );
}
