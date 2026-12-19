import { assembleMaleJoints } from '../app/male-joints.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves, isEstimatedThoraxNerve } from '../app/male-thorax-nerves.ts';
// Anatomy quality audit: provenance, coverage, mesh geometry and thoracic registration.
//
//   npm run audit                              # writes docs/anatomy-audit.md and docs/anatomy-audit.json
//   node scripts/audit-anatomy.mjs --check     # fails if the shipped models regress against the committed baseline
//   node scripts/audit-anatomy.mjs --parts     # also writes per-mesh geometry to /tmp/anatomy-audit-parts.json
//
// The audit combines public/models with the thoracic reconstruction chunk used in the build. It does not establish anatomical
// correctness; it makes coverage gaps, mixed sources and mesh defects visible and repeatable.
import fs from 'node:fs';
import { assembleThorax, isThoraxFit } from '../app/thorax-fit.ts';
import { COVERAGE } from './anatomy-coverage.mjs';

const root = new URL('../', import.meta.url);
const models = new URL('public/models/', root);
const MODELS = { male: 'atlas.json', female: 'atlas-female.json' };
const WELD = 1e5; // 0.01 mm quantization used to rebuild topology across normal seams
const SMALL_FRAGMENT = 0.02; // components with < 2% of a part's triangles count as fragments

function load(file) {
  const atlas = assembleMaleThoraxNerves(
    assembleMaleCns(assembleMaleJoints(assembleThorax(JSON.parse(fs.readFileSync(new URL(file, models)))))),
  );
  const buffers = atlas.chunks.map((c) => fs.readFileSync(new URL(c.url.split('/').pop(), models)));
  const geometry = (p) => {
    const b = buffers[p.chunk];
    return {
      pos: new Float32Array(b.buffer, b.byteOffset + p.positions, p.vertexCount * 3),
      idx: new Uint32Array(b.buffer, b.byteOffset + p.indices, p.indexCount),
    };
  };
  return { atlas, geometry };
}

// ---------------------------------------------------------------- provenance
// native        same specimen as the reference body, geometry as published
// mirrored      published by the source as a mirrored copy of the contralateral mesh
// registered    another same-sex specimen aligned onto this body
// approximate   cross-sex donor or CT label aligned by landmarks
function provenance(sex, part, atlas) {
  const id = part.id;
  if (sex === 'male') {
    if (isThoraxFit(id) || isEstimatedThoraxNerve(id)) return { tier: 'approximate', source: 'BodyParts3D landmark reconstruction' };
    if (id === 'FIT:fibrous-pericardium') return { tier:'approximate', source:'Derived BodyParts3D heart envelope' };
    if (id.startsWith('FIT:visceral-pleura')) return { tier: 'approximate', source: 'Derived shell from HuBMAP male lung' };
    if (id === 'FIT:interventricular-septum') return { tier: 'registered', source: 'HuBMAP heart, male v1.3' };
    if (id.startsWith('FIT:lung')) return { tier: 'registered', source: 'HuBMAP lung, male v1.4' };
    if (id.startsWith('FIT:')) return { tier: 'registered', source: 'TotalSegmentator CT (different male)' };
    if (id.startsWith('BP43:')) return { tier: 'registered', source: 'BodyParts3D 4.3 (CC BY-SA 2.1 JP)' };
    if (id.startsWith('ZA:')) return { tier: 'registered', source: 'Z-Anatomy (CC BY-SA 4.0)' };
    if (/^FJ\d+M$/.test(id)) return { tier: 'mirrored', source: atlas.source };
    return { tier: 'native', source: atlas.source };
  }
  if (id === 'FIT:diaphragm') return { tier: 'approximate', source: 'Female organ interfaces (HRA and CT Lite)' };
  if (id.startsWith('FIT:')) return { tier: 'registered', source: 'TotalSegmentator CT (different female)' };
  if (id.startsWith('BM')) return { tier: 'approximate', source: 'BodyParts3D male, cross-sex fit' };
  if (id.startsWith('BH:COSTAL_')) return { tier:'approximate', source:'BoneHub female ribs and HRA sternum landmarks' };
  if (id.startsWith('BH:')) return { tier: 'registered', source: 'BoneHub Visible Human Female CT (CC BY 4.0)' };
  if (id.startsWith('VHF')) return { tier: 'registered', source: 'Visible Human Female lower limb' };
  return { tier: 'native', source: atlas.source };
}

