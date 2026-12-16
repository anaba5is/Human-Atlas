import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Boxes,
  Move,
  Orbit,
  Undo2,
  RotateCcw,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers3,
  Search,
  X,
} from 'lucide-react';
import { type Atlas, type SceneState, type Part, type SystemId, systemName, SYSTEMS } from './anatomy';
import { displayName, searchAtlas } from './discovery';
import { SystemGlyph, IconButton } from './controls';
import { EXPLORE_END, inventoryOrder } from './explosion-layout';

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
            ? `List ${start + 1}–${start + shown.length} of ${ordered.length.toLocaleString('en-US')}`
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
  scene,
  change,
  slide,
  available,
  systems,
  update,
  undo,
  restore,
}: {
  scene: SceneState;
  change: (value: number, spreadBy?: 'system' | 'part') => void;
  slide: (value: number) => void;
  available: boolean;
  systems: number;
  update: (s: Partial<SceneState>) => void;
  undo: () => void;
  restore: () => void;
}) {
  const open = !!scene.dissection && scene.explode !== 1;
  const grouped = scene.regionLayout === 'lungs' ? 'Lungs' : scene.regionLayout ? 'Organs' : 'Systems';
  const canGroup = !!scene.regionLayout || systems > 1;
  const groupHint = !canGroup
    ? 'Only one system is visible'
    : grouped === 'Lungs'
      ? 'Separate intact lungs from the central airways'
      : grouped === 'Organs'
        ? 'Separate intact organs in 3D'
        : 'Separate systems in 3D';
  const bySystem = canGroup && scene.spreadBy === 'system';
  const grabScope = scene.grabScope ?? 'organ';
  const percent = Math.min(100, Math.round((scene.explode / EXPLORE_END) * 100));
  const moved = Object.keys(scene.offsets ?? {}).length;
  return (
    <div className="dissection-tools">
      {open && (
        <div className="spread-options float" aria-label="Dissection controls">
          <div className="spread-method">
            <button
              title={groupHint}
              aria-pressed={bySystem}
              disabled={!canGroup}
              onClick={() => update({ spreadBy: 'system' })}
            >
              {grouped}
            </button>
            <button
              title="Separate individual structures"
              aria-pressed={!bySystem}
              onClick={() => update({ spreadBy: 'part' })}
            >
              Parts
            </button>
          </div>
          <i />
          <button
            aria-pressed={!!scene.moveParts && !scene.pan}
            title="Drag structures in 3D (M)"
            onClick={() => update({ moveParts: true, pan: false, rotate: false })}
          >
            <Move />
            Move
          </button>
          <button
            aria-pressed={!scene.moveParts && !scene.pan}
            title="Orbit even when dragging over a structure"
            onClick={() => update({ moveParts: false, pan: false })}
          >
            <Orbit />
            Orbit
          </button>
          <i />
          <div className="spread-method grab-scope" role="group" aria-label="Grab scope">
            {(
              [
                ['system', 'System', 'Move entire system'],
                ['organ', 'Organ', 'Move whole organ or muscle'],
                ['part', 'Part', 'Move individual subpart'],
              ] as const
            ).map(([scope, label, tip]) => (
              <button
                key={scope}
                title={tip}
                aria-pressed={grabScope === scope}
                onClick={() => update({ grabScope: scope })}
              >
                {label}
              </button>
            ))}
          </div>
          <i />
          <IconButton title="Undo last move (⌘/Ctrl Z)" disabled={!scene.moveHistory?.length} onClick={undo}>
            <Undo2 />
          </IconButton>
          <button
            className="restore-parts"
            title="Return all moved parts and remove the anchor"
            disabled={!moved && !scene.anchor?.length}
            onClick={restore}
          >
            <RotateCcw />
            Restore{moved ? ' ' + moved : ''}
          </button>
        </div>
      )}
      <div className="separation float" aria-label="Anatomy layout">
        <button
          className="layout-choice"
          title="Reassemble and restore all parts (1)"
          aria-pressed={!open && scene.explode === 0}
          onClick={() => change(0)}
        >
          <Box />
          <span>Body</span>
        </button>
        <button
          className="layout-choice"
          title={groupHint + ' (2)'}
          aria-pressed={!!open && bySystem}
          disabled={!available || !canGroup}
          onClick={() => change(0.35, 'system')}
        >
          <Layers3 />
          <span>{grouped}</span>
        </button>
        <div className="spacing">
          <input
            type="range"
            aria-label="Spread anatomy in 3D"
            aria-valuetext={percent + '% spread'}
            min="0"
            max="100"
            value={percent}
            onChange={(e) => slide(Number(e.target.value))}
            disabled={!available}
            style={{
              background: `linear-gradient(to right,var(--ink) ${percent}%,var(--line-strong) ${percent}%)`,
            }}
          />
          <output>{percent}%</output>
        </div>
        <button
          className="layout-choice"
          title="Spread all visible structures in 3D space (3)"
          aria-pressed={!!open && !bySystem}
          disabled={!available}
          onClick={() => change(EXPLORE_END, 'part')}
        >
          <Boxes />
          <span>Parts</span>
        </button>
      </div>
    </div>
  );
}
