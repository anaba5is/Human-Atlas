import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ScanLine } from 'lucide-react';
import type { Atlas, Concept, Part } from './anatomy';
import { isThoraxFit } from './thorax-fit';
import { isEstimatedThoraxNerve } from './male-thorax-nerves';
import { ctFootprint } from './ct-reference';
import { displayName } from './discovery';

interface SliceEntry {
  index: number;
  z: number;
  y: number;
  heightMm: number;
  level: string;
  soft: string;
  lung?: string;
  bone?: string;
}

interface LevelEntry {
  level: string;
  yMin: number;
  yMax: number;
  yCenter: number;
}

interface CTManifest {
  version: number;
  region?: 'thorax' | 'abdomen';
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

interface UnifiedSlice {
  region: 'thorax' | 'abdomen';
  slice: SliceEntry;
  jumpY: number;
}

interface Props {
  atlas: Atlas;
  visible: string[];
  position: number;
  selected: string[];
  chosen: Concept | null;
  onJumpPosition: (position: number) => void;
}

type WindowMode = 'soft' | 'alt';

const THORAX_QUICK_LEVELS = ['T2', 'T4', 'T6', 'T8', 'T10', 'T12'] as const;
const ABDOMEN_QUICK_LEVELS = ['L1', 'L2', 'L3', 'L4', 'L5'] as const;

const LEVEL_LANDMARKS: Record<string, string> = {
  T1: 'Thoracic inlet, lung apices, brachiocephalic vessels',
  T2: 'Suprasternal notch, upper trachea, arch branches',
  T3: 'Superior vena cava, aortic arch apex, esophagus',
  T4: 'Sternal angle, aortic arch, tracheal carina, azygos arch',
  T5: 'Pulmonary trunk bifurcation, main bronchi, descending aorta',
  T6: 'Left atrium, aortic root, pulmonary veins',
  T7: 'Inferior scapular angle, four-chamber heart',
  T8: 'Caval hiatus (IVC), right and left ventricles',
  T9: 'Xiphisternal junction, cardiac apex, hepatic dome',
  T10: 'Esophageal hiatus, vagal trunks, liver and spleen',
  T11: 'Lower thoracic cavity, costodiaphragmatic recess',
  T12: 'Aortic hiatus, descending aorta, azygos vein',
  L1: 'Transpyloric plane, SMA origin, renal hilum, pancreas, gallbladder',
  L2: 'Renal vessels, duodenum, conus medullaris, psoas major',
  L3: 'Subcostal plane, IMA origin, lower renal poles',
  L4: 'Iliac crests, aortic bifurcation, umbilical level',
  L5: 'Common iliac vessels, IVC confluence, lumbosacral junction',
};

const MAMMARY_IDS = new Set([
  'HRAF0004',
  'HRAF0005',
  'HRAF0006',
  'HRAF0007',
  'HRAF0008',
  'HRAF0009',
  'HRAF0010',
  'HRAF0011',
  'HRAF0012',
  'HRAF0013',
  'HRAF0014',
  'HRAF0015',
  'HRAF0016',
  'HRAF0017',
  'HRAF0018',
  'HRAF0019',
]);

function isOuterSkin(part: Part): boolean {
  if (MAMMARY_IDS.has(part.id)) return false;
  return (
    part.id === 'HRAF0003' ||
    part.id === 'FJ2810' ||
    /^skin$/i.test(part.name) ||
    part.system === 'integumentary'
  );
}

let cachedThorax: CTManifest | null = null;
let cachedAbdomen: CTManifest | null = null;
let loadedOnce = false;
const preloadedUrls = new Set<string>();

function preloadImage(url: string) {
  if (!url || preloadedUrls.has(url)) return;
  preloadedUrls.add(url);
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function sliceUrl(slice: SliceEntry, mode: WindowMode): string {
  if (mode === 'soft') return slice.soft;
  return slice.lung ?? slice.bone ?? slice.soft;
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

async function fetchManifest(url: string, signal: AbortSignal): Promise<CTManifest | null> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    return (await res.json()) as CTManifest;
  } catch {
    return null;
  }
}

export function ThoraxCT({
  atlas,
  visible,
  position,
  selected,
  chosen,
  onJumpPosition,
}: Props) {
  const [thorax, setThorax] = useState<CTManifest | null>(cachedThorax);
  const [abdomen, setAbdomen] = useState<CTManifest | null>(cachedAbdomen);
  const [failed, setFailed] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [windowMode, setWindowMode] = useState<WindowMode>('soft');
  const stageRef = useRef<HTMLDivElement | null>(null);
  const wheelAccumRef = useRef(0);

  useEffect(() => {
    if (loadedOnce) return;
    const abort = new AbortController();
    Promise.all([
      fetchManifest('./ct/thorax-axial.json', abort.signal),
      fetchManifest('./ct/abdomen-axial.json', abort.signal),
    ])
      .then(([th, abd]) => {
        if (abort.signal.aborted) return;
        if (!th && !abd) {
          setFailed(true);
          return;
        }
        loadedOnce = Boolean(th && abd);
        cachedThorax = th;
        cachedAbdomen = abd;
        setThorax(th);
        setAbdomen(abd);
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
    const hasSolid = visParts.some((p) => !isOuterSkin(p));
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of visParts) {
      if (hasSolid && isOuterSkin(p)) continue;
      if (p.bounds[0][1] < minY) minY = p.bounds[0][1];
      if (p.bounds[1][1] > maxY) maxY = p.bounds[1][1];
    }
    if (!Number.isFinite(minY) || !Number.isFinite(maxY)) return null;
    const pad = Math.max(0.002, (maxY - minY) * 0.01);
    return { lo: minY - pad, hi: maxY + pad };
  }, [visible, partMap]);

  const cutY = useMemo(() => {
    if (!yBounds) return null;
    const t = clamp01(position);
    return yBounds.lo + (yBounds.hi - yBounds.lo) * t;
  }, [yBounds, position]);

  const trunkRange = useMemo(() => {
    if (!thorax && !abdomen) return null;
    const yMin = abdomen ? abdomen.yMin : thorax!.yMin;
    const yMax = thorax ? thorax.yMax : abdomen!.yMax;
    return { yMin, yMax };
  }, [thorax, abdomen]);

  const inTrunk = useMemo(() => {
    if (!trunkRange || cutY === null) return false;
    return cutY >= trunkRange.yMin - 0.015 && cutY <= trunkRange.yMax + 0.015;
  }, [trunkRange, cutY]);

  const activeRegion: 'thorax' | 'abdomen' = useMemo(() => {
    if (!abdomen) return 'thorax';
    if (!thorax) return 'abdomen';
    if (cutY !== null && cutY < thorax.yMin) return 'abdomen';
    return 'thorax';
  }, [thorax, abdomen, cutY]);

  const activeManifest = activeRegion === 'abdomen' ? abdomen : thorax;

  const activeSlice = useMemo(() => {
    if (!activeManifest || cutY === null || !activeManifest.slices.length) return null;
    const clampedY = Math.max(activeManifest.yMin, Math.min(activeManifest.yMax, cutY));
    const frac = (clampedY - activeManifest.yMin) / (activeManifest.yMax - activeManifest.yMin);
    const idx = Math.round(frac * (activeManifest.slices.length - 1));
    return activeManifest.slices[Math.max(0, Math.min(activeManifest.slices.length - 1, idx))];
  }, [activeManifest, cutY]);

  // Unified inferior-to-superior slice list for seamless wheel scrubbing across L1/T12
  const allSlices = useMemo<UnifiedSlice[]>(() => {
    const out: UnifiedSlice[] = [];
    const boundary = thorax?.yMin ?? Infinity;
    if (abdomen) {
      for (const s of abdomen.slices) {
        const jumpY = thorax && s.y >= boundary ? boundary - 0.0006 : s.y;
        out.push({ region: 'abdomen', slice: s, jumpY });
      }
    }
    if (thorax) {
      for (const s of thorax.slices) {
        const jumpY = abdomen && s.y <= boundary ? boundary + 0.0006 : s.y;
        out.push({ region: 'thorax', slice: s, jumpY });
      }
    }
    return out;
  }, [thorax, abdomen]);

  const activeGlobalIndex = useMemo(() => {
    if (!activeSlice) return -1;
    const abdOffset = activeRegion === 'thorax' && abdomen ? abdomen.slices.length : 0;
    return abdOffset + activeSlice.index;
  }, [activeRegion, activeSlice, abdomen]);

  const allLevels = useMemo(() => {
    const list: LevelEntry[] = [];
    if (thorax) list.push(...thorax.levels);
    if (abdomen) list.push(...abdomen.levels);
    return list;
  }, [thorax, abdomen]);

  const levelMap = useMemo(() => {
    const map = new Map<string, LevelEntry>();
    for (const entry of allLevels) map.set(entry.level, entry);
    return map;
  }, [allLevels]);

  // Keep latest wheel-scrub state in a ref so the native non-passive wheel listener stays stable
  const scrubRef = useRef({ allSlices, activeGlobalIndex, yBounds, onJumpPosition });
  scrubRef.current = { allSlices, activeGlobalIndex, yBounds, onJumpPosition };

  const stageActive =
    !failed && !collapsed && Boolean(activeManifest && yBounds && inTrunk && activeSlice);
  useEffect(() => {
    const el = stageRef.current;
    if (!stageActive || !el) return;
    wheelAccumRef.current = 0;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const {
        allSlices: list,
        activeGlobalIndex: curIdx,
        yBounds: bounds,
        onJumpPosition: jump,
      } = scrubRef.current;
      if (!list.length || curIdx < 0 || !bounds) return;
      const span = bounds.hi - bounds.lo;
      if (span <= 0) return;

      const dy = e.deltaY;
      if (dy === 0) return;
      if ((wheelAccumRef.current > 0 && dy < 0) || (wheelAccumRef.current < 0 && dy > 0)) {
        wheelAccumRef.current = 0;
      }
      wheelAccumRef.current += dy;
      if (Math.abs(wheelAccumRef.current) < 24) return;

      // Scroll up (negative deltaY) moves superiorly (+1); scroll down moves inferiorly (-1)
      const step = wheelAccumRef.current < 0 ? 1 : -1;
      wheelAccumRef.current = 0;
      const nextIdx = Math.max(0, Math.min(list.length - 1, curIdx + step));
      if (nextIdx === curIdx) return;
      const nextEntry = list[nextIdx];
      jump(clamp01((nextEntry.jumpY - bounds.lo) / span));
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [stageActive]);

  // Preload neighboring slices (including across the T12/L1 seam) for smooth scrubbing
  useEffect(() => {
    if (!inTrunk || !allSlices.length || activeGlobalIndex < 0 || collapsed) return;
    for (let d = -3; d <= 3; d++) {
      const entry = allSlices[activeGlobalIndex + d];
      if (!entry) continue;
      preloadImage(sliceUrl(entry.slice, windowMode));
    }
  }, [inTrunk, allSlices, activeGlobalIndex, windowMode, collapsed]);

  // Compute selected structure highlight footprints at the current slice height
  const overlay = useMemo(() => {
    if (!activeManifest || !activeSlice || !trunkRange || cutY === null || !selected.length ||
        selected.some(id => id.startsWith('GUIDE:') || isThoraxFit(id) || isEstimatedThoraxNerve(id))) return null;
    const sliceY = activeSlice.y;
    let outsideFrame = false;
    const boxes: {
      id: string;
      x: number;
      y: number;
      width: number;
      height: number;
      cx: number;
      cy: number;
    }[] = [];
    let selMinY = Infinity;
    let selMaxY = -Infinity;

    for (const id of selected) {
      const p = partMap.get(id);
      if (!p) continue;
      const [lo, hi] = p.bounds;
      selMinY = Math.min(selMinY, lo[1]);
      selMaxY = Math.max(selMaxY, hi[1]);
      if (sliceY < lo[1] || sliceY > hi[1]) continue;
      const footprint = ctFootprint(activeManifest, p.bounds);
      if (footprint) boxes.push({id, ...footprint});
      else outsideFrame = true;
    }

    const label = chosen
      ? displayName(chosen.name, 'en')
      : selected.length === 1 && partMap.has(selected[0])
        ? displayName(partMap.get(selected[0])!.name, 'en')
        : `${selected.length} structures`;

    const selMidY = Number.isFinite(selMinY) ? 0.5 * (selMinY + selMaxY) : null;
    const selInTrunk =
      selMidY !== null && selMaxY >= trunkRange.yMin && selMinY <= trunkRange.yMax;
    const targetY =
      selMidY !== null
        ? Math.max(trunkRange.yMin, Math.min(trunkRange.yMax, selMidY))
        : null;
    const relation =
      boxes.length > 0
        ? 'in-plane'
        : outsideFrame || selMidY === null || (sliceY >= selMinY && sliceY <= selMaxY)
          ? 'unavailable'
          : sliceY < selMinY
            ? 'above'
            : 'below';

    return {
      label,
      boxes,
      relation,
      selInTrunk,
      targetY,
      targetLevel: targetY !== null ? levelForY(targetY, allLevels) : '',
    };
  }, [activeManifest, activeSlice, trunkRange, cutY, selected, partMap, chosen, allLevels]);

  if (failed) return <div className="thorax-ct-pill float ct-paused" role="status">CT unavailable · Reopen Slice to retry</div>;
  if (!activeManifest || !trunkRange || !yBounds || cutY === null) return null;

  const jumpToY = (targetY: number) => {
    const span = yBounds.hi - yBounds.lo;
    if (span <= 0) return;
    onJumpPosition(clamp01((targetY - yBounds.lo) / span));
  };

  const canJumpToTrunk = yBounds.hi >= trunkRange.yMin && yBounds.lo <= trunkRange.yMax;
  const midThoraxY = levelMap.get('T6')?.yCenter ?? 1.3173;
  const hopThoraxY = levelMap.get('T4')?.yCenter ?? midThoraxY;
  const hopAbdomenY = levelMap.get('L1')?.yCenter ?? 1.1217;
  const midAbdomenY = levelMap.get('L2')?.yCenter ?? 1.0941;
  const activeLandmark = activeSlice ? LEVEL_LANDMARKS[activeSlice.level] ?? '' : '';

  const isAbdomen = activeRegion === 'abdomen';
  const regionTitle = inTrunk
    ? isAbdomen
      ? 'Abdomen CT'
      : 'Thorax CT'
    : 'Trunk CT';
  const altWinLabel = isAbdomen ? 'Bone' : 'Lung';
  const altWinTitle = isAbdomen
    ? 'Bone / vascular window (WL 300, WW 1500)'
    : 'Lung window (WL -600, WW 1500)';

  const hasBothRegions = Boolean(thorax && abdomen);
  const outIsSuperior = cutY > trunkRange.yMax;

  if (collapsed) {
    return (
      <button
        className="thorax-ct-pill float"
        onClick={() => setCollapsed(false)}
        title={`Show paired axial ${regionTitle.toLowerCase()}`}
        aria-label={`Show paired axial ${regionTitle.toLowerCase()}`}
      >
        <ScanLine />
        <span>{regionTitle}</span>
        {inTrunk && activeSlice && <span className="thorax-ct-level">{activeSlice.level}</span>}
      </button>
    );
  }

  return (
    <aside className="thorax-ct float" aria-label={`Paired axial ${regionTitle.toLowerCase()}`}>
      <div className="thorax-ct-head">
        <div className="thorax-ct-title">
          <span>{regionTitle}</span>
          {inTrunk && activeSlice && (
            <span className="thorax-ct-meta">
              {activeSlice.level} · {activeSlice.heightMm} mm
            </span>
          )}
        </div>
        <div className="thorax-ct-actions">
          {inTrunk && (
            <div className="thorax-ct-win" role="group" aria-label="CT window">
              <button
                aria-pressed={windowMode === 'soft'}
                onClick={() => setWindowMode('soft')}
                title="Soft-tissue window (WL 40, WW 400)"
              >
                Soft
              </button>
              <button
                aria-pressed={windowMode === 'alt'}
                onClick={() => setWindowMode('alt')}
                title={altWinTitle}
              >
                {altWinLabel}
              </button>
            </div>
          )}
          <button
            className="thorax-ct-close"
            onClick={() => setCollapsed(true)}
            title={`Minimize ${regionTitle.toLowerCase()}`}
            aria-label={`Minimize ${regionTitle.toLowerCase()}`}
          >
            <ChevronDown />
          </button>
        </div>
      </div>

      {inTrunk && activeSlice ? (
        <>
          <div
            className={`thorax-ct-levels${!isAbdomen && hasBothRegions ? ' is-seven' : ''}`}
            role="group"
            aria-label={
              isAbdomen ? 'Jump to lumbar vertebral level' : 'Jump to thoracic vertebral level'
            }
          >
            {isAbdomen ? (
              <>
                {hasBothRegions && (
                  <button
                    type="button"
                    className="thorax-ct-hop"
                    disabled={hopThoraxY < yBounds.lo || hopThoraxY > yBounds.hi}
                    onClick={() => jumpToY(hopThoraxY)}
                    title="Switch to Thorax CT (T4)"
                  >
                    T4
                  </button>
                )}
                {ABDOMEN_QUICK_LEVELS.map((lvl) => {
                  const entry = levelMap.get(lvl);
                  const tip = LEVEL_LANDMARKS[lvl];
                  return (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={activeSlice.level === lvl}
                      disabled={!entry || entry.yCenter < yBounds.lo || entry.yCenter > yBounds.hi}
                      onClick={() => entry && jumpToY(entry.yCenter)}
                      title={tip ? `Jump to ${lvl}: ${tip}` : `Jump to ${lvl}`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </>
            ) : (
              <>
                {THORAX_QUICK_LEVELS.map((lvl) => {
                  const entry = levelMap.get(lvl);
                  const tip = LEVEL_LANDMARKS[lvl];
                  return (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={activeSlice.level === lvl}
                      disabled={!entry || entry.yCenter < yBounds.lo || entry.yCenter > yBounds.hi}
                      onClick={() => entry && jumpToY(entry.yCenter)}
                      title={tip ? `Jump to ${lvl}: ${tip}` : `Jump to ${lvl}`}
                    >
                      {lvl}
                    </button>
                  );
                })}
                {hasBothRegions && (
                  <button
                    type="button"
                    className="thorax-ct-hop"
                    disabled={hopAbdomenY < yBounds.lo || hopAbdomenY > yBounds.hi}
                    onClick={() => jumpToY(hopAbdomenY)}
                    title="Switch to Abdomen CT (L1)"
                  >
                    L1
                  </button>
                )}
              </>
            )}
          </div>

          <div
            ref={stageRef}
            className="thorax-ct-stage"
            title="Scroll to scrub axial CT slices"
          >
            <img
              src={sliceUrl(activeSlice, windowMode)}
              alt={`Axial ${isAbdomen ? 'abdominal' : 'thoracic'} CT at ${activeSlice.level}`}
              width={activeManifest.width}
              height={activeManifest.height}
              draggable={false}
            />
            <svg
              className="thorax-ct-overlay"
              viewBox={`0 0 ${activeManifest.width} ${activeManifest.height}`}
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

          {activeLandmark && (
            <p
              className="thorax-ct-landmark"
              title={`${activeSlice.level}: ${activeLandmark}`}
            >
              {activeLandmark}
            </p>
          )}

          <small className="ct-source-note">Separate reference scan · Boxes estimate model bounds</small>
          <div className="thorax-ct-foot">
            {overlay ? (
              overlay.relation === 'unavailable' ? (
                <span className="thorax-ct-hint">No matching area in this image</span>
              ) : overlay.relation === 'in-plane' ? (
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
                  {overlay.selInTrunk && overlay.targetY !== null && (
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
              <span className="thorax-ct-hint">
                {selected.some(id => id.startsWith('GUIDE:') || isThoraxFit(id) || isEstimatedThoraxNerve(id))
                  ? 'Diagrams and thoracic reconstructions have no CT overlay.'
                  : isAbdomen ? 'Select an abdominal structure' : 'Select a thoracic structure'}
              </span>
            )}
          </div>
        </>
      ) : (
        <div className="thorax-ct-out">
          <span>
            {outIsSuperior
              ? 'Slice is superior to thorax'
              : abdomen
                ? 'Slice is inferior to abdomen'
                : 'Slice is inferior to thorax'}
          </span>
          {canJumpToTrunk && (
            <button
              className="thorax-ct-jump"
              onClick={() => jumpToY(outIsSuperior || !abdomen ? midThoraxY : midAbdomenY)}
              title={
                outIsSuperior || !abdomen
                  ? 'Move axial slice to mid-thorax (T6)'
                  : 'Move axial slice to mid-abdomen (L2)'
              }
            >
              {outIsSuperior || !abdomen ? 'Jump to T6' : 'Jump to L2'}
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