// ---------------------------------------------------------------- coverage
function coverage(sex, atlas) {
  const parts = atlas.parts;
  return COVERAGE.map((item) => {
    const re = new RegExp(item.match, 'i');
    const not = item.exclude ? new RegExp(item.exclude, 'i') : null;
    const ok = (name) => re.test(name) && !(not && not.test(name));
    const meshes = parts.filter((p) => ok(p.name));
    const concepts = atlas.concepts.filter((c) => ok(c.name) && !meshes.some((p) => p.conceptId === c.id));
    const status = meshes.length ? 'mesh' : concepts.length ? 'grouped' : 'missing';
    return {
      region: item.region,
      structure: item.structure,
      priority: item.priority,
      status,
      meshes: meshes.length,
      examples: [...new Set(meshes.map((p) => p.name))].slice(0, 3),
      tiers: [...new Set(meshes.map((p) => provenance(sex, p, atlas).tier))],
    };
  });
}

// ---------------------------------------------------------------- geometry
function meshStats(pos, idx) {
  const weld = new Map();
  const remap = new Uint32Array(pos.length / 3);
  for (let v = 0; v < remap.length; v++) {
    const key = `${Math.round(pos[v * 3] * WELD)},${Math.round(pos[v * 3 + 1] * WELD)},${Math.round(pos[v * 3 + 2] * WELD)}`;
    let w = weld.get(key);
    if (w === undefined) weld.set(key, (w = weld.size));
    remap[v] = w;
  }
  const n = weld.size;
  const tris = idx.length / 3;
  const edges = new Map(); // undirected key -> [count, signed direction sum]
  const parent = new Int32Array(n).map((_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) x = parent[x] = parent[parent[x]];
    return x;
  };
  let degenerate = 0;
  let volume = 0;
  let area = 0;
  for (let t = 0; t < tris; t++) {
    const a = remap[idx[t * 3]], b = remap[idx[t * 3 + 1]], c = remap[idx[t * 3 + 2]];
    const ia = idx[t * 3] * 3, ib = idx[t * 3 + 1] * 3, ic = idx[t * 3 + 2] * 3;
    const ux = pos[ib] - pos[ia], uy = pos[ib + 1] - pos[ia + 1], uz = pos[ib + 2] - pos[ia + 2];
    const vx = pos[ic] - pos[ia], vy = pos[ic + 1] - pos[ia + 1], vz = pos[ic + 2] - pos[ia + 2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    const twice = Math.hypot(cx, cy, cz);
    area += twice / 2;
    if (a === b || b === c || a === c || twice < 1e-12) {
      degenerate++;
      continue;
    }
    volume += (pos[ia] * cx + pos[ia + 1] * cy + pos[ia + 2] * cz) / 6;
    for (const [p, q] of [[a, b], [b, c], [c, a]]) {
      const key = p < q ? p * n + q : q * n + p;
      const e = edges.get(key);
      const dir = p < q ? 1 : -1;
      if (e) {
        e[0]++;
        e[1] += dir;
      } else edges.set(key, [1, dir]);
    }
    const ra = find(a), rb = find(b), rc = find(c);
    parent[rb] = ra;
    parent[find(rc)] = ra;
  }
  let boundary = 0, nonManifold = 0, flipped = 0;
  for (const [count, dir] of edges.values()) {
    if (count === 1) boundary++;
    else if (count > 2) nonManifold++;
    else if (dir !== 0) flipped++; // two faces traverse a shared edge in the same direction
  }
  const sizes = new Map();
  for (let t = 0; t < tris; t++) {
    const a = remap[idx[t * 3]];
    const r = find(a);
    sizes.set(r, (sizes.get(r) ?? 0) + 1);
  }
  const counts = [...sizes.values()].sort((x, y) => y - x);
  const fragments = counts.filter((c) => c < tris * SMALL_FRAGMENT).length;
  const closed = boundary === 0 && nonManifold === 0;
  return {
    triangles: tris,
    components: counts.length,
    fragments,
    boundaryEdges: boundary,
    nonManifoldEdges: nonManifold,
    inconsistentWinding: flipped,
    degenerate,
    closed,
    inverted: closed && volume < 0,
    areaCm2: area * 1e4,
  };
}

function geometry(sex, atlas, geo) {
  const rows = atlas.parts.map((p) => {
    const { pos, idx } = geo(p);
    return { id: p.id, name: p.name, system: p.system, tier: provenance(sex, p, atlas).tier, ...meshStats(pos, idx) };
  });
  const sum = (f) => rows.reduce((s, r) => s + f(r), 0);
  return {
    rows,
    summary: {
      parts: rows.length,
      closed: sum((r) => +r.closed),
      open: sum((r) => +(r.boundaryEdges > 0)),
      nonManifold: sum((r) => +(r.nonManifoldEdges > 0)),
      inconsistentWinding: sum((r) => +(r.inconsistentWinding > 0)),
      inverted: sum((r) => +r.inverted),
      withFragments: sum((r) => +(r.fragments > 0)),
      degenerateTriangles: sum((r) => r.degenerate),
      tinyTriangleBudget: sum((r) => +(r.triangles < 60)),
    },
  };
}

// ---------------------------------------------------------------- thoracic registration
// Segmental bronchial trees are intrapulmonary by definition. Each should lie inside its own
// bronchopulmonary segment of the fitted HuBMAP lung (different specimen) the explorer displays.
// Generalized winding number (van Oosterom–Strackee solid angles). Unlike ray parity it
// tolerates the HuBMAP segment shells, which omit walls already supplied by a neighbor.
function windingTester(pos, idx) {
  const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) {
    box[k] = Math.min(box[k], pos[i + k]);
    box[k + 3] = Math.max(box[k + 3], pos[i + k]);
  }
  return (x, y, z) => {
    if (x < box[0] || y < box[1] || z < box[2] || x > box[3] || y > box[4] || z > box[5]) return 0;
    let w = 0;
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ax = pos[a] - x, ay = pos[a + 1] - y, az = pos[a + 2] - z;
      const bx = pos[b] - x, by = pos[b + 1] - y, bz = pos[b + 2] - z;
      const cx = pos[c] - x, cy = pos[c + 1] - y, cz = pos[c + 2] - z;
      const la = Math.hypot(ax, ay, az), lb = Math.hypot(bx, by, bz), lc = Math.hypot(cx, cy, cz);
      const det = ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
      const div = la * lb * lc + (ax * bx + ay * by + az * bz) * lc + (bx * cx + by * cy + bz * cz) * la + (cx * ax + cy * ay + cz * az) * lb;
      w += 2 * Math.atan2(det, div);
    }
    return w / (4 * Math.PI);
  };
}

