import { guides, isComparison, isGuide } from './guides';
import { isThoraxFit } from './thorax-fit';
import { isEstimatedThoraxNerve } from './male-thorax-nerves';
import { earMatches } from './ear-views';
import { thoraxTopics } from './thorax-topics';
import { familiar } from './common-names';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpLeft,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Info,
  Layers3,
  Mars,
  PanelLeftClose,
  Scan,
  Search,
  Undo2,
  Venus,
} from 'lucide-react';
import {
  type Atlas,
  type Concept,
  type SceneState,
  type Sex,
  SYSTEMS,
  type SystemId,
  systemName,
  edition,
} from './anatomy';
import { displayName, searchAtlas } from './discovery';
import { Close, IconButton, Modal, SystemGlyph } from './controls';
import { boneSource } from './osteology';
import type { Region } from './studio';
import { abdomenLayers } from './abdomen-layers';
import { lowerLimbLayers, upperLimbLayers } from './limb-layers';
import { backLayers, neckLayers, pelvisLayers } from './region-layers';
import { thoraxLayers } from './thorax-layers';

export type PeelRegion = 'thorax' | 'abdomen' | 'upper-limb' | 'lower-limb' | 'neck' | 'back' | 'pelvis';

export type RegionDepthState = {
  region: PeelRegion;
  depth: number;
} | null;

type PeelLayer = { title: string; summary: string };

const PEEL_CONFIG: Record<
  PeelRegion,
  { heading: string; nextTitle: string; sliderLabel: string; defaultText: string }
> = {
  thorax: {
    heading: 'Thoracic layers',
    nextTitle: 'Advance to next thoracic layer',
    sliderLabel: 'Thoracic dissection depth',
    defaultText: 'Default thorax view',
  },
  abdomen: {
    heading: 'Abdominal layers',
    nextTitle: 'Advance to next abdominal layer',
    sliderLabel: 'Abdominal dissection depth',
    defaultText: 'Default abdomen view',
  },
  'upper-limb': {
    heading: 'Upper limb layers',
    nextTitle: 'Advance to next upper limb layer',
    sliderLabel: 'Upper limb dissection depth',
    defaultText: 'Default upper limb view',
  },
  'lower-limb': {
    heading: 'Lower limb layers',
    nextTitle: 'Advance to next lower limb layer',
    sliderLabel: 'Lower limb dissection depth',
    defaultText: 'Default lower limb view',
  },
  neck: {
    heading: 'Neck layers',
    nextTitle: 'Advance to next neck layer',
    sliderLabel: 'Neck dissection depth',
    defaultText: 'Default neck view',
  },
  back: {
    heading: 'Back layers',
    nextTitle: 'Advance to next back layer',
    sliderLabel: 'Back dissection depth',
    defaultText: 'Default back view',
  },
  pelvis: {
    heading: 'Pelvic layers',
    nextTitle: 'Advance to next pelvic layer',
    sliderLabel: 'Pelvic dissection depth',
    defaultText: 'Default pelvis view',
  },
};

