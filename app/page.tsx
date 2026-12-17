import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
  X,
} from 'lucide-react';
import {
  clearMoves,
  moveGroup,
  movePiece,
  holdSelection,
  resolveGroup,
  restoreGroup,
  undoMove,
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
import { Details, Layers, SearchDialog } from './Explore';
import { Study } from './Study';
import { Library } from './Library';
import { PRACTICALS } from './practicals';
import { orderedLabs } from './curriculum';
import {
  type Session,
  type RecordsByLesson,
  type Region,
  begin,
  initial,
  lessonScene,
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
} from './studio';
import AnatomyScene from './scene';
import { Compare, parseComparePreset, type ComparePresetId } from './Compare';
import { boneSource, boneRegions } from './osteology';
import { cubeRotation } from './scene-math';
import { abdomenLayers, abdomenLayerElements } from './abdomen-layers';
import {
  lowerLimbLayers,
  lowerLimbLayerElements,
  upperLimbLayers,
  upperLimbLayerElements,
} from './limb-layers';
import { thoraxLayers, thoraxLayerElements } from './thorax-layers';
import { ThoraxCT } from './ThoraxCT';
import { BrandMark } from './BrandMark';

const urlParams = new URLSearchParams(location.search);
const startMaleOnly =
  urlParams.get('track') === 'male' ||
  (!urlParams.has('practical') && urlParams.get('track') !== 'all' && readLocal('coreOnly', true));
const firstLesson =
  urlParams.get('practical') === 'mixed'
    ? mixedSet(
        orderedLabs.filter((l) => !startMaleOnly || l.sex === 'male'),
        Number(urlParams.get('round')),
      )
    : PRACTICALS.find((l) => l.id === urlParams.get('practical'));
const startingRun = firstLesson
  ? begin(
      firstLesson,
      firstLesson.id === 'mixed' || urlParams.has('quiz') ? 'quiz' : 'learn',
      Number(urlParams.get('step')) - 1,
    )
  : null;
const startBones = urlParams.get('model') === 'bonehub' && !firstLesson;
const initialCompare = !startingRun ? parseComparePreset(urlParams.get('compare')) : null;
const startingSex: Sex = startBones
  ? 'female'
  : (urlParams.get('body') ?? readLocal('body', 'male' as Sex)) === 'female'
    ? 'female'
    : 'male';
const compactQuery = '(max-width: 850px), (max-height: 550px)';
type Overlay = 'search' | 'library' | 'info' | null;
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
  const [overlay, setOverlay] = useState<Overlay>(
    urlParams.has('course') && !startingRun && !initialCompare ? 'library' : null,
  );
  const [run, setRun] = useState<Session | null>(startingRun);
  const [records, setRecords] = useState<RecordsByLesson>(() => readLocal('lessons', {}));
  const unit = run ? sourceLesson(run) : null;
  const body = unit?.sex ?? sex;
  const pack = !!run && import.meta.env.PROD;
  const bones = boneMode && !run && sex === 'female';
  const assetKey = pack ? 'study-' + body : bones ? 'bonehub' : body;
  const deferExplorer = compareMode || (!run && overlay === 'library' && urlParams.has('course'));
  const [asset, setAsset] = useState<Atlas | null>(null);
  const atlas = asset?.sex === body && asset === cache.get(assetKey) ? asset : null;
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [scene, setScene] = useState<SceneState>(() =>
    startingRun ? lessonScene(startingRun, 0, { randomizeAngle: true }) : initial(sex),
  );
  const [recallMode, setRecallMode] = useState(false);
  const [chosen, setChosen] = useState<Concept | null>(null);
  const [inspect, setInspect] = useState('');
  const [regionId, setRegionId] = useState<string>();
  const [thoraxDepth, setThoraxDepth] = useState<number | undefined>(undefined);
  const [abdomenDepth, setAbdomenDepth] = useState<number | undefined>(undefined);
  const [upperLimbDepth, setUpperLimbDepth] = useState<number | undefined>(undefined);
  const [lowerLimbDepth, setLowerLimbDepth] = useState<number | undefined>(undefined);
  const [regionTab, setRegionTab] = useState(false);
  const [presetId, setPresetId] = useState('default');
  const [pins, setPins] = useState<Record<Sex, Concept[]>>(() => readLocal('pins', { male: [], female: [] }));
  const [hidden, setHidden] = useState<string[]>([]);
  const [filter, setFilter] = useState<PartFilter>(emptyFilter);
  const rangeRef = useRef<HTMLSpanElement>(null);
  const [gridStart, setGridStart] = useState(0);
  const inventory = !run && scene.explode === 1;
  const dissect = !run && !inventory && !scene.isolate && !!scene.dissection;
  const slicing = !run && !inventory && !!scene.clip;
  const labMove = run?.phase === 'learn' && !!scene.moveParts;
  function toggleStudyMove() {
    if (run?.phase !== 'learn') return;
    setInspect('');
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
  const requestedLayout = useRef(!firstLesson ? urlParams.get('layout') : null);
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
  const [draggingPart, setDraggingPart] = useState(false);
  const [copied, setCopied] = useState(false);
  const [frame, setFrame] = useState({ top: 72, left: 20, right: 20, bottom: 100 });
  const aperture = useRef<HTMLDivElement>(null);
  const cube = useRef<HTMLDivElement>(null);
  const counter = useRef(1);
  const priorScene = useRef<SceneState>(initial(sex));
  const pendingRegion = useRef<string | undefined>(
    firstLesson ? undefined : (urlParams.get('region') ?? undefined),
  );

  const source = bones ? boneSource : edition(body);
  const detail = !!chosen && !run;
  const showLayers = !run && !closed && !(detail && (room || window.innerWidth < 1120));
  const ready = !!atlas && progress === 100 && !error;
  const parts = useMemo(() => new Map(atlas?.parts.map((p) => [p.id, p])), [atlas]);
  const regions = useMemo(
    () => (atlas ? (bones ? boneRegions(atlas) : getRegions(atlas)) : []),
    [atlas, bones],
  );
  const region = regions.find((r) => r.id === regionId);
  const lungSurfaces = useMemo(
    () =>
      new Set(atlas?.concepts.find((c) => c.id === (sex === 'male' ? 'FIT:lungs' : 'HRA:lungs'))?.elements),
    [atlas, sex],
  );
  const suppressed = useMemo(() => {
    if (run) return [];
    if (presetId === 'native' && atlas && !bones) return [...hidden,...nativeExclusions(atlas)];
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
    presetId, atlas, bones,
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
    if (run || scene.isolate) return scene;
    if (grid) return { ...scene, only: gridIds, focus: undefined, hidden: undefined };
    return suppressed.length ? { ...scene, hidden: suppressed } : scene;
  }, [scene, suppressed, grid, gridIds, run]);
  const visible = useMemo(() => (atlas ? visibleIds(atlas, sceneState) : []), [atlas, sceneState]);
  const active =
    scene.isolate && !run
      ? Array.from(
          new Set(scene.selected.map((id) => parts.get(id)?.system).filter((s): s is SystemId => !!s)),
        )
      : region && scene.only && !run
        ? Array.from(new Set(scene.only.map((id) => parts.get(id)!.system)))
        : scene.visible;
  const valid = useMemo(() => !unit || !atlas || verifiedScene(unit, atlas), [unit, atlas]);
  const issue =
    error || (!valid ? 'This practical does not match the loaded reference. Please return to Explore.' : '');
  const catalog = useMemo(()=> atlas && presetId==='native' && !bones && !run ? nativeCatalog(atlas) : atlas,[atlas,presetId,bones,run]);
  const compatiblePins = useMemo(()=>{
    const available=new Set(catalog?.parts.map(p=>p.id));
    return pins[sex].filter(c=>c.elements.length && c.elements.every(id=>available.has(id)));
  },[pins,sex,catalog]);
  const pinned =
    !!chosen && pins[sex].some((x) => x.id === chosen.id && x.elements.join() === chosen.elements.join());

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#202424' : '#f7f6f2');

    writeLocal('dark', dark);
  }, [dark]);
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
  }, [showLayers, detail, !!run, room, grid, dissect, slicing]);
  useEffect(() => {
    if (deferExplorer) return;
    const abort = new AbortController();
    setProgress(0);
    setError('');
    setAsset(null);
    const cached = cache.get(assetKey);
    if (cached) setAsset(cached);
    else
      fetch(pack ? './models/study-' + body + '.json' : source.manifest, { signal: abort.signal })
        .then((res) => {
          if (!res.ok) throw new Error('The anatomy catalogue could not be loaded.');
          return res.json();
        })
        .then((data) => {
          if (abort.signal.aborted) return;
          const catalog = prepareAtlas(data as Atlas);
          cache.set(assetKey, catalog);
          setAsset(catalog);
        })
        .catch((e) => {
          if (!abort.signal.aborted) setError(e.message);
        });
    return () => abort.abort();
  }, [body, assetKey, pack, reload, deferExplorer]);

  const command = (type: CameraCommand) => {
    const key = counter.current++;
    setScene((s) => ({ ...s, rotate: false, command: { key, type } }));
  };
  const setView = (view: View, angle?: number) =>
    setScene((s) => ({ ...s, view, angle, rotate: false, reset: s.reset + 1 }));
  const spinning = () => setScene((s) => ({ ...s, rotate: !s.rotate, pan: false }));
  const panning = () => setScene((s) => ({ ...s, rotate: false, pan: !s.pan }));
  const toggleSlice = () =>
    setScene((s) => ({
      ...s,
      rotate: false,
      clip: s.clip ? undefined : { axis: 'y', position: 0.55, flip: false },
    }));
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
    setFilter(emptyFilter);
    setScene((s) => ({ ...initial(sex), reset: s.reset + 1 }));
    setChosen(null);
    setHidden([]);
    setRegionId(undefined);
    setThoraxDepth(undefined);
    setAbdomenDepth(undefined);
    setUpperLimbDepth(undefined);
    setLowerLimbDepth(undefined);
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
    setThoraxDepth(undefined);
    setAbdomenDepth(undefined);
    setUpperLimbDepth(undefined);
    setLowerLimbDepth(undefined);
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
    setThoraxDepth(undefined);
    setAbdomenDepth(undefined);
    setUpperLimbDepth(undefined);
    setLowerLimbDepth(undefined);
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
  useLayoutEffect(() => {
    if (atlas && !run && requestedLayout.current) {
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
    if (regionId || inventory || scene.dissection || url.searchParams.has('body'))
      url.searchParams.set('body', sex);
    if (regionId) url.searchParams.set('region', regionId);
    else url.searchParams.delete('region');
    if (url.href !== location.href) history.replaceState(null, '', url);
  }, [sex, regionId, atlas, !!run, inventory, bones, scene.dissection, scene.spreadBy]);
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
  function onMovePart(id: string, offset: Offset) {
    if ((!run || run.phase === 'learn') && parts.has(id)) {
      setScene((s) => movePiece(s, id, offset));
      if (run) setInspect(displayName(parts.get(id)!.name));
    }
  }
  function onMoveGroup(ids: string[], delta: Offset) {
    if (!run || run.phase === 'learn') {
      const validIds = ids.filter((id) => parts.has(id));
      if (!validIds.length) return;
      setScene((s) => moveGroup(s, validIds, delta));
      if (run) setInspect(displayName(parts.get(validIds[0])!.name));
    }
  }
  function restoreSelection(ids: string[]) {
    setScene((s) => restoreGroup(s, ids));
  }
  function restoreAll() {
    setScene((s) => ({ ...s, ...clearMoves }));
  }
  function frameSelected() {
    if (!chosen || run) return;
    setScene((s) => ({
      ...s,
      ...clearMoves,
      moveParts: false,
      dissection: false,
      selected: chosen.elements,
      pan: false,
      focus: chosen.elements,
      isolate: s.isolate,
      explode: 0,
      rotate: false,
      reset: s.reset + 1,
    }));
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
  const showSearchResult = (c: Concept) => {
    if (run) return;
    const nativeOnly = presetId === 'native';
    setOverlay(null);
    setChosen(c);
    setRegionId(undefined);
    setThoraxDepth(undefined);
    setAbdomenDepth(undefined);
    setUpperLimbDepth(undefined);
    setLowerLimbDepth(undefined);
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
      setThoraxDepth(undefined);
      setAbdomenDepth(undefined);
      setUpperLimbDepth(undefined);
      setLowerLimbDepth(undefined);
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
        setInspect(displayName(p.name, 'en'));
        setScene((s) => ({ ...s, selected: [id], rotate: false }));
      }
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
    if (!catalog || run) return;
    return registerAtlasTools(catalog, showSearchResult);
  }, [catalog, !!run, room, sex, presetId]);

  const applyLayers = (ids: SystemId[], preset: string) => {
    setChosen(null);
    setRegionId(undefined);
    setThoraxDepth(undefined);
    setAbdomenDepth(undefined);
    setUpperLimbDepth(undefined);
    setLowerLimbDepth(undefined);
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
      if (active.length === 1 && active[0] === id && !scene.only) reset();
      else applyLayers([id], 'custom');
      if (room) setClosed(true);
    } else {
      let next = active.includes(id) ? active.filter((x) => x !== id) : [...active, id];
      if (scene.only && region) {
        const allowed = new Set(next);
        const withinRegion = region.elements.filter((k) => allowed.has(parts.get(k)!.system));
        if (!active.includes(id) && !withinRegion.some((k) => parts.get(k)?.system === id)) {
          applyLayers(next, 'custom');
          return;
        }
        setChosen(null);
        setThoraxDepth(undefined);
        setAbdomenDepth(undefined);
        setUpperLimbDepth(undefined);
        setLowerLimbDepth(undefined);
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
  const goRegion = (r?: Region) => {
    if (room) setClosed(true);
    if (!r) {
      reset();
      return;
    }
    setChosen(null);
    setHidden([]);
    setRegionId(r.id);
    setThoraxDepth(undefined);
    setAbdomenDepth(undefined);
    setUpperLimbDepth(undefined);
    setLowerLimbDepth(undefined);
    setPresetId('region');
    setScene((s) => ({
      ...initial(sex),
      view: r.id === 'back' ? 'back' : 'front',
      angle: bones
        ? (
            { 'left-hand': 41, 'right-hand': -45, 'left-foot': 82, 'right-foot': -85 } as Record<
              string,
              number
            >
          )[r.id]
        : undefined,
      ...(s.dissection
        ? {
            dissection: true,
            moveParts: true,
            explode: s.explode,
            spreadBy: s.spreadBy,
            grabScope: s.grabScope,
          }
        : {}),
      regionLayout: r.id === 'lungs' || r.id === 'stomach' || r.id === 'abdomen' || r.id === 'back' ? r.id : undefined,
      lungLayer: r.id === 'lungs' && sex === 'male' ? 'Surfaces' : 'Both',
      only: r.elements,
      focus: r.focus,
      reset: s.reset + 1,
    }));
  };
  const setThoraxLayer = (depth?: number) => {
    if (!atlas || bones || regionId !== 'thorax') return;
    setChosen(null);
    setHidden([]);
    setAbdomenDepth(undefined);
    setUpperLimbDepth(undefined);
    setLowerLimbDepth(undefined);
    if (depth === undefined) {
      const thoraxRegion = regions.find((r) => r.id === 'thorax');
      setThoraxDepth(undefined);
      setScene((s) => ({
        ...s,
        ...clearMoves,
        only: thoraxRegion?.elements ?? s.only,
        selected: [],
        isolate: false,
        focus: thoraxRegion?.focus,
      }));
      return;
    }
    const clamped = Math.max(0, Math.min(thoraxLayers(sex).length - 1, Math.round(depth)));
    const nextElements = thoraxLayerElements(atlas, clamped);
    setThoraxDepth(clamped);
    setScene((s) => ({
      ...s,
      ...clearMoves,
      only: nextElements,
      selected: [],
      isolate: false,
      focus: undefined,
    }));
  };
  const setAbdomenLayer = (depth?: number) => {
    const layers = abdomenLayers(sex);
    if (!atlas || bones || !layers.length || regionId !== 'abdomen') return;
    setChosen(null);
    setHidden([]);
    setThoraxDepth(undefined);
    setUpperLimbDepth(undefined);
    setLowerLimbDepth(undefined);
    if (depth === undefined) {
      const abdomenRegion = regions.find((r) => r.id === 'abdomen');
      setAbdomenDepth(undefined);
      setScene((s) => ({
        ...s,
        ...clearMoves,
        only: abdomenRegion?.elements ?? s.only,
        selected: [],
        isolate: false,
        focus: abdomenRegion?.focus,
      }));
      return;
    }
    const clamped = Math.max(0, Math.min(layers.length - 1, Math.round(depth)));
    const nextElements = abdomenLayerElements(atlas, clamped, {
      nativeOnly: presetId === 'native',
    });
    setAbdomenDepth(clamped);
    setScene((s) => ({
      ...s,
      ...clearMoves,
      only: nextElements,
      selected: [],
      isolate: false,
      focus: undefined,
    }));
  };
  const setUpperLimbLayer = (depth?: number) => {
    const layers = upperLimbLayers(sex);
    if (!atlas || bones || !layers.length || regionId !== 'upper-limb') return;
    setChosen(null);
    setHidden([]);
    setThoraxDepth(undefined);
    setAbdomenDepth(undefined);
    setLowerLimbDepth(undefined);
    if (depth === undefined) {
      const upperRegion = regions.find((r) => r.id === 'upper-limb');
      setUpperLimbDepth(undefined);
      setScene((s) => ({
        ...s,
        ...clearMoves,
        only: upperRegion?.elements ?? s.only,
        selected: [],
        isolate: false,
        focus: upperRegion?.focus,
      }));
      return;
    }
    const clamped = Math.max(0, Math.min(layers.length - 1, Math.round(depth)));
    const nextElements = upperLimbLayerElements(atlas, clamped, {
      nativeOnly: presetId === 'native',
    });
    setUpperLimbDepth(clamped);
    setScene((s) => ({
      ...s,
      ...clearMoves,
      only: nextElements,
      selected: [],
      isolate: false,
      focus: undefined,
    }));
  };
  const setLowerLimbLayer = (depth?: number) => {
    const layers = lowerLimbLayers(sex);
    if (!atlas || bones || !layers.length || regionId !== 'lower-limb') return;
    setChosen(null);
    setHidden([]);
    setThoraxDepth(undefined);
    setAbdomenDepth(undefined);
    setUpperLimbDepth(undefined);
    if (depth === undefined) {
      const lowerRegion = regions.find((r) => r.id === 'lower-limb');
      setLowerLimbDepth(undefined);
      setScene((s) => ({
        ...s,
        ...clearMoves,
        only: lowerRegion?.elements ?? s.only,
        selected: [],
        isolate: false,
        focus: lowerRegion?.focus,
      }));
      return;
    }
    const clamped = Math.max(0, Math.min(layers.length - 1, Math.round(depth)));
    const nextElements = lowerLimbLayerElements(atlas, clamped, {
      nativeOnly: presetId === 'native',
    });
    setLowerLimbDepth(clamped);
    setScene((s) => ({
      ...s,
      ...clearMoves,
      only: nextElements,
      selected: [],
      isolate: false,
      focus: undefined,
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
    for (const name of [
      'practical',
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
    }
    history.replaceState(null, '', url);
  };
  const transition = (next: Session) => {
    if (!run) priorScene.current = scene;
    urlParams.delete('course');
    setCompareMode(false);
    setRun(next);
    setOverlay(null);
    setInspect('');
    setCopied(false);
    setLink(next);
    const { lesson, phase } = next;
    if (phase !== 'results') setScene(lessonScene(next, scene.reset + 1, { recallMode, randomizeAngle: true }));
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
    setScene(priorScene.current);
    setInspect('');
    setOverlay(null);
  };
  const syncCompareUrl = (preset: ComparePresetId | null) => {
    const url = new URL(location.href);
    if (preset) {
      for (const name of ['practical', 'step', 'quiz', 'region', 'body', 'layout', 'course', 'round', 'model', 'track', 'block', 'lab']) {
        url.searchParams.delete(name);
      }
      url.searchParams.set('compare', preset);
    } else {
      url.searchParams.delete('compare');
    }
    history.replaceState(null, '', url);
  };
  const enterCompare = () => {
    if (run) {
      setRun(null);
      setInspect('');
    }
    setOverlay(null);
    setCompareMode(true);
    syncCompareUrl(comparePreset);
  };
  const exitCompare = () => {
    if (!compareMode) return;
    setCompareMode(false);
    syncCompareUrl(null);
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
    const ok = matchRecallAnswer(trimmed, q.answer);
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
      if (compareMode) {
        if (e.key === '?') setOverlay('info');
        return;
      }
      if (!run && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
        e.preventDefault();
        setOverlay('search');
        return;
      }
      if ((dissect || labMove) && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        setScene(undoMove);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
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
        if (room && !closed) setClosed(true);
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
      if (run && ready && !e.repeat && !e.shiftKey && !(e.target instanceof HTMLButtonElement)) {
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
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  });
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
          framing={frame}
          onDirection={syncCube}
          onInventoryRange={updateRange}
          onSelect={selectPart}
          onMovePart={onMovePart}
          onMoveGroup={onMoveGroup}
          onDraggingPart={setDraggingPart}
          onProgress={setProgress}
          onError={setError}
        />
      )}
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
            aria-pressed={!run && !compareMode}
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
            aria-pressed={!!run && !compareMode}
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
        <Compare initialPreset={comparePreset} onPresetChange={handleComparePreset} cache={cache} />
      ) : (
        <>
      {room && showLayers && atlas && (
        <button className="mobile-shade" aria-label={'Close systems'} onClick={() => setClosed(true)} />
      )}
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
          close={() => setClosed(true)}
          reset={() => applyFilter(emptyFilter)}
          hidden={hidden.length}
          restore={() => setHidden([])}
        />
      )}
      {!run && !inventory && atlas && (
        <Layers
          atlas={atlas}
          sex={sex}

          systems={active}
          regions={regions}
          activeRegion={regionId}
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
          thoraxDepth={thoraxDepth}
          setThoraxDepth={setThoraxLayer}
          abdomenDepth={abdomenDepth}
          setAbdomenDepth={setAbdomenLayer}
          upperLimbDepth={upperLimbDepth}
          setUpperLimbDepth={setUpperLimbLayer}
          lowerLimbDepth={lowerLimbDepth}
          setLowerLimbDepth={setLowerLimbLayer}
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
          aria-label={'Open system layers'}
        >
          {inventory ? <Grid2x2 /> : <Layers3 />}
          <span>{inventory ? 'Parts' : 'Layers'}</span>
        </button>
      )}
      {!run && !grid && region && !detail && (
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
      {!run && chosen && atlas && (
        <Details
          atlas={atlas}
          concept={chosen}

          scene={scene}
          onClose={clear}
          onSelect={selectExactPart}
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
      )}
      {run && (
        <Study
          key={run.lesson.id}
          run={run}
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
            else setScene(lessonScene(begin(sourceLesson(run), 'learn', idx), scene.reset + 1));
          }}
          inspect={inspect}
          unselect={() => {
            setInspect('');
            setScene((s) => ({ ...s, selected: run.lesson.steps[run.index].highlight }));
          }}
          recallMode={recallMode}
          onRecallMode={toggleRecallMode}
          answerRecall={gradeRecall}
        />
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
        <ThoraxCT
          atlas={atlas}
          visible={visible}
          position={scene.clip.position}
          offsets={scene.offsets}
          selected={scene.selected}
          chosen={chosen}
          onJumpPosition={(position) =>
            setScene((s) => (s.clip ? { ...s, clip: { ...s.clip, position } } : s))
          }
        />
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
            restore={restoreAll}
          />
        )}
        {!run && !showLayers && hidden.length > 0 && (
          <button className="float restore-dock" onClick={() => setHidden([])}>
            <Undo2 />
            {'Restore hidden'} ({hidden.length})
          </button>
        )}
        {run?.phase === 'learn' && (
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
                    setScene(undoMove);
                  }}
                >
                  <Undo2 />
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
        <Library
          current={courseSelection}
          records={records}
          start={transition}
          onClose={closeOverlay}
          maleOnly={maleOnly}
          onTrack={setTrack}
          onRestore={(next) => {
            setRecords(next);
            writeLocal('lessons', next);
          }}
        />
      )}
      {overlay === 'search' && catalog && (
        <SearchDialog
          atlas={catalog}

          pins={compatiblePins}
          onSelect={showSearchResult}
          onClose={closeOverlay}
        />
      )}
      {overlay === 'info' && (
        <Modal label={'About this atlas'} kind="info-modal" onClose={closeOverlay}>
          <div className="dialog-heading">
            <span className="overline">{'Anatomy Studio'}</span>
            <Close label={'Close'} onClick={closeOverlay} />
          </div>
          <h2>{'Viewer guide'}</h2>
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
