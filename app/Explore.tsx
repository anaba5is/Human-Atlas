import { familiar, groupDescription } from './common-names';
import { held } from './dissection';
import { boneNote } from './bone-notes';
import { medicalCard } from './medical-notes';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  ArrowUpRight,
  ArrowUpLeft,
  Bookmark,
  BookmarkCheck,
  Box,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Info,
  Layers3,
  LocateFixed,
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
  described,
  explanation,
  provenanceLabel,
} from './anatomy';
import { displayName, getRegions, searchAtlas } from './discovery';
import { findNeighbors, neighborPartId } from './neighbors';

import { Close, IconButton, Modal, SystemGlyph } from './controls';
import { boneSource } from './osteology';
import { getHdStatus, subscribeHdStatus } from './scene';
import type { Region } from './studio';
import { abdomenLayers } from './abdomen-layers';
import { lowerLimbLayers, upperLimbLayers } from './limb-layers';
import { thoraxLayers } from './thorax-layers';

type LayerProps = {
  atlas: Atlas;
  sex: Sex;
  bones: boolean;
  switchBones: (value: boolean) => void;

  systems: SystemId[];
  regions: Region[];
  activeRegion?: string;
  lungLayer: NonNullable<SceneState['lungLayer']>;
  setLungLayer: (layer: NonNullable<SceneState['lungLayer']>) => void;
  thoraxDepth?: number;
  setThoraxDepth: (depth?: number) => void;
  abdomenDepth?: number;
  setAbdomenDepth: (depth?: number) => void;
  upperLimbDepth?: number;
  setUpperLimbDepth: (depth?: number) => void;
  lowerLimbDepth?: number;
  setLowerLimbDepth: (depth?: number) => void;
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
  lungLayer,
  setLungLayer,
  thoraxDepth,
  setThoraxDepth,
  abdomenDepth,
  setAbdomenDepth,
  upperLimbDepth,
  setUpperLimbDepth,
  lowerLimbDepth,
  setLowerLimbDepth,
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
    for (const p of atlas.parts) c.set(p.system, (c.get(p.system) ?? 0) + 1);
    return c;
  }, [atlas]);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [sex, regionTab]);
  const fitted = selectedPreset !== 'native';
  const layers = thoraxLayers(sex);
  const abdLayers = abdomenLayers(sex);
  const upperLayers = upperLimbLayers(sex);
  const lowerLayers = lowerLimbLayers(sex);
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
                      {regions.find((r) => r.id === activeRegion)?.title}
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
                        <small>{r.description}</small>
                      </span>
                      <ChevronRight />
                    </button>
                    {!bones && activeRegion === 'thorax' && r.id === 'thorax' && (
                      <div className="thorax-peel" role="group" aria-label="Thoracic layers">
                        <div className="thorax-peel-head">
                          <span>Thoracic layers</span>
                          <button
                            type="button"
                            className="thorax-peel-name"
                            title="Advance to next thoracic layer"
                            onClick={() =>
                              setThoraxDepth(
                                thoraxDepth === undefined ? 0 : (thoraxDepth + 1) % layers.length,
                              )
                            }
                          >
                            {thoraxDepth !== undefined
                              ? `${thoraxDepth + 1}/${layers.length} ${layers[thoraxDepth].title}`
                              : `0/${layers.length} Default`}
                          </button>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={layers.length}
                          step={1}
                          value={thoraxDepth === undefined ? 0 : thoraxDepth + 1}
                          aria-label="Thoracic dissection depth"
                          aria-valuetext={
                            thoraxDepth !== undefined
                              ? `${thoraxDepth + 1} of ${layers.length}, ${layers[thoraxDepth].title}`
                              : 'Default thorax view'
                          }
                          onChange={(e) => setThoraxDepth(e.currentTarget.value === '0' ? undefined : Number(e.currentTarget.value)-1)}
                        />
                        {thoraxDepth !== undefined && <small aria-live="polite">{layers[thoraxDepth]?.summary}</small>}
                        <div className="thorax-peel-actions">
                          <button type="button" disabled={thoraxDepth===undefined} onClick={()=>setThoraxDepth(thoraxDepth ? thoraxDepth-1 : undefined)}>Back</button>
                          <button
                            type="button"
                            disabled={thoraxDepth === layers.length - 1}
                            onClick={() =>
                              setThoraxDepth(
                                thoraxDepth === undefined
                                  ? 0
                                  : Math.min(layers.length - 1, thoraxDepth + 1),
                              )
                            }
                          >
                            {thoraxDepth === undefined ? 'Start' : 'Deeper'}
                          </button>
                          <button
                            type="button"
                            disabled={thoraxDepth === undefined}
                            onClick={() => setThoraxDepth(undefined)}
                          >
                            Restore
                          </button>
                        </div>
                      </div>
                    )}
                    {!bones && abdLayers.length > 0 && activeRegion === 'abdomen' && r.id === 'abdomen' && (
                      <div className="thorax-peel" role="group" aria-label="Abdominal layers">
                        <div className="thorax-peel-head">
                          <span>Abdominal layers</span>
                          <button
                            type="button"
                            className="thorax-peel-name"
                            title="Advance to next abdominal layer"
                            onClick={() =>
                              setAbdomenDepth(
                                abdomenDepth === undefined ? 0 : (abdomenDepth + 1) % abdLayers.length,
                              )
                            }
                          >
                            {abdomenDepth !== undefined
                              ? `${abdomenDepth + 1}/${abdLayers.length} ${abdLayers[abdomenDepth].title}`
                              : `0/${abdLayers.length} Default`}
                          </button>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={abdLayers.length}
                          step={1}
                          value={abdomenDepth === undefined ? 0 : abdomenDepth + 1}
                          aria-label="Abdominal dissection depth"
                          aria-valuetext={
                            abdomenDepth !== undefined
                              ? `${abdomenDepth + 1} of ${abdLayers.length}, ${abdLayers[abdomenDepth].title}`
                              : 'Default abdomen view'
                          }
                          onChange={(e) =>
                            setAbdomenDepth(
                              e.currentTarget.value === '0' ? undefined : Number(e.currentTarget.value) - 1,
                            )
                          }
                        />
                        {abdomenDepth !== undefined && (
                          <small aria-live="polite">{abdLayers[abdomenDepth]?.summary}</small>
                        )}
                        <div className="thorax-peel-actions">
                          <button
                            type="button"
                            disabled={abdomenDepth === undefined}
                            onClick={() => setAbdomenDepth(abdomenDepth ? abdomenDepth - 1 : undefined)}
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            disabled={abdomenDepth === abdLayers.length - 1}
                            onClick={() =>
                              setAbdomenDepth(
                                abdomenDepth === undefined
                                  ? 0
                                  : Math.min(abdLayers.length - 1, abdomenDepth + 1),
                              )
                            }
                          >
                            {abdomenDepth === undefined ? 'Start' : 'Deeper'}
                          </button>
                          <button
                            type="button"
                            disabled={abdomenDepth === undefined}
                            onClick={() => setAbdomenDepth(undefined)}
                          >
                            Restore
                          </button>
                        </div>
                      </div>
                    )}
                    {!bones && upperLayers.length > 0 && activeRegion === 'upper-limb' && r.id === 'upper-limb' && (
                      <div className="thorax-peel" role="group" aria-label="Upper limb layers">
                        <div className="thorax-peel-head">
                          <span>Upper limb layers</span>
                          <button
                            type="button"
                            className="thorax-peel-name"
                            title="Advance to next upper limb layer"
                            onClick={() =>
                              setUpperLimbDepth(
                                upperLimbDepth === undefined ? 0 : (upperLimbDepth + 1) % upperLayers.length,
                              )
                            }
                          >
                            {upperLimbDepth !== undefined
                              ? `${upperLimbDepth + 1}/${upperLayers.length} ${upperLayers[upperLimbDepth].title}`
                              : `0/${upperLayers.length} Default`}
                          </button>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={upperLayers.length}
                          step={1}
                          value={upperLimbDepth === undefined ? 0 : upperLimbDepth + 1}
                          aria-label="Upper limb dissection depth"
                          aria-valuetext={
                            upperLimbDepth !== undefined
                              ? `${upperLimbDepth + 1} of ${upperLayers.length}, ${upperLayers[upperLimbDepth].title}`
                              : 'Default upper limb view'
                          }
                          onChange={(e) =>
                            setUpperLimbDepth(
                              e.currentTarget.value === '0' ? undefined : Number(e.currentTarget.value) - 1,
                            )
                          }
                        />
                        {upperLimbDepth !== undefined && (
                          <small aria-live="polite">{upperLayers[upperLimbDepth]?.summary}</small>
                        )}
                        <div className="thorax-peel-actions">
                          <button
                            type="button"
                            disabled={upperLimbDepth === undefined}
                            onClick={() => setUpperLimbDepth(upperLimbDepth ? upperLimbDepth - 1 : undefined)}
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            disabled={upperLimbDepth === upperLayers.length - 1}
                            onClick={() =>
                              setUpperLimbDepth(
                                upperLimbDepth === undefined
                                  ? 0
                                  : Math.min(upperLayers.length - 1, upperLimbDepth + 1),
                              )
                            }
                          >
                            {upperLimbDepth === undefined ? 'Start' : 'Deeper'}
                          </button>
                          <button
                            type="button"
                            disabled={upperLimbDepth === undefined}
                            onClick={() => setUpperLimbDepth(undefined)}
                          >
                            Restore
                          </button>
                        </div>
                      </div>
                    )}
                    {!bones && lowerLayers.length > 0 && activeRegion === 'lower-limb' && r.id === 'lower-limb' && (
                      <div className="thorax-peel" role="group" aria-label="Lower limb layers">
                        <div className="thorax-peel-head">
                          <span>Lower limb layers</span>
                          <button
                            type="button"
                            className="thorax-peel-name"
                            title="Advance to next lower limb layer"
                            onClick={() =>
                              setLowerLimbDepth(
                                lowerLimbDepth === undefined ? 0 : (lowerLimbDepth + 1) % lowerLayers.length,
                              )
                            }
                          >
                            {lowerLimbDepth !== undefined
                              ? `${lowerLimbDepth + 1}/${lowerLayers.length} ${lowerLayers[lowerLimbDepth].title}`
                              : `0/${lowerLayers.length} Default`}
                          </button>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={lowerLayers.length}
                          step={1}
                          value={lowerLimbDepth === undefined ? 0 : lowerLimbDepth + 1}
                          aria-label="Lower limb dissection depth"
                          aria-valuetext={
                            lowerLimbDepth !== undefined
                              ? `${lowerLimbDepth + 1} of ${lowerLayers.length}, ${lowerLayers[lowerLimbDepth].title}`
                              : 'Default lower limb view'
                          }
                          onChange={(e) =>
                            setLowerLimbDepth(
                              e.currentTarget.value === '0' ? undefined : Number(e.currentTarget.value) - 1,
                            )
                          }
                        />
                        {lowerLimbDepth !== undefined && (
                          <small aria-live="polite">{lowerLayers[lowerLimbDepth]?.summary}</small>
                        )}
                        <div className="thorax-peel-actions">
                          <button
                            type="button"
                            disabled={lowerLimbDepth === undefined}
                            onClick={() => setLowerLimbDepth(lowerLimbDepth ? lowerLimbDepth - 1 : undefined)}
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            disabled={lowerLimbDepth === lowerLayers.length - 1}
                            onClick={() =>
                              setLowerLimbDepth(
                                lowerLimbDepth === undefined
                                  ? 0
                                  : Math.min(lowerLayers.length - 1, lowerLimbDepth + 1),
                              )
                            }
                          >
                            {lowerLimbDepth === undefined ? 'Start' : 'Deeper'}
                          </button>
                          <button
                            type="button"
                            disabled={lowerLimbDepth === undefined}
                            onClick={() => setLowerLimbDepth(undefined)}
                          >
                            Restore
                          </button>
                        </div>
                      </div>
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
                      <IconButton title={`${'Show'} ${name}`} active={on} onClick={() => toggle(id, false)}>
                        {on ? <Eye /> : <EyeOff />}
                      </IconButton>
                    </div>
                  );
                })}
          </div>
        </>
      )}
      {!bones && activeRegion === 'lungs' && (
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
  onSelect,
  onClose,
}: {
  atlas: Atlas;

  pins: Concept[];
  onSelect: (c: Concept) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [row, setRow] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const matches = useMemo(() => {
    if (bookmarked) return pins;
    return searchAtlas(atlas, query);
  }, [atlas, query, bookmarked, pins]);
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
            if (e.key === 'Enter' && matches[row]) {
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
              <small>{c.id.startsWith('GROUP:') ? 'Muscle group' : [familiar(c.name).label,c.id.startsWith('MUSCLE:') ? 'Both heads' : c.id].filter(Boolean).join(' · ')}</small>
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

const GENERIC_PARENT_CONCEPT =
  /^(body|human body|organ|organ system|organ component|organ part|anatomical|subdivision of|segment of|set of|zone of|portion of|tree organ|vascular tree|arterial tree|venous tree|systemic|blood vasculature|vasculature|cardiovascular|musculoskeletal|skeletal system|muscular system|nervous system|respiratory system|digestive system|urinary system|reproductive system|endocrine system|lymphatic system|integumentary system|connective tissue|wall of|cavity of|trunk of|branch of|tributary of)/i;

function stripSideLabel(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s*\((?:left|right)\)\s*$/g, '')
    .replace(/^(?:left|right)\s+/g, '')
    .trim();
}

function lookupCard(name: string) {
  return medicalCard(name) ?? medicalCard(displayName(name));
}

export function Details({
  atlas,
  concept,

  scene,
  onClose,
  onSelect,
  focus,
  anchor,
  restorePart,
  isolate,
  hide,
  pinned,
  pin,
}: {
  atlas: Atlas;
  concept: Concept;

  scene: SceneState;
  onClose: () => void;
  onSelect: (id: string) => void;
  focus: () => void;
  anchor: () => void;
  restorePart: () => void;
  isolate: () => void;
  hide: () => void;
  pinned: boolean;
  pin: () => void;
}) {
  const parts = useMemo(() => {
    const lookup = new Map(atlas.parts.map((p) => [p.id, p]));
    return concept.elements.map((id) => lookup.get(id)!).filter(Boolean);
  }, [concept, atlas]);
  const visiblePartIds = useMemo(() => {
    const enabled = new Set(scene.visible);
    const hiddenSet = new Set(scene.hidden ?? []);
    const onlySet = scene.only?.length ? new Set(scene.only) : undefined;
    const set = new Set<string>();
    for (const p of atlas.parts) {
      if (!enabled.has(p.system)) continue;
      if (hiddenSet.has(p.id)) continue;
      if (onlySet && !onlySet.has(p.id)) continue;
      set.add(p.id);
    }
    return set;
  }, [atlas, scene.visible, scene.hidden, scene.only]);
  const neighbors = useMemo(
    () => findNeighbors(atlas, concept, visiblePartIds, 6),
    [atlas, concept, visiblePartIds],
  );
  const hd = useSyncExternalStore(subscribeHdStatus, getHdStatus, getHdStatus);
  const regions = useMemo(
    () => getRegions(atlas).slice().sort((a, b) => a.elements.length - b.elements.length),
    [atlas],
  );
  const first = parts[0];
  const inspectorLookup = useMemo(() => {
    if (!first) {
      return {
        card: undefined,
        cardParent: undefined as Concept | undefined,
        descParent: undefined as Concept | undefined,
        parentGroup: undefined as Concept | undefined,
        region: undefined as Region | undefined,
      };
    }
    const gText = groupDescription(concept.id);
    if (gText) {
      return {
        card: undefined,
        cardParent: undefined as Concept | undefined,
        descParent: undefined as Concept | undefined,
        parentGroup: undefined as Concept | undefined,
        region: undefined as Region | undefined,
      };
    }

    // 1. Direct match on concept name, normalized display name, single-part name, or exact-element alias.
    let directCard = lookupCard(concept.name);
    if (!directCard && concept.elements.length === 1) {
      directCard = lookupCard(first.name);
    }
    if (!directCard) {
      const alias = atlas.concepts.find(
        (c) =>
          c.id !== concept.id &&
          c.elements.length === concept.elements.length &&
          c.elements.includes(first.id) &&
          concept.elements.every((el) => c.elements.includes(el)) &&
          Boolean(lookupCard(c.name)),
      );
      if (alias) directCard = lookupCard(alias.name);
    }
    if (directCard) {
      return {
        card: directCard,
        cardParent: undefined as Concept | undefined,
        descParent: undefined as Concept | undefined,
        parentGroup: undefined as Concept | undefined,
        region: undefined as Region | undefined,
      };
    }

    // 2. Preserve structure-specific explanations rather than overriding them with a broader parent card.
    const hasOwnDescription =
      described(concept.name) || (concept.elements.length === 1 && described(first.name));
    const region = regions.find((r) => concept.elements.every((el) => r.elements.includes(el)));
    if (hasOwnDescription) {
      return {
        card: undefined,
        cardParent: undefined as Concept | undefined,
        descParent: undefined as Concept | undefined,
        parentGroup: undefined as Concept | undefined,
        region,
      };
    }

    // 3. Find smallest meaningful enclosing anatomical parent concept in atlas.concepts.
    const baseName = stripSideLabel(displayName(concept.name));
    const enclosing = atlas.concepts
      .filter(
        (c) =>
          c.id !== concept.id &&
          c.elements.length > concept.elements.length &&
          c.elements.length <= 120 &&
          c.elements.includes(first.id) &&
          concept.elements.every((el) => c.elements.includes(el)) &&
          !GENERIC_PARENT_CONCEPT.test(c.name) &&
          stripSideLabel(displayName(c.name)) !== baseName,
      )
      .sort((a, b) => a.elements.length - b.elements.length);

    const cardParent = enclosing.find((c) => Boolean(lookupCard(c.name)));
    if (cardParent) {
      return {
        card: lookupCard(cardParent.name),
        cardParent,
        descParent: undefined as Concept | undefined,
        parentGroup: cardParent,
        region,
      };
    }

    const descParent = enclosing.find((c) => described(c.name));
    return {
      card: undefined,
      cardParent: undefined as Concept | undefined,
      descParent,
      parentGroup: descParent ?? enclosing[0],
      region,
    };
  }, [atlas.concepts, concept, first, regions]);
  if (!first) return null;
  const hdActive =
    scene.isolate && hd.active && parts.some((p) => hd.partIds.includes(p.id));
  const isBoneHub = atlas.version === boneSource.dataset;
  const source = isBoneHub ? boneSource : edition(atlas.sex ?? 'male');
  const prov = provenanceLabel(
    atlas.sex,
    parts.map((p) => p.id),
    isBoneHub,
  );
  const syss = new Set(parts.map((m) => m.system));
  const id = first.system;
  const sources = new Set(parts.map(p=>{
    if(isBoneHub) return boneSource.dataset;
    if(p.id.startsWith('BH:COSTAL_')) return 'Female rib and sternum landmarks · BoneHub + HRA';
    if(p.id==='FIT:diaphragm') return 'Female organ boundaries · HRA + CT Lite';
    if(p.id==='FIT:fibrous-pericardium') return 'Derived heart envelope · BodyParts3D';
    if(p.fittedSource==='CT') return 'TotalSegmentator CT';
    if(p.id.startsWith('BH:')) return 'BoneHub · Visible Human Female';
    if(p.id.startsWith('ZA:')) return 'Z-Anatomy · CC BY-SA 4.0';
    if(p.id.startsWith('VHF')) return 'Andreassen et al. · Female lower limb';
    if(p.id.startsWith('FIT:visceral-pleura')) return 'Derived shell · HuBMAP male lung';
    if(p.fittedSource==='HRA') return 'HuBMAP · Visible Human Male';
    if(p.fittedSource==='BodyParts3D') return 'BodyParts3D · Male';
    return source.dataset;
  }));
  const actual = [...sources].join(' + ');
  const donor = !isBoneHub && parts.some(p=>p.fittedSource || p.id.startsWith('BH:'));
  const mixed = sources.size > 1;
  const donorName = actual;
  const derived = parts.find(p => p.id.startsWith('BH:COSTAL_') || p.id === 'FIT:diaphragm' ||
    p.id === 'FIT:fibrous-pericardium' || p.id.startsWith('FIT:visceral-pleura'));
  const explanationOfFit = derived?.id === 'FIT:diaphragm'
    ? 'Estimated dome from adjacent female organs. The openings are approximate. Individual attachments, crura and the central tendon are not modeled.'
    : derived?.id.startsWith('BH:COSTAL_')
      ? 'Reconstructed arches follow female rib and sternum landmarks. The cartilage was not directly segmented.'
      : derived ? 'Estimated from the adjacent organ surface. The shell thickness is illustrative.'
      : 'Placement is approximate. See the source details below.';
  const note = isBoneHub ? boneNote(concept.name) : undefined;
  const groupText = groupDescription(concept.id);
  const common = familiar(concept.name).label;
  const { card, cardParent, descParent, parentGroup, region } = inspectorLookup;
  const ownDescribed =
    described(concept.name) || (concept.elements.length === 1 && described(first.name));
  const ownDescription =
    described(concept.name)
      ? explanation(concept.name, id, atlas.sex)
      : concept.elements.length === 1 && described(first.name)
        ? explanation(first.name, id, atlas.sex)
        : '';
  const fallbackContextLabel =
    parentGroup && region
      ? `Part of ${displayName(parentGroup.name)} · ${region.title}`
      : parentGroup
        ? `Part of ${displayName(parentGroup.name)}`
        : region
          ? `${region.title} · ${systemName(id)}`
          : `${systemName(id)} overview`;
  const description =
    groupText ??
    note?.text ??
    (ownDescribed
      ? ownDescription
      : descParent
        ? explanation(descParent.name, id, atlas.sex)
        : parentGroup
          ? `Anatomical subdivision of ${displayName(parentGroup.name)} in ${systemName(id)} (${prov.label.toLowerCase()} source).`
          : region
            ? `Individually labeled structure in ${region.title} (${prov.label.toLowerCase()} source).`
            : syss.size === 1
              ? explanation(concept.name, id, atlas.sex)
              : '');
  return (
    <aside key={concept.id} className="details panel reader" aria-label={'Selected structure'}>
      <div className="panel-head">
        <span className="detail-type">
          <SystemGlyph id={id} />
          {scene.isolate && <strong role="status">Isolated · </strong>}
          {syss.size === 1 ? systemName(id) : 'Anatomy'}
        </span>
        <IconButton title={pinned ? 'Remove bookmark' : 'Save structure'} onClick={pin} active={pinned}>
          {pinned ? <BookmarkCheck /> : <Bookmark />}
        </IconButton>
        <Close label={'Clear selection'} onClick={onClose} />
      </div>
      <div className="reader-scroll">
        <h2>{displayName(concept.name)}</h2>
        {common && <div className="common-name">{common}</div>}
        {donor && (
          <div className="organ-origin">
            <strong>
              {derived ? 'Reconstructed surface' : mixed ? 'Includes fitted surfaces' : 'Fitted reference'} · {donorName}
            </strong>
            <span>{explanationOfFit}</span>
          </div>
        )}
        {card ? (
          <>
            {cardParent && (
              <span className="category">
                {region
                  ? `Part of ${displayName(cardParent.name)} · ${region.title}`
                  : `Part of ${displayName(cardParent.name)}`}
              </span>
            )}
            <p className="medical-summary">{card.summary}</p>
            {(card.function || card.attachments || card.innervation || card.bloodSupply) && (
              <dl className="medical-facts">
                {card.function && (
                  <div className="medical-fact">
                    <dt>Function</dt>
                    <dd>{card.function}</dd>
                  </div>
                )}
                {card.attachments && (
                  <div className="medical-fact">
                    <dt>Attachments</dt>
                    <dd>{card.attachments}</dd>
                  </div>
                )}
                {card.innervation && (
                  <div className="medical-fact">
                    <dt>Innervation</dt>
                    <dd>{card.innervation}</dd>
                  </div>
                )}
                {card.bloodSupply && (
                  <div className="medical-fact">
                    <dt>Vascular</dt>
                    <dd>{card.bloodSupply}</dd>
                  </div>
                )}
              </dl>
            )}
            {card.clinical && (
              <div className="medical-clinical">
                <strong>Clinical</strong>
                <p>{card.clinical}</p>
              </div>
            )}
          </>
        ) : (
          <>
            {description && !groupText && !note && !ownDescribed && (
              <span className="category">{fallbackContextLabel}</span>
            )}
            {description && <p>{description}</p>}
          </>
        )}
        {note && (
          <a className="ref-link" href={note.url} rel="noreferrer" target="_blank">
            {note.url.includes('openstax') ? 'Read in OpenStax' : 'Specimen notes'}
            <ArrowUpRight />
          </a>
        )}
        {neighbors.length > 0 && (
          <section
            className="members"
            aria-label="Spatial relations"
            style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid var(--line)' }}
          >
            <div
              style={{
                fontSize: '11.5px',
                fontWeight: 500,
                color: 'var(--muted)',
                marginBottom: 6,
              }}
            >
              Spatial relations
            </div>
            {neighbors.map((n) => {
              const targetId = neighborPartId(atlas, n, visiblePartIds);
              return (
                <button
                  key={`${n.direction}-${n.concept.id}-${n.concept.name}`}
                  type="button"
                  onClick={() => targetId && onSelect(targetId)}
                  style={{
                    minHeight: 32,
                    paddingBlock: 5,
                    gap: 10,
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      width: 64,
                      flexShrink: 0,
                      fontSize: '11px',
                      fontWeight: 500,
                      color: 'var(--muted)',
                    }}
                  >
                    {n.direction}
                  </span>
                  <span style={{ flex: 1, textAlign: 'start' }}>
                    {displayName(n.concept.name)}
                  </span>
                  <ChevronRight style={{ flexShrink: 0, opacity: 0.45 }} />
                </button>
              );
            })}
          </section>
        )}
        <dl className="meta-grid">
          <dt>{'Atlas reference'}</dt>
          <dd dir="ltr">{groupText ? 'Muscle group' : concept.id.startsWith('MUSCLE:') ? 'Combined heads' : concept.id}</dd>
          <dt>{'Source'}</dt>
          <dd>{actual}</dd>
          <dt>{'Provenance'}</dt>
          <dd title={prov.detail}>
            {prov.label}
            {hdActive && (
              <span
                className="hd-tag"
                title={`High-detail isolated mesh (${hd.hdTris.toLocaleString('en-US')} triangles vs ${hd.baseTris.toLocaleString('en-US')} whole-body)`}
                style={{
                  marginLeft: '0.45em',
                  fontSize: '0.75em',
                  letterSpacing: '0.04em',
                  opacity: 0.62,
                  fontWeight: 500,
                }}
              >
                HD
              </span>
            )}
          </dd>
        </dl>
        {parts.length > 1 && (
          <details className="members" open={groupText ? true : undefined}>
            <summary>
              {'Included structures'} ({parts.length}) <ChevronDown />
            </summary>
            {parts.map((p) => (
              <button key={p.id} onClick={() => onSelect(p.id)}>
                {displayName(p.name)}
                <ChevronRight />
              </button>
            ))}
          </details>
        )}
        <a className="ref-link" href="./ATTRIBUTION.md" rel="noreferrer" target="_blank">
          {'Source & credits'}
          <ArrowUpRight />
        </a>
      </div>
      <div className="detail-actions">
        {scene.dissection && !scene.isolate && (
          <div className="actions-row dissection-actions">
            <button className="outline" onClick={anchor} aria-pressed={held(scene)}>
              {held(scene) ? 'Release anchor' : 'Hold in place'}
            </button>
            {concept.elements.some((el) => !!scene.offsets?.[el]) && (
              <button className="outline" onClick={restorePart}>
                <Undo2 />
                {concept.elements.length > 1
                  ? concept.id.startsWith('SYS:')
                    ? 'Return system'
                    : 'Return organ'
                  : 'Return part'}
              </button>
            )}
          </div>
        )}
        <button className="primary" onClick={isolate}>
          {scene.isolate ? <Layers3 /> : <Box />}
          {scene.isolate
            ? scene.explode === 1
              ? 'Back to inventory'
              : scene.explode
                ? 'Back to exploded view'
                : 'Show surrounding anatomy'
            : 'Isolate structure'}
        </button>
        <div className="actions-row">
          <button className="outline" onClick={focus}>
            <LocateFixed />
            {scene.explode ? 'In body' : 'Focus'}
          </button>
          <button className="outline" onClick={hide}>
            <EyeOff />
            {'Hide'}
          </button>
        </div>
      </div>
    </aside>
  );
}
