import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Box,
  Check,
  ChevronDown,
  CircleHelp,
  Compass,
  Copy,
  EyeOff,
  GraduationCap,
  Hand,
  Info,
  Layers3,
  Maximize,
  Minimize,
  Minus,
  Moon,
  Mouse,
  Orbit,
  Pause,
  Plus,
  RotateCcw,
  RotateCw,
  ScanLine,
  Search,
  Sun,
  Undo2,
  X,
} from 'lucide-react';
import { registerAtlasTools } from './agent-tools';
import {
  type Atlas,
  type CameraCommand,
  type Concept,
  type SceneState,
  type Sex,
  type SystemId,
  type View,
  edition,
  edition_,
} from './anatomy';
import { type Language, type Phrase, say, direction } from './i18n';
import { displayName, getRegions, prepareAtlas } from './discovery';
import { Close, IconButton, Modal, ViewCube } from './controls';
import { Details, Layers, SearchDialog } from './Explore';
import { Library, Study } from './Study';
import { PRACTICALS } from './practicals';
import {
  type Session,
  type RecordsByLesson,
  type Region,
  begin,
  initial,
  lessonScene,
  readLocal,
  writeLocal,
  organs,
  visibleIds,
  verifiedScene,
} from './studio';
import AnatomyScene from './scene';
import { cubeRotation } from './scene-math';

const urlParams = new URLSearchParams(location.search);
const firstLesson = PRACTICALS.find((l) => l.id === urlParams.get('practical'));
const startingRun = firstLesson
  ? begin(firstLesson, urlParams.has('quiz') ? 'quiz' : 'learn', Number(urlParams.get('step')) - 1)
  : null;
const startingSex: Sex =
  (urlParams.get('body') ?? readLocal('body', 'male' as Sex)) === 'female' ? 'female' : 'male';
const compactQuery = '(max-width: 850px), (max-height: 550px)';
type Overlay = 'search' | 'library' | 'info' | null;
const cache = new Map<Sex, Atlas>();

