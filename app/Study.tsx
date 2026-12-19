import { LandmarkPractice } from './LandmarkPractice';
import { practiceItems, practiceSession, practiceState } from './practice-round';
import type { DrillState } from './drill-state';
import { connections } from './question-links';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Keyboard,
  ListChecks,
  MousePointer2,
  RotateCcw,
  User,
  X,
  XCircle,
} from 'lucide-react';
import type { Atlas, Part } from './anatomy';
import { displayName } from './discovery';
import { medicalCard } from './medical-notes';
import type { Practical } from './practicals';
import { chapterFor, labNumber, orderedLabs, ordinal, reviewIndex } from './curriculum';
import { Close } from './controls';
import { begin, sourceLesson, mixedSet, recallNeedsSide, recallPrompt, reviewDemonstration, type Session } from './studio';

type StructureGroup = {
  label: string;
  rawName: string;
  ids: string[];
  isTarget: boolean;
};

const LANDMARK_LIMIT = 8;

function Sources({ lesson }: { lesson: Practical }) {
  return (
    <details className="sources">
      <summary>
        <BookOpen /> Reading &amp; references <ChevronDown />
      </summary>
      {lesson.sources.map((s) => (
        <a target="_blank" rel="noreferrer" key={s.url} href={s.url}>
          {s.title} <ArrowUpRight />
        </a>
      ))}
    </details>
  );
}

