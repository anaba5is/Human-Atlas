import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { displayName, getRegions, prepareAtlas, searchAtlas } from '../app/discovery.ts';

const regionIds = ['thorax', 'heart', 'brain', 'abdomen', 'pelvis', 'upper-limb', 'lower-limb'];
const examples = [
  ['I.V.C.', 'Inferior vena cava'],
  ['svc', 'Superior vena cava'],
  ['RA', 'Right atrium'],
  ['rt atrium', 'Right atrium'],
  ['Left cardiac atrium', 'Left atrium'],
  ['LA', 'Left atrium'],
  ['right ventricle', 'Right ventricle'],
  ['LV', 'Left ventricle'],
  ['tricuspid', 'Tricuspid valve'],
  ['BICUSPID VALVE', 'Mitral valve'],
  ['pulmonic valve', 'Pulmonary valve'],
  ['LAD', 'Left anterior descending artery'],
  ['RCA', 'Right coronary artery'],
  ['LCx', 'Left circumflex artery'],
  ['arch of aorta', 'Aortic arch'],
  ['aortic arch', 'Aortic arch'],
  ['RPA', 'Right pulmonary artery'],
  ['LPA', 'Left pulmonary artery'],
  ['RSPV', 'Right superior pulmonary vein'],
  ['RIPV', 'Right inferior pulmonary vein'],
  ['LSPV', 'Left superior pulmonary vein'],
  ['LIPV', 'Left inferior pulmonary vein'],
  ['breastbone', 'Sternum'],
  ['windpipe', 'Trachea'],
  ['left pulmonary artery', 'Left pulmonary artery'],
  ['left thigh bone', 'Left femur'],
  ['right knee cap', 'Right patella'],
  ['Lt. kidney', 'Left kidney'],
  ['spine', 'Vertebral column'],
  ['left shoulder blade', 'Left scapula'],
  ['right collarbone', 'Right clavicle'],
  ['caecum', 'Cecum'],
  ['vermiform appendix', 'Appendix'],
  ['bladder', 'Urinary bladder'],
  ['الْقَلْبُ', 'Heart'],
  ['الوريد الاجوف السفلي', 'Inferior vena cava'],
];
for (const file of ['atlas.json', 'atlas-female.json']) {
  const raw = JSON.parse(await readFile(new URL('../public/models/' + file, import.meta.url), 'utf8'));
  const original = JSON.stringify(raw);
  const atlas = prepareAtlas(raw);
  const female = atlas.sex === 'female';
  const parts = new Map(atlas.parts.map((p) => [p.id, p]));
  const concepts = new Map(atlas.concepts.map((c) => [c.id, c]));
  const find = (q) => {
    const result = searchAtlas(atlas, q, 'en', 1)[0];
    assert.ok(result, atlas.sex + ' returned no match for ' + q);
    return result;
  };
  const partNames = (concept) => concept.elements.map((id) => parts.get(id).name);
  assert.equal(prepareAtlas(raw), atlas);
  assert.equal(prepareAtlas(atlas), atlas);
  assert.equal(original, JSON.stringify(raw), 'source input mutated');
  assert.deepEqual(
    atlas.concepts.map((c) => c.id),
    raw.concepts.map((c) => c.id),
  );
  for (const c of atlas.concepts) {
    assert.ok(c.elements.length && c.elements.every((id) => parts.has(id)), c.id + ' invalid selection');
    assert.ok(displayName(c.name, 'en').trim() && displayName(c.name, 'ar').trim());
  }
  for (const p of atlas.parts) {
    assert.ok(concepts.get(p.conceptId)?.elements.includes(p.id), p.id + ' lost its source membership');
  }
  if (process.argv.includes('--exhaustive')) {
    const names = new Set();
    for (const c of atlas.concepts) {
      assert.equal(find(c.id).id, c.id, 'source ID did not resolve');
      // Some native and fitted structures share a name. Both should be
      // discoverable, with the native structure listed before its supplement.
      const matches = searchAtlas(atlas, c.name, 'en');
      assert.ok(matches.includes(c), 'missing source name ' + c.name);
      const key = c.name.toLowerCase();
      if (!names.has(key)) assert.equal(matches[0]?.id, c.id, c.name);
      names.add(key);
    }
    console.log(file + ': ' + concepts.size + ' IDs and ' + names.size + ' distinct names resolved.');
  }
  for (const [query, expected] of examples) {
    assert.equal(displayName(find(query).name, 'en'), expected, atlas.sex + ' search for ' + query);
  }
  for (const [query, expected] of [
    ['right lung', 'Right lung'],
    ['الرئة اليمنى', 'Right lung'],
    ['Left lung', 'Left lung'],
    ['RUL', 'Right upper lobe of lung'],
    ['RML', 'Right middle lobe of lung'],
    ['LLL', 'Left lower lobe of lung'],
  ]) {
    assert.equal(displayName(find(query).name, 'en'), expected + (female ? '' : ' (airways and vessels)'));
  }
  assert.equal(displayName(find('heart').name, 'ar'), 'قلب');
  assert.equal(searchAtlas(raw, 'قَلْب', 'ar')[0].id, find('heart').id);
  assert.equal(searchAtlas(raw, '  ', 'en', 3).length, 3);
  assert.deepEqual(searchAtlas(atlas, 'heart', 'en', 0), []);
  assert.deepEqual(searchAtlas(atlas, '!?', 'en'), []);
  assert.deepEqual(searchAtlas(atlas, 'pericardium', 'en'), []);
  assert.deepEqual(
    searchAtlas(atlas, 'pleura', 'en').filter((c) => /^pleura$/i.test(c.name)),
    [],
  );
  for (const q of ['IVC', 'RA', 'LV', 'LAD', 'T1', 'T12', 'L5', 'C1', 'C2']) {
    assert.equal(searchAtlas(atlas, q, 'en').length, 1, 'ambiguous abbreviation ' + q);
  }
  for (const q of ['thorax', 'abdomen', 'hip', 'forearm', 'lungs', 'heart chambers', 'heart valves']) {
    const results = searchAtlas(atlas, q, 'en');
    assert.ok(
      results.length > 0 && results.every((c) => concepts.get(c.id) === c),
      'no source concept for ' + q,
    );
  }
  const mitral = find('mitral valve');
  const aortic = find('aortic valve');
  assert.ok(mitral.elements.every((id) => !aortic.elements.includes(id)));
  assert.ok(partNames(mitral).every((name) => /mitral/i.test(name)));
  assert.deepEqual(searchAtlas(raw, mitral.id, 'en'), [mitral]);
  assert.deepEqual(searchAtlas(atlas, mitral.id.toLowerCase(), 'ar'), [mitral]);
  const regions = getRegions(raw);
  assert.deepEqual(
    regions.map((r) => r.id),
    regionIds,
  );
  assert.deepEqual(
    getRegions(atlas, 'ar').map((r) => r.elements),
    regions.map((r) => r.elements),
  );
  assert.ok(getRegions(atlas, 'ar').every((r) => /[\u0600-\u06ff]/.test(r.title)));
  for (const region of regions) {
    const ids = new Set(region.elements);
    assert.ok(region.title && region.description && ids.size && ids.size === region.elements.length);
    assert.ok((region.focus ?? []).every((id) => ids.has(id)));
    for (const id of ids) {
      const p = parts.get(id);
      assert.ok(p, region.id + ' points outside the reference model');
      assert.ok(!['pregnancy', 'donor-muscle', 'integumentary'].includes(p.system));
      if (p.system === 'borrowed')
        assert.ok(female && region.id === 'upper-limb' && region.title.includes('male-derived'));
    }
  }
  const region = (name) => regions.find((r) => r.id === name);
  const includes = (regionId, query) => {
    assert.ok(
      find(query).elements.every((id) => region(regionId).elements.includes(id)),
      regionId + ' needs ' + query,
    );
  };
  for (const q of ['heart', 'lungs', 'trachea', 'breastbone']) includes('thorax', q);
  for (const q of ['heart', 'SVC', 'MV', 'tricuspid valve', 'pulmonary trunk']) includes('heart', q);
  for (const q of ['brain', 'right eye']) includes('brain', q);
  for (const q of ['pancreas', 'kidneys', 'spleen']) includes('abdomen', q);
  for (const q of ['bladder', 'rectum']) includes('pelvis', q);
  for (const q of ['right clavicle', 'right humerus', 'right radius', 'right ulna'])
    includes('upper-limb', q);
  for (const q of ['right patella', 'right tibia', 'right fibula']) includes('lower-limb', q);
  assert.equal(region('upper-limb').elements.length, 32);
  assert.ok(
    region('heart').elements.every((id) => ['cardiac', 'arterial', 'venous'].includes(parts.get(id).system)),
  );
  assert.ok(region('brain').elements.every((id) => parts.get(id).system !== 'cardiac'));
  if (female) {
    assert.equal(find('IVC').id, 'HRA:inferior_vena_cava');
    assert.equal(find('HRAF0618').id, 'HRA:right_cardiac_atrium');
    assert.equal(find('uterine tube').id, 'HRA:fallopian_tube');
    assert.equal(find('right ACL').id, 'HRA:anterior_cruciate_ligament_of_knee_R');
    assert.equal(find('heart chambers').elements.length, 4);
    assert.equal(find('lungs').elements.length, 27);
    assert.equal(find('right lung').elements.length, 14);
    assert.equal(find('left lung').elements.length, 13);
    assert.deepEqual(partNames(find('breastbone')), ['Sternum', 'Manubrium']);
    assert.equal(find('aorta').elements.length, 4);
    assert.ok(partNames(find('aorta')).every((n) => /aort/i.test(n)));
    for (const q of ['womb', 'ovary', 'pubis', 'ischium', 'sacrum', 'coccyx']) includes('pelvis', q);
    assert.ok(!partNames(region('thorax')).some((n) => /^diaphragm$/i.test(n)));
    assert.ok(searchAtlas(atlas, 'stomach', 'en').length === 0);
  } else {
    assert.equal(find('FMA: 10951').id, 'FMA10951');
    assert.equal(find('FJ3131').name, 'diaphragm');
    assert.equal(find('right main bronchus').id, 'FMA7395');
    assert.equal(find('Achilles tendon').name, 'calcaneal tendon');
    assert.equal(mitral.elements.length, 2);
    assert.ok(find('heart').elements.includes('FJ2428'));
    assert.ok(partNames(find('left atrium')).every((n) => !/aortic/.test(n)));
    for (const name of ['mediastinum', 'superior mediastinum', 'content of mediastinum', 'thorax']) {
      assert.ok(!partNames(find(name)).some((n) => /cerebral|carotid|iliac|brachial|femoral/i.test(n)));
    }
    includes('thorax', 'diaphragm');
    includes('abdomen', 'stomach');
    includes('pelvis', 'prostate');
    assert.ok(!region('thorax').elements.some((id) => ['FJ2041', 'FJ2044'].includes(id)));
  }
  console.log(file + ' passed anatomical search, attribution-aware region and source mapping checks.');
}
