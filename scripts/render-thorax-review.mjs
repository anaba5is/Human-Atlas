// Render 5 orthographic inspection plates (800x600 RGBA PNGs) of the Male Thorax
// for the Milestone 10 Independent Anatomist Review Packet.
// Zero extra npm dependencies; reuses the software rasterizer approach from scripts/render-plates.mjs.
// Run with: node scripts/render-thorax-review.mjs

import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { guides, withGuides, isGuide } from '../app/guides.ts';
import { assembleThorax } from '../app/thorax-fit.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves } from '../app/male-thorax-nerves.ts';
import { getRegions, prepareAtlas } from '../app/discovery.ts';

const outDir = new URL('../docs/review-plates/', import.meta.url);
const modelsDir = new URL('../public/models/', import.meta.url);
mkdirSync(outDir, { recursive: true });

const WIDTH = 800;
const HEIGHT = 600;
const SS = 2; // 2x supersampling (1600x1200 -> 800x600)
const BG = [246, 244, 239]; // Light neutral clinical paper background

function writePNG(filename, w, h, rgba) {
  const u32 = (n) => {
    const buf = Buffer.alloc(4);
    buf.writeUInt32BE(n);
    return buf;
  };
  const chunk = (type, data) => {
    const payload = Buffer.concat([Buffer.from(type), data]);
    return Buffer.concat([u32(data.length), payload, u32(crc32(payload))]);
  };
  const rows = Buffer.alloc(h * (4 * w + 1));
  for (let y = 0; y < h; y++) {
    rgba.copy(rows, y * (4 * w + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const header = Buffer.concat([u32(w), u32(h), Buffer.from([8, 6, 0, 0, 0])]);
  writeFileSync(
    new URL(filename, outDir),
    Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk('IHDR', header),
      chunk('IDAT', deflateSync(rows, { level: 9 })),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  );
}

const clamp = (x) => Math.max(0, Math.min(1, x));
const radians = (deg) => (deg * Math.PI) / 180;

function basis(yaw, pitch, roll) {
  const [a, b, c] = [yaw, pitch, roll].map(radians);
  const ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    cc = Math.cos(c),
    sc = Math.sin(c);
  return (x, y, z) => {
    const horizontal = x * ca - z * sa;
    const front = x * sa + z * ca;
    const vertical = y * cb - front * sb;
    return [
      horizontal * cc - vertical * sc,
      -vertical * cc - horizontal * sc,
      y * sb + front * cb,
    ];
  };
}

let atlas = prepareAtlas(JSON.parse(readFileSync(new URL('atlas.json', modelsDir), 'utf8')));
const regions = getRegions(atlas);
const chunkCache = new Map();

function loadChunk(chunkIdx) {
  if (!chunkCache.has(chunkIdx)) {
    const filename = atlas.chunks[chunkIdx].url.split('/').pop();
    chunkCache.set(chunkIdx, readFileSync(new URL(filename, modelsDir)));
  }
  return chunkCache.get(chunkIdx);
}

function hexToRgb(hex) {
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
}

// Project a list of { id, color, opacity } entries into screen space.
function projectEntries(entries, w, h, { yaw = 0, pitch = 0, roll = 0, fill = 0.88, lower = -Infinity, upper = Infinity }) {
  const rotate = basis(yaw, pitch, roll);
  const partMap = new Map(atlas.parts.map((p) => [p.id, p]));
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity,
    z0 = Infinity,
    z1 = -Infinity;

  const items = [];
  for (const entry of entries) {
    const p = partMap.get(entry.id);
    if (!p) continue;
    const file = loadChunk(p.chunk);
    const positions = new Float32Array(file.buffer, file.byteOffset + p.positions, p.vertexCount * 3);
    const normals = new Int16Array(file.buffer, file.byteOffset + p.normals, p.vertexCount * 3);
    const indices = new Uint32Array(file.buffer, file.byteOffset + p.indices, p.indexCount);
    const v = new Float32Array(p.vertexCount * 6);
    const clip = lower > -Infinity || upper < Infinity ? new Float32Array(p.vertexCount) : null;

    for (let i = 0; i < p.vertexCount; i++) {
      const j = i * 3;
      const [x, y, z] = rotate(positions[j], positions[j + 1], positions[j + 2]);
      const [nx, ny, nz] = rotate(normals[j], normals[j + 1], normals[j + 2]);
      v.set([x, y, z, nx / 32767, ny / 32767, nz / 32767], i * 6);
      if (clip && (clip[i] = Math.min(positions[j + 1] - lower, upper - positions[j + 1])) < 0) continue;
      if (entry.frame !== false) {
        x0 = Math.min(x, x0);
        x1 = Math.max(x, x1);
        y0 = Math.min(y, y0);
        y1 = Math.max(y, y1);
        z0 = Math.min(z, z0);
        z1 = Math.max(z, z1);
      }
    }
    items.push({
      id: p.id,
      v,
      indices,
      clip,
      rgb: hexToRgb(entry.color),
      opacity: entry.opacity ?? 1.0,
    });
  }
  if (!items.length) throw new Error('Empty plate');

  const scale = fill * Math.min(w / (x1 - x0), h / (y1 - y0));
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const cz = (z0 + z1) / 2;
  for (const item of items) {
    const { v } = item;
    for (let i = 0; i < v.length; i += 6) {
      v[i] = (v[i] - cx) * scale + w / 2;
      v[i + 1] = (v[i + 1] - cy) * scale + h / 2;
      v[i + 2] = (v[i + 2] - cz) * scale;
    }
  }
  return items;
}

function rasterPass(items, w, h) {
  const z = new Float32Array(w * h).fill(-Infinity);
  const normals = new Float32Array(w * h * 3);
  const material = new Int32Array(w * h).fill(-1);

  for (let id = 0; id < items.length; id++) {
    const { v, indices, clip } = items[id];
    for (let k = 0; k < indices.length; k += 3) {
      const a = indices[k] * 6;
      const b = indices[k + 1] * 6;
      const c = indices[k + 2] * 6;
      const ax = v[a],
        ay = v[a + 1],
        bx = v[b],
        by = v[b + 1],
        cx = v[c],
        cy = v[c + 1];
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx)));
      const x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy)));
      const y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy)));
      const det = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(det) < 1e-7) continue;
      const ux = (cy - ay) / det,
        uy = (ax - cx) / det,
        vx = (ay - by) / det,
        vy = (bx - ax) / det;

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const beta = (x - ax) * ux + (y - ay) * uy;
          const gamma = (x - ax) * vx + (y - ay) * vy;
          const alpha = 1 - beta - gamma;
          if (beta < 0 || gamma < 0 || alpha < 0) continue;
          if (clip && alpha * clip[a / 6] + beta * clip[b / 6] + gamma * clip[c / 6] < 0) continue;
          const i = y * w + x;
          const depth = alpha * v[a + 2] + beta * v[b + 2] + gamma * v[c + 2];
          if (depth <= z[i]) continue;
          z[i] = depth;
          material[i] = id;
          normals[i * 3] = alpha * v[a + 3] + beta * v[b + 3] + gamma * v[c + 3];
          normals[i * 3 + 1] = alpha * v[a + 4] + beta * v[b + 4] + gamma * v[c + 4];
          normals[i * 3 + 2] = alpha * v[a + 5] + beta * v[b + 5] + gamma * v[c + 5];
        }
      }
    }
  }
  return { z, normals, material };
}

