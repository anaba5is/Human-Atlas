import { useEffect, useRef, useState } from 'react';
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
  Clock3,
  Crosshair,
  GraduationCap,
  MousePointer2,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { PRACTICALS, type Practical } from './practicals';
import { Close, Modal } from './controls';
import { begin, type RecordsByLesson, type Session } from './studio';

const number = (n: number) => String(n).padStart(2, '0');

export function Library({
  records,
  start,
  onClose,
}: {
  records: RecordsByLesson;
  start: (s: Session) => void;
  onClose: () => void;
}) {
  return (
    <Modal label="Anatomy practicals" kind="library" onClose={onClose}>
      <div className="library-inner" dir="ltr" lang="en">
        <div className="dialog-heading">
          <span className="overline">
            <GraduationCap /> Gross anatomy
          </span>
          <Close onClick={onClose} />
        </div>
        <h2>Spatial anatomy practicals</h2>
        <p className="lede">Dissect the model in stages, then test your reasoning on an unlabeled view.</p>
        <div className="library-grid">
          {PRACTICALS.map((lesson, i) => {
            const record = records[lesson.id] ?? {};
            const step = record.read ? 0 : (record.step ?? 0);
            const tried = record.score != null;
            return (
              <article key={lesson.id}>
                <button
                  className="lesson-cover"
                  onClick={() => start(begin(lesson, 'learn', step))}
                  aria-label={`Open ${lesson.title}`}
                >
                  <span className="plate-number">FIG. {number(i + 1)}</span>
                  <img alt="" src={`/plates/${lesson.id}.png`} />
                  {tried && (
                    <span className="stamp">
                      <Check /> {record.score}/{lesson.questions.length}
                    </span>
                  )}
                </button>
                <div className="lesson-description">
                  <span className="lesson-meta">
                    <Clock3 />
                    {lesson.minutes} min <i /> {lesson.questions.length} questions
                  </span>
                  <h3>{lesson.title}</h3>
                  <p>{lesson.summary}</p>
                  <button className="primary" onClick={() => start(begin(lesson, 'learn', step))}>
                    {step > 0 ? 'Resume lesson' : tried || record.read ? 'Revisit lesson' : 'Start lesson'}
                    <ArrowRight />
                  </button>
                  <button className="quiet" onClick={() => start(begin(lesson, 'quiz'))}>
                    {tried ? 'Retake practical' : 'Go straight to the test'}
                    <ChevronRight />
                  </button>
                  {!!record.misses?.length && (
                    <button
                      className="quiet missed"
                      onClick={() => start(begin(lesson, 'quiz', 0, record.misses))}
                    >
                      Retry {record.misses.length} missed
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <p className="fine-print">
          English · Female Human Reference Atlas v1.10 · Scores and lesson positions stay in this browser. For
          study only. The lessons have not been independently reviewed by faculty.
        </p>
      </div>
    </Modal>
  );
}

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
          <span>{isLearn ? 'Dissection' : isResult ? 'Results' : run.retry ? 'Review' : 'Practical'}</span>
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
          <span className="category">{lesson.title}</span>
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
                <p>{lesson.questions[n].explanation}</p>
              </details>
            ))}
            <Sources lesson={lesson} />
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
            {response && <Sources lesson={lesson} />}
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
              onClick={() => transition(begin(lesson, 'quiz', 0, missed.length ? missed : undefined))}
            >
              <RotateCcw /> {missed.length ? `Retry ${missed.length} missed` : 'Retake practical'}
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
