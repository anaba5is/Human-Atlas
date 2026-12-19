// Rebuild the static, transparent illustrations from the same CC BY meshes as
// the viewer. Run with node scripts/render-plates.mjs [plate-name ...].
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { getRegions, prepareAtlas } from '../app/discovery.ts';
import { fitFemaleChunk } from '../app/female-fit.ts';
import { assembleMaleJoints } from '../app/male-joints.ts';
import { assembleMaleCns } from '../app/male-cns.ts';
import { assembleMaleThoraxNerves } from '../app/male-thorax-nerves.ts';

const folder = new URL('../public/plates/', import.meta.url);
const models = new URL('../public/models/', import.meta.url);
const selected = process.argv.slice(2);
mkdirSync(folder, { recursive: true });

// PNG with unassociated alpha. Average the covered subpixels only, to avoid
// introducing white or dark fringes on a contrasting background.
function writePNG(name, w, h, rgba) {
  const u32 = (number) => {
    const bytes = Buffer.alloc(4);
    bytes.writeUInt32BE(number);
    return bytes;
  };
  const chunk = (type, data) => {
    const payload = Buffer.concat([Buffer.from(type), data]);
    return Buffer.concat([u32(data.length), payload, u32(crc32(payload))]);
  };
  const rows = Buffer.alloc(h * (4 * w + 1));
  for (let y = 0; y < h; y++) rgba.copy(rows, y * (4 * w + 1) + 1, y * w * 4, (y + 1) * w * 4);
  const header = Buffer.concat([u32(w), u32(h), Buffer.from([8, 6, 0, 0, 0])]);
  writeFileSync(
    new URL(name + '.png', folder),
    Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk('IHDR', header),
      chunk('IDAT', deflateSync(rows, { level: 9 })),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  );
}

