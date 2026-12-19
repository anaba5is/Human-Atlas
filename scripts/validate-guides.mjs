import { Box3, Triangle, Vector3 } from "three";
import { createHash } from "node:crypto";
import { readSan } from "../app/san.ts";
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { hiddenGuides, comparisonFor, isComparison, toggleGuideContext, clinicalChecks, guideFor, guideIds, guideNotes, guides, isGuide, withGuides } from '../app/guides.ts';
import { prepareAtlas, nativeCatalog, searchAtlas } from '../app/discovery.ts';
import { provenanceOf } from '../app/anatomy.ts';
import { initial, visibleIds } from '../app/studio.ts';
import { resolveGroup } from '../app/dissection.ts';
const read = (name) => readFileSync(new URL('../public/models/' + basename(name), import.meta.url));
const male = prepareAtlas(JSON.parse(read('atlas.json')));
const female = prepareAtlas(JSON.parse(read('atlas-female.json')));
assert.equal(withGuides(female), female);
const atlas = withGuides(male);
assert.equal(withGuides(atlas), atlas);
assert.equal(guides.length, 13);
assert.equal(guideIds.length, 42);
assert.ok(!male.parts.some((p) => isGuide(p.id)));
assert.ok(!nativeCatalog(atlas).concepts.some((c) => isGuide(c.id)));
assert.equal(searchAtlas(atlas, 'right C8 nerve')[0].id, 'GUIDE:neck-FJ4267');
assert.ok(!searchAtlas(male, 'right C8 nerve').some(c => isGuide(c.id)));
const normal = visibleIds(atlas, { ...initial('male'), hidden: guideIds });
assert.deepEqual(normal, visibleIds(male, initial('male')));
const ids = new Set(atlas.parts.map((p) => p.id));
assert.equal(ids.size, atlas.parts.length);
const files = atlas.chunks.map((chunk, i) => {
  if (i < male.chunks.length) return;
  const buf = read(chunk.url),
    gz = read(chunk.gzip);
  assert.equal(buf.length, chunk.bytes);
  assert.equal(gz.length, chunk.gzipBytes);
  assert.ok(gunzipSync(gz).equals(buf));
  return buf;
});
for (const g of guides) {
  assert.ok(
    g.elements.every((id) => ids.has(id)),
    g.title,
  );
  assert.ok(g.elements.some((id) => !isGuide(id)));
  assert.equal(guideFor(searchAtlas(atlas, g.title)[0])?.id, g.id, g.title);
  const id = g.target.elements[0];
  const state = {
    ...initial('male'), only: g.elements, selected: [id], dissection: true,
    offsets: { [id]: [0.01, 0, 0] }, moveHistory: [{ id }], redoHistory: [{ id }],
  };
  const body = toggleGuideContext(state, g);
  assert.equal(body.only, undefined);
  const inBody = visibleIds(atlas, {...body, hidden: hiddenGuides(g)}).filter(isGuide);
  assert.deepEqual(new Set(inBody), new Set(g.elements.filter(isGuide)), g.title);
  if (!isComparison(g.target.id) && g.id !== 'guide-right-neck')
    assert.ok(clinicalChecks[g.id]?.every(Boolean), g.id);
  const back = toggleGuideContext(body, g);
  assert.deepEqual(back, { ...state, focus: [id], reset: state.reset + 2 });
  assert.deepEqual(visibleIds(atlas, back), g.elements);
  if (['guide-phrenic', 'guide-recurrent-laryngeal'].includes(g.id)) {
    assert.ok(clinicalChecks[g.id].every(Boolean));
    for (const side of ['l', 'r']) {
      assert.ok(g.elements.includes('ZA:vagus-' + side));
      const nerve = atlas.parts.find(p => p.id === g.target.id + '-' + side);
      const [low, high] = nerve.bounds;
      assert.ok(side === 'l' ? low[0] > 0 : high[0] < 0, nerve.id);
      // Coarse vertical alignment only. Bounds cannot establish contact.
      const landmark = g.id === 'guide-phrenic' ? 'FJ3131' : side === 'l' ? 'FJ3411' : 'FJ3579';
      const [base, top] = atlas.parts.find(p => p.id === landmark).bounds;
      assert.ok(low[1] <= top[1] && high[1] > base[1], nerve.id);
    }
  }
  assert.ok(g.target.elements.every(isGuide));
}
assert.deepEqual(new Set(guides.flatMap((g) => g.target.elements)), new Set(guideIds));
for (const p of atlas.parts.filter((p) => isGuide(p.id))) {
  if (p.id.startsWith('GUIDE:neck-')) {
    const original = male.parts.find(q => q.id === p.id.replace('GUIDE:neck-', 'BP43:'));
    assert.ok(original && p.name.endsWith('(mirrored)') && p.bounds[1][0]<0);
    const source=surface(original.id), mirror=surface(p.id);
    assert.equal(source.vertices.length,mirror.vertices.length);
    for (const [i,v] of source.vertices.entries()) {
      assert.ok(mirror.vertices[i].equals(v.clone().setX(-v.x)));
    }
    for(let j=0;j<source.faces.length;j+=3) {
      assert.equal(mirror.faces[j], source.faces[j]);
      assert.equal(mirror.faces[j+1], source.faces[j+2]);
      assert.equal(mirror.faces[j+2], source.faces[j+1]);
    }
  }
  const comparison = isComparison(p.id);
  if (comparison) {
    const g = guides.find(g => g.elements.includes(p.id));
    assert.equal(comparisonFor(comparisonFor(g)), g);
    assert.ok(p.name.startsWith('Right ') ? p.bounds[1][0] < 0 : p.bounds[0][0] > 0);
  }
  assert.equal(provenanceOf('male', p.id), comparison ? 'registered' : 'approximate');
  assert.equal(p.fittedSource, comparison ? 'BodyParts3D 4.3' : 'Illustrative');
  assert.equal(new URL(guideNotes[p.id].url).protocol, 'https:');
  assert.equal(resolveGroup(atlas, p.id, 'organ').concept.id, p.id);
  const f = files[p.chunk];
  const xyz = new Float32Array(f.buffer, f.byteOffset + p.positions, 3 * p.vertexCount);
  const faces = new Uint32Array(f.buffer, f.byteOffset + p.indices, p.indexCount);
  assert.ok(
    xyz.every(
      (x, i) => Number.isFinite(x) && x >= p.bounds[0][i % 3] - 1e-6 && x <= p.bounds[1][i % 3] + 1e-6,
    ),
  );
  assert.ok(faces.every((i) => i < p.vertexCount));
  assert.ok(faces.length > 0 && faces.length % 3 === 0);
  const edges = new Map();
  for (let j = 0; j < faces.length; j++) {
    const a = faces[j],
      b = faces[j % 3 === 2 ? j - 2 : j + 1];
    assert.notEqual(a, b);
    const k = Math.min(a, b) * p.vertexCount + Math.max(a, b);
    const [count, dir] = edges.get(k) ?? [0, 0];
    edges.set(k, [count + 1, dir + (a < b ? 1 : -1)]);
  }
  for (const [count, dir] of edges.values()) assert.ok(count === 2 && dir === 0, p.id);
}
console.log(
  'Verified 11 illustrative topics, 35 closed guides, seven BP43 comparison meshes, contextual landmarks, search, and source separation.',
);