function aoKernel(w, h) {
  const radius = Math.min(w, h) * 0.065;
  return Array.from({ length: 40 }, (_, i) => {
    const t = i * 2.399963;
    const d = 2 + radius * ((i + 0.5) / 40) ** 1.65;
    const dx = Math.round(Math.cos(t) * d);
    const dy = Math.round(Math.sin(t) * d);
    return { dx, dy, offset: dy * w + dx, r2: dx * dx + dy * dy };
  });
}

function shadeComposite(items, w, h, ss) {
  const opaqueItems = items.filter((it) => it.opacity >= 0.99);
  const transItems = items.filter((it) => it.opacity < 0.99);

  const opq = rasterPass(opaqueItems, w, h);
  const trn = transItems.length ? rasterPass(transItems, w, h) : null;

  const outW = w / ss;
  const outH = h / ss;
  const pixels = Buffer.alloc(outW * outH * 4);
  const taps = aoKernel(w, h);
  const radius2 = (Math.min(w, h) * 0.08) ** 2;

  for (let row = 0; row < h; row += ss) {
    for (let col = 0; col < w; col += ss) {
      let rr = 0,
        gg = 0,
        bb = 0;
      const sampleCount = ss * ss;

      for (let y = row; y < row + ss; y++) {
        for (let x = col; x < col + ss; x++) {
          const i = y * w + x;
          let pr = BG[0],
            pg = BG[1],
            pb = BG[2];

          const d = opq.z[i];
          if (d !== -Infinity) {
            const item = opaqueItems[opq.material[i]];
            let nx = opq.normals[i * 3];
            let ny = opq.normals[i * 3 + 1];
            let nz = opq.normals[i * 3 + 2];
            const inv = (nz < 0 ? -1 : 1) / Math.max(1e-5, Math.sqrt(nx * nx + ny * ny + nz * nz));
            nx *= inv;
            ny *= inv;
            nz *= inv;

            let occlusion = 0;
            for (const { offset, dx, dy, r2 } of taps) {
              if (x + dx < 0 || x + dx >= w || y + dy < 0 || y + dy >= h) continue;
              const dz = opq.z[i + offset] - d;
              const dot = dx * nx + dy * ny + dz * nz;
              if (dot <= 0 || dz === -Infinity) continue;
              const dist2 = r2 + dz * dz;
              occlusion += Math.max(0, dot / Math.sqrt(dist2) - 0.06) / (1 + dist2 / radius2);
            }
            const occluded = clamp((occlusion * 2.1) / taps.length);
            const key = clamp(0.48 + 0.52 * (-0.42 * nx - 0.65 * ny + 0.63 * nz));
            const edge = clamp(0.8 * nx - 0.45 * ny + 0.15 * nz) ** 3;
            const spec = clamp(-0.24 * nx - 0.37 * ny + 0.896 * nz) ** 24;
            const light = (0.32 + 0.8 * key + 0.2 * edge) * (1 - 0.72 * occluded);
            const sheen = (30 * spec + 28 * edge + 14 * (1 - nz) ** 3) * (1 - occluded);
            const { rgb } = item;
            pr = Math.min(255, rgb[0] * light + sheen + 5);
            pg = Math.min(255, rgb[1] * light + sheen + 3);
            pb = Math.min(255, rgb[2] * light + sheen + 5 * (1 - key));
          }

          if (trn && trn.z[i] !== -Infinity && trn.z[i] > d) {
            const tItem = transItems[trn.material[i]];
            let nx = trn.normals[i * 3];
            let ny = trn.normals[i * 3 + 1];
            let nz = trn.normals[i * 3 + 2];
            const inv = (nz < 0 ? -1 : 1) / Math.max(1e-5, Math.sqrt(nx * nx + ny * ny + nz * nz));
            nx *= inv;
            ny *= inv;
            nz *= inv;

            const key = clamp(0.5 + 0.5 * (-0.42 * nx - 0.65 * ny + 0.63 * nz));
            const fresnel = (1 - clamp(nz)) ** 2.1;
            const alpha = clamp(tItem.opacity + 0.42 * fresnel);
            const light = 0.48 + 0.68 * key;
            const rim = 55 * fresnel;
            const tr = Math.min(255, tItem.rgb[0] * light + rim);
            const tg = Math.min(255, tItem.rgb[1] * light + rim);
            const tb = Math.min(255, tItem.rgb[2] * light + rim);

            pr = pr * (1 - alpha) + tr * alpha;
            pg = pg * (1 - alpha) + tg * alpha;
            pb = pb * (1 - alpha) + tb * alpha;
          }

          rr += pr;
          gg += pg;
          bb += pb;
        }
      }

      const j = 4 * ((row / ss) * outW + col / ss);
      pixels[j] = Math.min(255, Math.round(rr / sampleCount));
      pixels[j + 1] = Math.min(255, Math.round(gg / sampleCount));
      pixels[j + 2] = Math.min(255, Math.round(bb / sampleCount));
      pixels[j + 3] = 255;
    }
  }
  return pixels;
}