const palette = {
  skeletal: 0xe4c598,
  borrowed: 0xe4c598,
  connective: 0xcbb797,
  nervous: 0xe0aaa1,
  brain: 0xe0aaa1,
  sensory: 0xdddcd7,
  cardiac: 0xc25b48,
  arterial: 0xc74535,
  venous: 0x4b7198,
  respiratory: 0xd98b7e,
  digestive: 0xd78b6e,
  reproductive: 0xcd7f7c,
  muscular: 0xbc685c,
  urinary: 0xb35643,
};
function pigment(part, cover) {
  const n = Number(part.id.replace('HRAF', ''));
  const label = part.name.toLowerCase();
  if (n === 26) return 0xeee6da;
  if (n === 28) return 0x152329;
  if (n === 39) return 0x386462;
  if (n === 67) return 0xe2b970;
  if (n === 391 || n === 393) return 0xd5826a;
  if (n === 905 || n === 906) return 0xa35b47;
  if (n === 904 || n === 908) return 0xbc8764;
  if (n === 910) return 0x85a4a5;
  if (/^FJ(1730|1731|1738|1752|1767|1814)$/.test(part.id)) return 0x568da9;
  if (part.id === 'FJ1506') return 0xca7152;
  if (part.id === 'FJ1500') return 0xb45845;
  if (part.id === 'FJ1508') return 0x9d4236;
  if (part.id === 'FJ1507') return 0xc98866;
  if (part.id.startsWith('BP43:') || part.id.startsWith('ZA:nerve-')) return 0xc88a1a;
  // Small explorer thumbnails retain their original system palette.
  if (cover) {
    if (part.id === 'FJ1471') return 0x6f9b98;
    if (part.id === 'FJ3131') return 0xb45743;
    if (part.id === 'FJ1434') return 0xd58e5b;
    if (part.id === 'FJ1419') return 0xc77255;
    if (part.id === 'FJ1420') return 0xa9463e;
    if (part.id === 'FJ1433') return 0xb84f41;
    if (part.id === 'FJ2808') return 0x8ea8a6;
    if (part.id === 'FJ2769') return 0x617f85;
    if (part.id === 'FJ2770') return 0xc57869;
    if (part.id === 'FJ3139') return 0xa26464;
    if (/seminal vesicle/.test(label)) return 0x9b7454;
    if (/deferent duct|urethra/.test(label)) return 0xd3ad65;
    if (/intervertebral disk/.test(label)) return 0x849e9f;
    if (/bronchial tree/.test(label)) return 0xb47852;
    if (/^FJ(1439|1410|1409|1440)$/.test(part.id)) return 0xbc685c;
    if (/adrenal gland/.test(label)) return 0xd9a85e;
    if (part.id === 'FIT:thyroid-male') return 0xc76961;
    if (part.id === 'FJ2789') return 0xd9b98c;
    if (part.id === 'FIT:lung-14' || part.id === 'FIT:lung-15') return 0xdc917c;
    if (part.id === 'FIT:lung-02' || part.id === 'FIT:lung-06') return 0xdc917c;
    if (/^FIT:lung-(08|09|10|11|12|18|19|20|21|22)$/.test(part.id)) return 0xc07871;
    if (part.id.startsWith('ZA:vagus-') || part.id.startsWith('ZA:intercostal-nerves-'))
      return 0xd8a83e;
    if (part.id.startsWith('FIT:visceral-pleura-')) return 0xc88a86;
    if (part.id === 'FIT:fibrous-pericardium') return 0xdcc5a4;
    if (part.id === 'FIT:interventricular-septum') return 0xb94d3f;
    if (part.id === 'ZA:abd-linea-alba') return 0xe3d6c0;
    if (part.id.startsWith('ZA:abd-inguinal-ligament-')) return 0xdcc59e;
    if (part.id.startsWith('ZA:abd-internal-oblique-')) return 0xae594e;
    if (part.id.startsWith('ZA:abd-transversus-abdominis-')) return 0xa04d43;
    if (part.id.startsWith('ZA:abd-pyramidalis-')) return 0xc77568;
    if (part.id.startsWith('ZA:knee-acl-')) return 0x3b8f8c;
    if (part.id.startsWith('ZA:knee-pcl-')) return 0xb45743;
    if (part.id.startsWith('ZA:knee-lcl-')) return 0xd4a448;
    if (part.id.startsWith('ZA:knee-superficial-mcl-') || part.id.startsWith('ZA:knee-deep-mcl-'))
      return 0x8d6396;
    if (part.id.startsWith('ZA:knee-medial-meniscus-') || part.id.startsWith('ZA:knee-lateral-meniscus-'))
      return 0x5c85a6;
  }
  if (n === 406 || n === 407) return 0xb16d68;
  if (n >= 408 && n <= 415) return 0xc44c4b;
  if (n >= 423 && n <= 426) return 0xe6bb89;
  if (n === 428 || n === 429) return 0xe3a293;
  if (n === 432 || n === 433) return 0xf2ce9e;
  if (n >= 435 && n <= 441) return 0xc8675a;
  if (n === 556) return 0xc56049;
  if (n === 557) return 0xce7656;
  if (n >= 558 && n <= 567) return 0xe59668;
  if (n >= 568 && n <= 577) return 0xaa3e32;
  if (n >= 578 && n <= 592) return 0xf2cea0;
  if (n === 759 || n === 760) return 0xdc917c;
  if ((n >= 746 && n <= 750) || (n >= 753 && n <= 757)) return 0xc07871;
  if (n === 616 || n === 618) return 0xa7534a;
  if (/trachea|cartilage|bronchus|bronchial tree/.test(label)) return 0xe5ceb5;
  if (/pancreas/.test(label)) return 0xe4b46a;
  if ((n >= 467 && n <= 492) || /hepatovenous segment|lobe of liver/.test(label)) return 0x974435;
  if (/gallbladder/.test(label)) return 0x6c8c66;
  if (/cerebell/.test(label)) return 0xc67870;
  if (/spleen/.test(label)) return 0x9b515c;
  if (/bladder/.test(label)) return 0xd49963;
  if (/colon|cecum|rectum/.test(label)) return 0xbf7061;
  return palette[part.system] ?? 0xd8a192;
}

const clamp = (x) => Math.max(0, Math.min(1, x));
const radians = (degrees) => (degrees * Math.PI) / 180;
function basis(yaw, pitch, roll) {
  const [a, b, c] = [yaw, pitch, roll].map(radians);
  const ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    cc = Math.cos(c),
    sc = Math.sin(c);
  return (x, y, z) => {
    const horizontal = x * ca - z * sa,
      front = x * sa + z * ca;
    const vertical = y * cb - front * sb;
    return [horizontal * cc - vertical * sc, -vertical * cc - horizontal * sc, y * sb + front * cb];
  };
}

