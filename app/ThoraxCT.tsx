import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ScanLine } from 'lucide-react';
import type { Atlas, Concept, Part } from './anatomy';
import type { Offset } from './dissection';
import { displayName } from './discovery';

interface SliceEntry {
  index: number;
  z: number;
  y: number;
  heightMm: number;
  level: string;
  soft: string;
  lung: string;
}

interface LevelEntry {
  level: string;
  yMin: number;
  yMax: number;
  yCenter: number;
}

interface ThoraxCTManifest {
  version: number;
  width: number;
  height: number;
  yMin: number;
  yMax: number;
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  levels: LevelEntry[];
  slices: SliceEntry[];
  source: string;
  license: string;
}

interface Props {
  atlas: Atlas;
  visible: string[];
  position: number;
  offsets?: Record<string, Offset>;
  selected: string[];
  chosen: Concept | null;
  onJumpPosition: (position: number) => void;
}

type WindowMode = 'soft' | 'lung';

let cachedManifest: ThoraxCTManifest | null = null;
const preloadedUrls = new Set<string>();

function preloadImage(url: string) {
  if (preloadedUrls.has(url)) return;
  preloadedUrls.add(url);
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function levelForY(y: number, levels: LevelEntry[]): string {
  if (!levels.length) return '';
  let best = levels[0];
  let bestDist = Math.abs(best.yCenter - y);
  for (let i = 1; i < levels.length; i++) {
    const d = Math.abs(levels[i].yCenter - y);
    if (d < bestDist) {
      best = levels[i];
      bestDist = d;
    }
  }
  return best.level;
}

export function ThoraxCT({
  atlas,
  visible,
  position,
  offsets,
  selected,
  chosen,
  onJumpPosition,
}: Props) {
  const [manifest, setManifest] = useState<ThoraxCTManifest | null>(cachedManifest);
  const [failed, setFailed] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [windowMode, setWindowMode] = useState<WindowMode>('soft');

  useEffect(() => {
    if (cachedManifest) return;
    const abort = new AbortController();
    fetch('./ct/thorax-axial.json', { signal: abort.signal })
      .then((res) => {
        if (!res.ok) throw new Error('CT manifest unavailable');
        return res.json();
      })
      .then((data: ThoraxCTManifest) => {
        if (abort.signal.aborted) return;
        cachedManifest = data;
        setManifest(data);
      })
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true);
      });
    return () => abort.abort();
  }, []);

  const partMap = useMemo(() => new Map(atlas.parts.map((p) => [p.id, p])), [atlas]);

  // Compute exact Y clipping bounds matching app/scene.tsx
  const yBounds = useMemo(() => {
    const visParts: Part[] = [];
    for (const id of visible) {
      const p = partMap.get(id);
      if (p) visParts.push(p);
    }
    if (!visParts.length) return null;
    const hasSolid = visParts.some((p) => p.system !== 'integumentary');
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of visParts) {
      if (hasSolid && p.system === 'integumentary') continue;
      const oy = offsets?.[p.id]?.[1] ?? 0;
      if (p.bounds[0][1] + oy < minY) minY = p.bounds[0][1] + oy;
      if (p.bounds[1][1] + oy > maxY) maxY = p.bounds[1][1] + oy;
    }
    if (!Number.isFinite(minY)) {
      for (const p of visParts) {
        const oy = offsets?.[p.id]?.[1] ?? 0;
        if (p.bounds[0][1] + oy < minY) minY = p.bounds[0][1] + oy;
        if (p.bounds[1][1] + oy > maxY) maxY = p.bounds[1][1] + oy;
      }
    }
    if (!Number.isFinite(minY) || !Number.isFinite(maxY)) return null;
    const pad = Math.max(0.002, (maxY - minY) * 0.01);
    return { lo: minY - pad, hi: maxY + pad };
  }, [visible, partMap, offsets]);

  const cutY = useMemo(() => {
    if (!yBounds) return null;
    const t = clamp01(position);
    return yBounds.lo + (yBounds.hi - yBounds.lo) * t;
  }, [yBounds, position]);

  const inThorax = useMemo(() => {
    if (!manifest || cutY === null) return false;
    return cutY >= manifest.yMin - 0.015 && cutY <= manifest.yMax + 0.015;
  }, [manifest, cutY]);

  const activeSlice = useMemo(() => {
    if (!manifest || cutY === null || !manifest.slices.length) return null;
    const clampedY = Math.max(manifest.yMin, Math.min(manifest.yMax, cutY));
    const frac = (clampedY - manifest.yMin) / (manifest.yMax - manifest.yMin);
    const idx = Math.round(frac * (manifest.slices.length - 1));
    return manifest.slices[Math.max(0, Math.min(manifest.slices.length - 1, idx))];
  }, [manifest, cutY]);

  // Preload neighboring slices for smooth scrubbing
  useEffect(() => {
    if (!manifest || !activeSlice || collapsed) return;
    const base = activeSlice.index;
    for (let d = -3; d <= 3; d++) {
      const s = manifest.slices[base + d];
      if (!s) continue;
      preloadImage(windowMode === 'soft' ? s.soft : s.lung);
    }
  }, [manifest, activeSlice, windowMode, collapsed]);

  // Compute selected structure highlight footprints at the current slice height
  const overlay = useMemo(() => {
    if (!manifest || cutY === null || !selected.length) return null;
    const w = manifest.width;
    const h = manifest.height;
    const xSpan = manifest.xMax - manifest.xMin;
    const zSpan = manifest.zMax - manifest.zMin;
    const tol = 0.004;

    const boxes: { id: string; x: number; y: number; width: number; height: number; cx: number; cy: number }[] = [];
    let selMinY = Infinity;
    let selMaxY = -Infinity;

    for (const id of selected) {
      const p = partMap.get(id);
      if (!p) continue;
      const off = offsets?.[id];
      const ox = off?.[0] ?? 0;
      const oy = off?.[1] ?? 0;
      const oz = off?.[2] ?? 0;
      const py0 = p.bounds[0][1] + oy;
      const py1 = p.bounds[1][1] + oy;
      if (py0 < selMinY) selMinY = py0;
      if (py1 > selMaxY) selMaxY = py1;

      if (cutY < py0 - tol || cutY > py1 + tol) continue;

      const px0 = p.bounds[0][0] + ox;
      const px1 = p.bounds[1][0] + ox;
      const pz0 = p.bounds[0][2] + oz;
      const pz1 = p.bounds[1][2] + oz;

      const u0 = ((px0 - manifest.xMin) / xSpan) * w;
      const u1 = ((px1 - manifest.xMin) / xSpan) * w;
      const v0 = ((manifest.zMax - pz1) / zSpan) * h;
      const v1 = ((manifest.zMax - pz0) / zSpan) * h;

      const rx = Math.max(2, Math.min(w - 4, u0));
      const ry = Math.max(2, Math.min(h - 4, v0));
      const rw = Math.max(6, Math.min(w - rx - 2, u1 - u0));
      const rh = Math.max(6, Math.min(h - ry - 2, v1 - v0));
      boxes.push({ id, x: rx, y: ry, width: rw, height: rh, cx: rx + rw / 2, cy: ry + rh / 2 });
    }

    const label = chosen
      ? displayName(chosen.name, 'en')
      : selected.length === 1 && partMap.has(selected[0])
        ? displayName(partMap.get(selected[0])!.name, 'en')
        : `${selected.length} structures`;

    const selMidY = Number.isFinite(selMinY) ? 0.5 * (selMinY + selMaxY) : null;
    const selInThorax =
      selMidY !== null && selMaxY >= manifest.yMin && selMinY <= manifest.yMax;
    const targetY =
      selMidY !== null
        ? Math.max(manifest.yMin, Math.min(manifest.yMax, selMidY))
        : null;
    const relation =
      boxes.length > 0
        ? 'in-plane'
        : selMidY === null
          ? 'none'
          : cutY < selMinY
            ? 'above'
            : 'below';

    return {
      label,
      boxes,
      relation,
      selInThorax,
      targetY,
      targetLevel: targetY !== null ? levelForY(targetY, manifest.levels) : '',
    };
  }, [manifest, cutY, selected, partMap, offsets, chosen]);

  if (failed || !manifest || !yBounds || cutY === null) return null;

  const jumpToY = (targetY: number) => {
    const span = yBounds.hi - yBounds.lo;
    if (span <= 0) return;
    onJumpPosition(clamp01((targetY - yBounds.lo) / span));
  };

  const canJumpToThorax = yBounds.hi >= manifest.yMin && yBounds.lo <= manifest.yMax;
  const midThoraxY = 1.31; // T6 mid-thorax level

  if (collapsed) {
    return (
      <button
        className="thorax-ct-pill float"
        onClick={() => setCollapsed(false)}
        title="Show paired axial thorax CT"
        aria-label="Show paired axial thorax CT"
      >
        <ScanLine />
        <span>Thorax CT</span>
        {inThorax && activeSlice && <span className="thorax-ct-level">{activeSlice.level}</span>}
      </button>
    );
  }

  return (
    <aside className="thorax-ct float" aria-label="Paired axial thorax CT">
      <div className="thorax-ct-head">
        <div className="thorax-ct-title">
          <span>Thorax CT</span>
          {inThorax && activeSlice && (
            <span className="thorax-ct-meta">
              {activeSlice.level} · {Math.round(cutY * 1000)} mm
            </span>
          )}
        </div>
        <div className="thorax-ct-actions">
          {inThorax && (
            <div className="thorax-ct-win" role="group" aria-label="CT window">
              <button
                aria-pressed={windowMode === 'soft'}
                onClick={() => setWindowMode('soft')}
                title="Soft-tissue window (WL 40, WW 400)"
              >
                Soft
              </button>
              <button
                aria-pressed={windowMode === 'lung'}
                onClick={() => setWindowMode('lung')}
                title="Lung window (WL -600, WW 1500)"
              >
                Lung
              </button>
            </div>
          )}
          <button
            className="thorax-ct-close"
            onClick={() => setCollapsed(true)}
            title="Minimize thorax CT"
            aria-label="Minimize thorax CT"
          >
            <ChevronDown />
          </button>
        </div>
      </div>

      {inThorax && activeSlice ? (
        <>
          <div className="thorax-ct-stage">
            <img
              src={windowMode === 'soft' ? activeSlice.soft : activeSlice.lung}
              alt={`Axial thoracic CT at ${activeSlice.level}`}
              width={manifest.width}
              height={manifest.height}
              draggable={false}
            />
            <svg
              className="thorax-ct-overlay"
              viewBox={`0 0 ${manifest.width} ${manifest.height}`}
              aria-hidden="true"
            >
              {overlay?.boxes.map((b) => (
                <g key={b.id}>
                  <rect
                    x={b.x}
                    y={b.y}
                    width={b.width}
                    height={b.height}
                    rx={Math.min(8, Math.min(b.width, b.height) * 0.28)}
                    className="thorax-ct-box"
                  />
                  <circle cx={b.cx} cy={b.cy} r={2.4} className="thorax-ct-dot" />
                </g>
              ))}
            </svg>
            <span className="ct-ori ct-ori-a" aria-hidden="true">A</span>
            <span className="ct-ori ct-ori-p" aria-hidden="true">P</span>
            <span className="ct-ori ct-ori-r" aria-hidden="true">R</span>
            <span className="ct-ori ct-ori-l" aria-hidden="true">L</span>
          </div>

          <div className="thorax-ct-foot">
            {overlay ? (
              overlay.relation === 'in-plane' ? (
                <span className="thorax-ct-sel is-hit">
                  <i />
                  <span>{overlay.label}</span>
                </span>
              ) : (
                <div className="thorax-ct-sel-row">
                  <span className="thorax-ct-sel">
                    <span>
                      {overlay.label} ({overlay.relation === 'above' ? 'superior' : 'inferior'})
                    </span>
                  </span>
                  {overlay.selInThorax && overlay.targetY !== null && (
                    <button
                      className="thorax-ct-jump"
                      onClick={() => jumpToY(overlay.targetY!)}
                      title={`Jump slice to ${overlay.label}`}
                    >
                      {overlay.targetLevel || 'Go'}
                    </button>
                  )}
                </div>
              )
            ) : (
              <span className="thorax-ct-hint">Select a thoracic structure to highlight</span>
            )}
          </div>
        </>
      ) : (
        <div className="thorax-ct-out">
          <span>
            {cutY > manifest.yMax ? 'Slice is superior to thorax' : 'Slice is inferior to thorax'}
          </span>
          {canJumpToThorax && (
            <button
              className="thorax-ct-jump"
              onClick={() => jumpToY(midThoraxY)}
              title="Move axial slice to mid-thorax (T6)"
            >
              Jump to T6
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