function formatTargetSummary(names: string[]) {
  if (!names.length) return 'highlighted structure';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} or ${names[1]}`;
  return `${names[0]}, ${names[1]}, and ${names.length - 2} more`;
}

export function Study({
  run,
  drill,
  changeDrill,
  pickDrill,
  transition,
  answer,
  onClose,
  onLibrary,
  maleOnly,
  onReview,
  inspect,
  inspectIds,
  atlas,
  onFocusIds,
  onResetView,
  bodyContext,
  onToggleBodyContext,
  unselect,
  ready,
  recallMode,
  onRecallMode,
  answerRecall,
}: {
  run: Session;
  drill: DrillState | null;
  changeDrill: (state: DrillState | null, session?: Session) => void;
  pickDrill: (id: string) => void;
  transition: (s: Session) => void;
  answer: (index: number) => void;
  onClose: () => void;
  onLibrary: (target?: string) => void;
  maleOnly: boolean;
  onReview: (index?: number) => void;
  inspect: string;
  inspectIds: string[];
  atlas: Atlas | null;
  onFocusIds: (ids: string[], label: string) => void;
  onResetView: () => void;
  bodyContext: boolean;
  onToggleBodyContext?: () => void;
  unselect: () => void;
  ready: boolean;
  recallMode: boolean;
  onRecallMode: (value: boolean) => void;
  answerRecall: (typed: string) => void;
}) {
  const { lesson, phase, index, order, attempts } = run;
  const referenced = sourceLesson(run);
  const path = orderedLabs.filter((u) => !maleOnly || u.sex === 'male');
  const block = chapterFor(referenced.id);
  const nextUnit = lesson.modules ? undefined : path[path.indexOf(lesson) + 1];
  const nextBlock = chapterFor(nextUnit?.id);
  const newBlock = nextBlock?.id !== block?.id;
  const [reviewing, setReviewing] = useState(false);
  const [foundIn3d, setFoundIn3d] = useState(false);
  const [showAllLandmarks, setShowAllLandmarks] = useState(false);
  const reviewText = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reviewing) reviewText.current?.scrollIntoView({ block: 'nearest' });
  }, [reviewing]);
  const scroll = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const selection = useRef<HTMLDivElement>(null);
  const recallInputRef = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState(false);
  const [recallInput, setRecallInput] = useState('');
  const isLearn = phase === 'learn',
    isResult = phase === 'results';
  const step = lesson.steps[index];
  const q = lesson.questions[order[index]];
  const count = isLearn ? lesson.steps.length : order.length;
  const last = index === count - 1;
  const response = attempts[index];
  const questionIndex = lesson.modules ? referenced.questions.indexOf(q) : order[index];
  const stepIndex = isLearn || isResult ? 0 : reviewIndex(referenced, questionIndex);
  const reviewStep = response && !isResult ? reviewDemonstration(referenced.steps[stepIndex], q) : undefined;
  const review = () => {
    onReview(reviewing ? undefined : stepIndex);
    setReviewing(!reviewing);
  };
  const missed = order.filter((_, i) => !attempts[i]?.ok);

  const partMap = useMemo(() => {
    const map = new Map<string, Part>();
    if (atlas) {
      for (const p of atlas.parts) map.set(p.id, p);
    }
    return map;
  }, [atlas]);

  const highlightSet = useMemo(() => new Set(step?.highlight ?? []), [step]);

  const { targets, landmarks } = useMemo(() => {
    if (!isLearn || !step || !atlas) return { targets: [] as StructureGroup[], landmarks: [] as StructureGroup[] };
    const groups = new Map<string, StructureGroup>();
    const addIds = (ids: string[]) => {
      for (const id of ids) {
        if (id === 'FJ2810' || id === 'HRAF0003') continue;
        const part = partMap.get(id);
        if (!part) continue;
        const label = displayName(part.name, 'en');
        const key = label.toLowerCase();
        const isTarget = highlightSet.has(id);
        const existing = groups.get(key);
        if (existing) {
          if (!existing.ids.includes(id)) existing.ids.push(id);
          if (isTarget) existing.isTarget = true;
        } else {
          groups.set(key, { label, rawName: part.name, ids: [id], isTarget });
        }
      }
    };
    addIds(step.highlight);
    addIds(step.only);
    const targetList: StructureGroup[] = [];
    const landmarkList: StructureGroup[] = [];
    for (const group of groups.values()) {
      if (group.isTarget) targetList.push(group);
      else landmarkList.push(group);
    }
    return { targets: targetList, landmarks: landmarkList };
  }, [isLearn, step, atlas, partMap, highlightSet]);

  const inspectIsTarget = useMemo(
    () => isLearn && inspectIds.some((id) => highlightSet.has(id)),
    [isLearn, inspectIds, highlightSet],
  );

  const inspectCard = useMemo(() => {
    if (!inspect) return undefined;
    const direct = medicalCard(inspect);
    if (direct) return direct;
    for (const id of inspectIds) {
      const part = partMap.get(id);
      if (!part) continue;
      const card = medicalCard(part.name) ?? medicalCard(displayName(part.name, 'en'));
      if (card) return card;
    }
    return undefined;
  }, [inspect, inspectIds, partMap]);

  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
    setConfirm(false);
    setReviewing(false);
    setRecallInput('');
    setFoundIn3d(false);
    setShowAllLandmarks(false);
  }, [lesson, phase, index]);

  useEffect(() => {
    if (inspectIsTarget) setFoundIn3d(true);
  }, [inspectIsTarget]);

  useEffect(() => {
    setRecallInput('');
    if (phase === 'quiz' && !response && !!q?.correctIds?.length && recallMode && ready) {
      recallInputRef.current?.focus();
    }
  }, [lesson, phase, index, recallMode, ready, response, q]);

  useEffect(() => {
    if (response && !isResult) {
      result.current?.focus({ preventScroll: true });
      result.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [response, isResult]);

  useEffect(() => {
    if (inspect) selection.current?.scrollIntoView({ block: 'nearest' });
  }, [inspect]);

  const seek = (i: number) => transition({ ...run, index: i });
  const goNext = () => {
    if (!last) seek(index + 1);
    else if (isLearn) transition(begin(lesson, 'quiz'));
    else transition({ ...run, phase: 'results' });
  };

  const phases = lesson.modules
    ? [
        { id: 'quiz', num: 1, label: 'Cumulative' },
        { id: 'results', num: 2, label: 'Summary' },
      ]
    : [
        { id: 'learn', num: 1, label: 'Guided Lab' },
        { id: 'quiz', num: 2, label: run.recallRound ? 'Recall' : 'Practical' },
        { id: 'results', num: 3, label: 'Summary' },
      ];
  const activePhaseIdx = phases.findIndex((p) => p.id === phase);
  const visibleLandmarks = showAllLandmarks ? landmarks : landmarks.slice(0, LANDMARK_LIMIT);
  const targetNames = targets.map((t) => t.label);
  const activeInspectKey = inspect.toLowerCase();
  const scope = drill?.scope ?? 'step';
  const drills = isLearn ? practiceItems(lesson, scope, maleOnly, index + 1) : [];
  const practiceButton = useRef<HTMLButtonElement>(null);
  const previousDrill = useRef<DrillState | null>(null);
  useEffect(() => {
    if (!drill && previousDrill.current) practiceButton.current?.focus();
    previousDrill.current = drill;
  }, [drill]);

  if (isLearn && drill) {
    return (
      <LandmarkPractice
        state={drill}
        items={drills}
        parts={partMap}
        visible={step.only}
        ready={ready}
        bodyContext={bodyContext}
        toggleContext={onToggleBodyContext}
        change={next => {
          if (!next) return changeDrill(null);
          const moved = next.item.labId !== lesson.id || next.item.step !== index + 1;
          changeDrill({ ...next, ...practiceState(next.item, scope) }, moved ? practiceSession(next.item) : undefined);
        }}
        pick={pickDrill}
        reset={onResetView}
      />
    );
  }

  return (
    <aside className="study reader panel" dir="ltr" lang="en" aria-label="Practical">
      <header className="panel-head">
        <button className="back-link" onClick={() => onLibrary()}>
          <ChevronLeft /> Course outline
        </button>
        <Close label="Exit practical" onClick={onClose} />
      </header>
      <div className="lesson-progress">
        <ol className="phase-stepper" aria-label="Lab stages">
          {phases.map((stage, i) => {
            const done = i < activePhaseIdx;
            const current = i === activePhaseIdx;
            return (
              <li
                key={stage.id}
                className={`phase-step${current ? ' is-active' : ''}${done ? ' is-done' : ''}`}
                aria-current={current ? 'step' : undefined}
              >
                <span className="phase-badge" aria-hidden="true">
                  {done ? <Check /> : stage.num}
                </span>
                <span>{stage.label}</span>
              </li>
            );
          })}
        </ol>
        <div className="study-index">
          <span>
            {isLearn
              ? `Step ${index + 1} of ${count}`
              : isResult
                ? `Summary · ${count} answered`
                : run.retry || run.recallRound
                  ? `Review · Question ${index + 1} of ${count}`
                  : `Question ${index + 1} of ${count}`}
          </span>
          {isResult && <span>{count - missed.length} / {count} correct</span>}
        </div>
        <div className="progress-line">
          {Array.from({ length: count }, (_, i) =>
            isLearn ? (
              <button
                key={i}
                onClick={() => seek(i)}
                aria-label={`Step ${i + 1}: ${lesson.steps[i].title}`}
                aria-current={i === index ? 'step' : undefined}
                className={i <= index ? 'done' : ''}
              />
            ) : (
              <i
                key={i}
                className={
                  attempts[i] ? (attempts[i].ok ? 'correct' : 'incorrect') : index === i ? 'current' : ''
                }
              />
            ),
          )}
        </div>
      </div>
      {!isResult && (
        <div className="lab-view-toolbar" role="toolbar" aria-label="3D lab view controls">
          <button type="button" onClick={onResetView} disabled={!ready} title="Snap camera back to the intended angle">
            <RotateCcw />
            <span>Refocus view</span>
          </button>
          {onToggleBodyContext && (
            <button
              type="button"
              aria-pressed={bodyContext}
              disabled={!ready}
              onClick={onToggleBodyContext}
              title={bodyContext ? 'Hide orientation outlines' : 'Show orientation outlines'}
            >
              <User />
              <span>Body context</span>
            </button>
          )}
        </div>
      )}
      <div className="reader-scroll" ref={scroll}>
        <div aria-live="polite" className="study-heading">
          <div className="study-caption">
            <span className="category">
              {lesson.modules
                ? isResult
                  ? lesson.title
                  : referenced.region
                : 'Lab ' + labNumber(lesson.id) + ' · ' + lesson.title}
            </span>
            {drills.length > 0 && (
              <button ref={practiceButton} className="drill-launch" disabled={!ready}
                onClick={() => changeDrill(practiceState(drills[0], 'step'))}>
                <Crosshair /> Practice in 3D
              </button>
            )}
          </div>
          {!isLearn && !isResult && q && (
            <div
              className={`quiz-type-banner ${
                q.correctIds?.length ? (recallMode ? 'is-recall' : 'is-spotter') : 'is-vignette'
              }`}
            >
              {q.correctIds?.length ? (
                recallMode ? (
                  <>
                    <Keyboard />
                    <span>
                      <strong>Free recall</strong>
                    </span>
                  </>
                ) : (
                  <>
                    <Crosshair />
                    <span>
                      <strong>3D spotter</strong>
                    </span>
                  </>
                )
              ) : (
                <>
                  <ListChecks />
                  <span>
                    <strong>Clinical vignette</strong>
                  </span>
                </>
              )}
            </div>
          )}
          <h2>
            {isLearn
              ? step.title
              : isResult
                ? `${count - missed.length} of ${count} correct`
                : recallMode && q.correctIds?.length
                  ? recallPrompt(q)
                  : q.prompt}
          </h2>
        </div>
        {isLearn ? (
          <div className="reading" key={index}>
            <p>{step.text}</p>
            <section className="lab-task-card" aria-label="Step task">
              <div className="lab-task-head">
                <span className="lab-task-label">
                  <Crosshair /> Task
                </span>
                <span className={`task-status${foundIn3d ? ' is-found' : ''}`} role="status">
                  {foundIn3d ? (
                    <>
                      <Check /> Found in 3D
                    </>
                  ) : (
                    <>
                      <MousePointer2 /> Not yet found
                    </>
                  )}
                </span>
              </div>
              <p className="lab-task-primary">
                Select <strong>{formatTargetSummary(targetNames)}</strong> on the model.
              </p>
              {step.cue && (
                <p className="lab-task-cue">
                  <strong>Then:</strong> {step.cue}
                </p>
              )}
            </section>
            {index === 0 && (
              <details className="lab-goals-card">
                <summary className="lab-goals-head">Lab goals</summary>
                <p className="lab-goals-summary">{lesson.summary}</p>
                {lesson.objectives.length > 0 && (
                  <ul className="lab-goals-list">
                    {lesson.objectives.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                )}
              </details>
            )}
            {(targets.length > 0 || landmarks.length > 0) && (
              <section className="lab-structures" aria-label="Structures in this view">
                <div className="lab-structures-head">
                  <span>Structures in view</span>
                  <small>{targets.length + landmarks.length}</small>
                </div>
                {targets.length > 0 && (
                  <div className="structure-group">
                    <span className="structure-group-label">Target{targets.length > 1 ? 's' : ''}</span>
                    <div className="structure-chips">
                      {targets.map((group) => {
                        const pressed = activeInspectKey === group.label.toLowerCase();
                        return (
                          <button
                            key={group.label}
                            type="button"
                            className="structure-chip is-target"
                            aria-pressed={pressed}
                            disabled={!ready}
                            onClick={() => (pressed ? unselect() : onFocusIds(group.ids, group.label))}
                          >
                            {group.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                {landmarks.length > 0 && (
                  <div className="structure-group">
                    <span className="structure-group-label">Landmarks</span>
                    <div className="structure-chips">
                      {visibleLandmarks.map((group) => {
                        const pressed = activeInspectKey === group.label.toLowerCase();
                        return (
                          <button
                            key={group.label}
                            type="button"
                            className="structure-chip"
                            aria-pressed={pressed}
                            disabled={!ready}
                            onClick={() => (pressed ? unselect() : onFocusIds(group.ids, group.label))}
                          >
                            {group.label}
                          </button>
                        );
                      })}
                      {landmarks.length > LANDMARK_LIMIT && (
                        <button
                          type="button"
                          className="structure-chip is-more"
                          onClick={() => setShowAllLandmarks((v) => !v)}
                        >
                          {showAllLandmarks ? 'Show fewer' : `Show all (${landmarks.length})`}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}
            {inspect && (
              <div className="lab-quick-card" ref={selection} aria-live="polite">
                <div className="quick-card-head">
                  <div>
                    <span className={`quick-badge${inspectIsTarget ? ' is-target' : ''}`}>
                      {inspectIsTarget ? 'Target' : 'Landmark'}
                    </span>
                    <strong>{inspect}</strong>
                  </div>
                  <button
                    type="button"
                    className="quick-restore"
                    onClick={unselect}
                    title="Restore step highlight"
                    aria-label="Restore step highlight"
                  >
                    <X />
                  </button>
                </div>
                <p className="quick-card-body">
                  {inspectCard?.function ??
                    inspectCard?.summary ??
                    "Part of this step's anatomical view. Rotate or zoom to inspect its spatial relations."}
                </p>
                {inspectCard?.clinical && (
                  <p className="quick-card-clinical">
                    <b>Clinical:</b> {inspectCard.clinical}
                  </p>
                )}
                <button type="button" className="quick-restore-link" onClick={unselect}>
                  <RotateCcw /> Restore step highlight
                </button>
              </div>
            )}
            {step.clinical && (
              <div className="clinical-note">
                <b>Clinical</b>
                <p>{step.clinical}</p>
              </div>
            )}
            {last && (
              <div className="transfer">
                <b>Check yourself</b>
                <p>{connections[lesson.id]}</p>
                <details className="self-check">
                  <summary>
                    Self-check before advancing <ChevronDown />
                  </summary>
                  <p className="self-check-lead">
                    Before starting the practical, rotate the 3D model and verify you can explain and locate
                    each item:
                  </p>
                  <ul>
                    {lesson.objectives.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                </details>
              </div>
            )}
            {block && (
              <button className="lab-context" onClick={() => onLibrary(block.id)}>
                <BookOpen />
                Block {ordinal(block.index)} · {block.title}
                <ChevronRight />
              </button>
            )}
            {index > 0 && (
              <details className="learning-detail">
                <summary>
                  Learning objectives <ChevronDown />
                </summary>
                <ol>
                  {lesson.objectives.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ol>
              </details>
            )}
            <Sources lesson={lesson} />
          </div>
        ) : isResult ? (
          <>
            <p className="score-note">
              {missed.length
                ? 'Review the reasoning for the missed questions.'
                : run.retry
                  ? 'All missed questions were answered correctly on review.'
                  : 'All answers were correct on the first attempt in this round.'}
            </p>
            {order.map((n, i) => (
              <details className="answer-review" key={n}>
                <summary>
                  {attempts[i].ok ? <CheckCircle2 className="good" /> : <XCircle className="bad" />}
                  <span>{lesson.questions[n].answer}</span>
                  <ChevronDown />
                </summary>
                <strong>{lesson.questions[n].prompt}</strong>
                {!attempts[i].ok && <p>Your answer · {attempts[i].label}</p>}
                <p>{lesson.questions[n].explanation}</p>
                <button
                  className="review-step"
                  onClick={() => {
                    const parent = lesson.modules?.[n] ?? lesson;
                    transition(
                      begin(
                        parent,
                        'learn',
                        reviewIndex(parent, parent.questions.indexOf(lesson.questions[n])),
                      ),
                    );
                  }}
                >
                  <BookOpen />
                  Revisit the demonstration
                  <ArrowRight />
                </button>
              </details>
            ))}
            {!lesson.modules && <Sources lesson={lesson} />}
            {!lesson.modules && !nextUnit && (
              <button className="next-unit" onClick={() => transition(begin(mixedSet(path), 'quiz'))}>
                Cumulative practical <ArrowRight />
              </button>
            )}
            {nextUnit && (
              <button
                className="next-unit"
                onClick={() => (newBlock ? onLibrary(nextBlock?.id) : transition(begin(nextUnit)))}
              >
                <span>
                  <small>{newBlock ? 'Next block' : 'Next lab'}</small>
                  {newBlock ? nextBlock?.title : nextUnit.title}
                </span>
                <ArrowRight />
              </button>
            )}
          </>
        ) : (
          <>
            {q.correctIds?.length ? (
              !response && (
                <>
                  <div className="recall-toggle" role="group" aria-label="Answer mode">
                    <button
                      type="button"
                      aria-pressed={!recallMode}
                      disabled={!ready}
                      onClick={() => onRecallMode(false)}
                    >
                      <MousePointer2 />
                      Select in 3D
                    </button>
                    <button
                      type="button"
                      aria-pressed={recallMode}
                      disabled={!ready}
                      onClick={() => onRecallMode(true)}
                    >
                      <Keyboard />
                      Type name
                    </button>
                  </div>
                  {recallMode ? (
                    <form
                      className="recall-form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!ready || !recallInput.trim()) return;
                        answerRecall(recallInput);
                      }}
                    >
                      <div className="recall-input-row">
                        <input
                          ref={recallInputRef}
                          type="text"
                          value={recallInput}
                          onChange={(e) => setRecallInput(e.target.value)}
                          placeholder="Structure name"
                          aria-label={recallNeedsSide(q.answer) ? 'Structure name and side' : 'Structure name'}
                          autoComplete="off"
                          autoCorrect="off"
                          spellCheck={false}
                          disabled={!ready}
                        />
                        <button className="primary" type="submit" disabled={!ready || !recallInput.trim()}>
                          Check
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="cue pick-cue">
                      <MousePointer2 />
                      Select your answer on the 3D model. Rotate or zoom to inspect it.
                    </div>
                  )}
                </>
              )
            ) : (
              <div className="options">
                {q.options?.map((choice, i) => (
                  <button
                    key={choice}
                    disabled={!!response || !ready}
                    className={
                      response
                        ? i === q.correctIndex
                          ? 'correct'
                          : i === response.option
                            ? 'incorrect'
                            : ''
                        : ''
                    }
                    onClick={() => answer(i)}
                  >
                    <span>{String.fromCharCode(i + 65)}</span>
                    {choice}
                  </button>
                ))}
              </div>
            )}
            {response && (
              <div ref={result} tabIndex={-1} role="status" className={`feedback ${response.ok ? 'correct' : 'incorrect'}`}>
                <strong>
                  {response.ok ? <CheckCircle2 /> : <XCircle />}
                  {response.ok ? 'Correct' : response.option === -1 ? 'Marked as missed' : 'Incorrect'}
                </strong>
                {!response.ok && response.option !== -1 && <p className="your-answer">Your answer · {response.label}</p>}
                <b>{q.answer}</b>
                <p>{q.explanation}</p>
                {reviewStep && (
                  <button className="review-step" aria-pressed={reviewing} onClick={review}>
                    <BookOpen />
                    {reviewing ? 'Return to answer' : 'Review in 3D · ' + reviewStep.title}
                  </button>
                )}
                {reviewing && reviewStep && (
                  <div ref={reviewText} className="lesson-review">
                    <b>
                      {q.correctIds?.length ? q.answer : `Step ${stepIndex + 1}`} · {reviewStep.title}
                    </b>
                    <p>{reviewStep.text}</p>
                    {reviewStep.cue && <p>{reviewStep.cue}</p>}
                    {reviewStep.clinical && <p>{reviewStep.clinical}</p>}
                  </div>
                )}
              </div>
            )}
            {response && <Sources lesson={referenced} />}
          </>
        )}
      </div>
      <footer className="study-actions">
        {isLearn ? (
          <>
            <div className="actions-row">
              <button
                className="outline"
                disabled={!index}
                aria-label="Previous step"
                onClick={() => seek(index - 1)}
              >
                <ArrowLeft />
              </button>
              <button className="primary" onClick={goNext} disabled={!ready}>
                {last ? 'Start practical' : 'Next step'}
                <ArrowRight />
              </button>
            </div>
            {!last && (
              <button className="quiet" onClick={() => transition(begin(lesson, 'quiz'))}>
                Skip to practical
                <ChevronRight />
              </button>
            )}
          </>
        ) : isResult ? (
          <button
            className="primary"
            onClick={() =>
              transition(
                begin(
                  lesson.modules && !missed.length ? mixedSet(path, (lesson.round ?? 0) + 1) : lesson,
                  'quiz',
                  0,
                  missed.length ? missed : undefined,
                ),
              )
            }
          >
            <RotateCcw />{' '}
            {missed.length
              ? `Retry ${missed.length} missed`
              : lesson.modules
                ? 'New cumulative round'
                : 'Retake practical'}
          </button>
        ) : (
          <>
            <button className="primary" disabled={!response || !ready} onClick={goNext}>
              {last ? 'See results' : 'Next question'}
              <ArrowRight />
            </button>
            {!response && (
              <button
                className="quiet"
                disabled={!ready}
                onClick={() => (confirm ? answer(-1) : setConfirm(true))}
              >
                {confirm ? 'Reveal and mark as missed' : 'Show answer'}
              </button>
            )}
          </>
        )}
      </footer>
    </aside>
  );
}
