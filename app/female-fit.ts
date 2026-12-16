import type { Atlas, Part } from './anatomy';
import data from './female-fit.json' with { type: 'json' };

// Only supplemental geometry is transformed. The native HRA skin and anatomy
// remain fixed in their common frame. Entries include exact post-fit bounds
// because framing and ray casting both read them before the first model load.
type Fit = { matrix: number[]; bounds: Part['bounds'] };
const fits = data as unknown as Record<string, Fit>;
const supplemental = (part: Part) => part.system === 'borrowed' || part.system === 'donor-muscle';
export function fittedBounds(parts: Part[]): Part[] {
  return parts.map((part) =>
    supplemental(part) && fits[part.id] ? { ...part, bounds: fits[part.id].bounds } : part,
  );
}

/** Call once for each newly decoded buffer, before building rendering and picking geometry. */
export function fitFemaleChunk(atlas: Atlas, chunk: number, buffer: ArrayBufferLike, offset = 0) {
  if (atlas.sex !== 'female') return;
  for (const p of atlas.parts) {
    if (p.chunk !== chunk || !supplemental(p)) continue;
    const fit = fits[p.id];
    if (!fit) continue;
    const pos = new Float32Array(buffer, offset + p.positions, p.vertexCount * 3);
    const normals = new Int16Array(buffer, offset + p.normals, p.vertexCount * 3);
    const [a, b, c, x, d, e, f, y, g, h, i, z] = fit.matrix;
    // Inverse transpose up to a positive determinant; normalize after multiplication.
    const na = e * i - f * h,
      nb = f * g - d * i,
      nc = d * h - e * g;
    const nd = c * h - b * i,
      ne = a * i - c * g,
      nf = b * g - a * h;
    const ng = b * f - c * e,
      nh = c * d - a * f,
      ni = a * e - b * d;
    for (let j = 0; j < pos.length; j += 3) {
      const px = pos[j],
        py = pos[j + 1],
        pz = pos[j + 2];
      pos[j] = a * px + b * py + c * pz + x;
      pos[j + 1] = d * px + e * py + f * pz + y;
      pos[j + 2] = g * px + h * py + i * pz + z;
      const nx = normals[j],
        ny = normals[j + 1],
        nz = normals[j + 2];
      const u = na * nx + nb * ny + nc * nz,
        v = nd * nx + ne * ny + nf * nz,
        w = ng * nx + nh * ny + ni * nz;
      const scale = 32767 / (Math.sqrt(u * u + v * v + w * w) || 1);
      normals[j] = Math.round(u * scale);
      normals[j + 1] = Math.round(v * scale);
      normals[j + 2] = Math.round(w * scale);
    }
  }
}