function nearestSurface(meshes) {
  const pts = [];
  for (const { pos } of meshes) for (let i = 0; i < pos.length; i += 3) pts.push([pos[i], pos[i + 1], pos[i + 2]]);
  const S = 0.01, grid = new Map(), key = (x, y, z) => `${Math.floor(x / S)},${Math.floor(y / S)},${Math.floor(z / S)}`;
  for (const p of pts) {
    const k = key(...p);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(p);
  }
  return (x, y, z) => {
    for (let r = 0; r < 8; r++) {
      let best = Infinity;
      const cx = Math.floor(x / S), cy = Math.floor(y / S), cz = Math.floor(z / S);
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) {
        if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) !== r) continue;
        for (const p of grid.get(`${cx + a},${cy + b},${cz + c}`) ?? []) best = Math.min(best, Math.hypot(p[0] - x, p[1] - y, p[2] - z));
      }
      if (best <= (r + 1) * S) return best;
    }
    return Infinity;
  };
}

// The HuBMAP segments are open shells: a wall shared by two segments is stored only once.
// Lung membership therefore uses a voxel flood fill of the union surface, and segment
// membership uses the segment with the highest winding number at that point.
function voxelInterior(meshes, size = 0.002) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const { pos } of meshes) for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) {
    lo[k] = Math.min(lo[k], pos[i + k]);
    hi[k] = Math.max(hi[k], pos[i + k]);
  }
  for (let k = 0; k < 3; k++) { lo[k] -= 2 * size; hi[k] += 2 * size; }
  const dim = lo.map((l, k) => Math.ceil((hi[k] - l) / size) + 1);
  const at = (i, j, k) => (i * dim[1] + j) * dim[2] + k;
  const grid = new Uint8Array(dim[0] * dim[1] * dim[2]); // 1 surface, 2 exterior
  const mark = (x, y, z) => { grid[at(Math.floor((x - lo[0]) / size), Math.floor((y - lo[1]) / size), Math.floor((z - lo[2]) / size))] = 1; };
  for (const { pos, idx } of meshes) for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const edge = Math.max(Math.hypot(pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]), Math.hypot(pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]), Math.hypot(pos[c] - pos[b], pos[c + 1] - pos[b + 1], pos[c + 2] - pos[b + 2]));
    const steps = Math.max(1, Math.ceil(edge / (size * 0.5)));
    for (let u = 0; u <= steps; u++) for (let v = 0; v <= steps - u; v++) {
      const s = u / steps, r = v / steps, q = 1 - s - r;
      mark(q * pos[a] + s * pos[b] + r * pos[c], q * pos[a + 1] + s * pos[b + 1] + r * pos[c + 1], q * pos[a + 2] + s * pos[b + 2] + r * pos[c + 2]);
    }
  }
  const stack = [at(0, 0, 0)];
  grid[stack[0]] = 2;
  while (stack.length) {
    const n = stack.pop();
    const k = n % dim[2], j = Math.floor(n / dim[2]) % dim[1], i = Math.floor(n / (dim[1] * dim[2]));
    for (const [di, dj, dk] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const a = i + di, b = j + dj, c = k + dk;
      if (a < 0 || b < 0 || c < 0 || a >= dim[0] || b >= dim[1] || c >= dim[2]) continue;
      const m = at(a, b, c);
      if (grid[m] === 0) { grid[m] = 2; stack.push(m); }
    }
  }
  let interior = 0;
  for (const g of grid) if (g !== 2) interior++;
  const inside = (x, y, z) => {
    const i = Math.floor((x - lo[0]) / size), j = Math.floor((y - lo[1]) / size), k = Math.floor((z - lo[2]) / size);
    if (i < 0 || j < 0 || k < 0 || i >= dim[0] || j >= dim[1] || k >= dim[2]) return false;
    return grid[at(i, j, k)] !== 2;
  };
  inside.litres = interior * size ** 3 * 1000;
  return inside;
}

