import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  GraduationCap,
  ListChecks,
  RotateCcw,
  Search,
  Shuffle,
} from 'lucide-react';
import { PRACTICALS } from './practicals';
import { Close, Modal } from './controls';
import { begin, mixedSet, type Session, type RecordsByLesson } from './studio';

type Filter = 'all' | 'review' | 'open';
const position = (n: number) => String(n + 1).padStart(2, '0');
const totalMinutes = PRACTICALS.reduce((sum, u) => sum + u.minutes, 0);
const totalChecks = PRACTICALS.reduce((sum, u) => sum + u.questions.length, 0);

export function Library({
  current,
  records,
  start,
  onClose,
}: {
  current?: string;
  records: RecordsByLesson;
  start: (s: Session) => void;
  onClose: () => void;
}) {
  const recent = PRACTICALS.slice().sort(
    (a, b) => (records[b.id]?.lastStudy ?? 0) - (records[a.id]?.lastStudy ?? 0),
  );
  const first =
    recent.find((u) => records[u.id]?.step != null && records[u.id]?.score == null) ??
    PRACTICALS.find((u) => records[u.id]?.score == null) ??
    PRACTICALS[0];
  const [selected, setSelected] = useState(current || first.id);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [small, setSmall] = useState(false);
  const detail = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const completed = PRACTICALS.filter((unit) => records[unit.id]?.score != null);
  const due = PRACTICALS.filter((unit) => records[unit.id]?.misses?.length);
  const group =
    filter === 'review'
      ? due
      : filter === 'open'
        ? PRACTICALS.filter((u) => records[u.id]?.score == null)
        : PRACTICALS;
  const available = group.filter((u) =>
    [u.title, u.region, u.summary, ...u.objectives, ...u.steps.map((s) => s.title)]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  const unit = available.find((u) => u.id === selected) ?? available[0];
  const status = records[unit?.id] ?? {};
  const step = status.read ? 0 : (status.step ?? 0);
  const choose = (id: string) => {
    setSelected(id);
    setSmall(true);
  };
  const openMixed = () => start(begin(mixedSet(PRACTICALS, (records.mixed?.round ?? -1) + 1), 'quiz'));
  useEffect(() => {
    if (detail.current) detail.current.scrollTop = 0;
  }, [unit]);
  useEffect(() => {
    list.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
  }, [unit, filter]);
  return (
    <Modal label="Anatomy practicals" kind="course-dialog" onClose={onClose}>
      <div className="course-bar">
        <div className="course-brand">
          <GraduationCap />
          <strong>Gross anatomy</strong>
          <span>
            {PRACTICALS.length} lessons · {totalMinutes} min · {totalChecks} questions
          </span>
        </div>
        <div className="course-status">
          <span>
            {completed.length} / {PRACTICALS.length} tested
          </span>
          <div>
            {PRACTICALS.map((u) => (
              <i key={u.id} data-done={records[u.id]?.score != null} />
            ))}
          </div>
        </div>
        <Close onClick={onClose} />
      </div>
      <div className={`curriculum ${small ? 'detail-open' : ''}`}>
        <aside className="course-nav">
          <label className="course-search">
            <Search />
            <input
              type="search"
              value={query}
              placeholder="Find a lesson or topic"
              aria-label="Search curriculum"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="course-filters">
            {(
              [
                ['all', 'All', PRACTICALS.length],
                ['open', 'Untested', PRACTICALS.length - completed.length],
                ['review', 'Missed', due.length],
              ] as const
            ).map(([id, label, count]) => (
              <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                {label} <span>{count}</span>
              </button>
            ))}
          </div>
          <div className="syllabus" ref={list}>
            {available.map((lesson) => {
              const r = records[lesson.id];
              return (
                <button
                  key={lesson.id}
                  aria-label={lesson.title}
                  aria-pressed={lesson === unit}
                  onClick={() => choose(lesson.id)}
                >
                  <img alt="" src={`./plates/${lesson.id}.png`} />
                  <span>
                    <small>
                      {position(PRACTICALS.indexOf(lesson))} · {lesson.region}
                    </small>
                    {lesson.title}
                  </span>
                  {r?.score != null ? (
                    <b className={r.misses?.length ? 'miss' : 'passed'}>
                      {r.score}/{lesson.questions.length}
                    </b>
                  ) : r?.step ? (
                    <b>
                      {r.step + 1}/{lesson.steps.length}
                    </b>
                  ) : (
                    <ChevronRight />
                  )}
                </button>
              );
            })}
            {!available.length && (
              <div className="no-lessons">
                <p>
                  {query
                    ? 'No matching lessons.'
                    : filter === 'review'
                      ? 'No missed questions to review.'
                      : 'Every unit has been tested.'}
                </p>
                <button
                  className="quiet"
                  onClick={() => {
                    setFilter('all');
                    setQuery('');
                  }}
                >
                  Show all lessons
                </button>
              </div>
            )}
          </div>
          <button className="mixed-launch" onClick={openMixed}>
            <Shuffle />
            <span>
              Cumulative practical
              <small>
                {records.mixed?.score != null
                  ? `Last score ${records.mixed.score}/${PRACTICALS.length} · New round`
                  : 'One question from every lesson'}
              </small>
            </span>
            <ArrowRight />
          </button>
        </aside>
        {unit ? (
          <section className="unit" aria-label="Lesson overview">
            <button className="back-to-course" onClick={() => setSmall(false)}>
              ‹ Lesson list
            </button>
            <div ref={detail} className="unit-scroll">
              <div className="unit-image">
                <div>PLATE {position(PRACTICALS.indexOf(unit))}</div>
                <img src={`./plates/${unit.id}.png`} alt={unit.region + ' anatomy'} />
                <span>{unit.sex === 'female' ? 'Human Reference Atlas · Female' : 'BodyParts3D · Male'}</span>
              </div>
              <div className="unit-copy">
                <div className="unit-meta">
                  <span>{unit.region}</span>
                  <Clock3 />
                  {unit.minutes} min
                  <BookOpen />
                  {unit.steps.length} steps
                  <ListChecks />
                  {unit.questions.length} checks
                </div>
                <h2>{unit.title}</h2>
                <p>{unit.summary}</p>
                <div className="objectives">
                  {unit.objectives.map((o) => (
                    <div key={o}>
                      <Check />
                      {o}
                    </div>
                  ))}
                </div>
                <details className="course-ref">
                  <summary>
                    {unit.sources.length} reading references <ChevronRight />
                  </summary>
                  {unit.sources.map((s) => (
                    <a href={s.url} key={s.url} target="_blank" rel="noreferrer">
                      {s.title} ↗
                    </a>
                  ))}
                </details>
              </div>
            </div>
            <div className="unit-actions">
              {status.score != null && (
                <div className="unit-score">
                  <span>
                    Last full score{' '}
                    <b>
                      {status.score}/{unit.questions.length}
                    </b>{' '}
                    · Best {status.best ?? status.score}/{unit.questions.length}
                  </span>
                  {!!status.misses?.length && (
                    <button onClick={() => start(begin(unit, 'quiz', 0, status.misses))}>
                      <RotateCcw /> Retry {status.misses.length} missed
                    </button>
                  )}
                </div>
              )}
              <div>
                <button className="primary" onClick={() => start(begin(unit, 'learn', step))}>
                  {step > 0
                    ? 'Resume at step ' + (step + 1)
                    : status.read
                      ? 'Revisit lesson'
                      : 'Start lesson'}
                  <ArrowRight />
                </button>
                {step > 0 && (
                  <button
                    title="Restart lesson"
                    aria-label="Restart lesson"
                    className="outline"
                    onClick={() => start(begin(unit))}
                  >
                    <RotateCcw />
                  </button>
                )}
                <button className="outline" onClick={() => start(begin(unit, 'quiz'))}>
                  {status.score != null ? 'Retake practical' : 'Test yourself'}
                </button>
              </div>
            </div>
          </section>
        ) : (
          <div className="course-zero">
            <GraduationCap />
            <h2>{filter === 'review' && !query ? 'All caught up' : 'Explore the curriculum'}</h2>
            <button className="outline" onClick={openMixed}>
              Try a cumulative practical
            </button>
          </div>
        )}
      </div>
      <div className="course-note">
        Scores stay in this browser. Lessons draw on U.S. medical school learning objectives and have not been
        independently reviewed by faculty.
      </div>
    </Modal>
  );
}
