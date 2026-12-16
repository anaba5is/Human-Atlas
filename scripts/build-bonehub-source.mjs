// Fetch the 143 female teaching meshes only. Validate the original Git blob
// ID before using or persisting each public, CC BY 4.0 STL.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import files from './build-bonehub-source.json' with { type: 'json' };

export const revision = 'c315569199186c94e72e4bc509cd0110eb3b78e6';
export const directory = 'webpage/Mesh/02_Female';
const prefix =
  'https://raw.githubusercontent.com/BoneHub/Educational-Atlas/' + revision + '/' + directory + '/';
export const digest = (b) =>
  createHash('sha1')
    .update('blob ' + b.length + '\0')
    .update(b)
    .digest('hex');

if (import.meta.main || process.argv[1]?.endsWith('/build-bonehub-source.mjs')) {
  const out = process.argv[2];
  if (!out) throw Error('Specify a temporary directory for the STL files.');
  await mkdir(out, { recursive: true });
  let count = 0,
    queue = 0;
  const failures = [];
  async function worker() {
    while (queue < files.length) {
      const [path, hash] = files[queue++];
      if (!/^[A-Z0-9_]+\/[A-Z0-9_]+\.stl$/.test(path)) throw Error('Unexpected path ' + path);
      const target = join(out, path.split('/').pop());
      const prior = await readFile(target).catch(() => null);
      if (prior && digest(prior) === hash) {
        count++;
        continue;
      }
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          const res = await fetch(prefix + path, { signal: AbortSignal.timeout(20000) });
          if (!res.ok) throw Error('HTTP ' + res.status);
          const b = Buffer.from(await res.arrayBuffer());
          if (digest(b) !== hash) throw Error('Git blob ID mismatch');
          await writeFile(target, b);
          if (++count % 24 === 0) console.log('Verified', count, 'of', files.length);
          break;
        } catch (e) {
          if (e.cause?.code === 'ENOTFOUND' || e.cause?.code === 'EAI_AGAIN') throw e;
          if (attempt === 3) failures.push([path, e.message]);
          else await pause(500 * 2 ** attempt);
        }
      }
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  console.log('Verified', count, 'of', files.length, 'female STL files.');
  if (failures.length) throw Error(JSON.stringify(failures));
}