function thoracicFit(atlas, geo) {
  // BodyParts3D 4.0 ships no lung parenchyma, so the bronchial trees can only be checked
  // against the fitted HuBMAP lung. Sub-branch meshes that share a name are pooled.
  const lung = atlas.parts.filter((p) => p.id.startsWith('FIT:lung')).map((p) => {
    const { pos, idx } = geo(p);
    const name = p.name.toLowerCase();
    return { part: p, key: name.replace(/ bronchopulmonary segment$/, ''), segment: name.endsWith('bronchopulmonary segment'), w: windingTester(pos, idx) };
  });
  const near = nearestSurface(lung.map((s) => geo(s.part)));
  const inLungVoxel = voxelInterior(lung.map((s) => geo(s.part)));
  const keyOf = (name) => {
    let m = name.match(/^(left|right) (.+?) segmental bronchial tree$/i);
    if (m) return `${m[1]} ${m[2]}`.toLowerCase();
    m = name.match(/^(superior|inferior) lingular bronchial tree$/i);
    if (m) return `left lingula ${m[1].toLowerCase()}`;
    m = name.match(/^(lateral|medial) segmental bronchial tree$/i); // middle lobe, right side only
    if (m) return `right ${m[1].toLowerCase()}`;
    return null;
  };
  const groups = new Map();
  for (const p of atlas.parts) {
    const k = keyOf(p.name);
    if (!k) continue;
    if (!groups.has(p.name)) groups.set(p.name, { key: k, parts: [] });
    groups.get(p.name).parts.push(p);
  }
  let total = 0, inLung = 0, inOwn = 0, multiple = 0;
  const outside = [];
  const perTree = [...groups].map(([name, { key, parts }]) => {
    const own = lung.filter((s) => s.key === key);
    let n = 0, lungHits = 0, mine = 0;
    const elsewhere = new Map();
    for (const part of parts) {
      const { pos } = geo(part);
      for (let i = 0; i < pos.length; i += 3 * 2) {
        const x = pos[i], y = pos[i + 1], z = pos[i + 2];
        n++;
        const inside = inLungVoxel(x, y, z);
        let best = null, bestW = 0.05;
        let claimed = 0;
        for (const s of lung) {
          const w = s.w(x, y, z);
          if (s.segment && w > 0.5) claimed++;
          if (w > bestW) { bestW = w; best = s; }
        }
        if (inside) lungHits++;
        else outside.push(near(x, y, z));
        if (claimed > 1) multiple++;
        if (inside && best && own.includes(best)) mine++;
        else if (inside && best?.segment) elsewhere.set(best.key, (elsewhere.get(best.key) ?? 0) + 1);
      }
    }
    total += n; inLung += lungHits; inOwn += mine;
    const mostly = [...elsewhere].sort((a, b) => b[1] - a[1])[0];
    return { tree: name, segment: key, meshes: parts.length, sampled: n, insideLung: lungHits / n, insideOwnSegment: own.length ? mine / n : null, mostlyIn: mostly && mostly[1] / n > 0.2 ? mostly[0] : null };
  });
  outside.sort((a, b) => a - b);
  const q = (f) => (outside.length ? +(outside[Math.min(outside.length - 1, Math.floor(f * outside.length))] * 1000).toFixed(1) : 0);
  return {
    label: 'HuBMAP fitted lung, male v1.4',
    method: 'lung: 2 mm voxel flood fill of the union surface; segment: highest generalized winding number; every second vertex',
    lungVolumeLitres: +inLungVoxel.litres.toFixed(2),
    surfaces: lung.length,
    trees: perTree.length,
    sampledVertices: total,
    insideLung: inLung / total,
    insideOwnSegment: inOwn / total,
    claimedByMultipleSegments: multiple / total,
    outsideDistanceMm: { median: q(0.5), p90: q(0.9), max: q(1) },
    perTree: perTree.sort((a, b) => (a.insideOwnSegment ?? 0) - (b.insideOwnSegment ?? 0)),
  };
}

