import type { Part } from './anatomy';

export const CELL = 0.12;
export const EXPLORE_END = 0.65;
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

/** Separate about the visible anatomy's own center, not a whole-body origin.
 * No rotation or rescaling occurs here. A small smooth outward bias frees
 * tightly clustered structures while retaining patient-side orientation. */
export function separation(parts: readonly Part[]) {
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (const p of parts)
    for (let a = 0; a < 3; a++) {
      min[a] = Math.min(min[a], p.bounds[0][a]);
      max[a] = Math.max(max[a], p.bounds[1][a]);
    }
  const origin = min.map((x, a) => (x + max[a]) / 2);
  const span = min.map((x, a) => Math.max(1e-6, max[a] - x));
  return parts.map((p) =>
    origin.map((mid, a) => {
      const d = (p.bounds[0][a] + p.bounds[1][a]) / 2 - mid;
      const strength = a === 1 && span[1] > 1.6 * span[0] ? 0.42 : 0.9;
      return strength * (d + 0.085 * span[a] * Math.tanh((6 * d) / span[a]));
    }),
  );
}