// Keep the external histology volume independent of the atlas coordinates.
const san = readFileSync(new URL('../public/models/san/originalSAN.vtk', import.meta.url));
assert.equal(createHash('sha256').update(san).digest('hex'),
  'cc370ea03bf25be63d8b6230ad5d7fa92ac0fd7da4e1ae4576232b4fe61ce429');
const voxels = readSan(san.toString());
assert.equal(voxels.length, 4233);
assert.deepEqual([0, 1, 2].map(axis => {
  const values = voxels.map(point => point[axis]);
  return [Math.min(...values), Math.max(...values)];
}), [[7.75, 17.5], [11, 16], [3.5, 28.5]]);
assert.throws(() => readSan(san.toString().slice(0, -100)));
console.log('Verified original human SAN volume, voxel spacing and source checksum.');

const sparc = JSON.parse(readFileSync(new URL('../app/sparc.json', import.meta.url)));
for (const side of ['left', 'right']) {
  const counts = side === 'left' ? {f001:108, f006:654, f018:231, f007:2} : {f010:284, f018:220, f007:2};
  for (const subject of ['M000', ...Object.keys(counts)]) {
    const data = sparc[subject][side];
    assert.ok(data.source.includes('sub-' + subject + '/' + side[0].toUpperCase() + '/'));
    for (const key of subject === 'M000' ? ['recurrent', 'cardiac'] : ['recurrent']) {
      const { trunk, branch } = data[key];
      assert.equal(branch.length, counts[subject] ?? (key === 'cardiac' ? 2 : side === 'left' ? 9 : 8));
      assert.equal(trunk.length, subject === 'M000' ? 11 : subject === 'f007' ? 33 : 121);
      assert.deepEqual(branch.filter(i => trunk.includes(i)), [trunk[trunk.length >> 1]]);
      const ids = [...trunk, ...branch.slice(1)];
      assert.equal(new Set(ids).size, ids.length);
      for (const id of ids) {
        assert.equal(data.points[id].length, 3);
        assert.ok(data.points[id].every(Number.isFinite));
      }
      if (subject === 'M000' && key === 'recurrent')
        assert.ok(branch.every(i => data.points[i][0] * (side === 'left' ? 1 : -1) > 0));
    }
  }
}
console.log('Verified bilateral SPARC virtual paths, cardiac branches and seven donor segments.');

