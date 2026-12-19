import { landmarkCases } from './landmark-practice';
import { SparcView } from "./SparcView";
import { SanView } from "./SanView";
import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Box,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  EyeOff,
  Layers3,
  LocateFixed,
  Link2,
  Undo2,
} from 'lucide-react';
import { familiar, groupDescription } from './common-names';
import { held } from './dissection';
import { boneNote } from './bone-notes';
import { checkSources, clinicalChecks, comparisonFor, isComparison, type Guide, guideNotes, isGuide } from './guides';
import { medicalCard } from './medical-notes';
import {
  type Atlas,
  type Concept,
  type SceneState,
  systemName,
  edition,
  described,
  explanation,
  provenanceLabel,
  thoraxFitNote,
} from './anatomy';
import { displayName, getRegions } from './discovery';
import { findNeighbors, neighborPartId } from './neighbors';
import { Close, IconButton, SystemGlyph } from './controls';
import { boneSource } from './osteology';
import { getHdStatus, subscribeHdStatus } from './scene';
import { visibleIds, type Region } from './studio';

import type { Practical } from './practicals';
const Pathways = lazy(() => import('./Pathways').then(m => ({ default: m.Pathways })));
const RelatedStudy = lazy(() => import('./RelatedStudy'));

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

function illustratedTopicMatch(guide: Guide, concept: Concept) {
  return concept.elements.some(id => guide.target.elements.includes(id));
}

function lookupCard(name: string) {
  return medicalCard(name) ?? medicalCard(displayName(name));
}