function project(
  atlas,
  files,
  ids,
  width,
  height,
  { yaw = 0, pitch = 0, roll = 0, fill = 0.9, kidney = false, lower = -Infinity, upper = Infinity },
  cover,
) {
  const rotate = basis(yaw, pitch, roll);
  const visible = new Set(ids);
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity,
    z0 = Infinity,
    z1 = -Infinity;
  const items = atlas.parts
    .filter((p) => visible.has(p.id))
    .map((p) => {
      if (!files[p.chunk]) {
        const buffer = readFileSync(new URL(atlas.chunks[p.chunk].url.split('/').pop(), models));
        fitFemaleChunk(atlas, p.chunk, buffer.buffer, buffer.byteOffset);
        files[p.chunk] = buffer;
      }
      const file = files[p.chunk];
      const positions = new Float32Array(file.buffer, file.byteOffset + p.positions, p.vertexCount * 3);
      const normals = new Int16Array(file.buffer, file.byteOffset + p.normals, p.vertexCount * 3);
      const indices = new Uint32Array(file.buffer, file.byteOffset + p.indices, p.indexCount);
      const v = new Float32Array(p.vertexCount * 6);
      // Trim long shafts and vessels to the dissection window. Coordinates
      // are in the same world-space meters as the original model.
      const clip = lower > -Infinity || upper < Infinity ? new Float32Array(p.vertexCount) : null;
      for (let i = 0; i < p.vertexCount; i++) {
        const j = i * 3;
        const [x, y, z] = rotate(positions[j], positions[j + 1], positions[j + 2]);
        const [nx, ny, nz] = rotate(normals[j], normals[j + 1], normals[j + 2]);
        v.set([x, y, z, nx / 32767, ny / 32767, nz / 32767], i * 6);
        if (clip && (clip[i] = Math.min(positions[j + 1] - lower, upper - positions[j + 1])) < 0) continue;
        x0 = Math.min(x, x0);
        x1 = Math.max(x, x1);
        y0 = Math.min(y, y0);
        y1 = Math.max(y, y1);
        z0 = Math.min(z, z0);
        z1 = Math.max(z, z1);
      }
      const color = pigment(p, cover);
      return {
        v,
        indices,
        clip,
        n: Number(p.id.slice(4)),
        rgb: [color >> 16, (color >> 8) & 255, color & 255],
      };
    });
  if (!items.length) throw new Error('Empty plate');
  const scale = fill * Math.min(width / (x1 - x0), height / (y1 - y0));
  const center = (z0 + z1) / 2;
  // A coronal-oblique cut through the parenchyma, oriented to the long
  // axis of the right kidney. The collecting tree is retained in relief.
  const [nx, ny, nz] = rotate(-0.57, 0.388, 0.724);
  const [cx, cy, cz] = rotate(-0.066, 1.04, -0.105);
  const plane = {
    nx,
    ny,
    nz,
    x: (cx - (x0 + x1) / 2) * scale + width / 2,
    y: (cy - (y0 + y1) / 2) * scale + height / 2,
    z: (cz - center - 0.012 / nz) * scale,
  };
  for (const item of items) {
    const { v, n } = item;
    for (let i = 0; i < v.length; i += 6) {
      v[i] = (v[i] - (x0 + x1) / 2) * scale + width / 2;
      v[i + 1] = (v[i + 1] - (y0 + y1) / 2) * scale + height / 2;
      v[i + 2] = (v[i + 2] - center) * scale;
    }
    if (kidney && (n === 556 || n === 557 || (n >= 568 && n <= 577))) {
      item.plane = plane;
    }
  }
  if (kidney)
    for (const piece of items.filter((p) => p.n >= 568 && p.n <= 577)) {
      // The ten papillae and corresponding pyramids share the same letter
      // sequence. Use each papilla center to orient faint medullary hatching.
      const tip = items.find((p) => p.n === piece.n - 10).v;
      const average = (axis) => {
        let sum = 0;
        for (let i = axis; i < tip.length; i += 6) sum += tip[i];
        return (6 * sum) / tip.length;
      };
      piece.tip = [average(0), average(1)];
    }
  return items;
}

const cutDepth = (p, x, y) => p.z - ((x - p.x) * p.nx + (y - p.y) * p.ny) / p.nz;