function renderPlate(filename, entries, pose) {
  const items = projectEntries(entries, WIDTH * SS, HEIGHT * SS, pose);
  const rgba = shadeComposite(items, WIDTH * SS, HEIGHT * SS, SS);
  writePNG(filename, WIDTH, HEIGHT, rgba);
  console.log(`Rendered docs/review-plates/${filename} (${items.length} meshes, ${WIDTH}x${HEIGHT})`);
}

// Helper selectors
const partsBy = (pred) => atlas.parts.filter(pred);
const CEREBRAL_VENTRICLES = /third ventricle|fourth ventricle|lateral ventricle|interventricular foramen/i;

const ribsAndSternum = partsBy(
  (p) => p.system === 'skeletal' && /sternum|manubrium|xiphoid|\brib\b|costal cartilage/i.test(p.name),
);
const thoracicVertebrae = partsBy((p) => p.system === 'skeletal' && /thoracic vertebra/i.test(p.name));
const refittedLungs = partsBy((p) => p.id.startsWith('FIT:lung-'));
const heartCardiac = partsBy((p) => p.system === 'cardiac' && !CEREBRAL_VENTRICLES.test(p.name));
const coronaries = partsBy((p) => /coronary|cardiac vein/i.test(p.name));
const greatVessels = partsBy((p) =>
  /^(ascending aorta|arch of aorta|descending thoracic aorta|pulmonary trunk|superior vena cava|inferior vena cava|brachiocephalic artery|left brachiocephalic vein|right brachiocephalic vein)$/i.test(
    p.name,
  ) && p.bounds[1][1] >= 1.15,
);
const pulmonaryVessels = partsBy((p) => /pulmonary (arter|vein|trunk)/i.test(p.name));
const airways = partsBy(
  (p) =>
    !p.id.startsWith('FIT:') &&
    (/^(trachea|left main bronchus|right main bronchus)/i.test(p.name) ||
      (p.system === 'respiratory' && /bronch/i.test(p.name))),
);
const azygosSystem = partsBy((p) => /azygos/i.test(p.name));
const esophagus = partsBy((p) => /^(esophagus|oesophagus)$/i.test(p.name));
const diaphragm = partsBy((p) => /^diaphragm$/i.test(p.name));
const zaVagus = partsBy((p) => p.id.startsWith('ZA:vagus-'));
const zaSympathetic = partsBy((p) => p.id.startsWith('ZA:sympathetic-'));
const zaIntercostal = partsBy((p) => p.id.startsWith('ZA:intercostal-nerves-'));
const zaLymph = partsBy((p) => p.id.startsWith('ZA:lymph-'));

