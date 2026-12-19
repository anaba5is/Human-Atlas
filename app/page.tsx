import { studyContextIds } from './study-context';
import { drillView, pickLandmark, type DrillState } from './drill-state';
import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Grid2x2,
  Check,
  ChevronDown,
  CircleHelp,
  Columns2,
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
  Move,
  Orbit,
  Pause,
  Plus,
  RotateCcw,
  RotateCw,
  ScanLine,
  Scissors,
  Search,
  Sun,
  Undo2,
  Redo2,
  X,
} from 'lucide-react';
import {
  clearMoves,
  moveAndSelect,
  holdSelection,
  resolveGroup,
  restoreGroup,
  undoMove,
  redoMove,
  spread,
  type Offset,
} from './dissection';
import { registerAtlasTools } from './agent-tools';
import {
  type Atlas,
  type CameraCommand,
  type Concept,
  type Part,
  type SceneState,
  type Sex,
  type SystemId,
  type View,
  edition,
  nativeExclusions,
} from './anatomy';

import { displayName, getRegions, prepareAtlas, nativeCatalog } from './discovery';
import { SYSTEM_SPREAD, EXPLORE_END } from './explosion-layout';
import { Inventory, SeparationDock, type PartFilter, filterParts, emptyFilter } from './Inventory';
import { Close, IconButton, Modal, ViewCube } from './controls';
import { Layers, SearchDialog, type PeelRegion, type RegionDepthState } from './Explore';
import {
  type Session,
  type RecordsByLesson,
  type Region,
  begin,
  initial,
  lessonScene,
  reviewScene,
  matchRecallAnswer,
  sourceLesson,
  mixedSet,
  recordSession,
  readLocal,
  writeLocal,
  organs,
  searchScene,
  visibleIds,
  verifiedScene,
  canReuseExplorer,
} from './studio';
import AnatomyScene from './scene';
import { activeSystems, focusSelection, parseComparePreset, resolvePin, sanitizePins, lookupSelection, selectionKey, structureURL, type ComparePresetId } from './explorer-state';
import { boneSource, boneRegions } from './osteology';
import { cubeRotation } from './scene-math';
import { abdomenLayers, abdomenLayerElements } from './abdomen-layers';
import {
  lowerLimbLayers,
  lowerLimbLayerElements,
  upperLimbLayers,
  upperLimbLayerElements,
} from './limb-layers';
import {
  backLayers,
  backLayerElements,
  neckLayers,
  neckLayerElements,
  pelvisLayers,
  pelvisLayerElements,
} from './region-layers';
import { thoraxLayers, thoraxLayerElements } from './thorax-layers';
import { guides, guideFor, hiddenGuides, toggleGuideContext, withGuides } from './guides';
import { studyInThorax, thoraxTopicFor, thoraxTopics } from './thorax-topics';
import { BrandMark } from './BrandMark';
import { studyPackFor } from './study-pack';
import { canPairCT } from './ct-reference';

const EarStudy = lazy(() => import('./EarStudy'));
const Details = lazy(() => import('./Details'));
const Library = lazy(() => import('./Library').then((m) => ({ default: m.Library })));
const Study = lazy(() => import('./Study').then((m) => ({ default: m.Study })));
const Compare = lazy(() => import('./Compare').then((m) => ({ default: m.Compare })));
const ThoraxCT = lazy(() => import('./ThoraxCT').then((m) => ({ default: m.ThoraxCT })));

const urlParams = new URLSearchParams(location.search);
const hasPracticalParam = urlParams.has('practical');
const startMaleOnly =
  urlParams.get('track') === 'male' ||
  (!hasPracticalParam && urlParams.get('track') !== 'all' && readLocal('coreOnly', true));
const startBones = urlParams.get('model') === 'bonehub' && !hasPracticalParam;
const initialCompare = !hasPracticalParam ? parseComparePreset(urlParams.get('compare')) : null;
const initialStructure = !hasPracticalParam && !initialCompare && !urlParams.has('course')
  ? urlParams.get('structure') : null;
const startingSex: Sex = startBones
  ? 'female'
  : (urlParams.get('body') ?? readLocal('body', 'male' as Sex)) === 'female'
    ? 'female'
    : 'male';
const compactQuery = '(max-width: 850px), (max-height: 550px)';
const startEar = !hasPracticalParam && !initialCompare && urlParams.get('model') === 'ear';
type Overlay = 'search' | 'library' | 'info' | 'ear' | null;
const cache = new Map<string, Atlas>();