function RegionLayerPeel({
  region,
  layers,
  depth,
  onChange,
}: {
  region: PeelRegion;
  layers: readonly PeelLayer[];
  depth?: number;
  onChange: (depth?: number) => void;
}) {
  if (!layers.length) return null;
  const cfg = PEEL_CONFIG[region];
  return (
    <div className="thorax-peel" role="group" aria-label={cfg.heading}>
      <div className="thorax-peel-head">
        <span>{cfg.heading}</span>
        <button
          type="button"
          className="thorax-peel-name"
          title={cfg.nextTitle}
          onClick={() => onChange(depth === undefined ? 0 : (depth + 1) % layers.length)}
        >
          {depth !== undefined
            ? `${depth + 1}/${layers.length} ${layers[depth].title}`
            : `0/${layers.length} Default`}
        </button>
      </div>
      <input
        type="range"
        min={0}
        max={layers.length}
        step={1}
        value={depth === undefined ? 0 : depth + 1}
        aria-label={cfg.sliderLabel}
        aria-valuetext={
          depth !== undefined
            ? `${depth + 1} of ${layers.length}, ${layers[depth].title}`
            : cfg.defaultText
        }
        onChange={(e) =>
          onChange(e.currentTarget.value === '0' ? undefined : Number(e.currentTarget.value) - 1)
        }
      />
      {depth !== undefined && <small aria-live="polite">{layers[depth]?.summary}</small>}
      <div className="thorax-peel-actions">
        <button
          type="button"
          disabled={depth === undefined}
          onClick={() => onChange(depth ? depth - 1 : undefined)}
        >
          Back
        </button>
        <button
          type="button"
          disabled={depth === layers.length - 1}
          onClick={() => onChange(depth === undefined ? 0 : Math.min(layers.length - 1, depth + 1))}
        >
          {depth === undefined ? 'Start' : 'Deeper'}
        </button>
        <button type="button" disabled={depth === undefined} onClick={() => onChange(undefined)}>
          Restore
        </button>
      </div>
    </div>
  );
}

type LayerProps = {
  atlas: Atlas;
  sex: Sex;
  bones: boolean;
  switchBones: (value: boolean) => void;
  systems: SystemId[];
  regions: Region[];
  activeRegion?: string;
  thoraxTarget?: string;
  onThoraxTarget: (id: string) => void;
  openEar: () => void;
  lungLayer: NonNullable<SceneState['lungLayer']>;
  setLungLayer: (layer: NonNullable<SceneState['lungLayer']>) => void;
  regionDepth: RegionDepthState;
  setRegionDepth: (region: PeelRegion, depth?: number) => void;
  collapsed: boolean;
  setSex: (s: Sex) => void;
  toggle: (id: SystemId, solo: boolean) => void;
  setRegion: (r?: Region) => void;
  preset: (id: string) => void;
  selectedPreset: string;
  onClose: () => void;
  onInfo: () => void;
  hidden: number;
  restore: () => void;
  visibleCount: number;
  skinOpacity: number;
  setSkinOpacity: (value: number) => void;
  regionTab: boolean;
  setTab: (tab: boolean) => void;
};

