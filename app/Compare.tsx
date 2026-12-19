import { familiar } from './common-names';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Link2, Mars, RotateCcw, Unlink2, Venus, X } from 'lucide-react';
import { DEFAULT_VISIBLE, type Atlas, type Part, type SceneState, type View, systemName } from './anatomy';
import { displayName, getRegions, prepareAtlas } from './discovery';
import { medicalCard } from './medical-notes';
import AnatomyScene from './scene';

import type { ComparePresetId } from './explorer-state';
import type { ComparisonPose } from './scene-math';
import { comparisonFraming } from './explorer-state';

interface ComparePreset {
  id: ComparePresetId;
  label: string;
  femaleSource: 'hra' | 'bonehub';
  note: string;
}

const PRESETS: ComparePreset[] = [
  {
    id: 'pelvis-bones',
    label: 'Pelvis',
    femaleSource: 'hra',
    note: 'Compare the pelvic inlet, subpubic angle and greater sciatic notch. These are two individual references, and pelvic shape varies.',
  },
  {
    id: 'skeleton',
    label: 'Skeleton',
    femaleSource: 'bonehub',
    note: 'Male BodyParts3D skeleton vs. Visible Human Female CT skeleton (BoneHub, separate scan pose, 6 lumbar vertebrae).',
  },
  {
    id: 'pelvic-organs',
    label: 'Viscera',
    femaleSource: 'hra',
    note: 'Male bladder, rectum, and prostate compared with female bladder, rectum, uterus, ovaries, and uterine tubes.',
  },
  {
    id: 'thorax',
    label: 'Thorax',
    femaleSource: 'hra',
    note: 'Heart, lungs, airways, and diaphragm across male BodyParts3D and female HRA references.',
  },
  {
    id: 'abdomen',
    label: 'Abdomen',
    femaleSource: 'hra',
    note: 'Liver, stomach, pancreas, spleen, kidneys, and bowel across male and female references.',
  },
];

const VIEWS: { id: View | 'right'; label: string }[] = [
  { id: 'front', label: 'Anterior' },
  { id: 'back', label: 'Posterior' },
  { id: 'side', label: 'Left lateral' },
  { id: 'right', label: 'Right lateral' },
  { id: 'superior', label: 'Superior' },
  { id: 'inferior', label: 'Inferior' },
];

function usePaneFraming() {
  const pane = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(() => comparisonFraming(600, 600));
  useEffect(() => {
    const node = pane.current;
    if (!node) return;
    const update = () => setFrame(comparisonFraming(node.clientWidth, node.clientHeight));
    const observer = new ResizeObserver(update);
    observer.observe(node);
    update();
    return () => observer.disconnect();
  }, []);
  return { pane, frame };
}

function resolveElements(atlas: Atlas | null, preset: ComparePresetId, sex: 'male' | 'female'): string[] | undefined {
  if (!atlas || preset === 'skeleton') return undefined;
  if (preset === 'pelvis-bones') {
    const targetId = sex === 'male' ? 'FMA16580' : 'HRA:pelvis';
    return atlas.concepts.find((c) => c.id === targetId)?.elements;
  }
  const regionId = preset === 'pelvic-organs' ? 'pelvis' : preset;
  const ids = getRegions(atlas).find((r) => r.id === regionId)?.elements;
  if (preset !== 'pelvic-organs' || !ids) return ids;
  const bones = new Set(atlas.parts.filter(p => p.system === 'skeletal').map(p => p.id));
  return ids.filter(id => !bones.has(id));
}