// ---------------------------------------------------------------- report
const pct = (x) => `${(x * 100).toFixed(1)}%`;
const fmt = (x) => x.toLocaleString('en-US');

function run() {
  const partRows = {};
  const out = { generated: new Date().toISOString().slice(0, 10), models: {} };
  for (const [sex, file] of Object.entries(MODELS)) {
    const { atlas, geometry: geo } = load(file);
    const tiers = {};
    const tierTris = {};
    for (const p of atlas.parts) {
      const t = provenance(sex, p, atlas).tier;
      tiers[t] = (tiers[t] ?? 0) + 1;
      tierTris[t] = (tierTris[t] ?? 0) + p.indexCount / 3;
    }
    const systems = {};
    for (const p of atlas.parts) systems[p.system] = (systems[p.system] ?? 0) + 1;
    const geom = geometry(sex, atlas, geo);
    if (process.argv.includes('--parts')) partRows[sex] = geom.rows;
    out.models[sex] = {
      file,
      source: atlas.source,
      parts: atlas.parts.length,
      triangles: atlas.triangles,
      sourceTriangles: atlas.sourceTriangles,
      provenance: tiers,
      provenanceTriangles: tierTris,
      systems,
      coverage: coverage(sex, atlas),
      geometry: geom.summary,
      worstParts: geom.rows
        .filter((r) => r.boundaryEdges || r.nonManifoldEdges || r.inconsistentWinding || r.inverted || r.fragments)
        .sort((a, b) => b.boundaryEdges + b.nonManifoldEdges * 4 + b.inconsistentWinding * 2 - (a.boundaryEdges + a.nonManifoldEdges * 4 + a.inconsistentWinding * 2))
        .slice(0, 40),
    };
    if (sex === 'male') out.models.male.thoracicFit = thoracicFit(atlas, geo);
  }
  if (process.argv.includes('--check')) return out;
  fs.writeFileSync(new URL('docs/anatomy-audit.json', root), JSON.stringify(out, null, 1) + '\n');
  fs.writeFileSync(new URL('docs/anatomy-audit.md', root), report(out));
  if (process.argv.includes('--parts')) fs.writeFileSync('/tmp/anatomy-audit-parts.json', JSON.stringify(partRows));
  return out;
}

