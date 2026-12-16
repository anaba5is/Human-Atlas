import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boneNote } from '../app/bone-notes.ts';

const atlas = JSON.parse(readFileSync(new URL('../public/models/bonehub.json', import.meta.url)));
const sources = new Set();
const ids = new Set(atlas.parts.map((p) => p.id));
assert.equal(ids.size, 143);
assert.equal(atlas.concepts.length, 170);
for (const item of [...atlas.parts, ...atlas.concepts]) {
  const note = boneNote(item.name);
  assert(note, 'Missing bone note for ' + item.name);
  assert(note.text.trim().length > 50 && note.text.length <= 300, item.name);
  assert.equal(note, boneNote('  ' + item.name.toUpperCase() + '  '));
  const source = new URL(note.url);
  assert.equal(source.protocol, 'https:');
  assert(
    (source.hostname === 'openstax.org' &&
      source.pathname.startsWith('/books/anatomy-and-physiology-2e/pages/')) ||
      note.url === 'https://huggingface.co/datasets/BoneHub/visible-human-3d-models',
    item.name,
  );
  sources.add(note.url);
  if (item.elements) assert(item.elements.length && item.elements.every((id) => ids.has(id)), item.name);
  if (/phalanges$/i.test(item.name)) {
    assert.match(note.text, /group/);
    assert.match(note.text, /thumb|great toe/i.test(item.name) ? /two phalanges/ : /three phalanges/);
  }
  if (/forearm|upper limb|humerus|ulna|radius/i.test(item.name)) assert.match(note.text, /elbow/i);
}
assert.match(boneNote('lumbar vertebra 6').text, /sixth lumbar/);
assert.match(boneNote('lumbar vertebra 5').text, /L6/);
assert.match(boneNote('rib cage').text, /cartilage/);
for (const name of ['', 'left femoral artery', 'rib 13', 'lumbar vertebra 7', 'constructor']) {
  assert.equal(boneNote(name), undefined);
}
console.log(
  'Verified BoneHub notes for',
  atlas.parts.length,
  'bone meshes and',
  atlas.concepts.length,
  'concepts using',
  sources.size,
  'linked references.',
);