function useManifest(cache: Map<string, Atlas>, key: string, url: string, reload: number) {
  const [atlas, setAtlas] = useState<Atlas | null>(() => cache.get(key) ?? null);
  const [error, setError] = useState('');

  useEffect(() => {
    const abort = new AbortController();
    setError('');
    const cached = cache.get(key);
    if (cached) {
      setAtlas(cached);
      return () => abort.abort();
    }
    setAtlas(null);
    fetch(url, { signal: abort.signal, cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error('The anatomy catalogue could not be loaded.');
        return res.json();
      })
      .then((data) => {
        if (abort.signal.aborted) return;
        const catalog = prepareAtlas(data as Atlas);
        cache.set(key, catalog);
        setAtlas(catalog);
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e instanceof Error ? e.message : 'Failed to load model.');
      });
    return () => abort.abort();
  }, [cache, key, url, reload]);

  return { atlas: atlas === cache.get(key) ? atlas : null, error };
}

interface CompareProps {
  initialPreset?: ComparePresetId;
  onPresetChange?: (preset: ComparePresetId) => void;
  cache: Map<string, Atlas>;
}

export function Compare({ initialPreset = 'pelvis-bones', onPresetChange, cache }: CompareProps) {
  const { pane, frame } = usePaneFraming();
  const [presetId, setPresetId] = useState<ComparePresetId>(initialPreset);
  const [view, setView] = useState<View | 'right'>('front');
  const [resetTick, setResetTick] = useState(0);
  const [syncOrbit, setSyncOrbit] = useState(true);

  const [maleReload, setMaleReload] = useState(0);
  const [femaleReload, setFemaleReload] = useState(0);
  const [maleProgress, setMaleProgress] = useState(0);
  const [femaleProgress, setFemaleProgress] = useState(0);
  const [maleSceneError, setMaleSceneError] = useState('');
  const [femaleSceneError, setFemaleSceneError] = useState('');

  const [maleSelectedId, setMaleSelectedId] = useState<string | null>(null);
  const [femaleSelectedId, setFemaleSelectedId] = useState<string | null>(null);

  const leftOrbitBridge = useRef<((view: ComparisonPose) => void) | null>(null);
  const rightOrbitBridge = useRef<((view: ComparisonPose) => void) | null>(null);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const femaleAssetKey = preset.femaleSource === 'bonehub' ? 'bonehub' : 'female';
  const femaleManifestUrl =
    preset.femaleSource === 'bonehub' ? './models/bonehub.json' : './models/atlas-female.json';

  const { atlas: maleAtlas, error: maleManifestError } = useManifest(
    cache,
    'male',
    './models/atlas.json',
    maleReload,
  );
  const { atlas: femaleAtlas, error: femaleManifestError } = useManifest(
    cache,
    femaleAssetKey,
    femaleManifestUrl,
    femaleReload,
  );

  useEffect(() => {
    setFemaleProgress(0);
    setFemaleSceneError('');
    setFemaleSelectedId(null);
  }, [femaleAssetKey, femaleReload]);

  useEffect(() => {
    setMaleProgress(0);
    setMaleSceneError('');
    setMaleSelectedId(null);
  }, [maleReload]);

  const maleParts = useMemo(
    () => new Map<string, Part>(maleAtlas?.parts.map((p) => [p.id, p]) ?? []),
    [maleAtlas],
  );
  const femaleParts = useMemo(
    () => new Map<string, Part>(femaleAtlas?.parts.map((p) => [p.id, p]) ?? []),
    [femaleAtlas],
  );

  const maleOnly = useMemo(() => resolveElements(maleAtlas, presetId, 'male'), [maleAtlas, presetId]);
  const femaleOnly = useMemo(() => resolveElements(femaleAtlas, presetId, 'female'), [femaleAtlas, presetId]);

  const maleScene: SceneState = useMemo(
    () => ({
      explode: 0,
      visible: presetId === 'skeleton' ? ['skeletal'] : DEFAULT_VISIBLE,
      only: maleOnly,
      selected: maleSelectedId ? [maleSelectedId] : [],
      isolate: false,
      view: view === 'right' ? 'side' : view,
      angle: view === 'right' ? -90 : undefined,
      rotate: false,
      reset: resetTick,
    }),
    [presetId, maleOnly, maleSelectedId, view, resetTick],
  );

  const femaleScene: SceneState = useMemo(
    () => ({
      explode: 0,
      visible: presetId === 'skeleton' ? ['skeletal'] : DEFAULT_VISIBLE,
      only: femaleOnly,
      selected: femaleSelectedId ? [femaleSelectedId] : [],
      isolate: false,
      view: view === 'right' ? 'side' : view,
      angle: view === 'right' ? -90 : undefined,
      rotate: false,
      reset: resetTick,
    }),
    [presetId, femaleOnly, femaleSelectedId, view, resetTick],
  );

  const selectPreset = (next: ComparePresetId) => {
    setPresetId(next);
    setMaleSelectedId(null);
    setFemaleSelectedId(null);
    setView('front');
    setResetTick((n) => n + 1);
    onPresetChange?.(next);
  };

  const applyView = (nextView: View | 'right') => {
    setView(nextView);
    setResetTick((n) => n + 1);
  };

  const resetAll = () => {
    setMaleSelectedId(null);
    setFemaleSelectedId(null);
    setView('front');
    setResetTick((n) => n + 1);
  };

  const handleLeftOrbit = useCallback((pose: ComparisonPose) => {
    rightOrbitBridge.current?.(pose);
  }, []);

  const handleRightOrbit = useCallback((pose: ComparisonPose) => {
    leftOrbitBridge.current?.(pose);
  }, []);

  const maleError = maleManifestError || maleSceneError;
  const femaleError = femaleManifestError || femaleSceneError;
  const maleReady = !!maleAtlas && maleProgress === 100 && !maleError;
  const femaleReady = !!femaleAtlas && femaleProgress === 100 && !femaleError;

  const maleSelectedPart = maleSelectedId ? maleParts.get(maleSelectedId) : undefined;
  const femaleSelectedPart = femaleSelectedId ? femaleParts.get(femaleSelectedId) : undefined;
  const maleCard = maleSelectedPart ? medicalCard(maleSelectedPart.name) : undefined;
  const femaleCard = femaleSelectedPart ? medicalCard(femaleSelectedPart.name) : undefined;

  return (
    <section className="compare-view" aria-label="Male vs. Female Anatomical Comparison">
      <div className="compare-bar">
        <div className="compare-bar-row">
          <div className="compare-presets" role="group" aria-label="Comparison presets">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                aria-pressed={p.id === presetId}
                onClick={() => selectPreset(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="compare-controls" role="group" aria-label="Synchronized views">
            <label className="compare-view-select">
              <select
                aria-label="Synchronized camera projection"
                value={view}
                onChange={(e) => applyView(e.target.value as View | 'right')}
              >
                {VIEWS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" />
            </label>
            <button onClick={resetAll} title="Reset both views">
              <RotateCcw />
              <span>Reset</span>
            </button>
            <i className="compare-sep" aria-hidden="true" />
            <button
              className="compare-sync"
              aria-pressed={syncOrbit}
              onClick={() => {
                if (!syncOrbit) setResetTick(n => n + 1);
                setSyncOrbit(s => !s);
              }}
              title={syncOrbit ? 'Orbit, pan and zoom together' : 'Align both views and synchronize movement'}
            >
              {syncOrbit ? <Link2 /> : <Unlink2 />}
              <span>Sync</span>
            </button>
          </div>
        </div>
        <p className="compare-note">{preset.note}</p>
        <details className="compare-note-disclosure">
          <summary><ChevronDown aria-hidden="true" /> About these references</summary>
          <p>{preset.note}</p>
        </details>
      </div>

      <div className="compare-stage">
        <div className="compare-pane" ref={pane} aria-label="Male reference">
          <div className="compare-badge">
            <Mars />
            <span>Male · BodyParts3D 4.0</span>
          </div>
          {maleAtlas && (
            <AnatomyScene
              key={'compare-male-' + maleReload}
              atlas={maleAtlas}
              state={maleScene}
              framing={frame}
              onSelect={(id) => setMaleSelectedId((prev) => (prev === id ? null : id))}
              onCompareMove={syncOrbit ? handleLeftOrbit : undefined}
              compareBridge={leftOrbitBridge}
              onProgress={setMaleProgress}
              onError={setMaleSceneError}
            />
          )}
          {!maleReady && (
            <div className={`compare-loading ${maleError ? 'issue' : ''}`} role={maleError ? 'alert' : 'status'}>
              {maleError ? (
                <>
                  <strong>{maleError}</strong>
                  <button
                    className="primary"
                    onClick={() => {
                      cache.delete('male');
                      setMaleReload((n) => n + 1);
                    }}
                  >
                    Reload male
                  </button>
                </>
              ) : (
                <>
                  <span>Loading male reference</span>
                  <b>{maleProgress}%</b>
                  <progress max="100" value={maleProgress} />
                </>
              )}
            </div>
          )}
          {maleSelectedPart && (
            <div className="compare-chip" role="status">
              <div className="compare-chip-body">
                <div className="compare-chip-head">
                  <strong>{displayName(maleSelectedPart.name, 'en')}</strong>
                  <span>{familiar(maleSelectedPart.name).label ?? systemName(maleSelectedPart.system)}</span>
                </div>
                {maleCard?.summary && <p>{maleCard.summary}</p>}
              </div>
              <button
                className="compare-chip-close"
                onClick={() => setMaleSelectedId(null)}
                aria-label="Clear male selection"
              >
                <X />
              </button>
            </div>
          )}
        </div>

        <div className="compare-pane" aria-label="Female reference">
          <div className="compare-badge">
            <Venus />
            <span>
              {preset.femaleSource === 'bonehub' ? 'Female · BoneHub CT' : 'Female · HRA v1.10'}
            </span>
          </div>
          {femaleAtlas && (
            <AnatomyScene
              key={'compare-' + femaleAssetKey + '-' + femaleReload}
              atlas={femaleAtlas}
              state={femaleScene}
              framing={frame}
              onSelect={(id) => setFemaleSelectedId((prev) => (prev === id ? null : id))}
              onCompareMove={syncOrbit ? handleRightOrbit : undefined}
              compareBridge={rightOrbitBridge}
              onProgress={setFemaleProgress}
              onError={setFemaleSceneError}
            />
          )}
          {!femaleReady && (
            <div
              className={`compare-loading ${femaleError ? 'issue' : ''}`}
              role={femaleError ? 'alert' : 'status'}
            >
              {femaleError ? (
                <>
                  <strong>{femaleError}</strong>
                  <button
                    className="primary"
                    onClick={() => {
                      cache.delete(femaleAssetKey);
                      setFemaleReload((n) => n + 1);
                    }}
                  >
                    Reload female
                  </button>
                </>
              ) : (
                <>
                  <span>
                    {preset.femaleSource === 'bonehub'
                      ? 'Loading female CT skeleton'
                      : 'Loading female reference'}
                  </span>
                  <b>{femaleProgress}%</b>
                  <progress max="100" value={femaleProgress} />
                </>
              )}
            </div>
          )}
          {femaleSelectedPart && (
            <div className="compare-chip" role="status">
              <div className="compare-chip-body">
                <div className="compare-chip-head">
                  <strong>{displayName(femaleSelectedPart.name, 'en')}</strong>
                  <span>{familiar(femaleSelectedPart.name).label ?? systemName(femaleSelectedPart.system)}</span>
                </div>
                {femaleCard?.summary && <p>{femaleCard.summary}</p>}
              </div>
              <button
                className="compare-chip-close"
                onClick={() => setFemaleSelectedId(null)}
                aria-label="Clear female selection"
              >
                <X />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