export default function Home() {
  const [maleOnly, setMaleOnly] = useState(startMaleOnly);
  const [courseSelection, setCourseSelection] = useState<string | undefined>(
    urlParams.get('lab') ?? urlParams.get('block') ?? undefined,
  );
  function openCourse(id?: string) {
    setCourseSelection(id);
    setOverlay('library');
  }
  function setTrack(value: boolean) {
    setMaleOnly(value);
    writeLocal('coreOnly', value);
    const url = new URL(location.href);
    if (url.searchParams.has('course')) {
      url.searchParams.set('track', value ? 'male' : 'all');
      history.replaceState(null, '', url);
    }
  }
  const [sex, setSex] = useState<Sex>(startingSex);
  const [boneMode, setBoneMode] = useState(startBones);
  const [compareMode, setCompareMode] = useState(!!initialCompare);
  const [comparePreset, setComparePreset] = useState<ComparePresetId>(initialCompare ?? 'pelvis-bones');

  const [dark, setDark] = useState(() => readLocal('dark', false));
  const [room, setRoom] = useState(() => matchMedia(compactQuery).matches);
  const [closed, setClosed] = useState(room);
  const layersShell = useRef<HTMLDivElement>(null);
  const openLayersButton = useRef<HTMLButtonElement>(null);
  const exploreTab = useRef<HTMLButtonElement>(null);
  const lastFocusInLayers = useRef(false);
  const wasMobileLayersOpen = useRef(false);
  const [dualPanels, setDualPanels] = useState(() => window.innerWidth >= 1120);
  const [earStart, setEarStart] = useState(urlParams.get('ear') ?? 'ZA:ear-l');
  const [overlay, setOverlay] = useState<Overlay>(
    startEar ? 'ear' : urlParams.has('course') && !hasPracticalParam && !initialCompare ? 'library' : null,
  );
  const [bootingPractical, setBootingPractical] = useState(hasPracticalParam);
  const [run, setRun] = useState<Session | null>(null);
  const [records, setRecords] = useState<RecordsByLesson>(() => readLocal('lessons', {}));
  const unit = run ? sourceLesson(run) : null;
  const body = unit?.sex ?? sex;
  const [reuseExplorer, setReuseExplorer] = useState(false);
  const pack = !!run && !reuseExplorer && import.meta.env.PROD;
  const bones = boneMode && !run && sex === 'female';
  const studyBlock = pack && !run?.lesson.modules ? unit?.blockId : undefined;
  const assetKey = pack ? 'study-' + body + '-' + (studyBlock ?? 'mixed') : bones ? 'bonehub' : body;
  const deferExplorer =
    compareMode || bootingPractical || (startEar && overlay === 'ear') || (!run && overlay === 'library' && urlParams.has('course'));
  const [asset, setAsset] = useState<Atlas | null>(null);
  const baseAtlas = !compareMode && asset?.sex === body && asset === cache.get(assetKey) ? asset : null;
  // Preserve the WebGL scene when a loaded explorer opens a compatible lab.
  // The lesson's explicit list of visible IDs excludes diagram guides.
  const atlas = useMemo(() => baseAtlas && !pack && body === 'male'
    ? withGuides(baseAtlas) : baseAtlas, [baseAtlas, pack, body]);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [scene, setScene] = useState<SceneState>(() => initial(sex));
  const [recallMode, setRecallMode] = useState(false);
  const [selection, setChosen] = useState<Concept | null>(null);
  const [dragTarget, setDragTarget] = useState<Concept | null>(null);
  const chosen = dragTarget ?? selection;
  // Derive temporary teaching views without resetting a dissection, offsets,
  // hidden parts or a clip plane. Selecting a new concept ends the preview.
  const [preview, setPreview] = useState<{
    owner: Concept; ids: string[]; highlight: string[]; reset: number; landmark?: boolean;
  } | null>(null);
  const activePreview = preview && preview.owner === chosen && !run && !compareMode ? preview : null;
  useEffect(() => {
    setPreview(null);
  }, [selection, !!run, compareMode, body]);
  const [drill, setDrill] = useState<DrillState | null>(null);
  function changeDrill(next: DrillState | null, destination?: Session) {
    if (destination && next) return transition(destination, false, next);
    if (next?.item !== drill?.item) setLink(run, next);
    setDrill(next);
    setScene(s => ({ ...s, reset: s.reset + 1 }));
  }
  const [inspect, setInspect] = useState('');
  const [inspectIds, setInspectIds] = useState<string[]>([]);
  const [bodyContext, setBodyContext] = useState(() => readLocal('bodyContext', true));
  const toggleBodyContext = () => {
    setBodyContext(!bodyContext);
    writeLocal('bodyContext', !bodyContext);
  };
  const [regionId, setRegionId] = useState<string>();
  const [regionDepth, setRegionDepth] = useState<RegionDepthState>(null);
  const [regionTab, setRegionTab] = useState(false);
  const [presetId, setPresetId] = useState('default');
  const [pins, setPins] = useState(() => sanitizePins(readLocal('pins', null)));
  const [hidden, setHidden] = useState<string[]>([]);
  const [filter, setFilter] = useState<PartFilter>(emptyFilter);
  const rangeRef = useRef<HTMLSpanElement>(null);
  const [gridStart, setGridStart] = useState(0);
  const inventory = !run && scene.explode === 1;
  const dissect = !run && !inventory && !scene.isolate && !!scene.dissection;
  const slicing = !run && !inventory && !!scene.clip;
  const labMove = !drill && run?.phase === 'learn' && !!scene.moveParts;
  const skinId = body === 'female' ? 'HRAF0003' : 'FJ2810';
  const hasSkin = !!atlas?.parts.some((p) => p.id === skinId);
  function toggleStudyMove() {
    if (run?.phase !== 'learn' || drill) return;
    setInspect('');
    setInspectIds([]);
    setScene((s) =>
      s.moveParts
        ? lessonScene(run, s.reset + 1)
        : { ...s, hideHints: false, moveParts: true, pan: false, rotate: false },
    );
  }
  const latestEntry = scene.moveHistory?.at(-1);
  const lastMovedIds = latestEntry?.batch?.map((b) => b.id) ?? (latestEntry ? [latestEntry.id] : []);
  const lastPart =
    latestEntry && lastMovedIds.some((id) => !!scene.offsets?.[id]) ? latestEntry.id : undefined;
  const grid = inventory && !scene.isolate;
  const pendingStructure = useRef(initialStructure);
  const requestedLayout = useRef(!hasPracticalParam ? urlParams.get('layout') : null);
  const updateRange = (first: number, last: number, total: number) => {
    if (first > 0) setGridStart(Math.floor((first - 1) / 60));
    if (rangeRef.current)
      rangeRef.current.textContent = total
        ? first.toLocaleString('en-US') +
          '–' +
          last.toLocaleString('en-US') +
          ' of ' +
          total.toLocaleString('en-US')
        : '';
  };
  const [fullscreen, setFullscreen] = useState(false);
  const draggingPart = !!dragTarget;
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);
  const [frame, setFrame] = useState({ top: 72, left: 20, right: 20, bottom: 100 });
  const aperture = useRef<HTMLDivElement>(null);
  const cube = useRef<HTMLDivElement>(null);
  const counter = useRef(1);
  const priorScene = useRef<SceneState>(initial(sex));
  const pendingRegion = useRef<string | undefined>(
    hasPracticalParam ? undefined : (urlParams.get('region') ?? undefined),
  );

  const source = bones ? boneSource : edition(body);
  // Keep the camera aperture stable while the pointer owns the drag.
  const detail = !!selection && !run;
  const showLayers = !run && !closed && !(detail && (room || !dualPanels));
  const closeLayers = () => {
    setClosed(true);
    if (room) requestAnimationFrame(() => openLayersButton.current?.focus());
  };
  useEffect(() => {
    if (!room || !showLayers || compareMode || overlay || !atlas) return;
    const shell = layersShell.current;
    const panel = shell?.querySelector<HTMLElement>('.layers:not(.collapsed)');
    if (!panel) return;
    const focusable = () => Array.from(panel.querySelectorAll<HTMLElement>(
      'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], details > summary:first-of-type, [tabindex]:not([tabindex="-1"])',
    )).filter((element) => element.getClientRects().length > 0);
    (panel.querySelector<HTMLElement>('.collapse') ?? focusable()[0])?.focus();
    const trapTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      const index = items.indexOf(document.activeElement as HTMLElement);
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (!event.shiftKey && (index < 0 || index === items.length - 1)) {
        event.preventDefault();
        items[0].focus();
      }
    };
    document.addEventListener('keydown', trapTab);
    return () => document.removeEventListener('keydown', trapTab);
  }, [room, showLayers, compareMode, overlay, inventory, !!atlas]);
  useEffect(() => {
    const trackFocus = (event: FocusEvent) => {
      lastFocusInLayers.current = !!layersShell.current?.contains(event.target as Node);
    };
    document.addEventListener('focusin', trackFocus);
    return () => document.removeEventListener('focusin', trackFocus);
  }, []);
  useEffect(() => {
    if (wasMobileLayersOpen.current && room && !showLayers && !overlay && !compareMode && !run && !detail && lastFocusInLayers.current) {
      requestAnimationFrame(() => openLayersButton.current?.focus());
    }
    wasMobileLayersOpen.current = room && showLayers && !compareMode;
  }, [room, showLayers, overlay, compareMode, !!run, detail]);
  const ready = !!atlas && progress === 100 && !error;
  const parts = useMemo(() => new Map(atlas?.parts.map((p) => [p.id, p])), [atlas]);
  const native = presetId === 'native' && !bones && !run;
  const catalog = useMemo(() => atlas && native ? nativeCatalog(atlas) : atlas, [atlas, native]);
  const regions = useMemo(
    () => catalog ? (bones ? boneRegions(catalog) : getRegions(catalog)).filter(r => r.elements.length) : [],
    [catalog, bones],
  );
  const linkKey = useMemo(() => catalog && chosen && !run && !dragTarget
    ? selectionKey(catalog, chosen) : null, [catalog, chosen, run, dragTarget]);
  const guide = sex === 'male' && !run ? guides.find(g=>g.id===regionId) : undefined;
  const linkedThorax = guide && thoraxTopics.find(t => t.guide.id === guide.id);
  const region = guide ?? regions.find((r) => r.id === regionId);
  const lungSurfaces = useMemo(
    () =>
      new Set(atlas?.concepts.find((c) => c.id === (sex === 'male' ? 'FIT:lungs' : 'HRA:lungs'))?.elements),
    [atlas, sex],
  );
  const suppressed = useMemo(() => {
    if (run) return [];
    if (native && atlas) return [...hidden, ...nativeExclusions(atlas)];
    if (sex==='male' && !scene.only) {
      const excluded = hiddenGuides(guide);
      return [...hidden,...excluded];
    }
    if (scene.regionLayout === 'lungs' && scene.only && scene.lungLayer !== 'Both') {
      const excluded = scene.only.filter((id) =>
        scene.lungLayer === 'Branches'
          ? lungSurfaces.has(id)
          : !lungSurfaces.has(id) && !/trachea|carina|main bronchus/i.test(parts.get(id)?.name ?? ''),
      );
      return [...hidden, ...excluded];
    }
    if (sex === 'female' && !scene.only) {
      const extras: string[] = [];
      if (scene.visible.includes('muscular') && scene.visible.includes('donor-muscle'))
        extras.push('VHF0009', 'VHF0047');
      if (!inventory && scene.visible.includes('skeletal')) extras.push('HRAF0452');
      return [...hidden, ...extras.filter((id) => !scene.selected.includes(id))];
    }
    return hidden;
  }, [
    hidden,
    native, atlas, guide,
    scene.visible,
    scene.selected,
    scene.only,
    inventory,
    run,
    sex,
    scene.regionLayout,
    scene.lungLayer,
    lungSurfaces,
    parts,
  ]);
  const inventoryParts = useMemo(() => {
    if (!inventory || !atlas) return [];
    const visibleSet = new Set(
      visibleIds(atlas, { ...scene, isolate: false, selected: [], hidden: suppressed }),
    );
    return atlas.parts.filter((p) => visibleSet.has(p.id));
  }, [inventory, atlas, scene.only, scene.visible, suppressed]);
  const filtered = useMemo(
    () => (atlas && inventory ? filterParts(atlas, inventoryParts, filter) : []),
    [atlas, inventory, inventoryParts, filter],
  );
  const gridIds = useMemo(() => filtered.map((p) => p.id), [filtered]);
  const sceneState = useMemo(() => {
    if (activePreview) return {
      ...initial(sex),
      only: activePreview.ids,
      selected: activePreview.highlight,
      focus: activePreview.ids,
      hideHints: !!activePreview.landmark,
      monochrome: !!activePreview.landmark && !activePreview.highlight.length,
      reset: activePreview.reset + scene.reset,
      view: scene.view,
      angle: scene.angle,
      command: scene.command,
      pan: scene.pan,
      rotate: scene.rotate,
    };
    if (run?.phase === 'learn' && drill) return drillView(run, scene, drill);
    if (run || scene.isolate) return scene;
    if (grid) return { ...scene, only: gridIds, focus: undefined, hidden: undefined };
    return suppressed.length ? { ...scene, hidden: suppressed } : scene;
  }, [scene, suppressed, grid, gridIds, run, activePreview, sex, drill]);
  const contextIds = useMemo(() =>
    bodyContext && hasSkin && unit && run
      ? studyContextIds(unit, sceneState, run.phase === 'learn' || !!run.attempts[run.index])
      : [],
    [bodyContext, hasSkin, unit, run, sceneState],
  );
  const visible = useMemo(() => (atlas ? visibleIds(atlas, sceneState) : []), [atlas, sceneState]);
  const active = useMemo(() => activeSystems(scene, parts), [scene, parts]);
  const valid = useMemo(() => !unit || !atlas || verifiedScene(unit, atlas), [unit, atlas]);
  const issue =
    error || (!valid ? 'This practical does not match the loaded reference. Please return to Explore.' : '');
  const pinEntries = useMemo(() => catalog ? pins[sex].map(saved => ({
    saved, current: resolvePin(catalog, saved),
  })) : [], [pins, sex, catalog]);
  const compatiblePins = useMemo(() => pinEntries.flatMap(({current}) => current ? [current] : []), [pinEntries]);
  const pinnedEntry = chosen && pinEntries.find(({ current }) =>
    current?.id === chosen.id && current.elements.join() === chosen.elements.join());
  const pinned = !!pinnedEntry;

  useEffect(() => {
    if (!hasPracticalParam) return;
    let cancelled = false;
    Promise.all([import('./practicals'), import('./curriculum'), urlParams.has('practice') ? import('./practice-round') : null])
      .then(([{ PRACTICALS }, { orderedLabs }, practice]) => {
        if (cancelled) return;
        const param = urlParams.get('practical');
        const lesson =
          param === 'mixed'
            ? mixedSet(
                orderedLabs.filter((l) => !startMaleOnly || l.sex === 'male'),
                Number(urlParams.get('round')),
              )
            : PRACTICALS.find((l) => l.id === param);
        if (lesson) {
          const linked = practice && lesson.id !== 'mixed' ? practice.linkedPractice(lesson, urlParams, startMaleOnly) : null;
          const next = linked && practice ? practice.practiceSession(linked.item) : begin(
            lesson,
            lesson.id === 'mixed' || urlParams.has('quiz') ? 'quiz' : 'learn',
            Number(urlParams.get('step')) - 1,
          );
          setRun(next);
          setDrill(linked);
          if (urlParams.has('practice')) setLink(next, linked);
          setScene(lessonScene(next, 0, { randomizeAngle: true }));
        } else {
          setLink(null);
          setNotice('This lab is unavailable. Open Course to choose another.');
        }
        setBootingPractical(false);
      })
      .catch(() => {
        if (!cancelled) {
          setNotice('The lab could not load. Reload the page to retry.');
          setBootingPractical(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#202424' : '#f7f6f2');

    writeLocal('dark', dark);
  }, [dark]);
  useEffect(() => {
    const query = matchMedia(compactQuery);
    const adjust = () => {
      const focusWasInLayers = layersShell.current?.contains(document.activeElement) ||
        (lastFocusInLayers.current && document.activeElement === document.body);
      setRoom(query.matches);
      setClosed(query.matches);
      if (query.matches && focusWasInLayers) {
        requestAnimationFrame(() => openLayersButton.current?.focus());
      }
    };
    const wide = matchMedia('(min-width: 1120px)');
    const onWide = () => setDualPanels(wide.matches);
    wide.addEventListener('change', onWide);
    const full = () => setFullscreen(!!document.fullscreenElement);
    query.addEventListener('change', adjust);
    document.addEventListener('fullscreenchange', full);
    return () => {
      query.removeEventListener('change', adjust);
      wide.removeEventListener('change', onWide);
      document.removeEventListener('fullscreenchange', full);
    };
  }, []);
  useLayoutEffect(() => {
    const node = aperture.current;
    if (!node) return;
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
  }, [showLayers, detail, !!run, room, grid, dissect, slicing, compareMode]);
  useEffect(() => {
    if (deferExplorer) return;
    const abort = new AbortController();
    setProgress(0);
    setError('');
    setAsset(null);
    const cached = cache.get(assetKey);
    if (cached) setAsset(cached);
    else
      fetch(pack ? './models/study-' + body + '.json' : source.manifest, { signal: abort.signal, cache: 'no-cache' })
        .then((res) => {
          if (!res.ok) throw new Error('The anatomy catalogue could not be loaded.');
          return res.json();
        })
        .then((data) => {
          if (abort.signal.aborted) return;
          const catalog = prepareAtlas(studyPackFor(data as Atlas, studyBlock));
          cache.set(assetKey, catalog);
          setAsset(catalog);
        })
        .catch((e) => {
          if (!abort.signal.aborted) setError(e.message);
        });
    return () => abort.abort();
  }, [body, assetKey, pack, studyBlock, reload, deferExplorer]);

  const command = (type: CameraCommand) => {
    const key = counter.current++;
    setScene((s) => ({ ...s, rotate: false, command: { key, type } }));
  };
  const setView = (view: View, angle?: number) => {
    if (drill) {
      setDrill({ ...drill, orientation: { view, angle } });
      setScene(s => ({ ...s, rotate: false, reset: s.reset + 1 }));
    } else {
      setScene(s => ({ ...s, view, angle, rotate: false, reset: s.reset + 1 }));
    }
  };
  const spinning = () => setScene((s) => ({ ...s, rotate: !s.rotate, pan: false }));
  const panning = () => setScene((s) => ({ ...s, rotate: false, pan: !s.pan }));
  const toggleSlice = () =>
    setScene((s) => ({
      ...s,
      rotate: false,
      clip: s.clip ? undefined : { axis: 'y', position: 0.55, flip: false },
    }));
  const reset = () => {
    if (drill) {
      setDrill({ ...drill, orientation: undefined });
      setScene(s => ({ ...s, pan: false, rotate: false, reset: s.reset + 1 }));
      return;
    }
    if (run) {
      setInspect('');
      setInspectIds([]);
      setScene((s) =>
        run.phase === 'learn'
          ? lessonScene(run, s.reset + 1)
          : { ...s, rotate: false, pan: false, reset: s.reset + 1,
              ...(run.recallRound && !run.attempts[run.index]
                ? { angle: run.lesson.questions[run.order[run.index]].angle ?? 0 } : {}) },
      );
      return;
    }
    setFilter(emptyFilter);
    setScene((s) => ({ ...initial(sex), reset: s.reset + 1 }));
    setChosen(null);
    setHidden([]);
    setRegionId(undefined);
    setRegionDepth(null);
    setPresetId('default');
  };
  const clear = () => {
    setChosen(null);
    setScene((s) => ({ ...s, selected: [], isolate: false, focus: region?.focus }));
  };
  const switchBones = (value: boolean) => {
    if (value === bones) return;
    setBoneMode(value);
    setRegionTab(value);
    setRegionId(undefined);
    setRegionDepth(null);
    setPresetId('default');
    pendingRegion.current = undefined;
    setFilter(emptyFilter);
    setHidden([]);
    setChosen(null);
    setScene(initial('female'));
    if (room) setClosed(true);
  };
  const changeSex = (next: Sex) => {
    if (next === sex) return;
    pendingRegion.current = bones ? undefined : regionId;
    if (scene.dissection) requestedLayout.current = scene.spreadBy === 'part' ? 'parts' : 'explode';
    setBoneMode(false);
    setFilter(emptyFilter);
    setChosen(null);
    setHidden([]);
    setRegionId(undefined);
    setRegionDepth(null);
    setPresetId('default');
    setScene(initial(next));
    setSex(next);
    writeLocal('body', next);
  };
  useLayoutEffect(() => {
    if (!atlas || run || !pendingRegion.current || pendingStructure.current) return;
    const match = regions.find((r) => r.id === pendingRegion.current)
      ?? (sex==='male' ? guides.find(g=>g.id===pendingRegion.current) : undefined);
    pendingRegion.current = undefined;
    if (match) {
      setRegionTab(true);
      goRegion(match);
    }
  }, [atlas, regions, !!run]);
  useLayoutEffect(() => {
    if (atlas && !run && requestedLayout.current && !pendingStructure.current) {
      const mode = requestedLayout.current;
      requestedLayout.current = null;
      if (mode === 'inventory' || mode === 'parts') changeLayout(EXPLORE_END, false, 'part');
      else if (mode === 'explode' || mode === 'systems') changeLayout(SYSTEM_SPREAD, false, 'system');
    }
  }, [atlas, !!run]);
  useEffect(() => {
    if (!atlas || run || compareMode) return;
    const url = new URL(location.href);
    if (bones) url.searchParams.set('model', 'bonehub');
    else url.searchParams.delete('model');
    if (inventory) url.searchParams.set('layout', 'inventory');
    else if (scene.dissection && scene.spreadBy === 'part') url.searchParams.set('layout', 'parts');
    else if (scene.dissection) url.searchParams.set('layout', 'explode');
    else url.searchParams.delete('layout');
    // A pasted structure link is consumed once. Remove it as soon as the
    // learner changes the selection, and never carry it into another mode.
    if (!pendingStructure.current && url.searchParams.has('structure')) {
      if (!linkKey || linkKey !== url.searchParams.get('structure')) {
        url.searchParams.delete('structure');
        url.searchParams.delete('isolate');
      } else if (scene.isolate) url.searchParams.set('isolate','1');
      else url.searchParams.delete('isolate');
    }
    if (regionId || inventory || scene.dissection || url.searchParams.has('body'))
      url.searchParams.set('body', sex);
    if (regionId) url.searchParams.set('region', regionId);
    else url.searchParams.delete('region');
    if (url.href !== location.href) history.replaceState(null, '', url);
  }, [sex, regionId, atlas, !!run, inventory, bones, scene.dissection, scene.spreadBy, linkKey, scene.isolate]);
  function changeLayout(value: number, sliding = false, spreadBy?: 'system' | 'part') {
    if (run) return;
    if (value === 1 || inventory) setChosen(null);
    if (value === 1) {
      if (!inventory) setFilter(emptyFilter);
      if (!room) setClosed(false);
    } else if (value > 0) {
      setClosed(true);
    } else if (!sliding && !room) {
      setClosed(false);
    }
    setScene((s) => {
      const next = spread(s, value, sliding && value === 0 && !!s.dissection);
      const updated = spreadBy ? { ...next, spreadBy } : next;
      return value === 1 ? { ...updated, clip: undefined } : updated;
    });
  }
  function onMoveGroup(target: Concept, delta: Offset) {
    if (run && run.phase !== 'learn') return;
    if (!target.elements.length || !target.elements.every(id => parts.has(id))) return;
    setScene(s => moveAndSelect(s, target, delta));
    if (run) {
      setInspect(displayName(target.name));
      setInspectIds(target.elements);
    } else setChosen(target);
  }
  function restoreSelection(ids: string[]) {
    setScene((s) => restoreGroup(s, ids));
  }
  function restoreAll() {
    setScene((s) => ({ ...s, ...clearMoves }));
  }
  function frameSelected() {
    if (!chosen || run) return;
    setScene((s) => focusSelection(s, chosen));
  }
  function applyFilter(value: PartFilter) {
    setChosen(null);
    setFilter(value);
    setScene((s) => ({
      ...s,
      selected: [],
      focus: undefined,
      locate: undefined,
      isolate: false,
      reset: s.reset + 1,
    }));
  }
  function locate(p: Part) {
    if (room) setClosed(true);
    setChosen({ id: p.conceptId, name: p.name, elements: [p.id] });
    const key = counter.current++;
    setScene((s) => ({ ...s, selected: [p.id], locate: { key, id: p.id }, isolate: false }));
  }
  function openEar(id = 'ZA:ear-l') {
    setEarStart(id);
    setOverlay('ear');
  }
  const showSearchResult = (c: Concept) => {
    if (c.id.startsWith('ZA:ear-')) { openEar(c.id); return; }
    if (run) return;
    const illustration=guideFor(c);
    if(illustration && sex==='male'){
      setOverlay(null);
      goRegion(illustration,c);
      return;
    }
    const nativeOnly = presetId === 'native';
    setOverlay(null);
    setChosen(c);
    setRegionId(undefined);
    setRegionDepth(null);
    setHidden([]);
    setFilter(emptyFilter);
    setPresetId(nativeOnly ? 'native' : 'default');
    if (room) setClosed(true);
    setScene(s => searchScene(sex, c, s.reset + 1, nativeOnly));
  };
  const choose = (c: Concept, isolate: boolean) => {
    if (run) return;
    setOverlay(null);
    setChosen(c);
    if (room) setClosed(true);
    const outside = !!scene.only && c.elements.some((id) => !scene.only!.includes(id));
    if (outside) {
      setRegionId(undefined);
      setRegionDepth(null);
      setHidden([]);
      setPresetId('default');
    } else if (isolate) setHidden((old) => old.filter((id) => !c.elements.includes(id)));
    setScene((s) => ({
      ...s,
      ...clearMoves,
      dissection: false,
      moveParts: false,
      only: outside ? undefined : s.only,
      regionLayout: outside ? undefined : s.regionLayout,
      selected: c.elements,
      isolate,
      focus: undefined,
      rotate: false,
      explode: 0,
      pan: false,
    }));
  };
  const selectExactPart = (id: string) => {
    const p = parts.get(id);
    if (!p) return;
    if (activePreview?.landmark) {
      if (activePreview.ids.includes(id)) setPreview({...activePreview, highlight:[id]});
      return;
    }
    if (activePreview) {
      showSearchResult({ id: p.conceptId, name: p.name, elements: [id] });
      return;
    }
    if (guide?.elements.includes(id)) {
      setHidden(old => old.filter(key => key !== id));
      setChosen({ id: p.conceptId, name: p.name, elements: [id] });
      setScene(s => ({ ...s, selected: [id], isolate: false, rotate: false, focus: [id] }));
      return;
    }
    if (scene.dissection || scene.explode > 0) {
      setChosen({ id: p.conceptId, name: p.name, elements: [id] });
      setScene((s) => ({ ...s, selected: [id], rotate: false }));
      return;
    }
    const member = { id: p.conceptId, name: p.name, elements: [id] };
    if (!scene.isolate && scene.focus?.length) showSearchResult(member);
    else choose(member, scene.isolate);
  };
  const selectPart = (id: string) => {
    const p = parts.get(id);
    if (!p) return;
    if (run) {
      if (run.phase === 'quiz' && !recallMode) grade(id);
      if (run.phase === 'learn') {
        if (id === 'FJ2810' || id === 'HRAF0003') return;
        if (drill) {
          setDrill(pickLandmark(drill, id));
          return;
        }
        setInspect(displayName(p.name, 'en'));
        setInspectIds([id]);
        setScene((s) => ({ ...s, selected: [id], rotate: false }));
      }
      return;
    }
    if (activePreview?.landmark) {
      if (activePreview.ids.includes(id)) setPreview({...activePreview, highlight:[id]});
      return;
    }
    if (activePreview) {
      showSearchResult({ id: p.conceptId, name: p.name, elements: [id] });
      return;
    }
    if (scene.isolate || !atlas) {
      selectExactPart(id);
      return;
    }
    const group = resolveGroup(atlas, id, scene.grabScope ?? 'organ', new Set(visible));
    if (scene.dissection || scene.explode > 0) {
      setChosen(group.concept);
      setScene((s) => ({ ...s, selected: group.ids, rotate: false }));
      return;
    }
    choose(group.concept, scene.isolate);
  };
  useEffect(() => {
    if (!catalog || run || compareMode) return;
    return registerAtlasTools(catalog, showSearchResult);
  }, [catalog, !!run, room, sex, presetId]);

  const applyLayers = (ids: SystemId[], preset: string) => {
    setChosen(null);
    setRegionId(undefined);
    setRegionDepth(null);
    setHidden([]);
    setPresetId(preset);
    setScene((s) => ({
      ...s,
      ...clearMoves,
      dissection: false,
      moveParts: false,
      pan: false,
      visible: ids,
      selected: [],
      isolate: false,
      only: undefined,
      regionLayout: undefined,
      focus: undefined,
      rotate: false,
      explode: 0,
      reset: s.reset + 1,
    }));
  };
  const toggle = (id: SystemId, solo: boolean) => {
    if (solo) {
      if (active.length === 1 && active[0] === id && !scene.only) {
        if (native) preset('native');
        else reset();
      } else applyLayers([id], native ? 'native' : 'custom');
      if (room) setClosed(true);
    } else {
      let next = active.includes(id) ? active.filter((x) => x !== id) : [...active, id];
      if (scene.only && region) {
        const allowed = new Set(next);
        const withinRegion = region.elements.filter((k) => {
          const p = parts.get(k);
          return p && allowed.has(p.system);
        });
        if (!active.includes(id) && !withinRegion.some((k) => parts.get(k)?.system === id)) {
          applyLayers(next, native ? 'native' : 'custom');
          return;
        }
        setChosen(null);
        setRegionDepth(null);
        setScene((s) => ({ ...s, only: withinRegion, selected: [], isolate: false, focus: region.elements }));
        return;
      }
      setChosen(null);
      setPresetId(native ? 'native' : 'custom');
      setScene((s) => ({
        ...s,
        visible: next,
        selected: [],
        isolate: false,
        focus: undefined,
        only: undefined,
        regionLayout: undefined,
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
      native: initial(sex).visible.filter((k) => k !== 'borrowed' && k !== 'donor-muscle'),
    };
    applyLayers(
      sets[id].filter((x) => present.has(x)),
      id === 'none' ? 'custom' : id,
    );
  };
  const goRegion = (r?: Region, result?: Concept) => {
    if (room) setClosed(true);
    if (!r) {
      if (native) {
        applyLayers(initial(sex).visible.filter(k=>k!=='borrowed' && k!=='donor-muscle'), 'native');
        return;
      }
      reset();
      return;
    }
    const topic=guides.find(g=>g.id===r.id);
    const target=topic && (result ?? topic.target);
    setChosen(target ?? null);
    setHidden([]);
    setRegionId(r.id);
    setRegionDepth(null);
    setPresetId(native && !topic ? 'native' : 'region');
    setScene((s) => ({
      ...initial(sex),
      view: topic?.view ?? (r.id === 'back' ? 'back' : 'front'),
      selected: target?.elements ?? [],
      angle: bones
        ? (
            { 'left-hand': 41, 'right-hand': -45, 'left-foot': 82, 'right-foot': -85 } as Record<
              string,
              number
            >
          )[r.id]
        : undefined,
      ...(s.dissection && !topic
        ? {
            dissection: true,
            moveParts: true,
            explode: s.explode,
            spreadBy: s.spreadBy,
            grabScope: s.grabScope,
          }
        : {}),
      regionLayout: r.id === 'lungs' || r.id === 'stomach' || r.id === 'abdomen' || r.id === 'back' ? r.id : undefined,
      lungLayer: r.id === 'lungs' && sex === 'male' && !native ? 'Surfaces' : 'Both',
      only: r.elements,
      focus: target?.elements ?? r.focus,
      reset: s.reset + 1,
    }));
  };
  useEffect(() => {
    const id = pendingStructure.current;
    if (!catalog || !id || run || compareMode) return;
    pendingStructure.current = null;
    const inThorax = pendingRegion.current === 'thorax';
    pendingRegion.current = undefined;
    requestedLayout.current = null;
    const match = lookupSelection(catalog, id);
    if (!match) {
      setNotice('This structure is unavailable in the selected reference.');
      return;
    }
    if (inThorax && sex === 'male' && thoraxTopicFor(match)) {
      setRegionTab(true);
      inspectThorax(match.id);
    } else showSearchResult(match);
    if (urlParams.get('isolate') === '1') setScene(s => ({...s, isolate: true}));
  }, [catalog, run, compareMode]);
  const setRegionLayer = (target: PeelRegion, depth?: number) => {
    if (!baseAtlas || !catalog || bones || regionId !== target) return;
    const layers =
      target === 'thorax'
        ? thoraxLayers(sex)
        : target === 'abdomen'
          ? abdomenLayers(sex)
          : target === 'upper-limb'
            ? upperLimbLayers(sex)
            : target === 'lower-limb'
              ? lowerLimbLayers(sex)
              : target === 'neck'
                ? neckLayers(sex)
                : target === 'back'
                  ? backLayers(sex)
                  : pelvisLayers(sex);
    if (!layers.length) return;
    setChosen(null);
    setHidden([]);
    if (depth === undefined) {
      const match = regions.find((r) => r.id === target);
      setRegionDepth(null);
      setScene((s) => ({
        ...s,
        ...clearMoves,
        only: match?.elements ?? s.only,
        selected: [],
        isolate: false,
        focus: match?.focus,
      }));
      return;
    }
    const clamped = Math.max(0, Math.min(layers.length - 1, Math.round(depth)));
    const opts = { nativeOnly: presetId === 'native' };
    const nextElements =
      target === 'thorax'
        ? thoraxLayerElements(baseAtlas, clamped)
        : target === 'abdomen'
          ? abdomenLayerElements(baseAtlas, clamped, opts)
          : target === 'upper-limb'
            ? upperLimbLayerElements(baseAtlas, clamped, opts)
            : target === 'lower-limb'
              ? lowerLimbLayerElements(baseAtlas, clamped, opts)
              : target === 'neck'
                ? neckLayerElements(baseAtlas, clamped, opts)
                : target === 'back'
                  ? backLayerElements(baseAtlas, clamped, opts)
                  : pelvisLayerElements(baseAtlas, clamped, opts);
    const allowed = new Set(catalog.parts.map(p => p.id));
    const available = nextElements.filter(id => allowed.has(id));
    if (!available.length) {
      setNotice('This layer needs the composite model. Choose default layers to see it.');
      return;
    }
    setRegionDepth({ region: target, depth: clamped });
    setScene((s) => ({
      ...s,
      ...clearMoves,
      only: available,
      selected: [],
      isolate: false,
      focus: undefined,
    }));
  };
  function inspectThorax(id: string) {
    if (!catalog || sex !== 'male' || native || run) return;
    const chest = regions.find(r=>r.id==='thorax');
    if (!chest) return;
    const base = regionDepth?.region === 'thorax'
      ? thoraxLayerElements(catalog, regionDepth.depth) : chest.elements;
    const target = catalog.concepts.find(c=>c.id===id);
    if (target && !thoraxTopicFor(target)) return;
    setRegionTab(true);
    setRegionId('thorax');
    setPresetId('region');
    setChosen(target ?? null);
    if (room) setClosed(true);
    setHidden(old=>old.filter(key=>!key.startsWith('GUIDE:') && !target?.elements.includes(key)));
    setScene(s=>target ? studyInThorax(catalog,s,base,target) :
      {...s, only:base, selected:[], focus:undefined, isolate:false, reset:s.reset+1});
  }
  const hideChosen = () => {
    if (!chosen) return;
    setHidden((h) => Array.from(new Set([...h, ...chosen.elements])));
    clear();
  };
  const bookmark = () => {
    if (!chosen) return;
    const list = pinned
      ? pins[sex].filter((c) => c !== pinnedEntry?.saved)
      : [chosen, ...pins[sex]];
    const next = { ...pins, [sex]: list };
    setPins(next);
    writeLocal('pins', next);
  };
  const setLink = (next: Session | null, practice: DrillState | null = null) => {
    const url = new URL(location.href);
    for (const name of [
      'structure',
      'isolate',
      'practical',
      'practice',
      'landmark',
      'step',
      'quiz',
      'region',
      'body',
      'layout',
      'course',
      'round',
      'model',
      'track',
      'block',
      'lab',
      'compare',
    ])
      url.searchParams.delete(name);
    if (next) {
      url.searchParams.set('practical', next.lesson.id);
      if (maleOnly && next.lesson.sex === 'male') url.searchParams.set('track', 'male');
      if (next.lesson.round != null) url.searchParams.set('round', String(next.lesson.round));
      if (next.phase === 'learn') url.searchParams.set('step', String(next.index + 1));
      else url.searchParams.set('quiz', '1');
      if (practice && next.phase === 'learn') {
        url.searchParams.set('practice', practice.scope ?? 'step');
        if (practice.slot && practice.slot > 1) url.searchParams.set('landmark', String(practice.slot));
      }
    }
    history.replaceState(null, '', url);
  };
  const transition = (next: Session, save = true, practice: DrillState | null = null) => {
    if (!run) priorScene.current = scene;
    urlParams.delete('course');
    setReuseExplorer(canReuseExplorer(next.lesson, assetKey, atlas, ready));
    setCompareMode(false);
    setRun(next);
    setDrill(practice);
    setOverlay(null);
    setInspect('');
    setInspectIds([]);
    setCopied(false);
    setLink(next, practice);
    const { lesson, phase } = next;
    const enteringRecall = next.recallRound != null && run?.recallRound !== next.recallRound;
    const useRecall = enteringRecall || (recallMode && !(run?.recallRound && !next.recallRound));
    if (useRecall !== recallMode) setRecallMode(useRecall);
    if (phase !== 'results') {
      const base = lessonScene(next, scene.reset + 1, { recallMode: useRecall, randomizeAngle: true });
      setScene(base);
    }
    // An inspector jump is a preview. Merely opening a final step must not
    // mark the entire lesson read or overwrite a prior resume position.
    if (!save || practice) return;
    const recordKey =
      lesson.modules && lesson.modules.every((l) => l.sex === 'male') ? 'mixed-male' : lesson.id;
    const record = recordSession(records[recordKey], next);
    const updated = { ...records, [recordKey]: record };
    setRecords(updated);
    writeLocal('lessons', updated);
  };
  const leaveStudy = () => {
    setLink(null);
    setRun(null);
    setReuseExplorer(false);
    setDrill(null);
    if (run?.recallRound) setRecallMode(false);
    setScene(priorScene.current);
    setInspect('');
    setInspectIds([]);
    setOverlay(null);
  };
  const syncCompareUrl = (preset: ComparePresetId | null) => {
    const url = new URL(location.href);
    if (preset) {
      for (const name of ['structure', 'isolate', 'practical', 'step', 'quiz', 'region', 'body', 'layout', 'course', 'round', 'model', 'track', 'block', 'lab']) {
        url.searchParams.delete(name);
      }
      url.searchParams.set('compare', preset);
    } else {
      url.searchParams.delete('compare');
    }
    history.replaceState(null, '', url);
  };
  const enterCompare = () => {
    if (run) leaveStudy();
    setDragTarget(null);
    setOverlay(null);
    setCompareMode(true);
    syncCompareUrl(comparePreset);
  };
  const exitCompare = (restoreFocus = false) => {
    if (!compareMode) return;
    setCompareMode(false);
    syncCompareUrl(null);
    if (restoreFocus) requestAnimationFrame(() => exploreTab.current?.focus());
  };
  const handleComparePreset = (next: ComparePresetId) => {
    setComparePreset(next);
    syncCompareUrl(next);
  };
  const toggleRecallMode = (next: boolean) => {
    setRecallMode(next);
    if (run && run.phase === 'quiz' && !run.attempts[run.index]) {
      const q = run.lesson.questions[run.order[run.index]];
      if (q.correctIds?.length) {
        setScene((s) => ({
          ...s,
          selected: next ? q.correctIds! : [],
          monochrome: true,
          hideHints: true,
        }));
      }
    }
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
  const gradeRecall = (typed: string) => {
    if (!run || !ready || !valid || run.phase !== 'quiz' || run.attempts[run.index]) return;
    const trimmed = typed.trim();
    if (!trimmed) return;
    const q = run.lesson.questions[run.order[run.index]];
    if (!q.correctIds?.length) return;
    const exactName = q.correctIds.length === 1 ? parts.get(q.correctIds[0])?.name : undefined;
    const ok = matchRecallAnswer(trimmed, q.answer, exactName ? [exactName] : undefined);
    setRun({ ...run, attempts: [...run.attempts, { ok, label: trimmed }] });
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
  const closeOverlay = () => {
    if (overlay === 'ear' && startEar) {
      const url = new URL(location.href);
      url.searchParams.delete('model');
      url.searchParams.delete('ear');
      history.replaceState(null, '', url);
    }
    if (overlay === 'library' && urlParams.has('course')) {
      urlParams.delete('course');
      const url = new URL(location.href);
      url.searchParams.delete('course');
      url.searchParams.delete('block');
      url.searchParams.delete('track');
      url.searchParams.delete('lab');
      history.replaceState(null, '', url);
    }
    setOverlay(null);
  };
  const keydownRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keydownRef.current = (e: KeyboardEvent) => {
    if (!overlay && !e.defaultPrevented && e.key === 'Escape' && room && showLayers && !compareMode) {
      e.preventDefault();
      closeLayers();
      return;
    }
    if (!overlay && !e.defaultPrevented && compareMode && e.key === 'Escape') {
      e.preventDefault();
      exitCompare(true);
      return;
    }
    if (
      overlay ||
      e.defaultPrevented ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      e.target instanceof HTMLSelectElement
    )
      return;
    if (compareMode) {
      if (e.key === '?') setOverlay('info');
      return;
    }
    if (catalog && !run && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
      e.preventDefault();
      setOverlay('search');
      return;
    }
    if ((dissect || labMove) && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      setScene(e.shiftKey ? redoMove : undoMove);
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    if (e.repeat && !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key)) return;
    if (run?.phase === 'learn' && e.key.toLowerCase() === 'm') {
      toggleStudyMove();
      return;
    }
    if (!run && !scene.isolate && !inventory && e.key.toLowerCase() === 'm') {
      setScene((s) => ({
        ...s,
        moveParts: !s.moveParts || s.pan,
        pan: false,
        rotate: false,
        dissection: true,
      }));
      return;
    }
    if (e.key === 'Escape') {
      if (drill) changeDrill(null);
      else if (labMove) toggleStudyMove();
      else if (run) leaveStudy();
      else if (chosen) clear();
      else if (scene.clip) setScene((s) => ({ ...s, clip: undefined }));
      else if (scene.dissection || scene.explode > 0) changeLayout(0);
      else if (regionId) reset();
      return;
    }
    if (run && run.phase === 'quiz' && !run.attempts[run.index] && /^[a-dA-D]$/.test(e.key)) {
      const option = e.key.toUpperCase().charCodeAt(0) - 65;
      if (run.lesson.questions[run.order[run.index]].options?.[option]) grade(option);
      return;
    }
    if (!run && !scene.isolate && ['1', '2', '3'].includes(e.key)) {
      e.preventDefault();
      if (e.key === '1') changeLayout(0);
      else if (e.key === '2') changeLayout(SYSTEM_SPREAD, false, 'system');
      else changeLayout(EXPLORE_END, false, 'part');
      return;
    }
    if (run && !drill && ready && !e.repeat && !e.shiftKey && !(e.target instanceof HTMLButtonElement)) {
      if (e.key === 'Enter' || e.key === ' ') {
        if (run.phase === 'learn' || (run.phase === 'quiz' && run.attempts[run.index])) {
          e.preventDefault();
          document.querySelector<HTMLButtonElement>('.study-actions .primary')?.click();
          return;
        }
      }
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
      if (chosen && !run) frameSelected();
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
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => keydownRef.current(e);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  function syncCube(x: number, y: number, z: number) {
    const { pitch, yaw } = cubeRotation(x, y, z);
    if (cube.current) cube.current.style.transform = `rotateX(${pitch}rad) rotateY(${yaw}rad)`;
  }

  return (
    <main
      className={`studio ${compareMode ? 'is-comparing' : ''} ${!compareMode && showLayers ? 'has-layers' : ''} ${!compareMode && detail ? 'has-detail' : ''} ${!compareMode && run ? 'is-studying' : ''} ${!compareMode && grid ? 'has-inventory' : ''} ${!compareMode && dissect ? 'dissecting' : ''} ${!compareMode && slicing ? 'slicing' : ''} ${draggingPart ? 'dragging-part' : ''}`}
    >
      <div className="stage-grain" aria-hidden="true" />
      <div ref={aperture} className="aperture" aria-hidden="true" />
      {!compareMode && atlas && valid && (
        <AnatomyScene
          key={assetKey + reload}
          atlas={atlas}
          state={sceneState}
          contextIds={contextIds}
          dark={dark}
          guidedStep={run?.phase === 'learn' ? `${run.lesson.id}/${run.index}` : undefined}
          practicing={!!drill}
          framing={frame}
          onDirection={syncCube}
          onInventoryRange={updateRange}
          onSelect={selectPart}
          onMoveGroup={onMoveGroup}
          onDraggingPart={setDragTarget}
          onProgress={setProgress}
          onError={setError}
        />
      )}
      {notice && <div className="explorer-notice float" role="status">{notice}</div>}
      <header className="app-header">
        <button
          className="brand"
          onClick={() => {
            if (compareMode) exitCompare();
            else if (run) leaveStudy();
            else reset();
          }}
          title={'Reset view and layers'}
        >
          <BrandMark size={22} />
          <h1>Anatomy Studio</h1>
        </button>
        <nav className="mode-tabs" aria-label={'Explorer panels'}>
          <button
            ref={exploreTab}
            aria-pressed={!run && !compareMode && overlay !== 'library'}
            onClick={() => {
              if (compareMode) exitCompare();
              else if (run) leaveStudy();
              else setOverlay(null);
            }}
          >
            <Compass />
            Explore
          </button>
          <button
            aria-pressed={(!!run || overlay === 'library') && !compareMode}
            onClick={() => {
              if (compareMode) exitCompare();
              openCourse(run?.lesson.id);
            }}
          >
            <GraduationCap />
            Course
          </button>
          <button aria-pressed={compareMode} onClick={enterCompare}>
            <Columns2 />
            Compare
          </button>
        </nav>
        <div className="top-actions">
          {!compareMode &&
            (run ? (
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
                title={'Search anatomy'}
                aria-label={'Search anatomy'}
                disabled={!atlas}
              >
                <Search />
                <span>{'Search anatomy'}</span>
                <kbd>/</kbd>
              </button>
            ))}
          <IconButton
            className="theme"
            title={dark ? 'Light theme' : 'Dark theme'}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </IconButton>
          <IconButton title={'Help and sources'} onClick={() => setOverlay('info')}>
            <CircleHelp />
          </IconButton>
        </div>
      </header>
      {compareMode ? (
        <Suspense fallback={<div className="loading" role="status">Preparing comparison…</div>}>
          <Compare initialPreset={comparePreset} onPresetChange={handleComparePreset} cache={cache} />
        </Suspense>
      ) : (
        <>
      {room && showLayers && atlas && (
        <button className="mobile-shade" aria-hidden="true" tabIndex={-1} onClick={closeLayers} />
      )}
      <div ref={layersShell} style={{ display: 'contents' }} role={room && showLayers ? 'dialog' : undefined}
        aria-modal={room && showLayers ? true : undefined} aria-label={room && showLayers ? 'Anatomical layers' : undefined}>
      {inventory && atlas && showLayers && (
        <Inventory
          browsePage={gridStart}
          parts={inventoryParts}
          filtered={filtered}
          filter={filter}
          update={applyFilter}
          active={chosen?.elements[0]}
          locate={locate}
          exit={() => changeLayout(0)}
          close={closeLayers}
          reset={() => applyFilter(emptyFilter)}
          hidden={hidden.length}
          restore={() => setHidden([])}
        />
      )}
      {!run && !inventory && catalog && (
        <Layers
          atlas={catalog}
          sex={sex}

          systems={active}
          regions={regions}
          activeRegion={regionId}
          thoraxTarget={chosen ? thoraxTopicFor(chosen)?.id : undefined}
          openEar={() => openEar()}
          onThoraxTarget={inspectThorax}
          lungLayer={scene.lungLayer ?? 'Both'}
          setLungLayer={(lungLayer) => {
            setChosen(null);
            setScene((s) => ({
              ...s,
              lungLayer,
              isolate: false,
              selected: [],
              focus: undefined,
              reset: s.reset + 1,
            }));
          }}
          regionDepth={regionDepth}
          setRegionDepth={setRegionLayer}
          collapsed={!showLayers}
          skinOpacity={scene.skinOpacity ?? 0.12}
          setSkinOpacity={(value) => setScene((s) => ({ ...s, skinOpacity: value }))}
          setSex={changeSex}
          bones={bones}
          switchBones={switchBones}
          toggle={toggle}
          setRegion={goRegion}
          preset={preset}
          selectedPreset={presetId}
          onClose={closeLayers}
          onInfo={() => setOverlay('info')}
          hidden={hidden.length}
          restore={() => setHidden([])}
          visibleCount={visible.length}
          regionTab={regionTab}
          setTab={setRegionTab}
        />
      )}
      </div>
      {!run && !showLayers && atlas && (
        <button
          ref={openLayersButton}
          className="open-layers float"
          onClick={() => {
            setClosed(false);
            if (room || !dualPanels) clear();
          }}
          aria-label={'Open system layers'}
        >
          {inventory ? <Grid2x2 /> : <Layers3 />}
          <span>{inventory ? 'Parts' : 'Layers'}</span>
        </button>
      )}
      {guide && !grid && (
        <button className="region-label float guide-label" title="Close guide" onClick={reset}>
          {guide.description === 'Registered source comparison' ? 'Source' : 'Diagram'} · {guide.title} <X />
        </button>
      )}
      {!guide && !run && !grid && region && !detail && (
        <button className="region-label float" onClick={() => goRegion()} title={'Reset view and layers'}>
          {region.title}
          <X />
        </button>
      )}
      {grid && (
        <div className="inventory-status">
          <span ref={rangeRef} />
          <span>Individual sizes vary · Not to scale</span>
        </div>
      )}
      <div className="view-float" hidden={grid}>
        <ViewCube inner={cube} onView={setView} disabled={grid} />
        <label className="view-select">
          <select
            aria-label={'View orientation'}
            value=""
            disabled={grid}
            onChange={(e) => {
              const v = e.target.value;
              if (v === 'right') setView('side', -90);
              else setView(v as View);
            }}
          >
            <option value="" disabled>
              {'Views'}
            </option>
            <option value="front">{'Anterior'}</option>
            <option value="back">{'Posterior'}</option>
            <option value="side">{'Left lateral'}</option>
            <option value="right">{'Right lateral'}</option>
            <option value="superior">{'Superior'}</option>
            <option value="inferior">{'Inferior'}</option>
            <option value="three-quarter">{'Three-quarter'}</option>
          </select>
          <ChevronDown />
        </label>
      </div>
      <nav className="tools float" aria-label={'Camera controls'}>
        <IconButton title={'Zoom in (+)'} onClick={() => command('in')}>
          <Plus />
        </IconButton>
        <IconButton title={'Zoom out (-)'} onClick={() => command('out')}>
          <Minus />
        </IconButton>
        <IconButton title={'Fit to view (0)'} onClick={() => command('fit')}>
          <ScanLine />
        </IconButton>
        <i />
        <IconButton title={'Pan (P)'} onClick={panning} active={!!scene.pan}>
          <Hand />
        </IconButton>
        {!run && !grid && (
          <IconButton
            title={scene.clip ? 'Close slice plane' : 'Slice plane (Axial / Coronal / Sagittal)'}
            onClick={toggleSlice}
            active={!!scene.clip}
          >
            <Scissors />
          </IconButton>
        )}
        <IconButton
          title={scene.rotate ? 'Pause rotation' : 'Auto rotate'}
          disabled={grid}
          onClick={spinning}
          active={scene.rotate}
        >
          {scene.rotate ? <Pause /> : <RotateCw />}
        </IconButton>
        <IconButton title={run ? 'Reset camera' : 'Reset view and layers'} onClick={reset}>
          <RotateCcw />
        </IconButton>
        {document.fullscreenEnabled && (
          <>
            <i className="wide" />
            <IconButton
              className="wide"
              title={fullscreen ? 'Exit full screen' : 'Full screen'}
              onClick={full}
            >
              {fullscreen ? <Minimize /> : <Maximize />}
            </IconButton>
          </>
        )}
      </nav>
      {!run && chosen && catalog && (
        <Suspense fallback={<div className="loading" role="status">Opening structure…</div>}>
          <Details
            atlas={catalog}
            openLab={(lesson, index) => transition(begin(lesson, 'learn', index), false)}
            copyLink={linkKey && location.protocol !== 'file:' ? async () => {
              const shareURL = new URL(structureURL(location.href, linkKey, sex, bones, scene.isolate));
              if (regionId === 'thorax' && thoraxTopicFor(chosen)) shareURL.searchParams.set('region','thorax');
              const link = shareURL.href;
              try {
                await navigator.clipboard.writeText(link);
                setNotice('Structure link copied');
              } catch {
                window.prompt('Copy structure link', link);
              }
            } : undefined}
            concept={chosen}
            guide={guide}
            returnToThorax={linkedThorax ? () => inspectThorax(linkedThorax.id) : undefined}
            thoraxTopic={regionId === 'thorax' ? thoraxTopicFor(chosen)?.guide : undefined}
            compareSource={goRegion}
            changeContext={guide ? () => setScene(s => toggleGuideContext(s, guide)) : undefined}
            scene={sceneState}
            onClose={clear}
            geometryReady={ready}
            onShowPath={grid || guide || dragTarget ? undefined : (ids, highlight) => {
              const unique = [...new Set(ids)];
              if (!unique.length || !unique.every(id => parts.has(id)) ||
                  !highlight.every(id => unique.includes(id))) return;
              setPreview({owner: chosen, ids: unique, highlight, reset: counter.current++});
            }}
            onRestorePath={() => setPreview(null)}
            practicing={!!activePreview?.landmark}
            onPractice={(ids, id) => {
              if (!ids.every(key => parts.has(key))) return;
              setPreview({owner: chosen, ids, highlight: id ? [id] : [], landmark:true,
                reset: activePreview?.reset ?? counter.current++});
            }}
            onSelect={selectExactPart}
            onReturnGroup={ready && !regionId && !guide && !grid && !activePreview && !dragTarget && !bones &&
              !scene.isolate && !scene.only && !scene.clip && !scene.dissection && !scene.moveParts &&
              !scene.explode && !scene.offsets && !scene.moveHistory?.length && !scene.redoHistory?.length &&
              !scene.anchor?.length && !scene.focusBounds && !scene.regionLayout && !scene.lungLayer &&
              !scene.hidden?.length && !scene.locate && !scene.monochrome && !scene.hideHints &&
              !scene.pan && !scene.rotate && !hidden.length && presetId === 'default' && !filter.query && !filter.system
              ? (group) => {
                  if (!chosen || chosen.elements.length !== 1 || !group.elements.includes(chosen.elements[0]) ||
                      !group.elements.every((id) => visible.includes(id))) return;
                  setChosen(group);
                  setScene((s) => ({ ...s, selected: group.elements, focus: group.elements, reset: s.reset + 1 }));
                }
              : undefined}
            pinned={pinned}
            pin={bookmark}
            hide={hideChosen}
            focus={frameSelected}
            anchor={() => setScene(holdSelection)}
            restorePart={() => restoreSelection(chosen.elements)}
            isolate={() =>
              setScene((s) => ({
                ...s,
                isolate: !s.isolate,
                focus: s.isolate && !s.explode ? chosen.elements : undefined,
                pan: s.isolate && s.explode === 1,
                rotate: false,
                reset: s.reset + 1,
              }))
            }
          />
        </Suspense>
      )}
      {run && (
        <Suspense fallback={<div className="loading" role="status">Opening lab…</div>}>
          <Study
            key={run.lesson.id}
            run={run}
            drill={drill}
            changeDrill={changeDrill}
            pickDrill={selectPart}
            transition={transition}
            answer={grade}
            ready={ready && valid}
            onClose={leaveStudy}
            maleOnly={maleOnly}
            onLibrary={(id) => openCourse(id ?? run.lesson.id)}
            onReview={(idx) => {
              if (idx == null)
                setScene({
                  ...lessonScene(run, scene.reset + 1, { randomizeAngle: true }),
                  selected: run.lesson.questions[run.order[run.index]].correctIds ?? [],
                  monochrome: false,
                });
              else setScene(reviewScene(run, idx, scene.reset + 1));
            }}
            inspect={inspect}
            inspectIds={inspectIds}
            atlas={atlas}
            onFocusIds={(ids, label) => {
              setInspect(label);
              setInspectIds(ids);
              setScene((s) => ({ ...s, selected: ids, focus: ids, focusBounds: undefined, rotate: false, reset: s.reset + 1 }));
            }}
            onResetView={reset}
            bodyContext={bodyContext && hasSkin}
            onToggleBodyContext={hasSkin ? toggleBodyContext : undefined}
            unselect={() => {
              setInspect('');
              setInspectIds([]);
              const activeStep = run.lesson.steps[run.index];
              setScene((s) => ({
                ...s,
                selected: activeStep.highlight,
                focus: activeStep.focus ?? activeStep.only,
                focusBounds: activeStep.focusBounds,
              }));
            }}
            recallMode={recallMode}
            onRecallMode={toggleRecallMode}
            answerRecall={gradeRecall}
          />
        </Suspense>
      )}
      {dissect && lastPart && parts.has(lastPart) && !scene.selected.includes(lastPart) && (
        <div className="dissection-notice float">
          <button title="Inspect moved structure" onClick={() => selectPart(lastPart)}>
            {displayName(
              atlas && lastMovedIds.length > 1
                ? resolveGroup(atlas, lastPart, scene.grabScope ?? 'organ', new Set(visible)).concept.name
                : parts.get(lastPart)!.name,
            )}
          </button>
          <button onClick={() => restoreSelection(lastMovedIds)}>
            <Undo2 />
            {lastMovedIds.length > 1 ? 'Return group' : 'Return part'}
          </button>
        </div>
      )}
      {slicing && scene.clip?.axis === 'y' && body === 'male' && !bones && atlas && (
        !canPairCT(scene, draggingPart) ? (
          <div className="thorax-ct-pill float ct-paused" role="status">
            CT paused · Reassemble to compare
          </div>
        ) : <Suspense fallback={null}>
          <ThoraxCT
            atlas={atlas}
            visible={visible}
            position={scene.clip.position}
            selected={scene.selected}
            chosen={chosen}
            onJumpPosition={(position) =>
              setScene((s) => (s.clip ? { ...s, clip: { ...s.clip, position } } : s))
            }
          />
        </Suspense>
      )}
      <div className="stage-bottom">
        {slicing && scene.clip && (
          <div className="slice-bar float" aria-label="Slice plane controls">
            <div className="slice-axes" role="group" aria-label="Slice axis">
              {(
                [
                  ['y', 'Axial'],
                  ['z', 'Coronal'],
                  ['x', 'Sagittal'],
                ] as const
              ).map(([axis, label]) => (
                <button
                  key={axis}
                  aria-pressed={scene.clip!.axis === axis}
                  onClick={() =>
                    setScene((s) => ({
                      ...s,
                      clip: { axis, position: s.clip?.position ?? 0.55, flip: s.clip?.flip },
                    }))
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="slice-range">
              <input
                type="range"
                min="0"
                max="100"
                aria-label="Slice position"
                aria-valuetext={`${Math.round(scene.clip.position * 100)}%`}
                value={Math.round(scene.clip.position * 100)}
                onChange={(e) => {
                  const position = Number(e.target.value) / 100;
                  setScene((s) => (s.clip ? { ...s, clip: { ...s.clip, position } } : s));
                }}
                style={{
                  background: `linear-gradient(to right,var(--ink) ${Math.round(scene.clip.position * 100)}%,var(--line-strong) ${Math.round(scene.clip.position * 100)}%)`,
                }}
              />
              <output>{Math.round(scene.clip.position * 100)}%</output>
            </div>
            <button
              className="slice-action"
              aria-pressed={!!scene.clip.flip}
              title="Flip clipped side"
              onClick={() =>
                setScene((s) => (s.clip ? { ...s, clip: { ...s.clip, flip: !s.clip.flip } } : s))
              }
            >
              <ArrowLeftRight />
              <span>Flip</span>
            </button>
            <button
              className="slice-action"
              title="Clear slice plane"
              onClick={() => setScene((s) => ({ ...s, clip: undefined }))}
            >
              <X />
              <span>Clear</span>
            </button>
          </div>
        )}
        {!run && !scene.isolate && (
          <SeparationDock
            scene={scene}
            change={(value, spreadBy) => changeLayout(value, false, spreadBy)}
            available={visible.length > 0}
            systems={active.length}
            update={(value) => setScene((s) => ({ ...s, ...value }))}
            slide={(p) => changeLayout((p / 100) * EXPLORE_END, true)}
            undo={() => setScene(undoMove)}
            redo={() => setScene(redoMove)}
            restore={restoreAll}
          />
        )}
        {!run && !showLayers && hidden.length > 0 && (
          <button className="float restore-dock" onClick={() => setHidden([])}>
            <Undo2 />
            {'Restore hidden'} ({hidden.length})
          </button>
        )}
        {run?.phase === 'learn' && !drill && (
          <div className="lab-tools float">
            <button aria-pressed={labMove} title="Move parts in this step (M)" onClick={toggleStudyMove}>
              <Move />
              {labMove ? 'Finish moving' : 'Move parts'}
            </button>
            {labMove ? (
              <>
                <span>Drag a structure or orbit on empty space</span>
                <IconButton
                  title="Undo move"
                  disabled={!scene.moveHistory?.length}
                  onClick={() => {
                    setInspect('');
                    setInspectIds([]);
                    setScene(undoMove);
                  }}
                >
                  <Undo2 />
                </IconButton>
                <IconButton title="Redo move" disabled={!scene.redoHistory?.length} onClick={() => setScene(redoMove)}>
                  <Redo2 />
                </IconButton>
                <button title="Reset this step" onClick={reset}>
                  <RotateCcw />
                  Restore
                </button>
              </>
            ) : (
              <span>Drag to orbit · Scroll to zoom</span>
            )}
          </div>
        )}
        {run?.phase !== 'learn' && !scene.dissection && !scene.clip && (
          <div className="gestures">
            <span>
              <Orbit />
              {scene.pan || grid
                ? 'Drag to pan'
                : dissect && scene.moveParts
                  ? 'Drag a part to move it'
                  : 'Drag to orbit'}
            </span>
            <i />
            <span>
              <Mouse />
              {grid ? 'Scroll to browse' : 'Scroll to zoom'}
            </span>
            <i />
            <span>
              {grid
                ? 'Pinch or + / − to zoom'
                : dissect && scene.moveParts
                  ? 'Drag background to orbit'
                  : 'Shift + drag to pan'}
            </span>
          </div>
        )}
      </div>
      {!run && !detail && (
        <button className="model-caption" onClick={() => setOverlay('info')}>
          <Info />
          {source.dataset}
        </button>
      )}
      {run && (
        <div className="model-caption" dir="ltr">
          {body === 'female' ? 'HRA v1.10 · Female' : 'BodyParts3D · Male'}
        </div>
      )}
      {!run && atlas && !visible.length && ready && (
        <button className="empty-stage float" onClick={() => (grid ? applyFilter(emptyFilter) : reset)}>
          <EyeOff /> {grid ? 'No matches · Clear filters' : 'Show default layers'}
        </button>
      )}
      {!deferExplorer && (!ready || issue) && (
        <div className={`loading ${issue ? 'issue' : ''}`} role={issue ? 'alert' : 'status'}>
          {issue ? (
            <>
              <strong>{issue}</strong>
              <button
                className="primary"
                onClick={() => {
                  if (run && !valid) leaveStudy();
                  else {
                    cache.delete(assetKey);
                    setReload((n) => n + 1);
                  }
                }}
              >
                {run && !valid ? 'Explore' : 'Reload viewer'}
              </button>
              {!run && (
                <button className="outline" onClick={() => changeSex(body === 'male' ? 'female' : 'male')}>
                  {'Switch reference'}
                </button>
              )}
            </>
          ) : (
            <>
              <span>{'Preparing the anatomy'}</span>
              <b>{progress}%</b>
              <progress max="100" value={progress} />
            </>
          )}
        </div>
      )}
        </>
      )}
      {overlay === 'library' && (
        <Suspense fallback={<div className="loading" role="status">Opening course…</div>}>
          <Library
            current={courseSelection}
            records={records}
            start={transition}
            practice={(session, state) => transition(session, false, state)}
            onClose={closeOverlay}
            maleOnly={maleOnly}
            onTrack={setTrack}
            onRestore={(next) => {
              setRecords(next);
              writeLocal('lessons', next);
            }}
          />
        </Suspense>
      )}
      {overlay === 'search' && catalog && (
        <SearchDialog
          atlas={catalog}

          pins={compatiblePins}
          includeEar={sex === 'male' && !native && !bones}
          onSelect={showSearchResult}
          onClose={closeOverlay}
        />
      )}
      {overlay === 'ear' && <Suspense fallback={<div className="loading" role="status">Opening ear study…</div>}>
        <EarStudy start={earStart} onClose={closeOverlay} />
      </Suspense>}
      {overlay === 'info' && (
        <Modal label={'About this atlas'} kind="info-modal" onClose={closeOverlay}>
          <div className="dialog-heading">
            <span className="overline">{'Anatomy Studio'}</span>
            <Close label={'Close'} onClick={closeOverlay} />
          </div>
          <h2>{'Viewer guide'}</h2>
          <p>In Regions, choose Thorax and use Inspect in thorax for reconstructed surfaces and optional overlays. Use 3D diagrams to study individual routes and landmarks. Purple guides turn teal when selected. Sizes, boundaries and contacts are illustrative.</p>
          <div className="appearance-row">
            <button className="outline" onClick={() => setDark(!dark)}>
              {dark ? <Sun /> : <Moon />}
              {dark ? 'Light theme' : 'Dark theme'}
            </button>
          </div>
          <div className="shortcuts">
            {[
              ['Select a structure', 'Click or tap'],
              ['Body · Systems · Parts', '1  ·  2  ·  3'],
              ['Move parts · Undo move', 'M  ·  Cmd/Ctrl + Z'],
              ['Redo move', 'Cmd/Ctrl + Shift + Z'],
              ['Lessons · Multiple choice', 'Enter to advance · A to D'],
              ['Orbit', 'Drag or arrow keys'],
              ['Zoom', 'Scroll, pinch, + / −'],
              ['Pan', 'Shift + drag, two fingers or P'],
              ['Search · Focus · Hide', '/  ·  F  ·  H'],
              ['Fit · Reset · Close', '0  ·  R  ·  Esc'],
            ].map(([label, key]) => (
              <div key={label}>
                <span>{label}</span>
                <span>{key}</span>
              </div>
            ))}
          </div>
          <p>
            {
              'Click a system name to show it alone. Use the eye to toggle individual layers. On the orientation cube, L and R refer to the patient.'
            }
          </p>
          <p>
            {
              'Striped teal shows the focused structure behind other layers. Use Isolate for an unobstructed view.'
            }
          </p>
          <p>
            Systems and Parts separate anatomy in 3D space. Drag a part away to see its original position, or
            click it to hold it still while its neighbors move. Use Body to reassemble the view.
          </p>
          {!bones && (
            <>
              <h3>Missing a structure?</h3>
              <p>
                Regions show selected structures. Return to Whole body and check the system eyes and hidden
                parts. Reproductive anatomy starts hidden on both models.
              </p>
              <p>
                Both bodies include lungs and a stomach. Fitted organs come from additional donors. The male
                model adds HuBMAP lung surfaces. Both thyroid glands and the female stomach, esophagus and
                adrenal glands come from CT segmentations. The female diaphragm is a dome inferred from female organ boundaries. The costal cartilages are reconstructed from rib and sternum landmarks.
                These placements are approximate. Neither model has a complete peripheral nerve network.
              </p>
              <a className="source-route" href={`?body=${body}&region=lungs&layout=explode`}>
                Move the lungs
              </a>
              <a className="source-route" href={`?body=${body}&region=abdomen&layout=explode`}>
                Explore the abdomen
              </a>
            </>
          )}
          <h3>{source.dataset}</h3>
          <p>{source.summary}</p>
          <p>{source.limits}</p>
          {body === 'female' && !bones && (
            <p>
              {
                'The composite includes registered female CT bones, cartilage, deep back and leg muscles. Native only shows the original HRA structures. Surface opacity changes how much of the body outline you see.'
              }
            </p>
          )}
          <p>
            {
              'Colors and system groupings are designed for exploration. The geometry is simplified for the web, and short explanations provide general educational context. This is an anatomical reference, not a diagnostic or surgical tool.'
            }
          </p>
          <p>{source.credit}</p>
          <div className="info-links">
            <a href={source.download} rel="noreferrer" target="_blank">
              {'View anatomical source'}
              <ArrowUpRight />
            </a>
            <a href="./ATTRIBUTION.md" rel="noreferrer" target="_blank">
              {'Source & credits'}
              <ArrowUpRight />
            </a>
            <a href="https://github.com/anaba5is/anatomy-studio" rel="noreferrer" target="_blank">
              Anatomy Studio on GitHub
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
