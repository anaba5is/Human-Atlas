import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, RotateCcw, User } from 'lucide-react';
import { displayName } from './discovery';
import type { Part } from './anatomy';
import type { LandmarkDrill } from './landmark-drills';
import type { DrillState } from './drill-state';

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
  const number = items.indexOf(item) + 1;
  const next = items[number];
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const [choice, setChoice] = useState('');
  useEffect(() => {
    setChoice('');
    heading.current?.focus();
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
          </button>
        )}
        <button className="back-link" disabled={!ready} onClick={reset}>
          <RotateCcw /> Refocus
        </button>
      </header>
      <div className="reader-scroll">
        <span className="category">
          Practice{items.length > 1 && ` ${number} of ${items.length}`} · Unscored
        </span>
        <h2 ref={heading} tabIndex={-1}>
          {item.prompt}
        </h2>
        <div className="drill-feedback" role="status" ref={feedback} tabIndex={-1}>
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
          ) : (
            <p>Choose a structure on the model or from the list.</p>
          )}
        </div>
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
              <option value="">Choose a structure</option>
              {[...labels.keys()].sort().map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
            <button className="outline" disabled={!ready || !choice}>
              Check
            </button>
          </form>
        )}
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
                heading.current?.focus();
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
