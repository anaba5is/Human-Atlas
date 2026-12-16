import { useEffect, useMemo, useRef, useState } from 'react';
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
  edition_,
  described,
  explanation,
} from './anatomy';
import { displayName, searchAtlas } from './discovery';
import { say, type Language, type Phrase } from './i18n';
import { Close, IconButton, Modal, SystemGlyph } from './controls';
import type { Region } from './studio';

type LayerProps = {
  atlas: Atlas;
  sex: Sex;
  language: Language;
  systems: SystemId[];
  regions: Region[];
  activeRegion?: string;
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
  regionTab: boolean;
  setTab: (tab: boolean) => void;
};
export function Layers({
  atlas,
  sex,
  language: l,
  systems,
  regions,
  activeRegion,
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
  regionTab,
  setTab,
}: LayerProps) {
  const ar = l === 'ar',
    t = (key: Phrase) => say(l, key);
  const counts = useMemo(() => {
    const c = new Map<SystemId, number>();
    for (const p of atlas.parts) c.set(p.system, (c.get(p.system) ?? 0) + 1);
    return c;
  }, [atlas]);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [sex, regionTab]);
  const fitted = systems.includes('borrowed') || systems.includes('donor-muscle');
  return (
    <aside className={`layers panel ${collapsed ? 'collapsed' : ''}`} aria-label={t('anatomicalLayers')}>
      <div className="body-picker" role="group" aria-label={t('referenceBodyLabel')}>
        {(['male', 'female'] as const).map((s) => (
          <button key={s} onClick={() => setSex(s)} aria-pressed={s === sex}>
            {s === 'male' ? <Mars /> : <Venus />}
            {edition_(s, l).label}
          </button>
        ))}
        <IconButton title={t('closeSystems')} className="collapse" onClick={onClose}>
          <PanelLeftClose />
        </IconButton>
      </div>
      <div className="tabs">
        <button aria-pressed={!regionTab} onClick={() => setTab(false)}>
          {t('systems')}
          <span>{counts.size}</span>
        </button>
        <button aria-pressed={regionTab} onClick={() => setTab(true)}>
          {ar ? 'المناطق' : 'Regions'}
          <span>{regions.length}</span>
        </button>
      </div>
      {regionTab ? (
        <button className={`region-all ${!activeRegion ? 'selected' : ''}`} onClick={() => setRegion()}>
          <Scan />
          {ar ? 'الجسم بالكامل' : 'Whole body'}
          {!activeRegion && <Check />}
        </button>
      ) : (
        <div className="presets">
          <label>
            <Layers3 />
            <select
              aria-label={ar ? 'مجموعة الطبقات' : 'Layer preset'}
              value={selectedPreset}
              onChange={(e) => preset(e.target.value)}
            >
              <option value="default">{ar ? 'الوضع الأساسي' : 'Default layers'}</option>
              <option value="all">
                {ar ? 'كل الأجهزة' : sex === 'female' ? 'All native systems' : 'All systems'}
              </option>
              <option value="organs">{ar ? 'الأعضاء الداخلية' : 'Internal organs'}</option>
              <option value="skeleton">{t('presetSkeleton')}</option>
              <option value="vascular">{ar ? 'الأوعية الدموية' : 'Blood vessels'}</option>
              {sex === 'female' && (
                <option value="supplement">{ar ? 'إضافة عظام وعضلات مرجعية' : 'With fitted anatomy'}</option>
              )}
              {selectedPreset === 'custom' && (
                <option disabled value="custom">
                  {ar ? 'طبقات مخصصة' : 'Custom layers'}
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
            title={visibleCount > 0 ? t('hideAll') : ar ? 'إظهار الكل' : 'Show all'}
            onClick={() => preset(visibleCount > 0 ? 'none' : 'all')}
          >
            {visibleCount > 0 ? <EyeOff /> : <Eye />}
          </IconButton>
        </div>
      )}
      {sex === 'female' && !regionTab && (
        <div className="coverage">
          <button
            onClick={() => preset(fitted ? 'default' : 'supplement')}
            aria-pressed={fitted}
            title={ar ? 'مصدر إضافي' : 'Fitted male bones and donor leg muscles'}
          >
            {fitted ? <Check /> : <Layers3 />}
            {fitted
              ? ar
                ? 'عرض المرجع الأصلي'
                : 'Restore native model'
              : ar
                ? 'إضافة عظام وعضلات'
                : 'Add fitted bones & muscles'}
          </button>
          <IconButton title={ar ? 'المصادر' : 'Model coverage & sources'} onClick={onInfo}>
            <Info />
          </IconButton>
        </div>
      )}
      <div
        className="system-list"
        ref={list}
        tabIndex={0}
        aria-label={regionTab ? (ar ? 'المناطق' : 'Regions') : t('systems')}
      >
        {regionTab
          ? regions.map((r) => (
              <button
                key={r.id}
                className="region-row"
                aria-pressed={activeRegion === r.id}
                onClick={() => setRegion(r)}
              >
                <img src={`/plates/${sex}-${r.id}.png`} alt="" loading="lazy" />
                <span>
                  <strong>{r.title}</strong>
                  <small>{r.description}</small>
                </span>
                <ChevronRight />
              </button>
            ))
          : SYSTEMS.map(({ id }) => {
              const count = counts.get(id);
              if (!count) return null;
              const name = systemName(id, l),
                on = systems.includes(id);
              return (
                <div className={`system-row ${on ? 'enabled' : ''}`} key={id}>
                  <button
                    className="system-name"
                    onClick={() => toggle(id, true)}
                    title={`${t('showOnly')} ${name}`}
                  >
                    <SystemGlyph id={id} />
                    <span>{name}</span>
                    <small>{count}</small>
                  </button>
                  <IconButton title={`${t('show')} ${name}`} active={on} onClick={() => toggle(id, false)}>
                    {on ? <Eye /> : <EyeOff />}
                  </IconButton>
                </div>
              );
            })}
      </div>
      <footer className="layer-foot">
        {hidden ? (
          <button className="restore" onClick={restore}>
            <Undo2 />
            {ar ? 'استعادة' : 'Restore hidden'} ({hidden})
          </button>
        ) : (
          <span>
            <b>{visibleCount.toLocaleString('en-US')}</b> {ar ? 'قطعة ظاهرة' : 'visible parts'}
          </span>
        )}
        <button onClick={() => preset('default')}>{t('reset')}</button>
      </footer>
    </aside>
  );
}

export function SearchDialog({
  atlas,
  language: l,
  pins,
  onSelect,
  onClose,
}: {
  atlas: Atlas;
  language: Language;
  pins: Concept[];
  onSelect: (c: Concept) => void;
  onClose: () => void;
}) {
  const ar = l === 'ar',
    t = (key: Phrase) => say(l, key);
  const [query, setQuery] = useState('');
  const [row, setRow] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const matches = useMemo(() => {
    if (bookmarked) return pins;
    return searchAtlas(atlas, query, l);
  }, [atlas, query, l, bookmarked, pins]);
  useEffect(() => {
    list.current?.children[row]?.scrollIntoView({ block: 'nearest' });
  }, [row, query, bookmarked]);
  return (
    <Modal kind="search-modal" label={t('findAnatomy')} onClose={onClose}>
      <div className="search-input">
        <Search />
        <input
          type="search"
          data-autofocus
          placeholder={ar ? t('searchPlaceholder') : 'Search anatomy, abbreviations or IDs'}
          value={query}
          aria-label={t('searchNamed')}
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
        <Close onClick={onClose} label={t('closeSearch')} />
      </div>
      <div className="search-subhead">
        <span>
          {bookmarked
            ? ar
              ? 'المحفوظات'
              : 'Saved structures'
            : query
              ? ar
                ? 'النتائج'
                : 'Results'
              : ar
                ? 'الاقتراحات'
                : 'Suggested structures'}
        </span>
        <button
          aria-pressed={bookmarked}
          onClick={() => {
            setRow(0);
            setBookmarked(!bookmarked);
          }}
        >
          <Bookmark /> {ar ? 'المحفوظات' : 'Saved'} · {pins.length}
        </button>
      </div>
      {!matches.length && (
        <p className="empty">
          {bookmarked
            ? ar
              ? 'احفظ تركيبًا من لوحة التفاصيل.'
              : 'Save structures from the details panel for this reference body.'
            : t('noMatches')}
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
              {displayName(c.name, l)}
              <small>{c.id}</small>
            </span>
            <span>
              {c.elements.length} {c.elements.length === 1 ? t('piece') : t('pieces_plural')}
            </span>
            <ArrowUpLeft />
          </button>
        ))}
      </div>
      <div className="dialog-foot">
        <span>{edition_(atlas.sex ?? 'male', l).dataset}</span>
        <span>{ar ? '↑ ↓ للتنقل' : '↑ ↓ Navigate · ↵ Open'}</span>
      </div>
    </Modal>
  );
}

