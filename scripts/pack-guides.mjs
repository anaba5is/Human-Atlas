// Keep hand-authored teaching geometry independent of specimen manifests.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const result = { parts: [], concepts: [], chunks: [], notes: {} };
for (const dir of ['male-nerve-gaps', 'male-lymph', 'male-cardiac']) {
  const folder = join(process.argv[2] ?? '/tmp', dir);
  const { parts, concepts, chunk } = JSON.parse(readFileSync(join(folder, 'metadata.json')));
  const notes = JSON.parse(readFileSync(join(folder, 'notes.json')));
  const path = (key) => join(folder, basename(chunk[key]));
  assert.ok(gunzipSync(readFileSync(path('gzip'))).equals(readFileSync(path('url'))));
  for (const key of ['url', 'gzip']) copyFileSync(path(key), join('public/models', basename(chunk[key])));
  for (const p of parts) {
    assert.ok(p.id.startsWith('GUIDE:') && notes[p.id]?.url.startsWith('https://'));
    result.parts.push({ ...p, chunk: result.chunks.length });
  }
  result.chunks.push(chunk);
  result.concepts.push(...concepts);
  Object.assign(result.notes, notes);
}
result.concepts.push({
  id: 'GUIDE:sinuses',
  name: 'Pericardial sinuses',
  elements: ['GUIDE:transverse-pericardial-sinus', 'GUIDE:oblique-pericardial-sinus'],
});
writeFileSync('app/guide-data.json', JSON.stringify(result, null, 2) + '\n');