function raster(items, w, h) {
  const z = new Float32Array(w * h).fill(-Infinity);
  const normals = new Float32Array(w * h * 3);
  const material = new Uint16Array(w * h);
  const parity = new Uint8Array(w * h);
  for (const [id, { v, indices, plane, clip }] of items.entries()) {
    const cut = plane !== undefined;
    if (cut) parity.fill(0);
    for (let k = 0; k < indices.length; k += 3) {
      const a = indices[k] * 6,
        b = indices[k + 1] * 6,
        c = indices[k + 2] * 6;
      const ax = v[a],
        ay = v[a + 1],
        bx = v[b],
        by = v[b + 1],
        cx = v[c],
        cy = v[c + 1];
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
        x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
        y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy)));
      const det = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(det) < 1e-7) continue;
      const ux = (cy - ay) / det,
        uy = (ax - cx) / det,
        vx = (ay - by) / det,
        vy = (bx - ax) / det;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const beta = (x - ax) * ux + (y - ay) * uy,
            gamma = (x - ax) * vx + (y - ay) * vy;
          const alpha = 1 - beta - gamma;
          if (beta < 0 || gamma < 0 || alpha < 0) continue;
          if (clip && alpha * clip[a / 6] + beta * clip[b / 6] + gamma * clip[c / 6] < 0) continue;
          const i = y * w + x;
          const depth = alpha * v[a + 2] + beta * v[b + 2] + gamma * v[c + 2];
          if (cut && depth > cutDepth(plane, x, y)) {
            parity[i] ^= 1;
            continue;
          }
          if (depth <= z[i]) continue;
          z[i] = depth;
          material[i] = id;
          for (let q = 0; q < 3; q++)
            normals[i * 3 + q] = alpha * v[a + 3 + q] + beta * v[b + 3 + q] + gamma * v[c + 3 + q];
        }
    }
    // For each closed volume, an odd number of intersections ahead of
    // the plane means that the plane cuts through tissue at this pixel.
    if (cut)
      for (let i = 0; i < parity.length; i++)
        if (parity[i]) {
          const depth = cutDepth(plane, i % w, Math.floor(i / w));
          if (depth < z[i] - 0.001) continue;
          z[i] = depth;
          material[i] = id;
          normals[i * 3] = plane.nx;
          normals[i * 3 + 1] = plane.ny;
          normals[i * 3 + 2] = plane.nz;
        }
  }
  return { z, normals, material };
}

// A spiral of depth samples estimates the ambient light occluded by folds,
// adjacent organs and vessels. Store offsets once per size, in screen units.
function kernel(w, h) {
  const radius = Math.min(w, h) * 0.08;
  return Array.from({ length: 60 }, (_, i) => {
    const t = i * 2.399963,
      d = 2 + radius * ((i + 0.5) / 60) ** 1.65;
    const dx = Math.round(Math.cos(t) * d),
      dy = Math.round(Math.sin(t) * d);
    return { dx, dy, offset: dy * w + dx, r2: dx * dx + dy * dy };
  });
}

// A fine, repeatable print grain and gentle pigment washes break up large
// featureless surfaces. These effects are for the thumbnail illustrations only.
function grain(x, y) {
  let seed = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801);
  seed = Math.imul(seed ^ (seed >>> 16), 2246822519);
  return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296 - 0.5;
}

function wash(x, y) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const u = x - ix,
    v = y - iy,
    tx = u * u * (3 - 2 * u),
    ty = v * v * (3 - 2 * v);
  return (
    (1 - ty) * ((1 - tx) * grain(ix, iy) + tx * grain(ix + 1, iy)) +
    ty * ((1 - tx) * grain(ix, iy + 1) + tx * grain(ix + 1, iy + 1))
  );
}