function lungLobeColor(id) {
  // Distinguish upper, middle/lingula, and lower lobes subtly
  if (id === 'FIT:lung-14' || id === 'FIT:lung-15' || id === 'FIT:lung-02' || id === 'FIT:lung-06') {
    return 0xe29c84; // Middle lobe / lingula
  }
  if (/^FIT:lung-(08|09|10|11|12|18|19|20|21|22)$/.test(id)) {
    return 0xc67c74; // Lower lobes
  }
  return 0xd9968c; // Upper lobes / hila
}

// ============================================================================
// Plate 1: thorax-anterior-layers.png
// Anterior thorax showing ribs/sternum, refitted HuBMAP lungs, heart,
// great vessels, and translucent Z-Anatomy parietal pleura (ZA:pleura).
// ============================================================================
{
  const entries = [
    ...thoracicVertebrae.map((p) => ({ id: p.id, color: 0xd9c8ae, opacity: 1 })),
    ...ribsAndSternum.map((p) => ({
      id: p.id,
      color: /costal cartilage/i.test(p.name) ? 0xb5c9cc : 0xe6d3b3,
      opacity: 1,
    })),
    ...diaphragm.map((p) => ({ id: p.id, color: 0xa86458, opacity: 1 })),
    ...refittedLungs.map((p) => ({ id: p.id, color: lungLobeColor(p.id), opacity: 1 })),
    ...heartCardiac
      .filter((p) => p.id !== 'FIT:interventricular-septum')
      .map((p) => ({ id: p.id, color: 0xb84b3e, opacity: 1 })),
    ...coronaries.map((p) => ({
      id: p.id,
      color: p.system === 'venous' ? 0x3b6796 : 0xc93428,
      opacity: 1,
    })),
    ...greatVessels.map((p) => ({
      id: p.id,
      color: p.system === 'venous' ? 0x456f9e : 0xc94132,
      opacity: 1,
    })),
    { id: 'FJ2541', color: 0xe3d1b8, opacity: 1 }, // Trachea
    // Translucent Z-Anatomy parietal pleura envelope
    { id: 'ZA:pleura', color: 0x4298bd, opacity: 0.30 },
  ];
  renderPlate('thorax-anterior-layers.png', entries, { yaw: 8, pitch: 5, roll: 0, fill: 0.90, lower: 1.13 });
}