function report(out) {
  const L = [];
  const { male, female } = out.models;
  L.push('# Anatomy model audit', '');
  L.push(`Generated by \`node scripts/audit-anatomy.mjs\` on ${out.generated}. The summary measurements are in [anatomy-audit.json](anatomy-audit.json); add \`--parts\` for per-mesh geometry.`, '');
  L.push('This audit measures the shipped geometry. It finds coverage gaps, mixed sources and mesh defects. It does not establish anatomical correctness, which still needs review by an anatomist.', '');

  L.push('The male count includes the reconstructed thoracic duct, cisterna chyli, ligamentum arteriosum and bilateral phrenic and recurrent laryngeal nerve courses. Estimated surfaces are labeled approximate. Diagram-only topics do not count as dedicated meshes. [Methods and limitations](male-guides.md#reconstructed-thoracic-surfaces)', '');
  L.push('## Provenance', '');
  L.push('| Tier | Meaning | Male meshes | Female meshes |', '| --- | --- | ---: | ---: |');
  const meaning = {
    native: 'Same specimen as the reference body',
    mirrored: 'Source-published mirror of the contralateral mesh',
    registered: 'Additional geometry aligned to this reference',
    approximate: 'Derived from surfaces or landmarks',
  };
  for (const t of Object.keys(meaning)) L.push(`| ${t} | ${meaning[t]} | ${fmt(male.provenance[t] ?? 0)} | ${fmt(female.provenance[t] ?? 0)} |`);
  L.push('');
  const share = (m, t) => pct((m.provenanceTriangles[t] ?? 0) / m.triangles);
  L.push(`Native geometry carries ${share(male, 'native')} of male triangles and ${share(female, 'native')} of female triangles.`, '');
  L.push(`Male lymphatic meshes: ${male.systems.lymphatic ?? 0}. Female muscular meshes: ${female.systems.muscular ?? 0}. Separate female lower-limb donor meshes: ${female.systems['donor-muscle'] ?? 0}.`, '');

  L.push('## Coverage', '', 'The [optional diagrams](male-guides.md) are excluded from these counts. Their markers have no specimen-level evidence.', '');
  L.push('`mesh` means a dedicated named mesh exists. `grouped` means the name exists only as a concept that groups other meshes; male lung views combine the original branches with fitted HuBMAP surfaces. `missing` means no part or concept name matched. Tiers other than native or mirrored are shown in brackets.', '');
  const regions = [...new Set(male.coverage.map((c) => c.region))];
  const gaps = [];
  for (const region of regions) {
    L.push(`### ${region}`, '');
    L.push('| Structure | Priority | Male | Female | Male example |', '| --- | --- | --- | --- | --- |');
    male.coverage.forEach((m, i) => {
      if (m.region !== region) return;
      const f = female.coverage[i];
      const cell = (c) => (c.status === 'mesh' ? `mesh (${c.meshes}${c.tiers.some((t) => t !== 'native' && t !== 'mirrored') ? `, ${c.tiers.join('/')}` : ''})` : c.status);
      L.push(`| ${m.structure} | ${m.priority} | ${cell(m)} | ${cell(f)} | ${m.examples[0] ?? ''} |`);
      if (m.status === 'missing' && f.status === 'missing') gaps.push(m);
    });
    L.push('');
  }
  const counts = (m) => ['mesh', 'grouped', 'missing'].map((s) => m.coverage.filter((c) => c.status === s).length);
  const [mm, mg, mx] = counts(male), [fm, fg, fx] = counts(female);
  L.push(`Of ${male.coverage.length} checklist structures, the male model has ${mm} with meshes, ${mg} grouped and ${mx} missing. The female model has ${fm}, ${fg} and ${fx}.`, '');
  L.push('**Missing from both bodies:** ' + gaps.map((g) => `${g.structure} (${g.priority})`).join(', ') + '.', '');

  L.push('## Mesh geometry', '');
  L.push('Topology is rebuilt after welding vertices within 0.01 mm, because shipped buffers split vertices along normal seams.', '');
  L.push('| Check | Male | Female |', '| --- | ---: | ---: |');
  const g = (k) => `| ${k} | ${fmt(male.geometry[k])} | ${fmt(female.geometry[k])} |`;
  const labels = {
    parts: 'Meshes',
    closed: 'Closed, manifold surfaces',
    open: 'Meshes with holes (boundary edges)',
    nonManifold: 'Meshes with non-manifold edges',
    inconsistentWinding: 'Meshes with inconsistent face winding',
    inverted: 'Closed meshes with inverted normals',
    withFragments: 'Meshes with small detached fragments',
    degenerateTriangles: 'Degenerate triangles',
    tinyTriangleBudget: 'Meshes under 60 triangles',
  };
  for (const [k, label] of Object.entries(labels)) L.push(g(k).replace(`| ${k} |`, `| ${label} |`));
  L.push('');
  L.push('Detached fragments include structures that are legitimately multi-part, such as intercostal muscles in separate spaces. Holes and non-manifold edges are the actionable defects; holes in the HuBMAP lung segments are walls stored once and shared with a neighbor.', '');
  L.push(`Triangle budget: male ${fmt(male.triangles)} of ${fmt(male.sourceTriangles)} source triangles (${pct(1 - male.triangles / male.sourceTriangles)} removed); female ${fmt(female.triangles)} of ${fmt(female.sourceTriangles)} (${pct(1 - female.triangles / female.sourceTriangles)} removed). The male source is already BodyParts3D's 99% reduction set.`, '');
  for (const [sex, m] of [['Male', male], ['Female', female]]) {
    L.push(`### ${sex}: largest topology defects`, '');
    L.push('| Mesh | System | Tier | Triangles | Holes | Non-manifold | Winding | Fragments |', '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |');
    for (const r of m.worstParts.slice(0, 15)) L.push(`| ${r.name} | ${r.system} | ${r.tier} | ${fmt(r.triangles)} | ${fmt(r.boundaryEdges)} | ${fmt(r.nonManifoldEdges)} | ${fmt(r.inconsistentWinding)} | ${r.fragments} |`);
    L.push('');
  }

  L.push('## Thoracic registration', '');
  const fit = male.thoracicFit;
  L.push('Segmental bronchial trees are intrapulmonary, so each should sit inside its own bronchopulmonary segment. BodyParts3D 4.0 has no lung parenchyma, so the male trees (BodyParts3D) are tested against the fitted HuBMAP lung (a different donor) that the explorer shows by default. Lung membership uses a 2 mm voxel flood fill of the combined lung surface, because the HuBMAP segment shells omit walls supplied by a neighboring segment. Segment membership uses the segment with the highest generalized winding number at each sampled vertex (every second vertex).', '');
  L.push('| Measure | Value |', '| --- | ---: |');
  L.push(`| Sampled tree vertices | ${fmt(fit.sampledVertices)} |`);
  L.push(`| Fitted lung volume (both lungs, voxelized, up to 2 mm generous at the surface) | ${fit.lungVolumeLitres} L |`);
  L.push(`| Inside the lung | ${pct(fit.insideLung)} |`);
  L.push(`| Inside the named segment | ${pct(fit.insideOwnSegment)} |`);
  L.push(`| Claimed by more than one segment | ${pct(fit.claimedByMultipleSegments)} |`);
  L.push(`| Outside points, distance to lung surface (median / p90 / max) | ${fit.outsideDistanceMm.median} / ${fit.outsideDistanceMm.p90} / ${fit.outsideDistanceMm.max} mm |`);
  L.push('');
  L.push('| Segmental tree | Meshes | Inside lung | Inside named segment | Mostly lies in |', '| --- | ---: | ---: | ---: | --- |');
  for (const t of fit.perTree) L.push(`| ${t.tree} | ${t.meshes} | ${pct(t.insideLung)} | ${t.insideOwnSegment === null ? 'no segment' : pct(t.insideOwnSegment)} | ${t.mostlyIn ?? ''} |`);
  L.push('');
  return L.join('\n');
}

