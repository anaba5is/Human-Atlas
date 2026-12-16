import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Boxes,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  Layers3,
  Search,
  X,
} from 'lucide-react';
import { type Atlas, type Part, type SystemId, systemName, SYSTEMS } from './anatomy';
import { displayName, searchAtlas } from './discovery';
import { SystemGlyph, IconButton } from './controls';
import { inventoryOrder } from './explosion-layout';

export type PartFilter = { query: string; system: SystemId | '' };
export const emptyFilter: PartFilter = { query: '', system: '' };

export function filterParts(atlas: Atlas, parts: Part[], filter: PartFilter) {
  const q = filter.query.trim().toLowerCase();
  const matches = parts.filter((p) => !filter.system || p.system === filter.system);
  if (!q) return matches;
  const terms = q.split(/\s+/);
  const found = matches.filter((p) => {
    const content = `${p.name} ${displayName(p.name)} ${p.id} ${p.conceptId}`.toLowerCase();
    return terms.every((token) => content.includes(token));
  });
  const concepts = searchAtlas(atlas, q, 'en', 32);
  if (!concepts.length) return found;
  const first = concepts[0];
  const exact = q.length < 5 || q === first.name.toLowerCase() || q === first.id.toLowerCase();
  const linked = new Set((exact ? [first] : concepts).flatMap((c) => c.elements));
  const direct = new Set(found.map((p) => p.id));
  const useGroup = exact && q.length > 1 && q.length < 5 && linked.size > 0 && concepts.length === 1;
  return matches.filter((p) => linked.has(p.id) || (!useGroup && direct.has(p.id)));
}

export function Inventory({
  browsePage,
  parts,
  filtered,
  filter,
  update,
  active,
  locate,
  exit,
  close,
  reset,
  hidden,
  restore,
}: {
  browsePage: number;
  parts: Part[];
  filtered: Part[];
  filter: PartFilter;
  update: (next: PartFilter) => void;
  active?: string;
  locate: (part: Part) => void;
  exit: () => void;
  close: () => void;
  reset: () => void;
  hidden: number;
  restore: () => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const ordered = useMemo(() => inventoryOrder(filtered), [filtered]);
  const systems = useMemo(() => {
    const counts = new Map<SystemId, number>();
    for (const p of parts) counts.set(p.system, (counts.get(p.system) ?? 0) + 1);
    return SYSTEMS.filter((s) => counts.has(s.id)).map((s) => ({ ...s, count: counts.get(s.id) }));
  }, [parts]);
  const size = 60;
  const last = Math.max(0, Math.ceil(ordered.length / size) - 1);
  const current = Math.min(page, last);
  const start = current * size;
  const shown = ordered.slice(start, start + size);
  useEffect(() => {
    const index = ordered.findIndex((p) => p.id === active);
    if (index >= 0) setPage(Math.floor(index / size));
    else setPage(browsePage);
  }, [active, filter.query, filter.system, browsePage]);
  useEffect(() => {
    if (!list.current) return;
    const selected = list.current.querySelector('[aria-pressed=true]');
    if (selected) selected.scrollIntoView({ block: 'nearest' });
    else list.current.scrollTop = 0;
  }, [active, current]);
  const navigate = (delta: number) => {
    const target = ordered[(current + delta) * size];
    if (target) locate(target);
  };
  return (
    <aside className="panel layers inventory-index" aria-label="Parts index">
      <div className="index-heading">
        <button className="back-link" onClick={exit}>
          <ChevronLeft /> Back to layers
        </button>
        <IconButton title="Collapse index" onClick={close}>
          <X />
        </IconButton>
      </div>
      <label className="piece-filter">
        <Search />
        <input
          type="search"
          value={filter.query}
          placeholder="Find a visible part"
          aria-label="Filter visible parts"
          onChange={(e) => update({ ...filter, query: e.currentTarget.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && ordered[0]) locate(ordered[0]);
            if (e.key === 'Escape') {
              e.preventDefault();
              update({ ...filter, query: '' });
              e.currentTarget.blur();
            }
          }}
        />
      </label>
      <div className="presets">
        <label>
          <Layers3 />
          <select
            aria-label="Filter inventory by system"
            value={filter.system}
            onChange={(e) => update({ ...filter, system: e.currentTarget.value as SystemId | '' })}
          >
            <option value="">Visible systems ({parts.length.toLocaleString('en-US')})</option>
            {systems.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.count})
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
      </div>
      <div className="index-nav">
        <span>
          {ordered.length
            ? `${start + 1}–${start + shown.length} of ${ordered.length.toLocaleString('en-US')}`
            : 'No matches'}
        </span>
        {hidden > 0 && (
          <button className="restore-index" onClick={restore}>
            Restore {hidden}
          </button>
        )}
        <IconButton title="Previous parts" disabled={current === 0} onClick={() => navigate(-1)}>
          <ChevronLeft />
        </IconButton>
        <IconButton title="Next parts" disabled={current === last} onClick={() => navigate(1)}>
          <ChevronRight />
        </IconButton>
      </div>
      <div className="system-list part-list" ref={list}>
        {shown.map((p) => (
          <button key={p.id} aria-pressed={active === p.id} onClick={() => locate(p)}>
            <SystemGlyph id={p.system} />
            <span>
              {displayName(p.name)}
              <small>
                {systemName(p.system)} · {p.id}
              </small>
            </span>
          </button>
        ))}
        {!ordered.length && (
          <button className="outline" onClick={reset}>
            Clear filters
          </button>
        )}
      </div>
    </aside>
  );
}

export function SeparationDock({
  amount,
  change,
  available,
}: {
  amount: number;
  change: (value: number) => void;
  available: boolean;
}) {
  return (
    <div className="separation float" aria-label="Anatomy layout">
      <button
        className="layout-choice"
        title="Assemble (1)"
        aria-pressed={amount === 0}
        onClick={() => change(0)}
      >
        <Box />
        <span>Body</span>
      </button>
      <button
        className="layout-choice"
        title="Spread the visible structures in 3D (2)"
        aria-pressed={amount > 0 && amount < 1}
        disabled={!available && amount !== 1}
        onClick={() => change(0.48)}
      >
        <Boxes />
        <span>Explode</span>
      </button>
      {amount !== 1 && (
        <div className="spacing">
          <input
            type="range"
            aria-label="Explode anatomy"
            min="0"
            max="100"
            value={Math.round((amount / 0.65) * 100)}
            onChange={(e) => change(Number(e.target.value) * 0.0065)}
            disabled={!available}
            style={{
              background: `linear-gradient(to right,var(--ink) ${(amount / 0.65) * 100}%,var(--line-strong) ${(amount / 0.65) * 100}%)`,
            }}
          />
          <output>{Math.round((amount / 0.65) * 100)}%</output>
        </div>
      )}
      <button
        className="layout-choice"
        title="Browse individual parts (3)"
        aria-pressed={amount === 1}
        disabled={!available && amount !== 1}
        onClick={() => change(1)}
      >
        <Grid2x2 />
        <span>Inventory</span>
      </button>
    </div>
  );
}
