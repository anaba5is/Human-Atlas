import type { Atlas, Part } from './anatomy';

export const CELL = 0.12;
export const EXPLORE_END = 0.65;
export const SYSTEM_SPREAD = EXPLORE_END * 0.65;
export interface LayoutCell {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
  index: number;
}
export interface Inventory {
  cells: Map<string, LayoutCell>;
  order: Part[];
  columns: number;
  rows: number;
  width: number;
  height: number;
}

const names = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** Keep paired sides and numbered variants near one another, independent of size. */
export function inventoryOrder(parts: readonly Part[]) {
  return parts
    .map((part) => ({
      part,
      key: part.name.replace(/^(left|right)\s+|\s+\((left|right)\)$/gi, ''),
    }))
    .sort(
      (a, b) =>
        names.compare(a.part.system, b.part.system) ||
        names.compare(a.key, b.key) ||
        names.compare(a.part.name, b.part.name) ||
        names.compare(a.part.id, b.part.id),
    )
    .map(({ part }) => part);
}

/** Fit the largest possible square thumbnails without wasting rows. In
 * browsing mode the column count is capped to keep each piece legible. */
export function createExplosionLayout(parts: readonly Part[], aspect = 1, pixelWidth?: number): Inventory {
  const order = inventoryOrder(parts);
  const cells = new Map<string, LayoutCell>();
  const count = order.length;
  if (!count) return { cells, order, columns: 0, rows: 0, width: 0, height: 0 };
  const ratio = Math.max(0.2, Math.min(6, aspect));
  let columns = 1,
    best = Infinity;
  const cap = pixelWidth === undefined ? count : Math.max(1, Math.floor(pixelWidth / 100));
  for (let n = 1; n <= Math.min(count, cap); n++) {
    const rows = Math.ceil(count / n);
    const cost = Math.max(rows, n / ratio) + ((rows * n - count) / count) * 0.01;
    if (cost < best) {
      best = cost;
      columns = n;
    }
  }
  const rows = Math.ceil(count / columns);
  const width = columns * CELL,
    height = rows * CELL;
  for (let i = 0; i < count; i++) {
    const {
      id,
      bounds: [lo, hi],
    } = order[i];
    const x = ((i % columns) + 0.5) * CELL - width / 2;
    const y = height / 2 - (Math.floor(i / columns) + 0.5) * CELL;
    // Every piece keeps its native aspect ratios. The longest projected
    // dimension occupies a common display size; reserve space for its label.
    const span = Math.max(hi[0] - lo[0], hi[1] - lo[1], 0.5 * (hi[2] - lo[2]), 1e-6);
    cells.set(id, { x, y, width: CELL, height: CELL, scale: (0.63 * CELL) / span, index: i });
  }
  return { cells, order, columns, rows, width, height };
}

export function inventoryAt(layout: Inventory, x: number, y: number) {
  const col = Math.floor((x + layout.width / 2) / CELL);
  const row = Math.floor((layout.height / 2 - y) / CELL);
  if (col < 0 || row < 0 || col >= layout.columns || row >= layout.rows) return;
  return layout.order[row * layout.columns + col];
}

// Donor muscle and skeletal supplements should travel with the tissue they
// complete. Their original IDs and material colors are retained in the viewer.
const family = (p: Part) =>
  p.system === 'borrowed' ? 'skeletal' : p.system === 'donor-muscle' ? 'muscular' : p.system;

function extent(parts: readonly Part[]) {
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (const p of parts)
    for (let a = 0; a < 3; a++) {
      lo[a] = Math.min(lo[a], p.bounds[0][a]);
      hi[a] = Math.max(hi[a], p.bounds[1][a]);
    }
  return {
    center: lo.map((x, a) => (x + hi[a]) / 2),
    span: lo.map((x, a) => Math.max(1e-6, hi[a] - x)),
  };
}

/** Preserve each lung as a rigid unit, with the airway tree at rest. */
export function lungSeparation(atlas: Atlas, parts: readonly Part[], anchor: readonly string[] = []) {
  if (!parts.length) return [];
  const offset = new Map<string, number>();
  const width = extent(parts).span[0];
  const sides =
    atlas.sex === 'male'
      ? ([
          ['FMA7310', 1],
          ['FMA7309', -1],
        ] as const)
      : ([
          ['HRA:left_lungs_L', 1],
          ['HRA:lungs_R', -1],
        ] as const);
  // With just the HRA bronchial tree visible, move the two distal trees
  // independently and leave the main bronchi at the trachea.
  const branchOnly =
    atlas.sex === 'female' &&
    !atlas.concepts.find((c) => c.id === 'HRA:lungs')?.elements.some((id) => parts.some((p) => p.id === id));
  for (const [id, direction] of sides) {
    const side = direction === 1 ? 'left' : 'right';
    const ids = branchOnly
      ? parts
          .filter((p) => p.name.toLowerCase().includes(side) && !/main bronchus/i.test(p.name))
          .map((p) => p.id)
      : (atlas.concepts.find((c) => c.id === id)?.elements ?? []);
    if (ids.some((item) => anchor.includes(item))) continue;
    for (const item of ids) offset.set(item, direction * width * 0.55);
  }
  return parts.map((p) => [offset.get(p.id) ?? 0, 0, 0]);
}

/** Rigid translations only. Systems open around a fixed core, preserving
 * the branches of a vessel and the positions of structures within a layer.
 * For one layer, separate the individual pieces around the chosen anatomy. */
