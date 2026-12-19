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
import { assembleThorax } from '../app/thorax-fit.ts';
import { assembleMaleJoints } from '../app/male-joints.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves } from '../app/male-thorax-nerves.ts';
import { PRACTICALS } from '../app/practicals.ts';
import { Navigation } from '../app/scene-math.ts';

const models = new URL('../public/models/', import.meta.url);
const parts = new Map();
for (const manifest of ['atlas.json', 'atlas-female.json']) {
  const raw = JSON.parse(readFileSync(new URL(manifest, models)));
  const atlas = raw.sex === 'male' ? assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(assembleThorax(raw)))) : raw;
  for (const part of atlas.parts) {
    assert(!parts.has(part.id), 'Ambiguous part ID ' + part.id);
    parts.set(part.id, { ...part, sex: atlas.sex, file: atlas.chunks[part.chunk].url.split('/').pop() });
  }
}
const chunks = new Map();
const meshes = new Map();
const material = new MeshBasicMaterial({ side: DoubleSide });
const bounds = (id) => new Box3(...parts.get(id).bounds.map((x) => new Vector3().fromArray(x)));
const ray = new Raycaster();

// Disambiguate the actual pieces used for scoring, independently of their
// numeric offsets. A future HRA release can reuse an ID for a different part.
const targets = new Map([
  ['Right fibula', [/^Right fibula$/, 1]],
  ['Ascending colon', [/^Ascending colon$/, 1]],
  ['Right kidney', [/^Right kidney$/, 1]],
  ['Sphenoid bone', [/^Sphenoid bone$/, 1]],
  ['Right cornea', [/^Right cornea$/, 1]],

  ['Anterior interventricular artery', [/^Trunk of anterior interventricular branch of left coronary artery$/, 1]],
  ['Right coronary artery', [/^Trunk of right coronary artery$/, 1]],
  ['Left lateral rectus', [/^Left lateral rectus$/, 1]],
  ['Left inferior rectus', [/^Left inferior rectus$/, 1]],
  ['Left superior oblique', [/^Left superior oblique$/, 1]],
  ['Manubrium', [/^Manubrium$/, 1]],
  ['Diaphragm', [/^Diaphragm$/, 1]],
  ['Esophagus', [/^Esophagus$/, 1]],
  ['Trachea', [/^Trachea$/, 1]],
  ['Left main bronchus', [/^Left main bronchus$/, 1]],
  ['Right main bronchus', [/^Right main bronchus proper$/, 1]],
  ['Atlas', [/^Atlas$/, 1]],
  ['Axis', [/^Axis$/, 1]],
  ['Sacrum', [/^Sacrum$/, 1]],
  ['Scaphoid', [/^Right scaphoid$/, 1]],
  ['Trapezium', [/^Right trapezium$/, 1]],
  ['Flexor retinaculum', [/^Flexor retinaculum of right wrist$/, 1]],
  ['Gluteus maximus', [/^Right gluteus maximus$/, 1]],
  ['Gluteus medius', [/^Right gluteus medius$/, 1]],
  ['Rectus femoris', [/^Right rectus femoris$/, 1]],
  ['Cricoid cartilage', [/^Cricoid cartilage$/, 1]],
  ['Thyroid cartilage', [/^Thyroid cartilage$/, 1]],
  ['Epiglottis', [/^Epiglottis$/, 1]],
  ['Prostate', [/^Prostate$/, 1]],
  ['Seminal vesicles', [/^(Right|Left) seminal vesicle$/, 2]],
  ['Urinary bladder', [/^Urinary bladder$/, 1]],
  ['Right middle lobe', [/^Right (medial|lateral) bronchopulmonary segment$/, 2]],
  ['Lingula of the left upper lobe', [/^Lingula (superior|inferior) bronchopulmonary segment$/, 2]],
  ['Right pulmonary artery', [/^Pulmonary artery \(right\)$/, 1]],
  ['Right ventricle', [/^Cavity of right ventricle$/, 1]],
  ['Left atrium', [/^Cavity of left atrium$/, 1]],
  ['Aortic valve', [/^(Left posterior|Right posterior|Anterior) cusp of aortic valve$/, 3]],
  ['Renal columns', [/^Renal column \(right\)$/, 1]],
  ['Minor calyx', [/^Minor calyx [a-j] \(right\)$/, 10]],
  ['Renal pelvis', [/^Renal pelvis \(right\)$/, 1]],
  ['Rectum', [/^Rectum$/, 1]],
  ['Cervix', [/^Cervix$/, 1]],
  ['Left ovary', [/^Left ovary$/, 1]],
  ['Right lateral ventricle', [/^Right lateral ventricle$/, 1]],
  ['Third ventricle', [/^Third ventricle$/, 1]],
  ['Fourth ventricle', [/^Fourth ventricle$/, 1]],
  ['Right lateral rectus', [/^Lateral rectus extraocular muscle \(right\)$/, 1]],
  ['Right inferior rectus', [/^Inferior rectus extraocular muscle \(right\)$/, 1]],
  ['Right superior oblique', [/^Superior oblique extraocular muscle \(right\)$/, 1]],
  ['Supraspinatus', [/^Right supraspinatus$/, 1]],
  ['Infraspinatus', [/^Right infraspinatus muscle$/, 1]],
  ['Subscapularis', [/^Right subscapularis$/, 1]],
  ['Anterior cruciate ligament', [/^Anterior cruciate ligament of knee \(right\)$/, 1]],
  ['Posterior cruciate ligament', [/^Posterior cruciate ligament of knee \(right\)$/, 1]],
  ['Medial collateral ligament', [/^Right tibial collateral ligament$/, 1]],
  ['Right anterior cruciate ligament', [/^Right anterior cruciate ligament of knee$/, 1]],
  ['Right posterior cruciate ligament', [/^Right posterior cruciate ligament of knee$/, 1]],
  ['Right tibial collateral ligament', [/^Right (superficial|deep) part of tibial collateral ligament$/, 2]],
  ['Pancreas', [/^Pancreas$/, 1]],
  ['Duodenum', [/^Duodenum$/, 1]],
  ['Spleen', [/^Spleen$/, 1]],
  ['Cecum', [/^Caecum$/, 1]],
  ['Transverse colon', [/^Transverse colon$/, 1]],
  ['Descending colon', [/^Descending colon$/, 1]],
  ['Left coronary artery', [/^Left coronary artery$/, 1]],
  ['Left circumflex artery', [/^Left circumflex artery$/, 1]],
  ['Coronary sinus', [/^Coronary sinus$/, 1]],
  ['Inferior vena cava', [/^Inferior vena cava$/, 1]],
  ['Twelfth thoracic vertebra', [/^Twelfth thoracic vertebra$/, 1]],
  ['Superior vena cava', [/^Superior vena cava$/, 1]],
  ['Anterior cerebral artery', [/^(Right|Left) anterior cerebral artery$/, 2]],
  ['Left middle cerebral artery', [/^(Sphenoid|Insular) part of left middle cerebral artery$/, 2]],
  ['Posterior communicating artery', [/^(Right|Left) posterior communicating artery$/, 2]],
  ['Right biceps brachii', [/^(Long|Short) head of right biceps brachii$/, 2]],
  ['Right pronator teres', [/^(Humeral|Ulnar) head of right pronator teres$/, 2]],
  ['Right flexor carpi ulnaris', [/^(Humeral|Ulnar) head of right flexor carpi ulnaris$/, 2]],
  ['Right talus', [/^Right talus$/, 1]],
  ['Right gastrocnemius', [/^(Lateral|Medial) head of right gastrocnemius$/, 2]],
  ['Right calcaneus', [/^Right calcaneus$/, 1]],
  ['Celiac trunk', [/^Celiac trunk$/, 1]],
  ['Left renal vein', [/^Left renal vein$/, 1]],
  ['Adrenal gland', [/^(Left|Right) adrenal gland$/, 2]],
  ['Thyroid gland', [/^Thyroid gland$/, 1]],
  ['Median cricothyroid ligament', [/^Median cricothyroid ligament$/, 1]],
  ['Internal jugular vein', [/^(Left|Right) internal jugular vein$/, 2]],
  ['Right middle lobe segments', [/^Right (medial|lateral) bronchopulmonary segment$/, 2]],
  ['Left lingula', [/^Left lingula (superior|inferior) bronchopulmonary segment$/, 2]],
  ['Right superior segment of lower lobe', [/^Right superior bronchopulmonary segment$/, 1]],
  ['Right clavicle', [/^Right clavicle$/, 1]],
  ['Right humerus', [/^Right humerus$/, 1]],
  ['Right scapula', [/^Right scapula$/, 1]],
  ['Right hip bone', [/^Right hip bone$/, 1]],
  ['Right femur', [/^Right femur$/, 1]],
  ['Right tibia', [/^Right tibia$/, 1]],
  ['Left internal abdominal oblique', [/^Left internal abdominal oblique$/, 1]],
  ['Rectus abdominis', [/^(Left|Right) rectus abdominis$/, 2]],
  ['Lesser omentum', [/^Lesser omentum$/, 1]],
  ['Pons', [/^Pons$/, 2]],
  ['Right temporal bone', [/^Right temporal bone$/, 1]],
  ['Occipital bone', [/^Occipital bone$/, 1]],
  ['Parietal pleura', [/^Parietal pleura$/, 1]],
  ['Fibrous pericardium', [/^Fibrous pericardium$/, 1]],
  ['Interventricular septum', [/^Interventricular septum$/, 1]],
  ['Right trapezius', [/^(Ascending|Descending|Transverse) part of right trapezius$/, 3]],
  ['Right erector spinae', [/^Right (iliocostalis (lumborum|thoracis)|longissimus thoracis|spinalis thoracis)$/, 4]],
  ['Fourth lumbar vertebra', [/^Fourth lumbar vertebra$/, 1]],
]);