export function Layers({
  atlas,
  sex,
  bones,
  switchBones,
  systems,
  regions,
  activeRegion,
  thoraxTarget,
  onThoraxTarget,
  openEar,
  lungLayer,
  setLungLayer,
  regionDepth,
  setRegionDepth,
  collapsed,
  setSex,
  toggle,
  setRegion,
  preset,
  selectedPreset,
  onClose,
  onInfo,
  hidden,
  restore,
  visibleCount,
  skinOpacity,
  setSkinOpacity,
  regionTab,
  setTab,
}: LayerProps) {
  const counts = useMemo(() => {
    const c = new Map<SystemId, number>();
    for (const p of atlas.parts) if (!isGuide(p.id)) c.set(p.system, (c.get(p.system) ?? 0) + 1);
    return c;
  }, [atlas]);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = list.current;
    if (!el || collapsed) return;
    const current = el.querySelector('.region-row[aria-pressed="true"]');
    if (current) current.parentElement?.scrollIntoView({ block: 'nearest' });
    else if (regionTab) el.scrollTop = 0;
  }, [sex, regionTab, collapsed, activeRegion]);
  const fitted = selectedPreset !== 'native';
  const peelLayers: Record<PeelRegion, readonly PeelLayer[]> = {
    thorax: thoraxLayers(sex),
    abdomen: abdomenLayers(sex),
    'upper-limb': upperLimbLayers(sex),
    'lower-limb': lowerLimbLayers(sex),
    neck: neckLayers(sex),
    back: backLayers(sex),
    pelvis: pelvisLayers(sex),
  };
  return (
    <aside className={`layers panel ${collapsed ? 'collapsed' : ''}`} aria-label={'Anatomical layers'}>
      <div className="body-picker" role="group" aria-label={'Reference body'}>
        {(['male', 'female'] as const).map((s) => (
          <button key={s} onClick={() => setSex(s)} aria-pressed={s === sex}>
            {s === 'male' ? <Mars /> : <Venus />}
            {edition(s).label}
          </button>
        ))}
        <IconButton title={'Close systems'} className="collapse" onClick={onClose}>
          <PanelLeftClose />
        </IconButton>
      </div>
      {sex === 'female' && (
        <div className="female-mode" role="group" aria-label="Female data source">
          <button onClick={() => switchBones(false)} aria-pressed={!bones}>
            Full atlas
          </button>
          <button onClick={() => switchBones(true)} aria-pressed={bones}>
            CT skeleton
          </button>
        </div>
      )}
      {sex === 'male' && selectedPreset !== 'native' && (
        <label className="guide-choice">
          <span>3D diagrams</span>
          <select aria-label="Anatomy diagrams and source comparisons" value={activeRegion?.startsWith('guide-') ? activeRegion : ''}
            onChange={e => e.target.value === 'ear' ? openEar() : setRegion(guides.find(g=>g.id===e.target.value))}>
            <option value="">Choose a topic</option>
            <optgroup label="Focused anatomy"><option value="ear">Middle and inner ear</option></optgroup>
            <optgroup label="Teaching diagrams">
              {guides.filter(g => !isComparison(g.target.id)).map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
            </optgroup>
            <optgroup label="BodyParts3D 4.3 comparisons">
              {guides.filter(g => isComparison(g.target.id)).map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
            </optgroup>
          </select>
        </label>
      )}
      {bones ? (
        <>
          <button className="bone-note" onClick={onInfo}>
            <Info />
            <span>
              Visible Human Female <small>143 structures · Incomplete elbows</small>
            </span>
          </button>
          <div className="system-list bone-list" tabIndex={0} aria-label="Skeletal regions">
            <button onClick={() => setRegion()} aria-pressed={!activeRegion}>
              <Scan />
              Entire skeleton <small>{atlas.parts.length}</small>
            </button>
            {regions.map((r) => (
              <button key={r.id} aria-pressed={r.id === activeRegion} onClick={() => setRegion(r)}>
                <SystemGlyph id="skeletal" />
                {r.title}
                <small>{r.elements.length}</small>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="tabs">
            <button aria-pressed={!regionTab} onClick={() => setTab(false)}>
              {'Systems'}
              <span>{counts.size}</span>
            </button>
            <button aria-pressed={regionTab} onClick={() => setTab(true)}>
              {'Regions'}
              <span>{regions.length}</span>
            </button>
          </div>
          {regionTab ? (
            <button className={`region-all ${!activeRegion ? 'selected' : ''}`} onClick={() => setRegion()}>
              <Scan />
              {'Whole body'}
              {!activeRegion && <Check />}
            </button>
          ) : (
            <div className="presets">
              <label>
                <Layers3 />
                <select
                  aria-label={'Layer preset'}
                  value={selectedPreset}
                  onChange={(e) => preset(e.target.value)}
                >
                  <option value="default">{sex === 'female' ? 'Composite model' : 'Default layers'}</option>
                  <option value="all">All systems</option>
                  <option value="organs">{'Internal organs'}</option>
                  <option value="skeleton">{'Skeleton'}</option>
                  <option value="vascular">{'Blood vessels'}</option>
                  <option value="native">Native only</option>
                  {selectedPreset === 'custom' && (
                    <option disabled value="custom">
                      {'Custom layers'}
                    </option>
                  )}
                  {selectedPreset === 'region' && (
                    <option disabled value="region">
                      {regions.find((r) => r.id === activeRegion)?.title ?? '3D diagram'}
                    </option>
                  )}
                </select>
                <ChevronDown />
              </label>
              <IconButton
                title={visibleCount > 0 ? 'Hide all' : 'Show all'}
                onClick={() => preset(visibleCount > 0 ? 'none' : 'all')}
              >
                {visibleCount > 0 ? <EyeOff /> : <Eye />}
              </IconButton>
            </div>
          )}
          {sex === 'female' && !regionTab && (
            <div className="coverage">
              <button
                onClick={() => preset(fitted ? 'native' : 'default')}
                aria-pressed={fitted}
                title={'Toggle registered anatomy and fitted references'}
              >
                {fitted ? <Check /> : <Layers3 />}
                {fitted ? 'Composite anatomy' : 'Show composite anatomy'}
              </button>
              <IconButton title={'Model coverage & sources'} onClick={onInfo}>
                <Info />
              </IconButton>
            </div>
          )}
          {!regionTab && systems.includes('integumentary') && systems.length > 1 && (
            <label className="opacity-control">
              Surface
              <input
                type="range"
                min="0"
                max="45"
                value={Math.round(100 * skinOpacity)}
                aria-label="Body surface opacity"
                onChange={(e) => setSkinOpacity(Number(e.currentTarget.value) / 100)}
              />
              <output>{Math.round(100 * skinOpacity)}%</output>
            </label>
          )}
          <div className="system-list" ref={list} tabIndex={0} aria-label={regionTab ? 'Regions' : 'Systems'}>
            {regionTab
              ? regions.map((r) => (
                  <div key={r.id}>
                    <button
                      className="region-row"
                      aria-pressed={activeRegion === r.id}
                      onClick={() => setRegion(r)}
                    >
                      <img src={`./plates/${sex}-${r.id}.png`} alt="" loading="lazy" />
                      <span>
                        <strong>{r.title}</strong>
                        <small>{fitted ? r.description : 'Native only · ' + r.elements.length + ' source structures'}</small>
                      </span>
                      <ChevronRight />
                    </button>
                    {activeRegion === 'thorax' && r.id === 'thorax' && sex === 'male' && fitted && (
                      <div className="thorax-topics">
                        <label>Inspect in thorax
                          <select aria-label="Inspect in thorax" value={thoraxTarget ?? ''}
                            onChange={e=>onThoraxTarget(e.target.value)}>
                            <option value="">Choose a structure</option>
                            {[true,false].map(modeled => (
                              <optgroup key={String(modeled)} label={modeled ? 'Reconstructed surfaces' : 'Illustrative overlays'}>
                                {thoraxTopics.filter(t=>t.modeled===modeled).map(t=>(
                                  <option value={t.id} key={t.id}>{t.title}</option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </label>
                        <small>{thoraxTopics.filter(t => t.modeled).length} reconstructed topics and {thoraxTopics.filter(t => !t.modeled).length} diagram-only topics. Positions are approximate.</small>
                      </div>
                    )}
                    {!bones && activeRegion === r.id && r.id in peelLayers && (
                      <RegionLayerPeel
                        region={r.id as PeelRegion}
                        layers={peelLayers[r.id as PeelRegion]}
                        depth={regionDepth?.region === r.id ? regionDepth.depth : undefined}
                        onChange={(depth) => setRegionDepth(r.id as PeelRegion, depth)}
                      />
                    )}
                  </div>
                ))
              : SYSTEMS.map(({ id }) => {
                  const count = counts.get(id);
                  if (!count) return null;
                  const name = systemName(id),
                    on = systems.includes(id);
                  return (
                    <div className={`system-row ${on ? 'enabled' : ''}`} key={id}>
                      <button
                        className="system-name"
                        onClick={() => toggle(id, true)}
                        title={`${'Show only'} ${name}`}
                      >
                        <SystemGlyph id={id} />
                        <span>{name}</span>
                        <small>{count}</small>
                      </button>
                      <IconButton title={`${on ? 'Hide' : 'Show'} ${name}`} active={on} onClick={() => toggle(id, false)}>
                        {on ? <Eye /> : <EyeOff />}
                      </IconButton>
                    </div>
                  );
                })}
          </div>
        </>
      )}
      {!bones && fitted && activeRegion === 'lungs' && (
        <div className="organ-shortcuts" role="group" aria-label="Lung layers">
          {(['Surfaces', 'Branches', 'Both'] as const).map((layer) => (
            <button key={layer} aria-pressed={layer === lungLayer} onClick={() => setLungLayer(layer)}>
              {layer}
            </button>
          ))}
        </div>
      )}
      <footer className="layer-foot">
        {hidden ? (
          <button className="restore" onClick={restore}>
            <Undo2 />
            {'Restore hidden'} ({hidden})
          </button>
        ) : (
          <span>
            <b>{visibleCount.toLocaleString('en-US')}</b>{' '}
            {visibleCount === 1 ? 'visible part' : 'visible parts'}
          </span>
        )}
        <button onClick={() => preset('default')}>{'Reset'}</button>
      </footer>
    </aside>
  );
}

export function SearchDialog({
  atlas,
  pins,
  includeEar,
  onSelect,
  onClose,
}: {
  atlas: Atlas;
  pins: Concept[];
  includeEar: boolean;
  onSelect: (c: Concept) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [row, setRow] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const matches = useMemo(() => {
    if (bookmarked) return pins;
    const matches = searchAtlas(atlas, query);
    return includeEar ? [...earMatches(query), ...matches] : matches;
  }, [atlas, query, bookmarked, pins, includeEar]);
  useEffect(() => {
    list.current?.children[row]?.scrollIntoView({ block: 'nearest' });
  }, [row, query, bookmarked]);
  return (
    <Modal kind="search-modal" label={'Find anatomy'} onClose={onClose}>
      <div className="search-input">
        <Search />
        <input
          type="search"
          data-autofocus
          placeholder={'Try hamstrings, kneecap or ACL'}
          value={query}
          aria-label={'Search named anatomical structures'}
          autoComplete="off"
          role="combobox"
          aria-expanded="true"
          aria-controls="suggestions"
          aria-activedescendant={matches.length ? `suggestion-${row}` : undefined}
          onChange={(e) => {
            setQuery(e.target.value);
            setRow(0);
            setBookmarked(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              if (matches.length)
                setRow((row + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length);
            }
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && matches[row]) {
              e.preventDefault();
              onSelect(matches[row]);
            }
          }}
        />
        <Close onClick={onClose} label={'Close search'} />
      </div>
      <div className="search-subhead">
        <span>{bookmarked ? 'Saved structures' : query ? 'Results' : 'Suggested structures'}</span>
        <button
          aria-pressed={bookmarked}
          onClick={() => {
            setRow(0);
            setBookmarked(!bookmarked);
          }}
        >
          <Bookmark /> {'Saved'} · {pins.length}
        </button>
      </div>
      {!matches.length && (
        <p className="empty">
          {bookmarked
            ? 'Save structures from the details panel for this reference body.'
            : 'No structures match your search.'}
        </p>
      )}
      <div className="results" id="suggestions" role="listbox" ref={list}>
        {matches.map((c, i) => (
          <button
            role="option"
            aria-selected={row === i}
            id={`suggestion-${i}`}
            key={c.id + '-' + i}
            onClick={() => onSelect(c)}
          >
            <span>
              {displayName(c.name)}
              <small>
                {c.id.startsWith('ZA:ear-') ? 'Focused ear study · Z-Anatomy' : isThoraxFit(c.id) || isEstimatedThoraxNerve(c.id) ? 'Reconstructed · Approximate' : isComparison(c.id) ? 'Source comparison' : isGuide(c.id) ? 'Illustrative 3D guide' : c.id.startsWith('GROUP:')
                  ? 'Muscle group'
                  : [familiar(c.name).label, c.id.startsWith('MUSCLE:') ? 'Both heads' : c.id]
                      .filter(Boolean)
                      .join(' · ')}
              </small>
            </span>
            <span>
              {c.elements.length} {c.elements.length === 1 ? 'piece' : 'pieces'}
            </span>
            <ArrowUpLeft />
          </button>
        ))}
      </div>
      <div className="dialog-foot">
        <span>
          {atlas.version === boneSource.dataset ? boneSource.dataset : edition(atlas.sex ?? 'male').dataset}
        </span>
        <span>{'↑ ↓ Navigate · ↵ Open'}</span>
      </div>
    </Modal>
  );
}