export default function Home() {
  const [sex, setSex] = useState<Sex>(startingSex);
  const [lang, setLang] = useState<Language>(() =>
    readLocal('language', 'en' as Language) === 'ar' ? 'ar' : 'en',
  );
  const [dark, setDark] = useState(() => readLocal('dark', false));
  const [room, setRoom] = useState(() => matchMedia(compactQuery).matches);
  const [closed, setClosed] = useState(room);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [run, setRun] = useState<Session | null>(startingRun);
  const [records, setRecords] = useState<RecordsByLesson>(() => readLocal('lessons', {}));
  const body = run?.lesson.sex ?? sex;
  const [asset, setAsset] = useState<Atlas | null>(null);
  const atlas = asset?.sex === body ? asset : null;
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [scene, setScene] = useState<SceneState>(() =>
    startingRun ? lessonScene(startingRun, 0) : initial(sex),
  );
  const [chosen, setChosen] = useState<Concept | null>(null);
  const [inspect, setInspect] = useState('');
  const [regionId, setRegionId] = useState<string>();
  const [regionTab, setRegionTab] = useState(false);
  const [presetId, setPresetId] = useState('default');
  const [pins, setPins] = useState<Record<Sex, Concept[]>>(() => readLocal('pins', { male: [], female: [] }));
  const [hidden, setHidden] = useState<string[]>([]);
  const [fullscreen, setFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [frame, setFrame] = useState({ top: 72, left: 20, right: 20, bottom: 100 });
  const aperture = useRef<HTMLDivElement>(null);
  const cube = useRef<HTMLDivElement>(null);
  const counter = useRef(1);
  const priorScene = useRef<SceneState>(initial(sex));
  const pendingRegion = useRef<string | undefined>(
    firstLesson ? undefined : (urlParams.get('region') ?? undefined),
  );
  const t = (key: Phrase) => say(lang, key);
  const ar = lang === 'ar',
    tr = (en: string, arabic: string) => (ar ? arabic : en);
  const source = edition_(body, lang);
  const detail = !!chosen && !run;
  const showLayers = !run && !closed && !(detail && (room || window.innerWidth < 1120));
  const ready = !!atlas && progress === 100 && !error;
  const parts = useMemo(() => new Map(atlas?.parts.map((p) => [p.id, p])), [atlas]);
  const regions = useMemo(() => (atlas ? getRegions(atlas, lang) : []), [atlas, lang]);
  const region = regions.find((r) => r.id === regionId);
  const sceneState = useMemo(() => {
    if (!atlas || !hidden.length || run || scene.isolate) return scene;
    return { ...scene, hidden };
  }, [atlas, scene, hidden, run]);
  const visible = useMemo(() => (atlas ? visibleIds(atlas, sceneState) : []), [atlas, sceneState]);
  const active =
    region && scene.only && !run
      ? Array.from(new Set(scene.only.map((id) => parts.get(id)!.system)))
      : scene.visible;
  const valid = useMemo(() => !run || !atlas || verifiedScene(run.lesson, atlas), [run?.lesson, atlas]);
  const issue =
    error || (!valid ? 'This practical does not match the loaded reference. Please return to Explore.' : '');
  const pinned =
    !!chosen && pins[sex].some((x) => x.id === chosen.id && x.elements.join() === chosen.elements.join());

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = direction(lang);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#202424' : '#f7f6f2');
    writeLocal('language', lang);
    writeLocal('dark', dark);
  }, [lang, dark]);
  useEffect(() => {
    const query = matchMedia(compactQuery);
    const adjust = () => {
      setRoom(query.matches);
      setClosed(query.matches);
    };
    const full = () => setFullscreen(!!document.fullscreenElement);
    query.addEventListener('change', adjust);
    document.addEventListener('fullscreenchange', full);
    return () => {
      query.removeEventListener('change', adjust);
      document.removeEventListener('fullscreenchange', full);
    };
  }, []);
  useLayoutEffect(() => {
    const node = aperture.current!;
    const measure = () => {
      const r = node.getBoundingClientRect();
      const f = {
        top: r.top,
        left: r.left,
        right: window.innerWidth - r.right,
        bottom: window.innerHeight - r.bottom,
      };
      setFrame((old) =>
        old.left === f.left && old.right === f.right && old.top === f.top && old.bottom === f.bottom
          ? old
          : f,
      );
    };
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(node);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [showLayers, detail, !!run, room, lang]);
  useEffect(() => {
    const abort = new AbortController();
    setProgress(0);
    setError('');
    setAsset(null);
    const cached = cache.get(body);
    if (cached) setAsset(cached);
    else
      fetch(edition(body).manifest, { signal: abort.signal })
        .then((res) => {
          if (!res.ok) throw new Error(say(lang, 'catalogueError'));
          return res.json();
        })
        .then((data) => {
          if (abort.signal.aborted) return;
          const catalog = prepareAtlas(data as Atlas);
          cache.set(body, catalog);
          setAsset(catalog);
        })
        .catch((e) => {
          if (!abort.signal.aborted) setError(e.message);
        });
    return () => abort.abort();
  }, [body, reload]);

  const command = (type: CameraCommand) => {
    const key = counter.current++;
    setScene((s) => ({ ...s, rotate: false, command: { key, type } }));
  };
  const setView = (view: View, angle?: number) =>
    setScene((s) => ({ ...s, view, angle, rotate: false, reset: s.reset + 1 }));
  const spinning = () => setScene((s) => ({ ...s, rotate: !s.rotate, pan: false }));
  const panning = () => setScene((s) => ({ ...s, rotate: false, pan: !s.pan }));
  const reset = () => {
    if (run) {
      setInspect('');
      setScene((s) =>
        run.phase === 'learn'
          ? lessonScene(run, s.reset + 1)
          : { ...s, rotate: false, pan: false, reset: s.reset + 1 },
      );
      return;
    }
    setScene((s) => ({ ...initial(sex), reset: s.reset + 1 }));
    setChosen(null);
    setHidden([]);
    setRegionId(undefined);
    setPresetId('default');
  };
  const clear = () => {
    setChosen(null);
    setScene((s) => ({ ...s, selected: [], isolate: false, focus: region?.focus }));
  };
  const changeSex = (next: Sex) => {
    if (next === sex) return;
    pendingRegion.current = regionId;
    setChosen(null);
    setHidden([]);
    setRegionId(undefined);
    setPresetId('default');
    setScene(initial(next));
    setSex(next);
    writeLocal('body', next);
  };
  useLayoutEffect(() => {
    if (!atlas || run || !pendingRegion.current) return;
    const match = regions.find((r) => r.id === pendingRegion.current);
    pendingRegion.current = undefined;
    if (match) {
      setRegionTab(true);
      goRegion(match);
    }
  }, [atlas, regions, !!run]);
  useEffect(() => {
    if (!atlas || run) return;
    const url = new URL(location.href);
    if (regionId || url.searchParams.has('body')) url.searchParams.set('body', sex);
    if (regionId) url.searchParams.set('region', regionId);
    else url.searchParams.delete('region');
    if (url.href !== location.href) history.replaceState(null, '', url);
  }, [sex, regionId, atlas, !!run]);
  const choose = (c: Concept, isolate = true) => {
    if (run) return;
    setOverlay(null);
    setChosen(c);
    if (room) setClosed(true);
    const outside = !!scene.only && c.elements.some((id) => !scene.only!.includes(id));
    if (outside) {
      setRegionId(undefined);
      setHidden([]);
      setPresetId('default');
    } else if (isolate) setHidden((old) => old.filter((id) => !c.elements.includes(id)));
    setScene((s) => ({
      ...s,
      only: outside ? undefined : s.only,
      selected: c.elements,
      isolate,
      focus: undefined,
      rotate: false,
      explode: 0,
      pan: false,
    }));
  };
  const selectPart = (id: string) => {
    const p = parts.get(id);
    if (!p) return;
    if (run) {
      if (run.phase === 'quiz') grade(id);
      if (run.phase === 'learn') {
        setInspect(displayName(p.name, 'en'));
        setScene((s) => ({ ...s, selected: [id], rotate: false }));
      }
      return;
    }
    choose({ id: p.conceptId, name: p.name, elements: [id] }, scene.isolate);
  };
  useEffect(() => {
    if (!atlas || run) return;
    return registerAtlasTools(atlas, (c) => choose(c));
  }, [atlas, !!run, room, scene.only]);

  const applyLayers = (ids: SystemId[], preset: string) => {
    setChosen(null);
    setRegionId(undefined);
    setHidden([]);
    setPresetId(preset);
    setScene((s) => ({
      ...s,
      visible: ids,
      selected: [],
      isolate: false,
      only: undefined,
      focus: undefined,
      rotate: false,
      explode: 0,
      reset: s.reset + 1,
    }));
  };
  const toggle = (id: SystemId, solo: boolean) => {
    if (solo) {
      if (active.length === 1 && active[0] === id && !scene.only) reset();
      else applyLayers([id], 'custom');
      if (room) setClosed(true);
    } else {
      let next = active.includes(id) ? active.filter((x) => x !== id) : [...active, id];
      if (sex === 'female' && !active.includes(id)) {
        if (id === 'borrowed' || id === 'donor-muscle') next = next.filter((s) => s !== 'integumentary');
        if (id === 'integumentary') next = next.filter((s) => s !== 'borrowed' && s !== 'donor-muscle');
      }
      if (scene.only && region) {
        const allowed = new Set(next);
        const withinRegion = region.elements.filter((k) => allowed.has(parts.get(k)!.system));
        if (!active.includes(id) && !withinRegion.some((k) => parts.get(k)?.system === id)) {
          applyLayers(next, 'custom');
          return;
        }
        setChosen(null);
        setScene((s) => ({ ...s, only: withinRegion, selected: [], isolate: false, focus: region.elements }));
        return;
      }
      setChosen(null);
      setPresetId('custom');
      setScene((s) => ({
        ...s,
        visible: next,
        selected: [],
        isolate: false,
        focus: undefined,
        only: undefined,
        rotate: false,
      }));
    }
  };
  const preset = (id: string) => {
    if (id === 'default') {
      reset();
      return;
    }
    const present = new Set(atlas?.parts.map((p) => p.system));
    const sets: Record<string, SystemId[]> = {
      all: Array.from(present).filter((k) => k !== 'borrowed' && k !== 'donor-muscle'),
      none: [],
      organs,
      skeleton: ['skeletal'],
      vascular: ['arterial', 'venous', 'cardiac'],
      supplement: [...initial(sex).visible.filter((k) => k !== 'integumentary'), 'borrowed', 'donor-muscle'],
    };
    applyLayers(
      sets[id].filter((x) => present.has(x)),
      id === 'none' ? 'custom' : id,
    );
  };
  const goRegion = (r?: Region) => {
    if (room) setClosed(true);
    if (!r) {
      reset();
      return;
    }
    setChosen(null);
    setHidden([]);
    setRegionId(r.id);
    setPresetId('region');
    setScene((s) => ({
      ...initial(sex),
      view: 'front',
      only: r.elements,
      focus: r.focus,
      reset: s.reset + 1,
    }));
  };
  const hideChosen = () => {
    if (!chosen) return;
    setHidden((h) => Array.from(new Set([...h, ...chosen.elements])));
    clear();
  };
  const bookmark = () => {
    if (!chosen) return;
    const list = pinned
      ? pins[sex].filter((c) => c.id !== chosen.id || c.elements.join() !== chosen.elements.join())
      : [chosen, ...pins[sex]];
    const next = { ...pins, [sex]: list };
    setPins(next);
    writeLocal('pins', next);
  };
  const setLink = (next: Session | null) => {
    const url = new URL(location.href);
    for (const name of ['practical', 'step', 'quiz', 'region', 'body']) url.searchParams.delete(name);
    if (next) {
      url.searchParams.set('practical', next.lesson.id);
      if (next.phase === 'learn') url.searchParams.set('step', String(next.index + 1));
      else url.searchParams.set('quiz', '1');
    }
    history.replaceState(null, '', url);
  };
  const transition = (next: Session) => {
    if (!run) priorScene.current = scene;
    setRun(next);
    setOverlay(null);
    setInspect('');
    setCopied(false);
    setLink(next);
    const { lesson, phase, index, order, attempts, retry } = next;
    if (phase !== 'results') setScene(lessonScene(next, scene.reset + 1));
    const record = { ...records[lesson.id] };
    if (phase === 'learn') {
      record.step = index;
      record.read = index === lesson.steps.length - 1;
    }
    if (phase === 'results') {
      record.misses = order.filter((_, i) => !attempts[i].ok);
      if (!retry) record.score = order.length - record.misses.length;
    }
    const updated = { ...records, [lesson.id]: record };
    setRecords(updated);
    writeLocal('lessons', updated);
  };
  const leaveStudy = () => {
    setLink(null);
    setRun(null);
    setScene(priorScene.current);
    setInspect('');
    setOverlay(null);
  };
  const grade = (value: number | string) => {
    if (!run || !ready || !valid || run.phase !== 'quiz' || run.attempts[run.index]) return;
    const q = run.lesson.questions[run.order[run.index]];
    const tap = typeof value === 'string';
    if (tap && !q.correctIds?.length) return;
    const ok = tap ? q.correctIds!.includes(value) : value >= 0 && q.correctIndex === value;
    const label = tap
      ? displayName(parts.get(value)?.name ?? 'Structure', 'en')
      : (q.options?.[value] ?? 'Revealed');
    setRun({ ...run, attempts: [...run.attempts, { ok, label, option: tap ? undefined : value }] });
    setScene((s) => ({ ...s, selected: q.correctIds ?? [], monochrome: false, rotate: false }));
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('Link to this practical', location.href);
    }
  };
  const full = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };
  const closeOverlay = () => setOverlay(null);
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (
        overlay ||
        e.defaultPrevented ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      if (!run && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
        e.preventDefault();
        setOverlay('search');
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') {
        if (room && !closed) setClosed(true);
        else if (run) leaveStudy();
        else if (chosen) clear();
        else if (regionId) reset();
        return;
      }
      if (e.key === '?') {
        setOverlay('info');
        return;
      }
      if (e.key === ' ' && e.target instanceof HTMLButtonElement) return;
      if (e.key === '0') {
        command('fit');
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        if (chosen && !run) setScene((s) => ({ ...s, focus: chosen.elements, reset: s.reset + 1 }));
        else command('fit');
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        if (chosen && !run) hideChosen();
        return;
      }
      if (e.key === 'p' || e.key === 'P') {
        panning();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        reset();
        return;
      }
      const action: Record<string, CameraCommand> = {
        '=': 'in',
        '+': 'in',
        '-': 'out',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowUp: 'up',
        ArrowDown: 'down',
      };
      if (action[e.key] && !(e.target instanceof HTMLElement && e.target.closest('.reader,.system-list'))) {
        e.preventDefault();
        command(action[e.key]);
      }
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  });
  function syncCube(x: number, y: number, z: number) {
    const { pitch, yaw } = cubeRotation(x, y, z);
    if (cube.current) cube.current.style.transform = `rotateX(${pitch}rad) rotateY(${yaw}rad)`;
  }

  return (
    <main
      className={`studio ${showLayers ? 'has-layers' : ''} ${detail ? 'has-detail' : ''} ${run ? 'is-studying' : ''}`}
    >
      <div className="stage-grain" aria-hidden="true" />
      <div ref={aperture} className="aperture" aria-hidden="true" />
      {atlas && valid && (
        <AnatomyScene
          key={body + reload}
          atlas={atlas}
          state={sceneState}
          framing={frame}
          onDirection={syncCube}
          onSelect={selectPart}
          onProgress={setProgress}
          onError={setError}
        />
      )}
      <header className="app-header">
        <button className="brand" onClick={() => (run ? leaveStudy() : reset())} title={t('resetView')}>
          <img src="/favicon.svg" alt="" />
          <h1>{t('title')}</h1>
        </button>
        <nav className="mode-tabs" aria-label={t('explorerPanels')}>
          <button aria-pressed={!run} onClick={() => (run ? leaveStudy() : setOverlay(null))}>
            <Compass />
            {tr('Explore', 'استكشف')}
          </button>
          <button aria-pressed={!!run} onClick={() => setOverlay('library')}>
            <GraduationCap />
            {tr('Practicals', 'التدريب')}
          </button>
        </nav>
        <div className="top-actions">
          {run ? (
            <button
              className="open-search link-copy"
              onClick={share}
              title="Copy lesson link"
              aria-label="Copy lesson link"
            >
              {copied ? <Check /> : <Copy />}
              <span>{copied ? 'Copied' : 'Copy link'}</span>
            </button>
          ) : (
            <button
              className="open-search"
              onClick={() => setOverlay('search')}
              title={t('searchAnatomy')}
              aria-label={t('searchAnatomy')}
              disabled={!atlas}
            >
              <Search />
              <span>{t('searchAnatomy')}</span>
              <kbd>/</kbd>
            </button>
          )}
          <IconButton
            className="theme"
            title={dark ? tr('Light theme', 'مظهر فاتح') : tr('Dark theme', 'مظهر داكن')}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </IconButton>
          <IconButton title={tr('Help and sources', 'المساعدة والمصادر')} onClick={() => setOverlay('info')}>
            <CircleHelp />
          </IconButton>
        </div>
      </header>
      {room && showLayers && atlas && (
        <button className="mobile-shade" aria-label={t('closeSystems')} onClick={() => setClosed(true)} />
      )}
      {!run && atlas && (
        <Layers
          atlas={atlas}
          sex={sex}
          language={lang}
          systems={active}
          regions={regions}
          activeRegion={regionId}
          collapsed={!showLayers}
          setSex={changeSex}
          toggle={toggle}
          setRegion={goRegion}
          preset={preset}
          selectedPreset={presetId}
          onClose={() => setClosed(true)}
          onInfo={() => setOverlay('info')}
          hidden={hidden.length}
          restore={() => setHidden([])}
          visibleCount={visible.length}
          regionTab={regionTab}
          setTab={setRegionTab}
        />
      )}
      {!run && !showLayers && atlas && (
        <button
          className="open-layers float"
          onClick={() => {
            setClosed(false);
            if (room || window.innerWidth < 1120) clear();
          }}
          aria-label={t('openLayers')}
        >
          <Layers3 />
          <span>{tr('Layers', 'الطبقات')}</span>
        </button>
      )}
      {!run && region && !detail && (
        <button className="region-label float" onClick={() => goRegion()} title={t('resetView')}>
          {region.title}
          <X />
        </button>
      )}
      <div className="view-float">
        <ViewCube inner={cube} language={lang} onView={setView} disabled={scene.explode > 0.45} />
        <label className="view-select">
          <select
            aria-label={tr('View orientation', 'اتجاه العرض')}
            value=""
            disabled={scene.explode > 0.45}
            onChange={(e) => {
              const v = e.target.value;
              if (v === 'right') setView('side', -90);
              else setView(v as View);
            }}
          >
            <option value="" disabled>
              {tr('Views', 'المنظور')}
            </option>
            <option value="front">{tr('Anterior', 'أمامي')}</option>
            <option value="back">{tr('Posterior', 'خلفي')}</option>
            <option value="side">{tr('Left lateral', 'أيسر')}</option>
            <option value="right">{tr('Right lateral', 'أيمن')}</option>
            <option value="superior">{tr('Superior', 'علوي')}</option>
            <option value="inferior">{tr('Inferior', 'سفلي')}</option>
            <option value="three-quarter">{tr('Three-quarter', 'ثلاثة أرباع')}</option>
          </select>
          <ChevronDown />
        </label>
      </div>
      <nav className="tools float" aria-label={t('cameraControls')}>
        <IconButton title={tr('Zoom in (+)', 'تكبير')} onClick={() => command('in')}>
          <Plus />
        </IconButton>
        <IconButton title={tr('Zoom out (-)', 'تصغير')} onClick={() => command('out')}>
          <Minus />
        </IconButton>
        <IconButton title={tr('Fit to view (0)', 'ملاءمة العرض')} onClick={() => command('fit')}>
          <ScanLine />
        </IconButton>
        <i />
        <IconButton title={tr('Pan (P)', 'تحريك')} onClick={panning} active={!!scene.pan}>
          <Hand />
        </IconButton>
        <IconButton
          title={scene.rotate ? t('pauseRotation') : t('autoRotate')}
          disabled={scene.explode > 0.4}
          onClick={spinning}
          active={scene.rotate}
        >
          {scene.rotate ? <Pause /> : <RotateCw />}
        </IconButton>
        <IconButton title={run ? tr('Reset camera', 'إعادة ضبط الكاميرا') : t('resetView')} onClick={reset}>
          <RotateCcw />
        </IconButton>
        {document.fullscreenEnabled && (
          <>
            <i className="wide" />
            <IconButton
              className="wide"
              title={
                fullscreen ? tr('Exit full screen', 'الخروج من ملء الشاشة') : tr('Full screen', 'ملء الشاشة')
              }
              onClick={full}
            >
              {fullscreen ? <Minimize /> : <Maximize />}
            </IconButton>
          </>
        )}
      </nav>
      {!run && chosen && atlas && (
        <Details
          atlas={atlas}
          concept={chosen}
          language={lang}
          scene={scene}
          onClose={clear}
          onSelect={selectPart}
          pinned={pinned}
          pin={bookmark}
          hide={hideChosen}
          focus={() =>
            setScene((s) => ({
              ...s,
              focus: chosen.elements,
              isolate: false,
              explode: 0,
              rotate: false,
              reset: s.reset + 1,
            }))
          }
          isolate={() =>
            setScene((s) => ({
              ...s,
              isolate: !s.isolate,
              focus: s.isolate ? chosen.elements : undefined,
              explode: 0,
              rotate: false,
              reset: s.reset + 1,
            }))
          }
        />
      )}
      {run && (
        <Study
          run={run}
          transition={transition}
          answer={grade}
          ready={ready && valid}
          onClose={leaveStudy}
          onLibrary={() => setOverlay('library')}
          inspect={inspect}
          unselect={() => {
            setInspect('');
            setScene((s) => ({ ...s, selected: run.lesson.steps[run.index].highlight }));
          }}
        />
      )}
      <div className="stage-bottom">
        {!run && !scene.isolate && !scene.only && !hidden.length && (
          <div className="explode float">
            <label htmlFor="separate">
              <Box />
              {tr('Explode', 'تفكيك')}
            </label>
            <input
              id="separate"
              aria-label={t('explode')}
              type="range"
              min="0"
              max="100"
              value={Math.round(scene.explode * 100)}
              style={{
                background: `linear-gradient(${ar ? 'to left' : 'to right'},var(--ink) ${scene.explode * 100}%,var(--line-strong) ${scene.explode * 100}%)`,
              }}
              onChange={(e) => {
                const explode = Number(e.target.value) / 100;
                setScene((s) => ({ ...s, explode, pan: explode > 0.8, rotate: false, focus: undefined }));
              }}
            />
            <button
              onClick={() => setScene((s) => ({ ...s, explode: 0, pan: false }))}
              title={t('assembleReset')}
            >
              {Math.round(scene.explode * 100)}%
            </button>
          </div>
        )}
        {!run && !showLayers && hidden.length > 0 && (
          <button className="float restore-dock" onClick={() => setHidden([])}>
            <Undo2 />
            {tr('Restore hidden', 'استعادة')} ({hidden.length})
          </button>
        )}
        <div className="gestures">
          <span>
            <Orbit />
            {scene.pan || scene.explode > 0.8 ? t('dragToPan') : t('dragToOrbit')}
          </span>
          <i />
          <span>
            <Mouse />
            {tr('Scroll to zoom', 'مرّر للتكبير')}
          </span>
          <i />
          <span>{tr('Shift + drag to pan', 'تحريك مع مفتاح Shift')}</span>
        </div>
      </div>
      {!run && !detail && (
        <button className="model-caption" onClick={() => setOverlay('info')}>
          <Info />
          {source.dataset}
        </button>
      )}
      {run && (
        <div className="model-caption" dir="ltr">
          HRA v1.10 · Female
        </div>
      )}
      {!run && atlas && !visible.length && ready && (
        <button className="empty-stage float" onClick={reset}>
          <EyeOff /> {tr('Show default layers', 'عرض الطبقات الأساسية')}
        </button>
      )}
      {(!ready || issue) && (
        <div className={`loading ${issue ? 'issue' : ''}`} role={issue ? 'alert' : 'status'}>
          {issue ? (
            <>
              <strong>{issue}</strong>
              <button
                className="primary"
                onClick={() => {
                  if (run && !valid) leaveStudy();
                  else {
                    cache.delete(body);
                    setReload((n) => n + 1);
                  }
                }}
              >
                {run && !valid ? 'Explore' : t('reloadViewer')}
              </button>
              {!run && (
                <button className="outline" onClick={() => changeSex(body === 'male' ? 'female' : 'male')}>
                  {tr('Switch reference', 'تغيير النموذج')}
                </button>
              )}
            </>
          ) : (
            <>
              <span>{t('preparing')}</span>
              <b>{progress}%</b>
              <progress max="100" value={progress} />
            </>
          )}
        </div>
      )}
      {overlay === 'library' && <Library records={records} start={transition} onClose={closeOverlay} />}
      {overlay === 'search' && atlas && (
        <SearchDialog
          atlas={atlas}
          language={lang}
          pins={pins[sex]}
          onSelect={choose}
          onClose={closeOverlay}
        />
      )}
      {overlay === 'info' && (
        <Modal label={t('aboutThisAtlas')} kind="info-modal" onClose={closeOverlay}>
          <div className="dialog-heading">
            <span className="overline">{t('title')}</span>
            <Close label={tr('Close', 'إغلاق')} onClick={closeOverlay} />
          </div>
          <h2>{tr('Viewer guide', 'دليل العرض')}</h2>
          <div className="language-row">
            <button className="outline" onClick={() => setLang(ar ? 'en' : 'ar')}>
              {ar ? 'English' : 'العربية'}
            </button>
            <button className="outline" onClick={() => setDark(!dark)}>
              {dark ? <Sun /> : <Moon />}
              {dark ? tr('Light theme', 'مظهر فاتح') : tr('Dark theme', 'مظهر داكن')}
            </button>
          </div>
          <div className="shortcuts">
            {[
              [tr('Select a structure', 'اختر تركيبًا'), tr('Click or tap', 'انقر')],
              [tr('Orbit', 'تدوير'), tr('Drag or arrow keys', 'اسحب أو استخدم الأسهم')],
              [tr('Zoom', 'تكبير'), tr('Scroll, pinch, + / −', 'مرر أو اقرص أو + / −')],
              [tr('Pan', 'تحريك'), tr('Shift + drag, two fingers or P', 'بإصبعين أو P')],
              [tr('Search · Focus · Hide', 'بحث · تركيز · إخفاء'), '/  ·  F  ·  H'],
              [tr('Fit · Reset · Close', 'ملاءمة · إعادة · إغلاق'), '0  ·  R  ·  Esc'],
            ].map(([label, key]) => (
              <div key={label}>
                <span>{label}</span>
                <span>{key}</span>
              </div>
            ))}
          </div>
          <p>
            {tr(
              'Click a system name to show it alone. Use the eye to toggle individual layers. On the orientation cube, L and R refer to the patient.',
              'انقر على اسم الجهاز لعرضه بمفرده. استخدم رمز العين لتغيير ظهور الطبقات. يشير اليمين واليسار إلى جسم المريض.',
            )}
          </p>
          <p>
            {tr(
              'Striped teal shows the focused structure behind other layers. Use Isolate for an unobstructed view.',
              'توضح الخطوط الفيروزية التركيب المحدد خلف الطبقات الأخرى. اعزله لرؤيته بوضوح.',
            )}
          </p>
          <h3>{source.dataset}</h3>
          <p>{source.summary}</p>
          <p>{source.limits}</p>
          {body === 'female' && (
            <p>
              {tr(
                'With fitted anatomy adds leg muscles from a second female donor and fitted bones from the male reference. The skin outline and fitted sets use different poses, so they are shown separately.',
                'تتضمن الطبقات الإضافية عضلات من متبرعة أخرى وعظامًا ملائمة من نموذج الذكر. تُعرض هذه الطبقات والجلد بشكل منفصل لاختلاف الوضعية.',
              )}
            </p>
          )}
          <p>{t('caveat')}</p>
          <p>{source.credit}</p>
          <div className="info-links">
            <a href={source.download} rel="noreferrer" target="_blank">
              {t('viewSource')}
              <ArrowUpRight />
            </a>
            <a href="/ATTRIBUTION.md" rel="noreferrer" target="_blank">
              {t('sourceCredits')}
              <ArrowUpRight />
            </a>
            <a href="https://github.com/slorksmo/Human-Atlas" rel="noreferrer" target="_blank">
              Human Atlas · slorksmo
              <ArrowUpRight />
            </a>
          </div>
        </Modal>
      )}
    </main>
  );
}
