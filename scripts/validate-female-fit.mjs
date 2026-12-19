import { assembleMaleJoints } from '../app/male-joints.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves } from '../app/male-thorax-nerves.ts';
// Independent geometry checks, performed on the shipped meshes after applying
// exactly the transforms used for picking and display. No SciPy needed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Triangle, Vector3 } from 'three';
import { withGuides } from '../app/guides.ts';
import { getRegions } from '../app/discovery.ts';
import { fitFemaleChunk, fittedBounds } from '../app/female-fit.ts';

const folder = new URL('../public/models/', import.meta.url);
checkFit(true);
checkFit(false);
// A Z ray through the deep V2 and V3 paths can miss the double skin boundary.
// Require both orthogonal views to enclose every vertex of these four meshes.
checkFit(false, 1);
checkFit(false, 2);
function checkFit(female, axis = 0) {
  const source = withGuides(assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(JSON.parse(
    readFileSync(new URL(female ? 'atlas-female.json' : 'atlas.json', folder), 'utf8'),
  )))));
  const atlas = { ...source, parts: fittedBounds(source.parts) };
  const originals = new Map(source.parts.map((p) => [p.id, p]));
  const parts = new Map(atlas.parts.map((p) => [p.id, p]));
  const buffers = new Map();
  const raw = new Map();
  const population = (id) => atlas.concepts.find((c) => c.id === id).elements;
  const transformed = (p) => ['borrowed', 'donor-muscle'].includes(p.system);
  for (const [i, chunk] of atlas.chunks.entries()) {
    const file = readFileSync(new URL(chunk.url.split('/').at(-1), folder));
    if (/\/(organs-|brachiocephalic-female|diaphragm-female)/.test(chunk.url)) {
      const compressed = readFileSync(new URL(chunk.gzip.split('/').at(-1), folder));
      assert.equal(compressed.length, chunk.gzipBytes);
      assert.ok(gunzipSync(compressed).equals(file), 'Fitted organ gzip differs from the mesh buffer');
      assert.ok(
        atlas.parts.filter((p) => p.chunk === i).every((p) => p.fittedSource && p.id.startsWith('FIT:')),
      );
    }
    if (chunk.url.endsWith('/bp43-peripheral.bin')) {
      const gz = readFileSync(new URL(chunk.gzip.split('/').at(-1), folder));
      assert.equal(gz.length, chunk.gzipBytes);
      assert.ok(gunzipSync(gz).equals(file));
      const added = atlas.parts.filter(p => p.chunk === i);
      assert.equal(added.length, 59);
      for (const p of added) {
        assert.ok(p.id.startsWith('BP43:') && p.fittedSource === 'BodyParts3D 4.3');
        assert.ok(/right/i.test(p.name) ? p.bounds[1][0] < 0 : p.bounds[0][0] > 0, p.id);
      }
    }
    raw.set(i, file);
    const copy = Buffer.from(file);
    fitFemaleChunk(atlas, i, copy.buffer, copy.byteOffset);
    buffers.set(i, copy);
    if (!atlas.parts.some((p) => p.chunk === i && transformed(p)))
      assert.ok(copy.equals(file), 'Native chunk modified');
  }
  function xyz(p, files = buffers) {
    const file = files.get(p.chunk);
    const v = new Float32Array(file.buffer, file.byteOffset + p.positions, p.vertexCount * 3);
    return axis ? v.map((_, i) => v[i - i % 3 + (i + axis) % 3]) : v;
  }
  const skin = parts.get(female ? 'HRAF0003' : 'FJ2810');
  assert.equal(skin.name, 'Skin');
  const skinXYZ = xyz(skin),
    skinFile = buffers.get(skin.chunk);
  const indices = new Uint32Array(skinFile.buffer, skinFile.byteOffset + skin.indices, skin.indexCount);
  const triangles = [],
    buckets = new Map();
  const cell = (n) => Math.floor(n * 100);
  const key = (x, y) => 1000 * x + y;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((j) => new Vector3().fromArray(skinXYZ, 3 * indices[i + j]));
    const ux = b.x - a.x,
      uy = b.y - a.y,
      vx = c.x - a.x,
      vy = c.y - a.y,
      det = ux * vy - uy * vx;
    const tri = { face: new Triangle(a, b, c), ux, uy, vx, vy, det };
    triangles.push(tri);
    for (let x = cell(Math.min(a.x, b.x, c.x)); x <= cell(Math.max(a.x, b.x, c.x)); x++) {
      for (let y = cell(Math.min(a.y, b.y, c.y)); y <= cell(Math.max(a.y, b.y, c.y)); y++) {
        const k = key(x, y);
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k).push(tri);
      }
    }
  }
  // Ray crossing along local +z after cycling both skin and test coordinates.
  // The tiny offset avoids the ray passing through a shared edge exactly.
  function inside(p) {
    const x = p.x + 1.7e-10,
      y = p.y + 1.1e-10;
    let count = 0,
      behind = 0;
    for (const {
      face: { a, b, c },
      ux,
      uy,
      vx,
      vy,
      det,
    } of buckets.get(key(cell(x), cell(y))) ?? []) {
      if (!det) continue;
      const u = ((x - a.x) * vy - (y - a.y) * vx) / det;
      if (u < 0 || u > 1) continue;
      const v = ((y - a.y) * ux - (x - a.x) * uy) / det;
      if (v < 0 || u + v > 1) continue;
      if (a.z + (b.z - a.z) * u + (c.z - a.z) * v > p.z) count++;
      else behind++;
    }
    // BP3D skin includes both dermal boundaries. A point in the torso has
    // two crossings anteriorly and two posteriorly, unlike the HRA single shell.
    return female ? (count & 1) !== 0 : count >= 2 && behind >= 2;
  }
  const near = new Vector3();
  function gap(p) {
    let best = Infinity;
    for (let i = cell(p.x) - 1; i <= cell(p.x) + 1; i++) {
      for (let j = cell(p.y) - 1; j <= cell(p.y) + 1; j++) {
        for (const t of buckets.get(key(i, j)) ?? []) {
          best = Math.min(best, t.face.closestPointToPoint(p, near).distanceTo(p));
        }
      }
    }
    // A larger distance requires a complete search beyond the local 1 cm cells.
    if (best > 0.01)
      for (const t of triangles) best = Math.min(best, t.face.closestPointToPoint(p, near).distanceTo(p));
    return best * 1000;
  }
  const deep = ['BP43:FJ3951', 'BP43:FJ3954', 'BP43:FJ3985', 'BP43:FJ3988'];
  const peripheral = atlas.parts.filter(p => p.id.startsWith('BP43:')).map(p => p.id);
  const right = female ? [] : getRegions(source).filter(r=>r.id==='right-shoulder-nerves' || r.id==='right-hand-nerves').flatMap(r=>r.focus);
  const neck = atlas.parts.filter(p=>p.id.startsWith('GUIDE:neck-')).map(p=>p.id);
  if (!female) {
    assert.equal(neck.length,14);
    assert.equal(right.length,12);
  }
  const maleGroups = axis ? deep : ['FIT:lungs', 'FIT:thyroid-male', 'ZA:knee-joint-l', 'ZA:knee-joint-r', ...peripheral.filter(id => !deep.includes(id)), ...right, ...neck];
  for (const group of female
    ? [
        'BH:arm',
        'BH:skull',
        'BH:ribs',
        'BH:costal-cartilages',
        'BH:foot-left',
        'BH:foot-right',
        'VHF:all',
        ...atlas.parts.filter((p) => p.fittedSource).map((p) => p.id),
      ]
    : maleGroups) {
    const ids = population(group);
    let count = 0,
      before = 0,
      after = 0,
      max = 0,
      maxId = '',
      beyond1 = 0;
    for (const id of ids) {
      const part = parts.get(id),
        orig = xyz(part, raw),
        fit = xyz(part);
      const min = new Vector3(Infinity, Infinity, Infinity),
        maxPoint = new Vector3(-Infinity, -Infinity, -Infinity),
        pt = new Vector3();
      let localMax = 0;
      for (let k = 0; k < fit.length; k += 3) {
        if (!inside(pt.fromArray(orig, k))) before++;
        pt.fromArray(fit, k);
        min.min(pt);
        maxPoint.max(pt);
        count++;
        if (inside(pt)) continue;
        after++;
        const mm = gap(pt);
        if (mm > 1) beyond1++;
        localMax = Math.max(localMax, mm);
        if (mm > max) {
          max = mm;
          maxId = id;
        }
      }
      if (localMax > 1 && process.argv.includes('--detail'))
        console.log(id, part.name, localMax.toFixed(3) + ' mm');
      for (const [side, measured] of [min, maxPoint].entries()) {
        // Some untouched donor bounds predate vertex simplification. The
        // transformed bounds must match the emitted Float32 vertices precisely.
        const tolerance = originals.get(id) === part ? 0.0005 : 2e-6;
        assert.ok(
          measured.distanceTo(new Vector3(...part.bounds[side].map((_, i) => part.bounds[side][(i + axis) % 3]))) < tolerance,
          id + ' frame bounds disagree with render geometry',
        );
      }
    }
    if (group.startsWith('BP43:') || right.includes(group) || neck.includes(group)) {
      assert.equal(after, 0, group + ' outside skin on axis ' + axis);
      continue;
    }
    assert.equal(beyond1, 0, group + ' extends over 1 mm outside reference skin at ' + maxId);
    assert.ok(after / count < 0.001, group + ' has too many vertices outside the reference skin');
    console.log(
      group,
      count,
      'vertices, outside skin before → after',
      before,
      '→',
      after,
      'beyond 1 mm',
      beyond1,
      'maximum',
      max.toFixed(3) + ' mm',
      maxId,
    );
  }

  if (axis) return;

  // Skin containment alone could put a disconnected hand inside the arm.
  // Bound nearest opposing vertex distances at every major articulation.
  const close = (first, second, limit) => {
    const a = xyz(parts.get(first)),
      b = xyz(parts.get(second));
    let least = Infinity;
    for (let i = 0; i < a.length; i += 3)
      for (let j = 0; j < b.length; j += 3) {
        const dist = (a[i] - b[j]) ** 2 + (a[i + 1] - b[j + 1]) ** 2 + (a[i + 2] - b[j + 2]) ** 2;
        if (dist < least) least = dist;
      }
    assert.ok(Math.sqrt(least) * 1000 < limit, first + ' and ' + second + ' have separated');
  };
  if (!female) {
    for (const [nerve, bone, limit] of [
      [3927,1775,4], [3891,1822,4], [3932,1775,5], [3894,1822,5],
      [3968,1770,6], [4033,1817,6], [3951,3394,3], [3985,3394,3],
      [3942,3289,2], [3903,3289,2], [3956,3289,3], [3990,3289,3],
      [4158,1498,8], [4158,2214,10], [4281,3188,3], [4284,3183,4], [4285,3186,4], [4286,3187,5],
      [4264,3167,12], [4267,3158,8], [4244,3237,12], [4256,3279,18],
    ]) close('BP43:FJ' + nerve, 'FJ' + bone + (bone === 1498 ? 'M' : ''), limit);
    for (const slug of ['superior-subscapular','inferior-subscapular','thoracodorsal','dorsal-scapular','subclavian','medial-pectoral','lateral-pectoral'])
      close('ZA:nerve-'+slug+'-r','ZA:nerve-brachial-plexus-r',2);
    for(const [slug,id,limit] of [['ain','FJ1503',3],['digital-thumb','FJ3198',4],['digital-index','FJ3193',4],
      ['digital-middle','FJ3196',4],['digital-ring','FJ3197',4],['superior-subscapular','FJ1504',3],['thoracodorsal','FJ3384',4]])
      close('ZA:nerve-'+slug+'-r',id,limit);
    for(const [n,b] of [[4264,3167],[4267,3158],[4244,3362]])
      close('GUIDE:neck-FJ'+n,'FJ'+b,12);
    console.log('Peripheral nerve skin, frame and landmark checks passed.');
    close('FIT:thyroid-male', 'FJ2541', 4);
    return;
  }
  close('FIT:brachiocephalic-vein-left', 'HRAF0714', 3);
  close('FIT:brachiocephalic-vein-right', 'HRAF0714', 3);
  assert.ok(parts.get('FIT:diaphragm').fittedSource.startsWith('Derived from female'));
  assert.ok(!atlas.parts.some(p=>p.system==='borrowed' || p.fittedSource==='BodyParts3D'));
  close('FIT:stomach', 'FIT:esophagus', 6);
  close('FIT:stomach', 'HRAF0507', 6);
  for (const [side, clavicle, scapula, humerus, ulna, radius, scaphoid, tibia, talus] of [
    ['left', 'BH:CLAVICLE_LEFT', 'BH:SCAPULA_LEFT', 'BH:HUMERUS_LEFT', 'BH:ULNA_LEFT', 'BH:RADIUS_LEFT', 'BH:SCAPHOID_LEFT', 'HRAF0954', 'BH:TALUS_LEFT'],
    ['right', 'BH:CLAVICLE_RIGHT', 'BH:SCAPULA_RIGHT', 'BH:HUMERUS_RIGHT', 'BH:ULNA_RIGHT', 'BH:RADIUS_RIGHT', 'BH:SCAPHOID_RIGHT', 'HRAF0927', 'BH:TALUS_RIGHT'],
  ]) {
    close('HRAF0824', clavicle, 2);
    close(clavicle, scapula, 4);
    close(scapula, humerus, 2);
    // BoneHub Visible Human Female right olecranon/proximal ulna is clipped at the CT FOV edge.
    if (side === 'left') close(humerus, ulna, 3);
    else close(humerus, radius, 35);
    close(radius, scaphoid, 4);
    close(tibia, talus, 3);
  }
  console.log('Bilateral shoulder, elbow, wrist and ankle proximity passed.');
}