// ============================================================================
// Plate 2: thorax-airways-lungs.png
// Semi-translucent refitted HuBMAP lung lobes over opaque bronchial tree
// and pulmonary vessels showing the 99.6% inside-lung / 93.2% named-segment fit.
// ============================================================================
{
  const entries = [
    ...airways.map((p) => ({
      id: p.id,
      color: /^(trachea|left main bronchus|right main bronchus)/i.test(p.name) ? 0xe5d3b5 : 0xd4a46a,
      opacity: 1,
    })),
    ...pulmonaryVessels.map((p) => ({
      id: p.id,
      color: p.system === 'venous' ? 0xc4483a : 0x3e6c9e, // Pulmonary veins oxygenated (red), arteries deoxygenated (blue)
      opacity: 1,
    })),
    // Translucent refitted HuBMAP lung lobes
    ...refittedLungs.map((p) => ({ id: p.id, color: lungLobeColor(p.id), opacity: 0.22 })),
  ];
  renderPlate('thorax-airways-lungs.png', entries, { yaw: -10, pitch: 6, roll: 0, fill: 0.89 });
}

// ============================================================================
// Plate 3: thorax-mediastinum-nerves.png
// Posterior/anterior mediastinum with trachea, esophagus, aorta, azygos,
// translucent heart, Z-Anatomy vagus nerves, sympathetic trunks, intercostal
// nerves, and mediastinal lymph nodes.
// ============================================================================
{
  const entries = [
    ...thoracicVertebrae.map((p) => ({ id: p.id, color: 0xdccbb0, opacity: 1 })),
    ...esophagus.map((p) => ({ id: p.id, color: 0xc98c72, opacity: 1 })),
    { id: 'FJ2541', color: 0xe3d1b8, opacity: 1 }, // Trachea
    { id: 'FJ2450', color: 0xe3d1b8, opacity: 1 }, // Left main bronchus
    { id: 'FJ2539', color: 0xe3d1b8, opacity: 1 }, // Right main bronchus
    ...greatVessels.map((p) => ({
      id: p.id,
      color: p.system === 'venous' ? 0x456f9e : 0xc94132,
      opacity: 1,
    })),
    ...azygosSystem.map((p) => ({ id: p.id, color: 0x3a5f8c, opacity: 1 })),
    // Z-Anatomy thoracic nerves (distinct warm yellow/gold/amber tones)
    ...zaVagus.map((p) => ({ id: p.id, color: 0xf0c22e, opacity: 1 })),
    ...zaSympathetic.map((p) => ({ id: p.id, color: 0xe09624, opacity: 1 })),
    ...zaIntercostal.map((p) => ({ id: p.id, color: 0xe8b848, opacity: 1 })),
    // Z-Anatomy mediastinal lymph nodes (distinct botanical green)
    ...zaLymph.map((p) => ({ id: p.id, color: 0x4fa36b, opacity: 1 })),
    // Heart kept translucent so posterior mediastinal nerves and nodes remain legible
    ...heartCardiac
      .filter((p) => p.id !== 'FIT:interventricular-septum')
      .map((p) => ({ id: p.id, color: 0xb85246, opacity: 0.22 })),
  ];
  renderPlate('thorax-mediastinum-nerves.png', entries, { yaw: 16, pitch: 5, roll: 0, fill: 0.90, lower: 1.15, upper: 1.48 });
}