export function Details({
  atlas,
  concept,
  scene,
  onClose,
  geometryReady,
  onShowPath,
  onRestorePath,
  practicing,
  onPractice,
  guide,
  thoraxTopic,
  returnToThorax,
  copyLink,
  openLab,
  changeContext,
  compareSource,
  onSelect,
  onReturnGroup,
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
  geometryReady: boolean;
  onShowPath?: (ids: string[], highlight: string[]) => void;
  onRestorePath: () => void;
  practicing: boolean;
  onPractice: (ids: string[], answer?: string) => void;
  guide?: Guide;
  thoraxTopic?: Guide;
  returnToThorax?: () => void;
  compareSource: (guide: Guide) => void;
  openLab: (lesson: Practical, step: number) => void;
  copyLink?: () => void;
  changeContext?: () => void;
  onSelect: (id: string) => void;
  onReturnGroup?: (group: Concept) => void;
  focus: () => void;
  anchor: () => void;
  restorePart: () => void;
  isolate: () => void;
  hide: () => void;
  pinned: boolean;
  pin: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const pendingSelection = useRef<string | null>(null);
  const memberParent = useRef<{ group: Concept; memberId: string; atlas: Atlas } | null>(null);
  useLayoutEffect(() => {
    if (!onReturnGroup || memberParent.current?.atlas !== atlas) memberParent.current = null;
  }, [onReturnGroup, atlas]);
  useLayoutEffect(() => {
    if (memberParent.current &&
      (concept.elements.length !== 1 || concept.elements[0] !== memberParent.current.memberId)) {
      memberParent.current = null;
    }
    if (pendingSelection.current
      ? concept.elements.includes(pendingSelection.current)
      : document.activeElement === document.body) {
      heading.current?.focus({ preventScroll: true });
    }
    pendingSelection.current = null;
  }, [concept]);
  const selectRelated = (id: string, fromGroup = false) => {
    memberParent.current = fromGroup && onReturnGroup && concept.elements.length > 1 &&
      concept.elements.every((partId) => visiblePartIds.has(partId))
      ? { group: concept, memberId: id, atlas }
      : null;
    if (concept.elements.length !== 1 || concept.elements[0] !== id) pendingSelection.current = id;
    onSelect(id);
  };
  const closeInspector = () => {
    onClose();
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return;
      const target = document.querySelector<HTMLButtonElement>('.open-search:not(:disabled)') ??
        document.querySelector<HTMLButtonElement>('.open-layers, .brand');
      target?.focus();
    });
  };
  const partLookup = useMemo(() => new Map(atlas.parts.map((p) => [p.id, p])), [atlas]);
  const parts = useMemo(
    () => concept.elements.map((id) => partLookup.get(id)!).filter(Boolean),
    [concept, partLookup],
  );
  const visiblePartIds = useMemo(
    () => new Set(visibleIds(atlas, scene).filter(id => !isGuide(id))),
    [atlas, scene.visible, scene.selected, scene.isolate, scene.hidden, scene.only],
  );
  const neighbors = useMemo(
    () => concept.elements.some(isGuide) ? [] : findNeighbors(atlas, concept, visiblePartIds, 6),
    [atlas, concept, visiblePartIds, geometryReady],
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
  const ids = parts.map((p) => p.id);
  const prov = provenanceLabel(atlas.sex, ids, isBoneHub);
  const fitNote = thoraxFitNote(atlas.sex, ids);
  const syss = new Set(parts.map((m) => m.system));
  const id = first.system;
  const sources = new Set(
    parts.map((p) => {
      if (p.id.startsWith('BP43:') || isComparison(p.id)) return 'BodyParts3D 4.3 · CC BY-SA 2.1 JP';
      if (p.id.startsWith('GUIDE:recurrent-laryngeal-')) return 'SPARC M000 · fitted teaching route';
      if (p.id.startsWith('GUIDE:neck-')) return 'Mirrored left nerve · BodyParts3D 4.3';
      if (isGuide(p.id)) return 'Illustration · BodyParts3D landmarks';
      if (isBoneHub) return boneSource.dataset;
      if (p.id.startsWith('BH:COSTAL_')) return 'Female rib and sternum landmarks · BoneHub + HRA';
      if (p.id === 'FIT:diaphragm') return 'Female organ boundaries · HRA + CT Lite';
      if (p.id === 'FIT:fibrous-pericardium') return 'Derived heart envelope · BodyParts3D';
      if (p.fittedSource === 'Thoracic reconstruction') return 'BodyParts3D landmark fit';
      if (p.fittedSource === 'CT') return 'TotalSegmentator CT';
      if (p.id.startsWith('BH:')) return 'BoneHub · Visible Human Female';
      if (p.id.startsWith('ZA:')) return 'Z-Anatomy · CC BY-SA 4.0';
      if (p.id.startsWith('VHF')) return 'Andreassen et al. · Female lower limb';
      if (p.id.startsWith('FIT:visceral-pleura')) return 'Derived shell · HuBMAP male lung';
      if (p.fittedSource === 'HRA') return 'HuBMAP · Visible Human Male';
      if (p.fittedSource === 'BodyParts3D') return 'BodyParts3D · Male';
      return source.dataset;
    }),
  );
  const actual = [...sources].join(' + ');
  const alternative = guide && comparisonFor(guide);
  const comparison = guide && isComparison(guide.target.id);
  const activeTopic = thoraxTopic ?? guide;
  const practice = activeTopic && illustratedTopicMatch(activeTopic, concept) ? landmarkCases[activeTopic.id] : undefined;
  const check = activeTopic && concept.elements.some(id => activeTopic.target.elements.includes(id)) && clinicalChecks[activeTopic.id];
  const illustrated = parts.filter(p=>isGuide(p.id));
  const notes = [...new Map(illustrated.map(p=>[guideNotes[p.id].summary,guideNotes[p.id]])).values()];
  const readings = [...new Map(notes.map(n=>[n.url,n])).values()];
  const donor = !illustrated.length && !isBoneHub && (fitNote || parts.some((p) => p.id.startsWith('ZA:nerve-digital-') || p.fittedSource || p.id.startsWith('BH:')));
  const mixed = sources.size > 1;
  const donorName = actual;
  const derived = parts.find(
    (p) =>
      p.id.startsWith('BH:COSTAL_') ||
      p.fittedSource === 'Thoracic reconstruction' ||
      p.id === 'FIT:diaphragm' ||
      p.id === 'FIT:fibrous-pericardium' ||
      p.id.startsWith('FIT:visceral-pleura'),
  );
  const explanationOfFit =
    first.fittedSource === 'Thoracic reconstruction'
      ? 'Estimated from adjacent anatomy. The shape and dimensions were not segmented from this specimen.'
      : first.id.startsWith('ZA:nerve-digital-')
      ? 'Right median nerve branches grouped by digit. Some paths were shifted slightly to fit the hand. Branch junctions are approximate.'
      : first.id.startsWith('BP43:')
      ? 'Aligned to the male atlas using shared skeletal landmarks. Source ID ' + first.id.slice(5) + '. Adjacent nerves from other references may overlap or end separately.'
      : derived?.id === 'FIT:diaphragm'
      ? 'Estimated dome from adjacent female organs. The openings are approximate. Individual attachments, crura and the central tendon are not modeled.'
      : derived?.id.startsWith('BH:COSTAL_')
        ? 'Reconstructed arches follow female rib and sternum landmarks. The cartilage was not directly segmented.'
        : derived
          ? 'Estimated from the adjacent organ surface. The shell thickness is illustrative.'
          : 'Placement is approximate. See the source details below.';
  const note = isBoneHub ? boneNote(concept.name) : undefined;
  const groupText = groupDescription(concept.id);
  const common = familiar(concept.name).label;
  const { card, cardParent, descParent, parentGroup, region } = inspectorLookup;
  const returnGroup = onReturnGroup && memberParent.current?.atlas === atlas && concept.elements.length === 1 &&
    concept.elements[0] === memberParent.current.memberId ? memberParent.current.group : null;
  const ownDescribed =
    described(concept.name) || (concept.elements.length === 1 && described(first.name));
  const ownDescription = described(concept.name)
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
    <aside key={concept.id} className="details panel reader" aria-label={'Selected structure'} onKeyDown={(event) => {
      if (event.key !== 'Escape' || event.defaultPrevented ||
          event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement ||
          event.target instanceof HTMLSelectElement) return;
      event.preventDefault();
      event.stopPropagation();
      closeInspector();
    }}>
      <div className="panel-head">
        <span className="detail-type">
          <SystemGlyph id={id} />
          {scene.isolate && <strong role="status">Isolated · </strong>}
          {syss.size === 1 ? systemName(id) : 'Anatomy'}
        </span>
        {copyLink && <IconButton title="Copy structure link" onClick={copyLink}><Link2 /></IconButton>}
        <IconButton title={pinned ? 'Remove bookmark' : 'Save structure'} onClick={pin} active={pinned}>
          {pinned ? <BookmarkCheck /> : <Bookmark />}
        </IconButton>
        <Close label={'Clear selection'} onClick={closeInspector} />
      </div>
      <div className="reader-scroll">
        <h2 ref={heading} tabIndex={-1}>{displayName(concept.name)}</h2>
        {returnGroup ? (
          <button type="button" className="common-name parent-return"
            aria-label={`Return to ${displayName(returnGroup.name)}`}
            onClick={() => {
              pendingSelection.current = returnGroup.elements[0];
              memberParent.current = null;
              onReturnGroup?.(returnGroup);
            }}>
            <ChevronLeft aria-hidden="true" /> {displayName(returnGroup.name)}
          </button>
        ) : common && <div className="common-name">{common}</div>}
        {onShowPath && !illustrated.length && !isBoneHub && (
          <Suspense fallback={null}>
            <Pathways key={concept.id} atlas={atlas} concept={concept} onShow={onShowPath} onRestore={onRestorePath} />
          </Suspense>
        )}
        {thoraxTopic && <button className="outline guide-context" onClick={()=>compareSource(thoraxTopic)}>
          Open focused teaching diagram
        </button>}
        {guide && (
          <>
            <details className="members">
              <summary>Inspect diagram and landmarks <ChevronDown /></summary>
              {guide.elements.map(id => {
                const part = partLookup.get(id);
                return part && (
                  <button key={id} onClick={() => selectRelated(id)} aria-pressed={concept.elements.includes(id)}>
                    {isGuide(id) && !isComparison(id) ? 'Diagram · ' : ''}{displayName(part.name)}
                    <ChevronRight />
                  </button>
                );
              })}
            </details>
            {returnToThorax && (
              <button className="outline guide-context" onClick={returnToThorax}>Inspect in thorax</button>
            )}
            {alternative && <button className="outline guide-context" onClick={() => compareSource(alternative)}>
              {comparison ? 'Return to teaching diagram' : 'Compare BodyParts3D 4.3'}
            </button>}
            <button className="outline guide-context" onClick={changeContext}>
              {scene.only ? 'Show in body' : 'Show nearby landmarks'}
            </button>
          </>
        )}
        {donor && (
          <div className="organ-origin">
            <strong>
              {mixed ? 'Includes fitted anatomy' : derived ? 'Reconstruction' : 'Fitted reference'} ·{' '}
              {donorName}
            </strong>
            <span>{fitNote ?? explanationOfFit}</span>
          </div>
        )}
        {illustrated.length ? (
          <>
            <div className="organ-origin"><strong>{comparison ? 'BodyParts3D 4.3 comparison' : 'Illustrative 3D guide'}</strong>
              {comparison ? <span>Source geometry aligned to the male model. Overlaps with vessels and the airway limit interpretation. Do not use for measurements.</span> :
              <span>Inferred location only. Sizes and paths are illustrative and may overlap nearby structures. Do not use for measurements.</span>}
            </div>
            {(illustrated.some(p => p.id.startsWith("GUIDE:recurrent-laryngeal-")) || activeTopic?.id === "guide-cardiac-plexus") && (
              <SparcView key={concept.elements.join(',')} right={illustrated.length === 1 && illustrated[0].id.endsWith('-r')} cardiac={activeTopic?.id === "guide-cardiac-plexus"} />
            )}
            {illustrated.some(p => p.id === "GUIDE:sinoatrial-node") && <SanView />}
            {practice?.options.every(id => partLookup.has(id)) && (
              <section className="landmark-practice" aria-label="Landmark practice">
                <strong>Find the landmarks</strong>
                <p>{practice.limit}</p>
                {practicing ? <>
                  <p>{practice.question}</p>
                  <small>Tap the model or choose a structure below. This practice is ungraded.</small>
                  {practice.options.map(id => (
                    <button type="button" key={id} aria-pressed={scene.selected.includes(id)}
                      onClick={() => onPractice(practice.options,id)}>
                      {displayName(partLookup.get(id)!.name)}
                    </button>
                  ))}
                  <div aria-live="polite">
                    {scene.selected.length > 0 && <p>{scene.selected.includes(practice.answer)
                      ? 'Correct. ' + practice.explanation
                      : 'You selected ' + displayName(partLookup.get(scene.selected[0])!.name) + '. Try another landmark.'}</p>}
                  </div>
                  <button type="button" onClick={onRestorePath}>Return to diagram</button>
                  <a className="ref-link" href={practice.source} target="_blank" rel="noreferrer">Anatomy reference ↗</a>
                </> : <button type="button" onClick={() => onPractice(practice.options)}>Practice without markers</button>}
              </section>
            )}
            {check && !practicing && (
              <details className="members" key={activeTopic?.id}>
                <summary>{check[0]}</summary>
                <p>{check[1]}</p>
                {activeTopic && checkSources[activeTopic.id] && (
                  <a className="ref-link" target="_blank" rel="noreferrer" href={checkSources[activeTopic.id]}>
                    Read the anatomy reference ↗
                  </a>
                )}
              </details>
            )}
            {notes.map(n=><p key={n.summary}>{n.summary}</p>)}
            {readings.map(n=><a className="ref-link" target="_blank" rel="noreferrer" key={n.url} href={n.url}>{n.source} ↗</a>)}
          </>
        ) : card ? (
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
            {card.explore && <div className="medical-clinical"><strong>Try in 3D</strong><p>{card.explore}</p></div>}
            {card.reading && (
              <a className="ref-link" href={card.reading.url} target="_blank" rel="noreferrer">
                {card.reading.url.startsWith('https://openstax.org/') ? 'OpenStax · ' : ''}{card.reading.title} ↗
              </a>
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
        {!isBoneHub && !illustrated.length && !concept.id.startsWith('SYS:') && atlas.sex && (
          <Suspense fallback={null}>
            <RelatedStudy sex={atlas.sex} ids={concept.elements} open={openLab} />
          </Suspense>
        )}
        {!illustrated.length && neighbors.length > 0 && (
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
              Nearby in reference pose
            </div>
            <small className="neighbor-note"> {neighbors.some(n => n.sampled)
              ? 'Estimated from sampled surfaces and bounds before moving or slicing. Proximity does not establish contact.'
              : 'Estimated from model bounds before moving or slicing. Overlap does not establish contact.'}</small>
            {neighbors.map((n) => {
              const targetId = neighborPartId(atlas, n, visiblePartIds);
              return (
                <button
                  key={`${n.direction}-${n.concept.id}-${n.concept.name}`}
                  type="button"
                  onClick={() => targetId && selectRelated(targetId)}
                  style={{
                    minHeight: 32,
                    paddingBlock: 5,
                    gap: 10,
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      width: 88,
                      flexShrink: 0,
                      fontSize: '11px',
                      fontWeight: 500,
                      color: 'var(--muted)',
                    }}
                  >
                    {n.relation ?? n.direction}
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
          <dd dir="ltr">
            {groupText ? 'Muscle group' : concept.id.startsWith('MUSCLE:') ? 'Combined heads' : concept.id}
          </dd>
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
        {parts.length > 1 && !(guide && illustrated.length) && (
          <details className="members" open={groupText ? true : undefined}>
            <summary>
              {'Included structures'} ({parts.length}) <ChevronDown />
            </summary>
            {parts.map((p) => (
              <button key={p.id} onClick={() => selectRelated(p.id, true)}>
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
            {scene.explode === 1 && !scene.isolate ? 'In body' : 'Focus'}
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

export default Details;