function getMesh(id) {
  if (meshes.has(id)) return meshes.get(id);
  const p = parts.get(id);
  if (!chunks.has(p.file)) chunks.set(p.file, readFileSync(new URL(p.file, models)));
  const file = chunks.get(p.file);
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
  const frame = scene.focusBounds
    ? [new Box3(...scene.focusBounds.map(x => new Vector3(...x)))]
    : (scene.focus ?? scene.only).map(bounds);
  nav.fit(frame, 'detail', 'front', scene.angle);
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
// Named landmarks in teaching cues must survive scene edits, independently
// of whether the quiz answer itself is still selectable.
function station(id, number) {
  return PRACTICALS.find(lesson => lesson.id === id).steps[number - 1];
}
function requirePieces(list, ...ids) {
  for (const id of ids) assert.ok(list.includes(id), 'Missing teaching landmark ' + id);
}
// A nerve close-up must retain the landmark used to explain its course.
for (const n of [2, 3]) {
  const view = station('mediastinal-nerve-routes', n);
  requirePieces(view.only, 'FJ2539', 'FIT:phrenic-r', 'ZA:vagus-r');
  for (const frame of frames)
    assert.ok(findHit(view, ['FJ2539'], frame, 2), 'Right main bronchus obscured at step ' + n);
}
const loopView = station('mediastinal-nerve-routes', 4);
for (const id of ['FJ3411', 'FIT:ligamentum-arteriosum', 'FJ2924']) {
  requirePieces(loopView.only, id);
  for (const frame of frames) assert.ok(findHit(loopView, [id], frame, 2), 'Obscured loop landmark: ' + id);
}

requirePieces(station('thyroid-neck', 3).only, 'ZA:vagus-l', 'ZA:vagus-r', 'FJ3485', 'FJ3585', 'FJ3483', 'FJ3564');
requirePieces(station('thyroid-neck', 5).only, 'FJ3290', 'FJ2772', 'FJ1574', 'FJ1596');
requirePieces(station('cranial-nerves-brainstem', 4).highlight,
  'ZA:nerve-glossopharyngeal-r', 'ZA:vagus-r', 'ZA:nerve-accessory-r');
requirePieces(station('lower-limb-nerves', 4).highlight, 'ZA:nerve-common-fibular-r', 'FJ3366');
requirePieces(station('pericardium-pleural-spaces', 2).only, 'FJ3344', 'FJ3347', 'FJ3330');
const lumbar = PRACTICALS.find(lesson => lesson.id === 'back-muscles-spinal-cord').questions[2];
requirePieces(lumbar.focus, 'FJ3152', 'FJ3288', 'FJ3165');
for (const id of ['FJ3152', 'FJ3288']) {
  const crest = bounds(id).max.y;
  assert.ok(crest > bounds('FJ3168').max.y && crest < bounds('FJ3162').min.y);
  assert.ok(crest >= bounds('FJ3165').min.y && crest <= bounds('FJ3165').max.y);
}

const report = process.argv.includes('--report');
const failures = [];
const prompts = new Set();
const testedTargets = new Set();
const readings = new Set();
let identifications = 0;
let steps = 0;
assert(PRACTICALS.length > 0);
assert.equal(new Set(PRACTICALS.map((p) => p.id)).size, PRACTICALS.length);
for (const lesson of PRACTICALS) {
  assert.match(lesson.id, /^[a-z0-9-]+$/);
  assert(['male', 'female'].includes(lesson.sex));
  assert(lesson.title.trim() && lesson.summary.trim() && lesson.region.trim() && lesson.minutes > 0);
  assert(lesson.objectives.length && lesson.objectives.every((o) => o.trim()), lesson.id);
  assert.equal(new Set(lesson.objectives).size, lesson.objectives.length, lesson.id);
  assert(lesson.steps.length && lesson.questions.length && lesson.sources.length);
  assert(lesson.questions.some((q) => q.correctIds) && lesson.questions.some((q) => q.options), lesson.id);
  // The library uses stable lesson IDs as the image path and local progress key.
  const cover = readFileSync(new URL('../public/plates/' + lesson.id + '.png', import.meta.url));
  assert.equal(cover.toString('ascii', 1, 4), 'PNG', lesson.id);
  assert.deepEqual([cover.readUInt32BE(16), cover.readUInt32BE(20), cover[25]], [640, 460, 6], lesson.id);
  for (const source of lesson.sources) {
    assert(source.title.trim());
    assert.equal(new URL(source.url).protocol, 'https:');
    readings.add(source.url);
  }
  for (const scene of [...lesson.steps, ...lesson.questions]) {
    const quiz = 'prompt' in scene;
    const label = lesson.id + ' / ' + (quiz ? scene.answer : scene.title);
    const shown = new Set(scene.only);
    assert(shown.size && shown.size === scene.only.length, label);
    for (const id of shown) assert.equal(parts.get(id)?.sex, lesson.sex, label + ' missing ' + id);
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
      identifications++;
      assert(targets.has(scene.answer), 'Audit the model answer for ' + label);
      testedTargets.add(scene.answer);
      const [expectedName, count] = targets.get(scene.answer);
      assert.equal(scene.correctIds.length, count, label);
      for (const id of scene.correctIds) assert.match(parts.get(id)?.name ?? '', expectedName, label);
    } else {
      steps++;
      assert(scene.title.trim() && scene.text.trim(), label);
      if (scene.clinical !== undefined) assert(scene.clinical.trim(), label);
    }
    const wanted = quiz ? scene.correctIds : scene.highlight;
    assert(
      wanted.length && new Set(wanted).size === wanted.length && wanted.every((id) => shown.has(id)),
      label,
    );
    if (scene.focusBounds) {
      const detail = new Box3(...scene.focusBounds.map(x => new Vector3(...x)));
      assert.ok(detail.getSize(new Vector3()).toArray().every(v => v >= .015),label);
      assert.ok(wanted.some(id=>detail.intersectsBox(bounds(id))),label);
    }
    if (quiz) assert(wanted.length < shown.size, 'No distractors for ' + label);
    for (const frame of frames) {
      const hit = findHit(scene, wanted, frame, quiz ? 12 : 2);
      if (report) console.log(frame.width, label, hit ?? 'No hit');
      if (!hit) failures.push(frame.width + 'px ' + label);
    }
  }
}
assert.deepEqual(
  testedTargets,
  new Set(targets.keys()),
  'A model answer was removed without updating its audit',
);
assert.deepEqual(failures, [], 'Recheck orientation, occlusion or tap area for ' + failures.join(', '));
console.log(
  'Verified',
  PRACTICALS.length,
  'practicals,',
  steps,
  'steps and',
  prompts.size,
  'questions.',
  'Tested',
  identifications,
  'model answers across',
  frames.length,
  'viewport sizes.',
  'Checked cover metadata and',
  readings.size,
  'reference URL formats.',
);