// ============================================================================
// Plate 4: thorax-heart-septum.png
// Isolated male heart chambers, coronary arteries, and the registered HuBMAP
// interventricular septum (FIT:interventricular-septum).
// ============================================================================
{
  const heartRegion = regions.find((r) => r.id === 'heart');
  const outerWalls = new Set(['FJ2428', 'FJ2438', 'FJ2439']); // Ventricular & atrial outer walls
  const entries = [];

  for (const id of heartRegion.elements) {
    const p = atlas.parts.find((x) => x.id === id);
    if (!p || CEREBRAL_VENTRICLES.test(p.name)) continue;
    if (p.id === 'FIT:interventricular-septum') continue; // Added explicitly below
    if (outerWalls.has(p.id)) {
      entries.push({ id: p.id, color: 0xb85246, opacity: 0.22 });
    } else if (/cavity of left/i.test(p.name)) {
      entries.push({ id: p.id, color: 0xd46a5e, opacity: 0.30 });
    } else if (/cavity of right/i.test(p.name)) {
      entries.push({ id: p.id, color: 0x5c84ad, opacity: 0.30 });
    } else if (/valve|cusp|leaflet/i.test(p.name)) {
      entries.push({ id: p.id, color: 0xeae0c8, opacity: 1 });
    } else if (/pulmonary (trunk|arter)/i.test(p.name)) {
      entries.push({ id: p.id, color: 0x456f9e, opacity: 1 });
    } else if (/pulmonary vein/i.test(p.name)) {
      entries.push({ id: p.id, color: 0xc93e32, opacity: 1 });
    } else if (p.system === 'arterial') {
      entries.push({ id: p.id, color: 0xd13226, opacity: 1 });
    } else if (p.system === 'venous') {
      entries.push({ id: p.id, color: 0x3b6b9c, opacity: 1 });
    } else {
      entries.push({ id: p.id, color: 0xc25b48, opacity: 1 });
    }
  }
  // Highlight the registered HuBMAP interventricular septum in high-contrast gold-amber
  entries.push({ id: 'FIT:interventricular-septum', color: 0xe69f2e, opacity: 1 });

  renderPlate('thorax-heart-septum.png', entries, { yaw: 18, pitch: 10, roll: -4, fill: 0.88, lower: 1.24 });
}


// Keep the inferred envelope translucent so a reviewer can compare it to its inputs.
renderPlate('thorax-pericardium.png', [
  ...heartCardiac.filter(p => p.id !== 'FIT:fibrous-pericardium').map(p=>({id:p.id,color:0xaf4942,opacity:1})),
  {id:'FIT:fibrous-pericardium',color:0x269f9b,opacity:0.38},
], {yaw:-24,pitch:9,roll:0,fill:0.85});

