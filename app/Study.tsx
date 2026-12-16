import { connections } from './question-links';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Keyboard,
  MousePointer2,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import type { Practical } from './practicals';
import { chapterFor, labNumber, orderedLabs, ordinal, reviewIndex } from './curriculum';
import { Close } from './controls';
import { begin, sourceLesson, mixedSet, type Session } from './studio';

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

export function Study({
  run,
  transition,
  answer,
  onClose,
  onLibrary,
  maleOnly,
  onReview,
  inspect,
  unselect,
  ready,
  recallMode,
  onRecallMode,
  answerRecall,
}: {
  run: Session;
  transition: (s: Session) => void;
  answer: (index: number) => void;
  onClose: () => void;
  onLibrary: (target?: string) => void;
  maleOnly: boolean;
  onReview: (index?: number) => void;
  inspect: string;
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
  const reviewText = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reviewing) reviewText.current?.scrollIntoView({ block: 'nearest' });
  }, [reviewing]);
  const scroll = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const selection = useRef<HTMLButtonElement>(null);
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
  const reviewStep = referenced.steps[stepIndex];
  const review = () => {
    onReview(reviewing ? undefined : stepIndex);
    setReviewing(!reviewing);
  };
  const missed = order.filter((_, i) => !attempts[i]?.ok);
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
    setConfirm(false);
    setReviewing(false);
    setRecallInput('');
  }, [lesson, phase, index]);
  useEffect(() => {
    setRecallInput('');
    if (phase === 'quiz' && !response && !!q?.correctIds?.length && recallMode && ready) {
      recallInputRef.current?.focus();
    }
  }, [lesson, phase, index, recallMode, ready, response, q]);
  useEffect(() => {
    if (response && !isResult) result.current?.scrollIntoView({ block: 'nearest' });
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
  return (
    <aside className="study reader panel" dir="ltr" lang="en" aria-label="Practical">
      <header className="panel-head">
        <button className="back-link" onClick={() => onLibrary()}>
          <ChevronLeft /> Course outline
        </button>
        <Close label="Exit practical" onClick={onClose} />
      </header>
      <div className="lesson-progress">
        <div className="study-index">
          <span>
            {isLearn
              ? 'Dissection'
              : isResult
                ? 'Results'
                : run.retry
                  ? 'Review'
                  : lesson.modules
                    ? 'Cumulative'
                    : 'Practical'}
          </span>
          <span>{isResult ? `${count} answered` : `${index + 1} / ${count}`}</span>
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
      <div className="reader-scroll" ref={scroll}>
        <div aria-live="polite" className="study-heading">
          <span className="category">
            {lesson.modules
              ? isResult
                ? lesson.title
                : referenced.region
              : 'Lab ' + labNumber(lesson.id) + ' · ' + lesson.title}
          </span>
          <h2>
            {isLearn ? step.title : isResult ? `${count - missed.length} of ${count} correct` : q.prompt}
          </h2>
        </div>
        {isLearn ? (
          <div className="reading" key={index}>
            {index === 0 && <p className="segment-intro">{lesson.summary}</p>}
            <p>{step.text}</p>
            {step.cue && (
              <div className="cue try-3d">
                <Crosshair />
                <div className="cue-body">
                  <strong>Try in 3D</strong>
                  <span>{step.cue}</span>
                </div>
              </div>
            )}
            {inspect && (
              <button
                className="inspected"
                ref={selection}
                onClick={unselect}
                title="Restore the lesson highlight"
                aria-live="polite"
              >
                <span>
                  Selected <strong>{inspect}</strong>
                </span>
                <X />
              </button>
            )}
            {step.clinical && (
              <div className="clinical-note">
                <b>Clinical connection</b>
                <p>{step.clinical}</p>
              </div>
            )}
            {last && (
              <div className="transfer">
                <b>Before the practical</b>
                <p>{connections[lesson.id]}</p>
                <details className="self-check">
                  <summary>
                    Self-check before advancing <ChevronDown />
                  </summary>
                  <p className="self-check-lead">
                    Before starting the practical, rotate the 3D model and verify you can explain and locate each item:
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
            <Sources lesson={lesson} />
          </div>
        ) : isResult ? (
          <>
            <p className="score-note">
              {missed.length
                ? 'Review the reasoning for the missed questions.'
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
              <>
                {!response && (
                  <div className="recall-toggle" role="group" aria-label="Answer mode">
                    <button
                      type="button"
                      aria-pressed={!recallMode}
                      disabled={!ready}
                      onClick={() => onRecallMode(false)}
                    >
                      <MousePointer2 />
                      Click in 3D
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
                )}
                {!response && recallMode ? (
                  <form
                    className="recall-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!ready || !recallInput.trim()) return;
                      answerRecall(recallInput);
                    }}
                  >
                    <div className="cue pick-cue">
                      <Crosshair />
                      The target structure is highlighted in teal. Name it below.
                    </div>
                    <div className="recall-input-row">
                      <input
                        ref={recallInputRef}
                        type="text"
                        value={recallInput}
                        onChange={(e) => setRecallInput(e.target.value)}
                        placeholder="Type the highlighted structure..."
                        aria-label="Structure name"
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
                    {response
                      ? reviewing
                        ? 'Showing the teaching view.'
                        : 'The correct target is highlighted.'
                      : 'Select your answer on the 3D model. Rotate or zoom to inspect it.'}
                  </div>
                )}
              </>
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
              <div ref={result} role="status" className={`feedback ${response.ok ? 'correct' : 'incorrect'}`}>
                <strong>
                  {response.ok ? <CheckCircle2 /> : <XCircle />}
                  {response.ok ? 'Correct' : 'Review this one'}
                </strong>
                {!response.ok && <p className="your-answer">Your answer · {response.label}</p>}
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
                      Step {stepIndex + 1} · {reviewStep.title}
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
          <>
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
            <button className="quiet" onClick={() => onLibrary()}>
              Course outline
              <ChevronRight />
            </button>
          </>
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