function shade(items, w, h, samples) {
  const { z, normals, material } = raster(items, w, h);
  const pixels = Buffer.alloc((4 * w * h) / (samples * samples));
  const taps = kernel(w, h);
  const radius2 = (Math.min(w, h) * 0.095) ** 2;
  for (let row = 0; row < h; row += samples)
    for (let col = 0; col < w; col += samples) {
      let r = 0,
        g = 0,
        b = 0,
        count = 0;
      for (let y = row; y < row + samples; y++)
        for (let x = col; x < col + samples; x++) {
          const i = y * w + x,
            d = z[i];
          if (d === -Infinity) continue;
          const item = items[material[i]];
          let nx = normals[i * 3],
            ny = normals[i * 3 + 1],
            nz = normals[i * 3 + 2];
          const inv = (nz < 0 ? -1 : 1) / Math.max(0.00001, Math.sqrt(nx * nx + ny * ny + nz * nz));
          nx *= inv;
          ny *= inv;
          nz *= inv;
          let occlusion = 0,
            shadow = 0;
          for (const { offset, dx, dy, r2 } of taps) {
            if (x + dx < 0 || x + dx >= w || y + dy < 0 || y + dy >= h) continue;
            const dz = z[i + offset] - d;
            const dot = dx * nx + dy * ny + dz * nz;
            if (dot <= 0 || dz === -Infinity) continue;
            const dist2 = r2 + dz * dz;
            occlusion += Math.max(0, dot / Math.sqrt(dist2) - 0.06) / (1 + dist2 / radius2);
            if (dx < 0 && dy < 0 && dz > 0) shadow += clamp(dz / Math.sqrt(r2) - 0.65);
          }
          const occluded = clamp((occlusion * 2.2) / taps.length);
          const key = clamp(0.46 + 0.54 * (-0.44 * nx - 0.67 * ny + 0.6 * nz));
          const edge = clamp(0.82 * nx - 0.48 * ny + 0.1 * nz) ** 3;
          const softbox = clamp(-0.24 * nx - 0.37 * ny + 0.896 * nz) ** 24;
          const light =
            (0.28 + 0.84 * key + 0.23 * edge) * (1 - 0.8 * occluded) * (1 - 0.16 * clamp(shadow / 8));
          const sheen = (35 * softbox + 37 * edge + 19 * (1 - nz) ** 3) * (1 - occluded);
          const u = x / samples,
            v = y / samples;
          let pigmentWash = 0;
          if (w > 1000) {
            pigmentWash = 8 * grain(col, row) + 8 * wash(u / 5, v / 5) + 10 * wash(u / 19, v / 19);
            if (item.tip) {
              const dx = u - item.tip[0] / samples,
                dy = v - item.tip[1] / samples;
              const angle = Math.atan2(dy, dx);
              pigmentWash += 8 * Math.sin(102 * angle) + 6 * Math.cos(179 * angle) + 9;
            }
          }
          const { rgb } = item;
          r += rgb[0] * light + sheen + 7 + pigmentWash;
          g += rgb[1] * light + sheen + 2 + pigmentWash * 0.83;
          b += rgb[2] * light + sheen + 6 * (1 - key) + pigmentWash * 0.76;
          count++;
        }
      if (!count) continue;
      const j = 4 * ((row * w) / samples / samples + col / samples);
      pixels[j] = Math.min(255, Math.round(r / count));
      pixels[j + 1] = Math.min(255, Math.round(g / count));
      pixels[j + 2] = Math.min(255, Math.round(b / count));
      pixels[j + 3] = Math.round((255 * count) / (samples * samples));
    }
  return pixels;
}

const framing = {
  'cranial-nerve-trunks': { yaw: 14, pitch: -18, roll: 3 },
  'facial-sensation': { yaw: -33, pitch: 8 },
  'cervical-nerves': { yaw: 17, pitch: 1 },
  'hand-nerves': { yaw: 12, pitch: 10, roll: -30, upper: 1.02 },
  'right-shoulder-nerves': { yaw: -22, pitch: 9 },
  'right-hand-nerves': { yaw: -12, pitch: 10, roll: 30, upper: 1.02 },
  back: { yaw: 180, pitch: 0 },
  thorax: { yaw: 11, pitch: 3 },
  neck: { yaw: 12, pitch: 0 },
  stomach: { yaw: 14, pitch: 7 },
  lungs: { yaw: 11, pitch: 3 },
  heart: { yaw: -18, pitch: 9, roll: -9 },
  brain: { yaw: 66, pitch: 22, roll: 3 },
  abdomen: { yaw: 13, pitch: 11 },
  pelvis: { yaw: -8, pitch: 17 },
  'upper-limb': { yaw: 22, pitch: 28, roll: -28 },
  'lower-limb': { yaw: 62, pitch: 41, roll: 43 },
};