if (process.argv.includes('--reconstructions')) {
  atlas = assembleMaleThoraxNerves(assembleMaleCns(assembleThorax(atlas)));
  const refs = (keys,color,opacity=.45) => keys.map(id=>({id:'FJ'+id,color,opacity}));
  renderPlate('reconstructed-lymphatics.png',[
    ...refs([1931,1932],0xbc4a3d), ...refs([3416,3485,3486,3482],0x386c9e),
    ...refs([2563],0xc3a579,.28), ...refs([3157,3169],0xb69b7d,.26),
    {id:'FIT:thoracic-duct',color:0x007360,opacity:1},
    {id:'FIT:cisterna-chyli',color:0x007360,opacity:1},
  ],{yaw:155,pitch:0,fill:.95,lower:1.10,upper:1.48});
  renderPlate('reconstructed-ligament.png',[
    ...refs([3411],0xc04d45,.6),...refs([2924],0x5076a5,.65),
    {id:'FIT:ligamentum-arteriosum',color:0x007360,opacity:1},
  ],{yaw:78,pitch:-6,fill:.94,lower:1.34,upper:1.4});
}

// Optional diagrams are reviewed separately from the anatomy plates.
if (process.argv.includes('--diagrams')) {
  atlas = withGuides(atlas);
  for(const g of guides) {
    const entries=g.elements.map(id=>{
      const part=atlas.parts.find(p=>p.id===id);
      const color=isGuide(id)?0x853db6:({venous:0x436c9d,arterial:0xca6456,cardiac:0xb95242,muscular:0xad6055})[part.system]??0xc9b89c;
      return {id,color,opacity:isGuide(id)?1:0.45};
    });
    renderPlate(g.id+'.png',entries,{yaw:g.view==='back'?180:g.view==='front'?0:23,fill:0.88});
  }
}

// Separate female fit reference, outside the male sign-off scope.
chunkCache.clear();
atlas = prepareAtlas(JSON.parse(readFileSync(new URL('atlas-female.json',modelsDir),'utf8')));
const chest = getRegions(atlas).find(r=>r.id==='thorax');
renderPlate('female-diaphragm.png', chest.elements.map(id=>{
  const part=atlas.parts.find(p=>p.id===id);
  const vein=id.startsWith('FIT:brachiocephalic') || id==='HRAF0714';
  const dome=id==='FIT:diaphragm';
  return {id,color:dome?0x108c81:vein?0x24559c:part.system==='respiratory'?0xd28a84:
    part.system==='skeletal'?0xd4bf9c:part.system==='venous'?0x658fb7:0xb55548,
    opacity:dome||vein?1:part.system==='respiratory'?0.62:0.32};
}),{yaw:10,pitch:0,fill:0.88});

// Optional joint registration review uses the same orthographic renderer.
if (process.argv.includes('--knees')) {
  const { assembleMaleJoints } = await import('../app/male-joints.ts');
  chunkCache.clear();
  atlas = assembleMaleJoints(JSON.parse(readFileSync(new URL('atlas.json', modelsDir), 'utf8')));
  for (const [side, bones] of [['r', [3365, 3387, 3366]], ['l', [3259, 3282, 3260]]]) {
    const palette = {acl: 0x197179, pcl: 0xba5935, lcl: 0xe3ae56, 'deep-mcl': 0x80649b,
      'superficial-mcl': 0x9d83bb, 'medial-meniscus': 0x5d849f, 'lateral-meniscus': 0x5d849f};
    const knee = Object.entries(palette).map(([key, color]) =>
      ({id: 'ZA:knee-' + key + '-' + side, color, opacity: 1}));
    renderPlate('knee-' + side + '.png', [
      ...bones.map((id, i) => ({id: 'FJ' + id, color: 0xe6d6bb, opacity: i ? 1 : .24})),
      ...knee,
    ], {yaw: side === 'l' ? 14 : -14, pitch: 24, lower: .387, upper: .508, fill: .87});
  }
}