// A ten-vertex ring surrounds each sampled centerline point. Distance to a
// surface is 1-Lipschitz, so subtract half the sampling interval to bound
// clearance along the entire piecewise linear segment between samples.
function surface(id) {
  const part = atlas.parts.find(p => p.id === id);
  const buf = read(atlas.chunks[part.chunk].url);
  const xyz = new Float32Array(buf.buffer, buf.byteOffset + part.positions, part.vertexCount * 3);
  const faces = new Uint32Array(buf.buffer, buf.byteOffset + part.indices, part.indexCount);
  const vertices = Array.from({length:part.vertexCount}, (_,i)=>new Vector3().fromArray(xyz,i*3).multiplyScalar(1000));
  return { vertices, faces };
}
function clearance(points, id) {
  const {vertices, faces} = surface(id);
  const nearest = new Vector3();
  let distance = Infinity;
  const region = new Box3().setFromPoints(points).expandByScalar(12);
  const bounds = new Box3();
  const triangle = new Triangle();
  for (let i=0; i<faces.length; i+=3) {
    triangle.set(vertices[faces[i]], vertices[faces[i+1]], vertices[faces[i+2]]);
    bounds.setFromPoints([triangle.a, triangle.b, triangle.c]);
    if (!bounds.intersectsBox(region)) continue;
    for (const p of points) {
      if (bounds.distanceToPoint(p) >= distance) continue;
      distance = Math.min(distance, triangle.closestPointToPoint(p, nearest).distanceTo(p));
    }
  }
  return distance;
}
for (const side of ['l','r']) {
  const {vertices} = surface('GUIDE:recurrent-laryngeal-' + side);
  const centers = [];
  for(let i=0;i<vertices.length;i+=10) {
    const ring = vertices.slice(i,i+10);
    const center = ring.reduce((a,v)=>a.add(v),new Vector3()).multiplyScalar(.1);
    assert.ok(ring.every(p=>p.distanceTo(center)<.721));
    centers.push(center);
  }
  assert.ok(clearance([centers[0]], 'ZA:vagus-'+side) < .72, 'junction must touch vagus');
  assert.ok(clearance([centers.at(-1)], 'FJ2769') < 7, 'endpoint near cricoid');
  const samples = [centers[0]];
  for(let i=1;i<centers.length;i++) {
    const n = Math.ceil(centers[i].distanceTo(centers[i-1]) / .4);
    for(let j=1;j<=n;j++) samples.push(centers[i-1].clone().lerp(centers[i],j/n));
  }
  const checks = ['FJ3411','FJ3579','FJ2541','FJ2563','FJ2769','FJ2808','FJ2924'];
  const gaps = checks.map(id=>clearance(samples,id)-.2-.721);
  for(const [i,gap] of gaps.entries()) assert.ok(gap>0, side+' intersects '+checks[i]+' '+gap);
  assert.ok(gaps[side==='l'?0:1]<8, 'turn near corresponding vessel');
  console.log('M000',side,'minimum bounded surface gap (mm)',Math.min(...gaps).toFixed(2));
}

const phrenic = guides.find(g => g.id === 'guide-bp43-FJ4157');
assert.equal(phrenic.target.elements.length, 5);
for (const key of ['4226','4279']) {
  const branch = surface('GUIDE:bp43-FJ' + key);
  assert.ok(clearance(branch.vertices, 'GUIDE:bp43-FJ4157') < .5, key + ' separated from left trunk');
}
for (const [topic, companion] of [
  ['thoracic-duct','cisterna-chyli'], ['cisterna-chyli','thoracic-duct'],
  ['ligamentum-arteriosum','recurrent-laryngeal-l'], ['recurrent-laryngeal','ligamentum-arteriosum'],
]) {
  const g = guides.find(g => g.id === 'guide-' + topic);
  assert.ok(g.elements.includes('GUIDE:' + companion));
  assert.ok(!g.target.elements.includes('GUIDE:' + companion));
}
assert.ok(clearance(surface('GUIDE:thoracic-duct').vertices, 'GUIDE:cisterna-chyli') < .5);
