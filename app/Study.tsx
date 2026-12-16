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
  MousePointer2,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { PRACTICALS, type Practical } from './practicals';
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
  inspect,
  unselect,
  ready,
}: {
  run: Session;
  transition: (s: Session) => void;
  answer: (index: number) => void;
  onClose: () => void;
  onLibrary: () => void;
  inspect: string;
  unselect: () => void;
  ready: boolean;
}) {
  const { lesson, phase, index, order, attempts } = run;
  const referenced = sourceLesson(run);
  const nextUnit = lesson.modules ? undefined : PRACTICALS[PRACTICALS.indexOf(lesson) + 1];
  const scroll = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const selection = useRef<HTMLButtonElement>(null);
  const [confirm, setConfirm] = useState(false);
  const isLearn = phase === 'learn',
    isResult = phase === 'results';
  const step = lesson.steps[index];
  const q = lesson.questions[order[index]];
  const count = isLearn ? lesson.steps.length : order.length;
  const last = index === count - 1;
  const response = attempts[index];
  const missed = order.filter((_, i) => !attempts[i]?.ok);
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
    setConfirm(false);
  }, [lesson, phase, index]);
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
        <button className="back-link" onClick={onLibrary}>
          <ChevronLeft /> All practicals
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
          <span className="category">{lesson.modules && !isResult ? referenced.region : lesson.title}</span>
          <h2>
            {isLearn ? step.title : isResult ? `${count - missed.length} of ${count} correct` : q.prompt}
          </h2>
        </div>
        {isLearn ? (
          <div className="reading">
            <p>{step.text}</p>
            {step.cue && (
              <div className="cue">
                <Crosshair />
                <span>{step.cue}</span>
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
                {lesson.modules && (
                  <button className="quiet" onClick={() => transition(begin(lesson.modules![n]))}>
                    Study {lesson.modules[n].region}
                    <ArrowRight />
                  </button>
                )}
              </details>
            ))}
            {!lesson.modules && <Sources lesson={lesson} />}
            {nextUnit && (
              <button className="next-unit" onClick={() => transition(begin(nextUnit))}>
                <span>
                  <small>Next lesson</small>
                  {nextUnit.title}
                </span>
                <ArrowRight />
              </button>
            )}
          </>
        ) : (
          <>
            {q.correctIds?.length ? (
              <div className="cue pick-cue">
                <MousePointer2 />
                {response
                  ? 'The correct target is highlighted.'
                  : 'Select your answer on the 3D model. Rotate or zoom to inspect it.'}
              </div>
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
                    lesson.modules && !missed.length ? mixedSet(PRACTICALS, (lesson.round ?? 0) + 1) : lesson,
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
            <button className="quiet" onClick={onLibrary}>
              All practicals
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
