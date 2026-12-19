import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, RotateCcw, User } from 'lucide-react';
import { displayName } from './discovery';
import { orderedLabs } from './curriculum';
import type { Part } from './anatomy';
import type { LandmarkDrill } from './landmark-drills';
import type { DrillState } from './drill-state';
import './landmark-practice.css';

type Props = {
  state: DrillState;
  items: LandmarkDrill[];
  parts: Map<string, Part>;
  visible: string[];
  ready: boolean;
  bodyContext: boolean;
  toggleContext?: () => void;
  change: (next: DrillState | null) => void;
  pick: (id: string) => void;
  reset: () => void;
};

export function LandmarkPractice({
  state,
  items,
  parts,
  visible,
  ready,
  bodyContext,
  toggleContext,
  change,
  pick,
  reset,
}: Props) {
  const { item, picked, result } = state;
  const index = items.findIndex(
    (entry) => entry.labId === item.labId && entry.step === item.step && entry.prompt === item.prompt,
  );
  const number = index + 1;
  const next = index < 0 ? undefined : items[index + 1];
  const sequenceSpansSteps = items.some((entry) => entry.labId !== item.labId || entry.step !== item.step);
  const labTitle = sequenceSpansSteps ? orderedLabs.find((lab) => lab.id === item.labId)?.title : undefined;
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const [choice, setChoice] = useState('');
  useEffect(() => {
    setChoice('');
    if (reader.current) reader.current.scrollTop = 0;
    // The course dialog releases focus as it closes. Wait for that handoff
    // without taking focus back from a control the learner has reached.
    const frame = requestAnimationFrame(() => {
      if (document.activeElement === document.body || !document.activeElement?.isConnected)
        heading.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [item]);
  useEffect(() => {
    if (result) feedback.current?.focus();
  }, [result]);

  const labels = new Map<string, string[]>();
  for (const id of visible) {
    const part = parts.get(id);
    if (!part || id === 'FJ2810' || id === 'HRAF0003') continue;
    const label = displayName(part.name, 'en');
    labels.set(label, [...(labels.get(label) ?? []), id]);
  }
  const pickedPart = picked && parts.get(picked);
  return (
    <aside className="study reader panel drill" aria-label="Landmark practice">
      <header className="panel-head">
        <button className="back-link" onClick={() => change(null)}>
          <ChevronLeft /> Back to step
        </button>
        {toggleContext && (
          <button
            className="drill-context"
            disabled={!ready}
            onClick={toggleContext}
            aria-label="Body context"
            aria-pressed={bodyContext}
            title={bodyContext ? 'Hide orientation outlines' : 'Show orientation outlines'}
          >
            <User size={16} />
            <span>Context</span>
          </button>
        )}
        <button className="back-link" disabled={!ready} onClick={reset}>
          <RotateCcw /> Refocus
        </button>
      </header>
      <div className="reader-scroll" ref={reader}>
        <span className="category">
          Practice{items.length > 1 && index >= 0 && ` ${number} of ${items.length}`} · Unscored
        </span>
        {sequenceSpansSteps && (
          <span className="drill-reference">
            {labTitle && (
              <>
                <span className="drill-reference-name" title={labTitle}>
                  {labTitle}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>Step {item.step}</span>
          </span>
        )}
        <h2 ref={heading} tabIndex={-1}>
          {item.prompt}
        </h2>
        {!result && (
          <form
            className="drill-picker"
            onSubmit={(event) => {
              event.preventDefault();
              const ids = labels.get(choice);
              if (ready && ids) pick(ids.find((id) => item.ids.includes(id)) ?? ids[0]);
            }}
          >
            <select
              aria-label="Structure in this view"
              aria-describedby="drill-feedback"
              onKeyDown={(event) => {
                // Let the browser dismiss an open native menu first.
                if (event.key !== 'Escape' || event.defaultPrevented) return;
                if (CSS.supports('selector(:open)') && !event.currentTarget.matches(':open')) {
                  event.preventDefault();
                  change(null);
                }
              }}
              value={choice}
              disabled={!ready}
              onChange={(event) => setChoice(event.target.value)}
            >
              <option value="">Choose from list</option>
              {[...labels.keys()].sort().map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
            <button className="outline" disabled={!ready || !choice}>
              Check
            </button>
          </form>
        )}
        <div id="drill-feedback" className="drill-feedback" role="status" ref={feedback} tabIndex={-1}>
          {result ? (
            <>
              <strong>
                {result === 'found' ? 'Correct' : 'Answer'} · {item.answer}
              </strong>
              <p>{item.explanation}</p>
            </>
          ) : pickedPart ? (
            <p>
              You selected <strong>{displayName(pickedPart.name, 'en')}</strong>. Try again.
            </p>
          ) : null}
        </div>
      </div>
      <footer className="study-actions">
        {result ? (
          <>
            <button className="primary" onClick={() => change(next ? { item: next } : null)}>
              {next ? 'Next landmark' : 'Return to step'} <ArrowRight />
            </button>
            <button
              className="quiet"
              onClick={() => {
                setChoice('');
                change({ item });
                if (reader.current) reader.current.scrollTop = 0;
                heading.current?.focus({ preventScroll: true });
              }}
            >
              Try again
            </button>
          </>
        ) : (
          <button className="outline" disabled={!ready} onClick={() => change({ ...state, result: 'shown' })}>
            Show answer
          </button>
        )}
      </footer>
    </aside>
  );
}