// Model changes may add coverage or repair meshes freely. Losing a covered structure, adding
// broken meshes or worsening the thoracic fit needs a deliberate baseline update (npm run audit).
function check(out) {
  const base = JSON.parse(fs.readFileSync(new URL('docs/anatomy-audit.json', root)));
  const problems = [];
  const rank = { missing: 0, grouped: 1, mesh: 2 };
  for (const sex of Object.keys(MODELS)) {
    const now = out.models[sex], was = base.models[sex];
    for (const c of was.coverage) {
      const n = now.coverage.find((x) => x.structure === c.structure);
      if (n && rank[n.status] < rank[c.status]) problems.push(`${sex}: ${c.structure} dropped from ${c.status} to ${n.status}`);
    }
    for (const k of ['open', 'nonManifold', 'inconsistentWinding', 'inverted']) {
      if (now.geometry[k] > was.geometry[k]) problems.push(`${sex}: meshes with ${k} rose from ${was.geometry[k]} to ${now.geometry[k]}`);
    }
  }
  const fn = out.models.male.thoracicFit, fb = base.models.male.thoracicFit;
  // Aggregate agreement alone can conceal major spillover in small branches.
  for (const name of ['left medial basal', 'left anterior basal', 'left lingula superior']) {
    const current = fn.perTree.find(t => t.segment === name)?.insideOwnSegment;
    const previous = fb.perTree.find(t => t.segment === name)?.insideOwnSegment;
    if (current == null || current < previous - 0.005) problems.push('male thorax: check ' + name);
  }
  for (const k of ['insideLung', 'insideOwnSegment']) {
    if (fn[k] < fb[k] - 0.005) problems.push(`male thorax: ${k} fell from ${pct(fb[k])} to ${pct(fn[k])}`);
  }
  if (problems.length) {
    console.error('Anatomy audit regressions:\n  ' + problems.join('\n  '));
    console.error('If the change is intended, run npm run audit and commit the new baseline.');
    process.exit(1);
  }
  console.log('No regressions against docs/anatomy-audit.json.');
}

const out = run();
if (process.argv.includes('--check')) check(out);
const m = out.models.male, f = out.models.female;
console.log(`Audited ${m.parts + f.parts} meshes. Coverage missing: male ${m.coverage.filter((c) => c.status === 'missing').length}, female ${f.coverage.filter((c) => c.status === 'missing').length} of ${m.coverage.length}.`);
console.log(`Open meshes: male ${m.geometry.open}, female ${f.geometry.open}. Bronchial trees inside lung ${pct(m.thoracicFit.insideLung)}, inside named segment ${pct(m.thoracicFit.insideOwnSegment)}.`);
if (!process.argv.includes('--check')) console.log('Wrote docs/anatomy-audit.md and docs/anatomy-audit.json');
