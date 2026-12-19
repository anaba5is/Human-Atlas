import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowRight,
  Crosshair,
  BookOpen,
  ChevronRight,
  Clock3,
  Download,
  GraduationCap,
  ListChecks,
  RotateCcw,
  Search,
  Shuffle,
  Upload,
  ArrowUpRight,
  Layers3,
  Check,
} from 'lucide-react';
import { landmarkDrills } from './landmark-drills';
import type { DrillState } from './drill-state';
import { practiceItems, practiceSession, practiceState } from './practice-round';
import { connections } from './question-links';
import { Close, Modal } from './controls';
import { BrandMark } from './BrandMark';
import {
  begin,
  beginRecall,
  cumulativeRetry,
  isDueForReview,
  mixedSet,
  type Session,
  type RecordsByLesson,
} from './studio';
import {
  chapterFor,
  chapters,
  orderedLabs,
  labNumber,
  ordinal,
  parseProgressBackup,
  resumePoint,
} from './curriculum';

type Filter = 'all' | 'open' | 'review';
export function Library({
  current,
  records,
  start,
  practice,
  onClose,
  maleOnly,
  onTrack,
  onRestore,
}: {
  maleOnly: boolean;
  onTrack: (value: boolean) => void;
  current?: string;
  records: RecordsByLesson;
  start: (s: Session) => void;
  practice: (s: Session, state: DrillState) => void;
  onClose: () => void;
  onRestore?: (records: RecordsByLesson) => void;
}) {
  const initial = chapterFor(current) ? current! : resumePoint(records, maleOnly);
  const [selected, setSelected] = useState(initial);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [small, setSmall] = useState(false);
  const [backupNote, setBackupNote] = useState('');
  const scroll = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const path = orderedLabs.filter((l) => !maleOnly || l.sex === 'male');
  const completed = path.filter((u) => records[u.id]?.score != null);
  const due = path.filter((u) => isDueForReview(records[u.id]));
  const needle = query.toLowerCase().trim();
  const choices = chapters
    .map((b) => {
      const blockMatch = [b.title, b.summary, ...b.systems, ...b.sections.flatMap((s) => [s.title, s.text])]
        .join(' ')
        .toLowerCase()
        .includes(needle);
      return {
        ...b,
        blockMatch: !!needle && blockMatch,
        labs: b.labs.filter((u) => {
          if (maleOnly && u.sex !== 'male') return false;
          if (filter === 'review' && !isDueForReview(records[u.id])) return false;
          if (filter === 'open' && records[u.id]?.score != null) return false;
          return (
            blockMatch ||
            [u.title, u.region, u.summary, ...u.objectives, ...u.steps.flatMap((s) => [s.title, s.text])]
              .join(' ')
              .toLowerCase()
              .includes(needle)
          );
        }),
      };
    })
    .filter((b) => b.labs.length);
  const shown = choices.find((b) => b.id === selected || b.labs.some((l) => l.id === selected)) ?? choices[0];
  const matchCount = choices.reduce((sum, b) => sum + b.labs.length, 0);
  const block = chapters.find((b) => b.id === shown?.id);
  const lab =
    shown?.labs.find((l) => l.id === selected) ?? (filter !== 'all' || needle ? shown?.labs[0] : undefined);
  const lead = lab ?? shown?.labs[0];
  const roundScope = lab ? 'lab' : 'block';
  const round = lead ? practiceItems(lead, roundScope, maleOnly) : [];
  const practiceLink = round.length > 1 && (
    <button className="practice-round" onClick={() => practice(practiceSession(round[0]), practiceState(round[0], roundScope))}>
      <Crosshair aria-hidden="true" /> Practice {round.length} landmarks <ArrowRight aria-hidden="true" />
    </button>
  );
  const status = records[lead?.id ?? ''] ?? {};
  const results = records[maleOnly ? 'mixed-male' : 'mixed'];
  const mixedReview = cumulativeRetry(path, results);
  const retryMixed = filter === 'review' && !needle ? mixedReview : null;
  const startAt = status.read ? 0 : (status.step ?? 0);
  const nextLab = shown?.labs.find((l) => records[l.id]?.score == null) ?? lead;
  const choose = (key: string) => {
    setSelected(key);
    setSmall(true);
    if (!small && window.matchMedia('(max-width: 730px)').matches) {
      requestAnimationFrame(() => back.current?.focus());
    }
    const link = new URL(location.href);
    if (link.searchParams.has('course')) {
      const chapter = chapterFor(key);
      if (chapter) link.searchParams.set('block', chapter.id);
      if (chapter?.id === key) link.searchParams.delete('lab');
      else link.searchParams.set('lab', key);
      history.replaceState(null, '', link);
    }
  };
  const openMixed = () =>
    start(begin(mixedSet(path, (records[maleOnly ? 'mixed-male' : 'mixed']?.round ?? -1) + 1), 'quiz'));
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
  }, [block?.id, lab?.id]);
  useEffect(() => {
    list.current?.querySelector('[aria-current=page]')?.scrollIntoView({ block: 'nearest' });
  }, [block?.id, lab?.id, filter]);
  const goToReading = () => {
    if (block) {
      setFilter('all');
      setQuery('');
      choose(block.id);
    }
  };
  const showBackupNote = (message: string) => {
    setBackupNote(message);
    window.setTimeout(() => setBackupNote((curr) => (curr === message ? '' : curr)), 3000);
  };
  const exportProgress = () => {
    const payload = {
      app: 'Anatomy-Studio',
      version: 1,
      exportedAt: new Date().toISOString(),
      records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `anatomy-studio-progress-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showBackupNote('Backup downloaded');
  };
  const importProgress = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onRestore) return;
    try {
      const parsed = parseProgressBackup(JSON.parse(await file.text()));
      if (!parsed) throw new Error('Invalid');
      onRestore({ ...records, ...parsed });
      const count = Object.keys(parsed).length;
      showBackupNote(`Restored ${count} ${count === 1 ? 'record' : 'records'}`);
    } catch {
      showBackupNote('Invalid backup file');
    }
  };
  return (
    <Modal label="Gross anatomy course" kind="course-dialog" onClose={onClose}>
      <div className="course-bar">
        <div className="course-brand">
          <BrandMark size={22} />
          <strong>Gross anatomy</strong>
          <span>
            {chapters.length} blocks · {path.length} labs · {path.reduce((n, l) => n + l.questions.length, 0)}{' '}
            questions
          </span>
        </div>
        <div className="course-status">
          <span>
            {completed.length} / {path.length} tested
          </span>
        </div>
        <Close onClick={onClose} />
      </div>
      <div className={`curriculum ${small ? 'detail-open' : ''}`}>
        <aside className="course-nav">
          <label className="course-search">
            <Search />
            <input
              ref={search}
              type="search"
              value={query}
              placeholder="Find a system or topic"
              aria-label="Search curriculum"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="track-select">
            <button aria-pressed={!maleOnly} onClick={() => onTrack(false)}>
              All labs
            </button>
            <button aria-pressed={maleOnly} onClick={() => onTrack(true)}>
              Male labs
            </button>
          </div>
          <div className="course-filters">
            {(
              [
                ['all', 'Course', chapters.length],
                ['open', 'Untested', path.length - completed.length],
                ['review', 'Review', due.length + (mixedReview ? 1 : 0)],
              ] as const
            ).map(([id, label, count]) => (
              <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                {label} <span>{count}</span>
              </button>
            ))}
          </div>
          <div className="course-search-status" role="status" aria-live="polite">
            {needle && matchCount > 0 && `${matchCount} ${matchCount === 1 ? 'lab' : 'labs'} shown`}
          </div>
          <div className="syllabus" ref={list}>
            {choices.map((b) => (
              <div key={b.id} className={'course-group ' + (b.id === block?.id ? 'current-block' : '')}>
                <button
                  className="block-link"
                  aria-current={block?.id === b.id && !lab ? 'page' : undefined}
                  onClick={() => {
                    setFilter('all');
                    setQuery('');
                    choose(b.id);
                  }}
                >
                  <span className="block-ordinal">{ordinal(b.index)}</span>
                  <span>
                    {b.title}
                    <small>
                      {b.labs.length} {b.labs.length === 1 ? 'lab' : 'labs'} ·{' '}
                      {b.blockMatch ? 'Block matches search' : b.systems.slice(0, 2).join(' / ')}
                    </small>
                  </span>
                  {b.labs.every((l) => records[l.id]?.score != null) ? (
                    <Check className="good" />
                  ) : (
                    <ChevronRight />
                  )}
                </button>
                {(b.id === block?.id || !!needle || filter !== 'all') &&
                  b.labs.map((u) => {
                    const r = records[u.id];
                    return (
                      <button
                        key={u.id}
                        className="lab-link"
                        aria-label={u.title}
                        aria-current={lab?.id === u.id ? 'page' : undefined}
                        onClick={() => choose(u.id)}
                      >
                        <img alt="" src={`./plates/${u.id}.png`} />
                        <span>
                          <small>
                            Lab {labNumber(u.id)} · {u.sex === 'male' ? 'Male' : 'Female'} · {u.minutes} min
                          </small>
                          {u.title}
                        </span>
                        {r?.score != null ? (
                          <span className="lab-badges">
                            {isDueForReview(r) && <em className="due-pill">Due</em>}
                            <b className={r.misses?.length ? 'miss' : 'passed'}>
                              {r.score}/{u.questions.length}
                            </b>
                          </span>
                        ) : (
                          <ChevronRight />
                        )}
                      </button>
                    );
                  })}
              </div>
            ))}
            {!choices.length && (
              <div className="no-lessons">
                <p role="status">
                  {query
                    ? 'No matching lessons.'
                    : filter === 'review'
                      ? retryMixed
                        ? 'Only the cumulative review remains.'
                        : 'No labs due for review.'
                      : 'Every lab has been tested.'}
                </p>
                <button
                  className="quiet"
                  onClick={() => {
                    setFilter('all');
                    setQuery('');
                    requestAnimationFrame(() => search.current?.focus());
                  }}
                >
                  {query ? 'Clear search' : 'Return to course'}
                </button>
              </div>
            )}
          </div>
          <button className="mixed-launch" onClick={retryMixed ? () => start(retryMixed) : openMixed}>
            {retryMixed ? <RotateCcw /> : <Shuffle />}
            <span>
              Cumulative practical
              <small>
                {retryMixed
                  ? 'Retry ' + retryMixed.order.length + ' missed'
                  : results?.score != null && results?.total === path.length
                    ? `Last score ${results.score}/${path.length} · New round`
                    : 'One question from every lab'}
              </small>
            </span>
            <ArrowRight />
          </button>
        </aside>
        {block && lead && nextLab ? (
          <section className="unit" aria-label="Lesson overview">
            <button className="back-to-course" ref={back} onClick={() => {
              setSmall(false);
              requestAnimationFrame(() => {
                const current = list.current?.querySelector<HTMLButtonElement>('[aria-current="page"]');
                (current ?? search.current)?.focus();
              });
            }}>
              ‹ Course contents
            </button>
            <div ref={scroll} className="unit-scroll">
              {lab ? (
                <>
                  <div className="unit-image">
                    <div>Lab {labNumber(lab.id)}</div>
                    <img src={`./plates/${lab.id}.png`} alt={lab.region + ' anatomy'} />
                    <span>
                      {lab.sex === 'female' ? 'Human Reference Atlas · Female' : 'BodyParts3D · Male'}
                    </span>
                  </div>
                  <div className="unit-copy">
                    <button className="chapter-return" onClick={goToReading}>
                      <BookOpen />
                      Block {ordinal(block.index)} · {block.title}
                      <ChevronRight />
                    </button>
                    <h2>{lab.title}</h2>
                    <p>{lab.summary}</p>
                    {practiceLink}
                    <div className="objectives">
                      {lab.objectives.map((o) => (
                        <div key={o}>
                          <Check />
                          {o}
                        </div>
                      ))}
                    </div>
                    <div className="case-scenario">
                      <strong>Clinical question</strong>
                      <p>{connections[lab.id]}</p>
                    </div>
                    <h3 className="lab-route">Dissection sequence</h3>
                    <ol className="step-links">
                      {lab.steps.map((s, i) => {
                        const drill = landmarkDrills.find(d => d.labId === lab.id && d.step === i + 1);
                        return (
                          <li key={s.title}>
                            <button onClick={() => start(begin(lab, 'learn', i))}>
                              <span>{ordinal(i)}</span>
                              {s.title}
                              {!drill && <ArrowRight />}
                            </button>
                            {drill && (
                              <button className="step-practice" aria-label={`Practice in 3D, step ${i + 1}: ${s.title}`}
                                onClick={() => practice(begin(lab, 'learn', i), practiceState(drill, 'step'))}>
                                Practice
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                    <div className="unit-meta">
                      <Clock3 />
                      {lab.minutes} min <ListChecks />
                      {lab.questions.length} questions
                    </div>
                    <References sources={lab.sources} />
                  </div>
                </>
              ) : (
                <article className="chapter-reading">
                  <div className="chapter-opener">
                    <div>
                      <div className="overline">
                        Block {ordinal(block.index)} ·{' '}
                        {Math.max(
                          1,
                          Math.ceil(
                            block.sections.reduce((sum, s) => sum + s.text.split(' ').length, 0) / 185,
                          ),
                        )}{' '}
                        min read
                      </div>
                      <h2>{block.title}</h2>
                      <p>{block.summary}</p>
                      {practiceLink}
                    </div>
                    <img alt="" src={`./plates/${lead.id}.png`} />
                  </div>
                  <div className="chapter-systems">{block.systems.join('  ·  ')}</div>
                  {block.sections.map((section) => (
                    <section key={section.title}>
                      <h3>{section.title}</h3>
                      <p>{section.text}</p>
                    </section>
                  ))}
                  <References sources={block.sources} />
                  <div className="block-practice">
                    <h3>Apply it in 3D</h3>
                    {shown?.labs.map((u) => (
                      <button key={u.id} onClick={() => choose(u.id)}>
                        <Layers3 />
                        {u.title}
                        <ArrowRight />
                      </button>
                    ))}
                  </div>
                  {chapters[block.index + 1] && (
                    <button className="next-reading" onClick={() => choose(chapters[block.index + 1].id)}>
                      Next reading · {chapters[block.index + 1].title}
                      <ArrowRight />
                    </button>
                  )}
                </article>
              )}
            </div>
            <div className="unit-actions">
              {lab ? (
                <>
                  {status.score != null && (
                    <div className="unit-score">
                      <span>
                        Last score{' '}
                        <b>
                          {status.score}/{lab.questions.length}
                        </b>{' '}
                        · Best {status.best ?? status.score}/{lab.questions.length}
                      </span>
                      {!!status.misses?.length && (
                        <button onClick={() => start(begin(lab, 'quiz', 0, status.misses))}>
                          <RotateCcw /> Retry {status.misses.length} missed
                        </button>
                      )}
                    </div>
                  )}
                  <div>
                    <button className="primary" onClick={() => start(begin(lab, 'learn', startAt))}>
                      {startAt > 0
                        ? 'Resume at step ' + (startAt + 1)
                        : status.read
                          ? 'Revisit lab'
                          : 'Start lab'}
                      <ArrowRight />
                    </button>
                    {startAt > 0 && (
                      <button
                        title="Restart lab"
                        aria-label="Restart lab"
                        className="outline"
                        onClick={() => start(begin(lab))}
                      >
                        <RotateCcw />
                      </button>
                    )}
                    <button className="outline"
                      title={status.score != null ? 'Review all five questions in a new order. Name highlighted structures from a different angle.' : undefined}
                      onClick={() => start(status.score != null ? beginRecall(lab, status) : begin(lab, 'quiz'))}>
                      {status.score != null ? 'Recall from new angles' : 'Test yourself'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="reading-actions">
                  <span>
                    <small>Next in this block</small>
                    {nextLab.title}
                  </span>
                  <button
                    className="primary"
                    onClick={() =>
                      start(
                        begin(nextLab, 'learn', records[nextLab.id]?.read ? 0 : records[nextLab.id]?.step),
                      )
                    }
                  >
                    Open lab {labNumber(nextLab.id)}
                    <ArrowRight />
                  </button>
                </div>
              )}
            </div>
          </section>
        ) : (
          <div className="course-zero">
            <GraduationCap />
            <h2>
              {retryMixed
                ? 'Cumulative review'
                : filter === 'review' && !query
                  ? 'All caught up'
                  : 'Explore the curriculum'}
            </h2>
            <button className="outline" onClick={retryMixed ? () => start(retryMixed) : openMixed}>
              {retryMixed ? 'Retry ' + retryMixed.order.length + ' missed' : 'Try a cumulative practical'}
            </button>
          </div>
        )}
      </div>
      <div className="course-note">
        <span>
          <a
            href="https://github.com/anaba5is/anatomy-studio/blob/main/docs/course-map.md"
            target="_blank"
            rel="noreferrer"
          >
            Course map &amp; scope ↗
          </a>{' '}
          · Independent U.S. anatomy study guide. Not faculty-reviewed. Progress stays in this browser.
        </span>
        <span className="course-backup">
          {backupNote && (
            <em role="status" className="backup-note">
              {backupNote}
            </em>
          )}
          <button type="button" onClick={exportProgress} title="Download study progress as JSON">
            <Download />
            Backup
          </button>
          {onRestore && (
            <>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                title="Restore matching labs from JSON and keep other local progress"
              >
                <Upload />
                Restore
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={importProgress}
              />
            </>
          )}
        </span>
      </div>
    </Modal>
  );
}

function References({ sources }: { sources: { title: string; url: string }[] }) {
  return (
    <div className="reading-references">
      <h3>Further reading</h3>
      {sources.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noreferrer">
          {s.title}
          <ArrowUpRight />
        </a>
      ))}
    </div>
  );
}