export function Details({
  atlas,
  concept,
  language: l,
  scene,
  onClose,
  onSelect,
  focus,
  isolate,
  hide,
  pinned,
  pin,
}: {
  atlas: Atlas;
  concept: Concept;
  language: Language;
  scene: SceneState;
  onClose: () => void;
  onSelect: (id: string) => void;
  focus: () => void;
  isolate: () => void;
  hide: () => void;
  pinned: boolean;
  pin: () => void;
}) {
  const ar = l === 'ar',
    t = (key: Phrase) => say(l, key);
  const parts = useMemo(() => {
    const lookup = new Map(atlas.parts.map((p) => [p.id, p]));
    return concept.elements.map((id) => lookup.get(id)!).filter(Boolean);
  }, [concept, atlas]);
  const first = parts[0];
  if (!first) return null;
  const source = edition_(atlas.sex ?? 'male', l);
  const syss = new Set(parts.map((m) => m.system));
  const id = first.system;
  const actual = syss.has('borrowed')
    ? ar
      ? 'عظام مشتقة من مرجع الذكر'
      : 'Fitted bones · BodyParts3D'
    : syss.has('donor-muscle')
      ? ar
        ? 'عضلات من متبرعة'
        : 'Donor leg muscles · Andreassen et al.'
      : source.dataset;
  const description =
    described(concept.name) || syss.size === 1 ? explanation(concept.name, id, atlas.sex, l) : '';
  return (
    <aside key={concept.id} className="details panel reader" aria-label={t('selectedStructure')}>
      <div className="panel-head">
        <span className="detail-type">
          <SystemGlyph id={id} />
          {syss.size === 1 ? systemName(id, l) : t('anatomy')}
        </span>
        <IconButton
          title={pinned ? (ar ? 'إزالة من المحفوظات' : 'Remove bookmark') : ar ? 'حفظ' : 'Save structure'}
          onClick={pin}
          active={pinned}
        >
          {pinned ? <BookmarkCheck /> : <Bookmark />}
        </IconButton>
        <Close label={t('clearSelection')} onClick={onClose} />
      </div>
      <div className="reader-scroll">
        <h2>{displayName(concept.name, l)}</h2>
        {ar && <p dir="ltr">{concept.name}</p>}
        {description && !described(concept.name) && (
          <span className="category">{ar ? 'نظرة عامة' : 'System overview'}</span>
        )}
        {description && <p>{description}</p>}
        <dl className="meta-grid">
          <dt>{t('atlasReference')}</dt>
          <dd dir="ltr">{concept.id}</dd>
          <dt>{t('sourceHeading')}</dt>
          <dd>{actual}</dd>
        </dl>
        {parts.length > 1 && (
          <details className="members">
            <summary>
              {t('includedStructures')} ({parts.length}) <ChevronDown />
            </summary>
            {parts.map((p) => (
              <button key={p.id} onClick={() => onSelect(p.id)}>
                {displayName(p.name, l)}
                <ChevronRight />
              </button>
            ))}
          </details>
        )}
        <a className="ref-link" href="/ATTRIBUTION.md" rel="noreferrer" target="_blank">
          {t('sourceCredits')}
          <ArrowUpRight />
        </a>
      </div>
      <div className="detail-actions">
        <button className="primary" onClick={isolate}>
          {scene.isolate ? <Layers3 /> : <Box />}
          {scene.isolate ? t('showSurrounding') : t('isolate')}
        </button>
        <div className="actions-row">
          <button className="outline" onClick={focus}>
            <LocateFixed />
            {ar ? 'تركيز' : 'Focus'}
          </button>
          <button className="outline" onClick={hide}>
            <EyeOff />
            {ar ? 'إخفاء' : 'Hide'}
          </button>
        </div>
      </div>
    </aside>
  );
}