export function separation(
  parts: readonly Part[],
  mode: 'system' | 'part' = 'part',
  anchor: readonly string[] = [],
) {
  if (!parts.length) return [];
  const ids = new Set(anchor);
  const fixed = parts.filter((p) => ids.has(p.id));
  const { center, span } = extent(parts);
  const systems = new Set(parts.map(family));
  if (mode === 'system' && systems.size > 1) {
    const stationary = new Set(fixed.map(family));
    if (!stationary.size) {
      const priority = ['skeletal', 'cardiac', 'nervous', 'respiratory', 'digestive'];
      const core = [...systems].sort(
        (a, b) =>
          (priority.indexOf(a) < 0 ? 99 : priority.indexOf(a)) -
            (priority.indexOf(b) < 0 ? 99 : priority.indexOf(b)) || a.localeCompare(b),
      )[0];
      stationary.add(core);
    }
    // Keep the largest systems on opposite sides of the body. Use the
    // remaining space in front and behind it, as in the original atlas.
    const order = ['muscular', 'arterial', 'nervous', 'venous', 'respiratory', 'digestive', 'cardiac'];
    const rank = (key: string) => (order.includes(key) ? order.indexOf(key) : 99);
    const moving = [...systems]
      .filter((key) => !stationary.has(key))
      .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    // A wider, tilted ring leaves room between systems even head-on,
    // where front and rear layers otherwise project onto the same spot.
    const radius = Math.max(span[0] * 1.08, span[1] * 0.52, span[2]);
    const vectors = new Map(
      moving.map((key, i) => {
        const slots = Math.ceil(moving.length / 2);
        const angle = Math.PI * (i % 2) + (Math.PI * Math.floor(i / 2)) / slots;
        const depth = Math.sin(angle);
        return [key, [radius * Math.cos(angle), radius * 0.32 * depth, radius * 0.82 * depth]];
      }),
    );
    return parts.map((p) => vectors.get(family(p)) ?? [0, 0, 0]);
  }
  const origin = fixed.length ? extent(fixed).center : center;
  return parts.map((p) =>
    ids.has(p.id)
      ? [0, 0, 0]
      : origin.map((mid, a) => {
          const d = (p.bounds[0][a] + p.bounds[1][a]) / 2 - mid;
          // Use a smooth, monotonic bias near the center to reveal crowded
          // structures without reversing sides or scattering the spinal levels.
          const tall = a === 1 && span[1] > 1.6 * span[0];
          const gain = tall ? 0.42 : 1.14;
          return gain * (d + span[a] * (tall ? 0.045 : 0.16) * Math.tanh((10 * d) / span[a]));
        }),
  );
}

/** Regional dissection. Keep all components of each organ together, including
 * the collecting system. These offsets are for display only, in meters at
 * full spread. The original coordinates always remain available at zero. */
export function abdominalSeparation(atlas: Atlas, parts: readonly Part[], anchor: readonly string[] = []) {
  const groups = new Map(atlas.concepts.map((c) => [c.id, c.elements]));
  const shifts = new Map<string, number[]>();
  const move = (offset: number[], ...names: string[]) => {
    const ids = names.flatMap((name) => groups.get(name) ?? []);
    const delta = ids.some((id) => anchor.includes(id)) ? [0, 0, 0] : offset;
    for (const id of ids) shifts.set(id, delta);
  };
  move(
    [-0.21, 0.04, 0.045],
    'FMA7202',
    'FMA9706',
    'FMA14539',
    'FMA14668',
    'HRA:gallbladder',
    'HRA:common_bile_duct',
    'HRA:cystic_duct',
    'HRA:common_hepatic_duct',
    'HRA:left_hepatic_duct',
    'HRA:right_hepatic_duct',
  );
  // Some BodyParts3D hepatic ducts are also members of the liver. Favor the drag group.
  move([-0.24, 0.21, 0.01], 'FMA7197', 'HRA:liver');
  move([0.1, 0.17, 0.08], 'FMA7148', 'FIT:stomach');
  move([0.28, 0.075, -0.03], 'FMA7196', 'HRA:spleen');
  move([0, -0.23, 0.02], 'FMA7201', 'HRA:colon');
  move([0, -0.14, 0.01], 'FMA7200', 'HRA:small_intestine');
  move([-0.045, 0, 0], 'FMA7206', 'HRA:duodenum');
  move([0, 0, -0.015], 'FMA7198', 'HRA:pancreas');
  move(
    [0.21, -0.045, -0.08],
    'FMA7205',
    'FMA15572',
    'FMA15630',
    'HRA:left_kidney',
    'HRA:renal_pelvis_ureter_L',
    'FIT:adrenal-left',
  );
  move(
    [-0.21, -0.045, -0.08],
    'FMA7204',
    'FMA15571',
    'FMA15629',
    'HRA:right_kidney',
    'HRA:renal_pelvis_ureter_R',
    'FIT:adrenal-right',
  );
  return parts.map((p) => shifts.get(p.id) ?? [0, 0, 0]);
}

// In the posterior study view keep the spine fixed and preserve the
// relationship between muscles on the same side.
export function backSeparation(parts: readonly Part[], anchor: readonly string[] = []) {
  const side = (p: Part) =>
    p.system !== 'muscular' ? 0 : /^left /i.test(p.name) ? 1 : /^right /i.test(p.name) ? -1 : 0;
  const fixed = new Set(parts.filter((p) => anchor.includes(p.id)).map(side));
  return parts.map((p) => [fixed.has(side(p)) ? 0 : side(p) * 0.15, 0, 0]);
}