import { applied } from '../app/lessons/applied.ts';
for (const sex of ['female', 'male']) {
  const raw = JSON.parse(readFileSync(new URL(sex === 'female' ? 'atlas-female.json' : 'atlas.json', models)));
  const atlas = prepareAtlas(sex === 'male' ? assembleMaleThoraxNerves(assembleMaleCns(assembleMaleJoints(raw))) : raw);
  const files = [];
  const regions = getRegions(atlas);
  const render = (name, ids, pose, cover = false) => {
    if (selected.length && !selected.includes(name)) return;
    const [w, h, ss] = cover ? [640, 460, 3] : [180, 180, 4];
    const items = project(atlas, files, ids, w * ss, h * ss, pose, cover);
    writePNG(name, w, h, shade(items, w * ss, h * ss, ss));
    console.log(name, items.length, 'meshes');
  };
  if (sex === 'male') for (const lab of applied) {
    render(lab.id, lab.steps[0].only, {yaw: 26, pitch: 12, roll: 0, fill: .85},true);
  }
  if (sex === 'female') {
    const pick = (predicate) =>
      atlas.parts.filter((p) => p.id.startsWith('HRAF') && predicate(+p.id.slice(4))).map((p) => p.id);
    render(
      'lung-roots',
      pick((n) => (n >= 739 && n <= 765) || (n >= 773 && n <= 808)),
      { yaw: -16, pitch: 10, roll: 0, fill: 0.86 },
      true,
    );
    render(
      'renal-drainage',
      pick((n) => n >= 556 && n <= 592),
      { yaw: -31, pitch: 24, roll: 15, fill: 0.86, kidney: true, lower: 0.987 },
      true,
    );
    render(
      'pelvic-relations',
      pick((n) => (n >= 408 && n <= 415) || [425, 426, 432, 433, 435, 436, 437, 438, 441].includes(n)),
      { yaw: -176, pitch: 28, roll: 0, fill: 0.86 },
      true,
    );
    render(
      'orbital-motility',
      pick((n) => [26, 28, 39, 67, 388, 389, 390, 391, 392, 393].includes(n)),
      { yaw: 41, pitch: 17, roll: 13, fill: 0.84 },
      true,
    );
    render(
      'knee-stability',
      pick((n) => [904, 905, 906, 908].includes(n) || (n >= 910 && n <= 928)),
      { yaw: 157, pitch: 0, roll: 9, fill: 0.84, lower: 0.349, upper: 0.492 },
      true,
    );
    render(
      'mesenteric-supply',
      pick((n) =>
        [
          514, 517, 518, 519, 520, 521, 522, 523, 525, 526, 673, 674, 675, 676, 678, 679, 680, 681, 682, 683,
          684,
        ].includes(n),
      ),
      { yaw: 169, pitch: 11, roll: -5, fill: 0.86 },
      true,
    );
    render(
      'coronary-circulation',
      pick((n) =>
        [
          615, 616, 617, 618, 619, 730, 729, 727, 720, 717, 719, 718, 721, 722, 723, 724, 725, 706, 707, 708,
          713,
        ].includes(n),
      ),
      { yaw: 24, pitch: 12, roll: -6, fill: 0.86 },
      true,
    );
  } else {
    const bp = (...ids) => ids.map((id) => 'FJ' + id);
    const serial = (start, end) =>
      atlas.parts
        .filter((p) => /^FJ\d+$/.test(p.id) && +p.id.slice(2) >= start && +p.id.slice(2) <= end)
        .map((p) => p.id);
    const cardiac = regions.find((r) => r.id === 'heart').elements;
    render(
      'thoracic-map',
      [
        ...bp(3131, 3178, 3153, 3290, 3330, 3331, 3332, 3334, 3336, 3338, 3340, 3342, 3344, 3346, 3347, 3348),
        ...cardiac,
        ...serial(3154, 3177).filter((id) => atlas.parts.find((p) => p.id === id).name.includes('thoracic')),
      ],
      { yaw: 29, pitch: 8, roll: -4, fill: 0.87 },
      true,
    );
    render('bronchial-tree', serial(2441, 2541), { yaw: -14, pitch: 8, roll: -4, fill: 0.86 }, true);
    render(
      'spinal-column',
      [...serial(3154, 3177), ...serial(3203, 3224), ...bp(3393)],
      { yaw: -64, pitch: 16, roll: -32, fill: 0.89 },
      true,
    );
    render(
      'wrist-hand',
      bp(3349, 3391, 3361, 3367, 3374, 3382, 3383, 3388, 3389, 3390, 3350, 3352, 3354, 3356, 3358, 1471),
      { yaw: -16, pitch: 21, roll: 23, upper: 0.943, fill: 0.86 },
      true,
    );
    render(
      'hip-thigh',
      bp(3152, 3365, 1418, 1419, 1420, 1428, 1433, 1434, 1441, 1442, 1443, 1401, 1402, 1403),
      { yaw: -54, pitch: 18, roll: -29, lower: 0.484, fill: 0.88 },
      true,
    );
    render(
      'larynx-neck',
      bp(2769, 2770, 2772, 2775, 2792, 2808, 2781, 2782, 2783, 2799, 2800, 2801, 2789, 2790),
      { yaw: 32, pitch: 22, roll: 5, fill: 0.83 },
      true,
    );
    render(
      'male-pelvic-organs',
      bp(3149, 3139, 3137, 3143, 3148, 2571, 3135, 3140),
      { yaw: 58, pitch: 15, roll: 3, lower: 0.82, fill: 0.86 },
      true,
    );
    render('cardiac-flow', cardiac, { yaw: 15, pitch: 14, roll: -6, lower: 1.244, fill: 0.85 }, true);
    render(
      'csf-pathways',
      bp(1730, 1731, 1738, 1752, 1767, 1814, 1770, 1775, 1769, 1781),
      { yaw: -61, pitch: 16, roll: -7, fill: 0.86 },
      true,
    );
    render(
      'rotator-cuff',
      bp(3362, 3368, 3384, 1506, 1500, 1508, 1504, 1507),
      { yaw: -159, pitch: 8, roll: 4, fill: 0.86, lower: 1.252 },
      true,
    );
    render(
      'pancreatic-relations',
      bp(1895, 2573, 2561, 3641, 3647, 1853, 3421, 3640, 3078),
      { yaw: 165, pitch: 8, roll: 3, fill: 0.85, lower: 1.067 },
      true,
    );
    render(
      'posterior-mediastinum',
      bp(3174, 3175, 3154, 3155, 3156, 3131, 2563, 3427, 3441, 3659, 3645, 3416, 3434, 1981),
      { yaw: 28, pitch: 10, roll: -4, fill: 0.86 },
      true,
    );
    render(
      'cerebral-arteries',
      [
        'FJ1725',
        'FJ1725M',
        'FJ1672',
        'FJ1723',
        'FJ1723M',
        'FJ1714',
        'FJ1714M',
        'FJ1682',
        'FJ1682M',
        'FJ1654',
        'FJ1654M',
        'FJ1655',
        'FJ1692',
        'FJ1692M',
        'FJ1660',
        'FJ1660M',
        'FJ1713',
        'FJ1713M',
      ],
      { yaw: 24, pitch: 22, roll: 0, fill: 0.86 },
      true,
    );
    render(
      'forearm-elbow',
      bp(3368, 3349, 3391, 1478, 1512, 1486, 1487, 1474, 1516, 1496, 2271, 2294, 2310),
      { yaw: -22, pitch: 10, roll: -18, lower: 0.9, upper: 1.32, fill: 0.86 },
      true,
    );
    render(
      'leg-ankle-foot',
      bp(3387, 3366, 3385, 3360, 1439, 1410, 1409, 1394, 1397, 1437, 2170, 2130, 2172),
      { yaw: -38, pitch: 10, roll: -12, fill: 0.87 },
      true,
    );
    render(
      'retroperitoneum-aorta',
      bp(1932, 3421, 1928, 3442, 3659, 2038, 2046, 3477, 3577, 3145, 3147, 3129, 3130),
      { yaw: 14, pitch: 10, roll: 0, fill: 0.86 },
      true,
    );
    render(
      'thyroid-neck',
      [
        'FIT:thyroid-male',
        ...bp(2541, 2808, 2769, 2789, 2772, 2209, 2210, 3483, 3564, 3485, 3585),
      ],
      { yaw: 14, pitch: 8, roll: 0, lower: 1.41, upper: 1.63, fill: 0.86 },
      true,
    );
    render(
      'male-orbital-motility',
      [1294, 1295, 1304, 1308, 1322, 1323, 1329, 1331].map(id => 'FJ' + id),
      { yaw: 48, pitch: 18, roll: 8, fill: 0.86 },
      true,
    );
    render(
      'male-coronary-circulation',
      atlas.parts.filter(p => /^FJ26[3-9]\d$|^FJ27[0-3]\d$/.test(p.id) && /coronary|cardiac|interventricular/i.test(p.name)).map(p => p.id),
      { yaw: 15, pitch: 12, roll: 0, fill: 0.86 },
      true,
    );
    render(
      'male-knee-stability',
      [
        ...bp(3365, 3387, 3366),
        'ZA:knee-acl-r',
        'ZA:knee-pcl-r',
        'ZA:knee-lcl-r',
        'ZA:knee-superficial-mcl-r',
        'ZA:knee-deep-mcl-r',
        'ZA:knee-medial-meniscus-r',
        'ZA:knee-lateral-meniscus-r',
      ],
      { yaw: -24, pitch: 8, roll: 0, lower: 0.36, upper: 0.54, fill: 0.86 },
      true,
    );
    render(
      'male-lung-lobes',
      [
        'FIT:lung-02',
        'FIT:lung-03',
        'FIT:lung-04',
        'FIT:lung-05',
        'FIT:lung-06',
        'FIT:lung-08',
        'FIT:lung-09',
        'FIT:lung-10',
        'FIT:lung-11',
        'FIT:lung-12',
        'FIT:lung-14',
        'FIT:lung-15',
        'FIT:lung-18',
        'FIT:lung-19',
        'FIT:lung-20',
        'FIT:lung-21',
        'FIT:lung-22',
        'FIT:lung-23',
        'FIT:lung-24',
        'FIT:lung-25',
        ...bp(2541, 2539, 2450),
      ],
      { yaw: -14, pitch: 10, roll: 0, fill: 0.86 },
      true,
    );
    render(
      'brachial-plexus-nerves',
      [
        'ZA:nerve-brachial-plexus-r',
        'ZA:nerve-axillary-r',
        'ZA:nerve-musculocutaneous-r',
        'ZA:nerve-radial-r',
        'ZA:nerve-median-r',
        'ZA:nerve-ulnar-r',
        'ZA:nerve-long-thoracic-r',
        'ZA:nerve-suprascapular-r',
        ...bp(3362, 3384, 3368, 3349, 3391),
      ],
      { yaw: -18, pitch: 8, roll: 0, fill: 0.87 },
      true,
    );
    render(
      'lower-limb-nerves',
      [
        'ZA:nerve-sciatic-r',
        'ZA:nerve-femoral-r',
        'ZA:nerve-obturator-r',
        'ZA:nerve-tibial-r',
        'ZA:nerve-common-fibular-r',
        'ZA:nerve-deep-fibular-r',
        'ZA:nerve-superficial-fibular-r',
        ...bp(3152, 3393, 3365, 3387, 3366),
      ],
      { yaw: -22, pitch: 8, roll: 0, fill: 0.87 },
      true,
    );
    render(
      'inguinal-abdominal-wall',
      [
        'ZA:abd-rectus-abdominis-r',
        'ZA:abd-rectus-abdominis-l',
        'ZA:abd-linea-alba',
        'ZA:abd-pyramidalis-r',
        'ZA:abd-pyramidalis-l',
        'ZA:abd-inguinal-ligament-r',
        'ZA:abd-inguinal-ligament-l',
        ...bp(3152, 3288, 3567, 3466, 3604, 3511, 2143, 2074),
      ],
      { yaw: 14, pitch: 8, roll: 0, lower: 0.81, fill: 0.88 },
      true,
    );
    render(
      'cranial-nerves-brainstem',
      [
        ...bp(1770, 1817, 1775, 1822, 1769, 1831, 1819, 1772, 1344, 1372, 3394, 3386, 3309),
        'ZA:nerve-trigeminal-r',
        'ZA:nerve-facial-r',
        'ZA:nerve-glossopharyngeal-r',
        'ZA:nerve-accessory-r',
        'ZA:nerve-hypoglossal-r',
      ],
      { yaw: -46, pitch: 12, roll: 0, lower: 1.45, fill: 0.87 },
      true,
    );
    render(
      'pericardium-pleural-spaces',
      [
        'FIT:visceral-pleura-r',
        'FIT:visceral-pleura-l',
        'FIT:fibrous-pericardium',
        'ZA:intercostal-nerves-r',
        ...bp(3131, 3290, 3178, 3153, 3334, 3336, 3338, 3340, 3342, 3344, 3346, 3347),
      ],
      { yaw: -22, pitch: 10, roll: 0, lower: 1.12, fill: 0.87 },
      true,
    );
    render(
      'back-muscles-spinal-cord',
      [
        'FJ1521M',
        'FJ1554M',
        'FJ1520M',
        'ZA:nerve-accessory-l',
        'ZA:nerve-sciatic-r',
        ...bp(
          1527, 1528, 1526, 1535, 1534, 1533, 1544, 1545, 1538,
          3279, 3309,
          3176, 3177, 3161, 3164, 3167, 3170, 3172,
          3158, 3160, 3163, 3166, 3169, 3171, 3173, 3174, 3175, 3154, 3155, 3156,
          3157, 3159, 3162, 3165, 3168,
          3210, 3211, 3212, 3214, 3215, 3216, 3217,
          3393, 3152, 3288,
        ),
      ],
      { yaw: 168, pitch: 8, roll: 0, lower: 0.84, fill: 0.87 },
      true,
    );
  }
  for (const region of regions) {
    // Keep eyes and extraocular muscles in the interactive region, but omit
    // them from the small brain thumbnail to avoid disconnected silhouettes.
    const ids =
      region.id === 'lungs' && sex === 'male'
        ? region.elements.filter(
            (id) =>
              id.startsWith('FIT:lung-') ||
              /trachea|main bronchus/i.test(atlas.parts.find((p) => p.id === id)?.name ?? ''),
          )
        : region.id === 'brain'
          ? region.elements.filter((id) =>
              ['brain', 'nervous'].includes(atlas.parts.find((p) => p.id === id)?.system),
            )
          : region.elements;
    // Shoulder abduction differs between the two reference poses.
    const pose =
      sex === 'female' && region.id === 'upper-limb' ? { yaw: 18, pitch: 12, roll: -5 } : framing[region.id];
    render(sex + '-' + region.id, ids, pose);
  }
}
