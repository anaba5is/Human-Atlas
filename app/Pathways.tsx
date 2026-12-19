import { useMemo, useState } from "react";
import type { Atlas, Concept } from "./anatomy";
import { pathwaysFor, routeIds } from "./pathways-data";
import "./pathways.css";

type Props = {
  atlas: Atlas;
  concept: Concept;
  onShow: (ids: string[], highlight: string[]) => void;
  onRestore: () => void;
};

export function Pathways({ atlas, concept, onShow, onRestore }: Props) {
  const routes = useMemo(() => pathwaysFor(atlas, concept), [atlas, concept]);
  const [choice, setChoice] = useState(0);
  const [index, setIndex] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const route = routes[choice] ?? routes[0];
  if (!route) return null;
  const stage = index === null ? undefined : route.stages[index];
  const restore = () => {
    if (index !== null) onRestore();
    setIndex(null);
    setRevealed(false);
  };
  const show = (step: number, option = choice) => {
    const target = routes[option];
    if (!target?.stages[step]) return;
    setChoice(option);
    setIndex(step);
    setRevealed(false);
    onShow(routeIds(target), target.stages[step].ids);
  };
  const compareOnly = routes.length === 1 && route.kind === "Compare";
  return (
    <details
      className="pathways"
      onToggle={(e) => {
        if (!e.currentTarget.open) restore();
      }}
    >
      <summary>
        {compareOnly ? "Compare left and right" : "Explore connections"}
        {routes.length > 1 && <span> · {routes.length} views</span>}
      </summary>
      {routes.length > 1 && (
        <select
          aria-label="Anatomy view"
          value={choice}
          onChange={(e) => show(0, Number(e.currentTarget.value))}
        >
          {routes.map((r, i) => (
            <option key={r.name} value={i}>
              {r.kind} · {r.name}
            </option>
          ))}
        </select>
      )}
      {routes.length === 1 && !compareOnly && (
        <strong>
          {route.kind} · {route.name}
        </strong>
      )}
      <p className="pathways-note">
        {route.kind === "Attachments"
          ? "Select a stage to highlight the whole attachment bone or muscle. Exact footprints are not mapped."
          : route.kind === "Compare"
            ? "Select a side to highlight it in the pair. Mirrored anatomy may repeat the same shape."
            : route.kind === "Nerve"
              ? "Select a stage to follow the nerve and its targets. Small connecting branches may be absent."
              : "Select a stage to trace the direction of blood flow through these vessels."}
      </p>
      <div className="pathways-steps">
        {route.stages.map((s, i) => (
          <button
            type="button"
            key={s.name}
            aria-pressed={index === i && !revealed}
            onClick={() => show(i)}
          >
            <span>{i + 1}</span>
            {s.name}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {stage && !revealed && <p>{stage.text}</p>}
        {route.lesion && (
          <div className="pathways-lesion">
            <strong>Localize the lesion</strong>
            <p>{route.lesion.question}</p>
            {revealed && <p>{route.lesion.result}</p>}
            <button
              type="button"
              aria-expanded={revealed}
              onClick={() => {
                if (revealed) {
                  show(0);
                  return;
                }
                setRevealed(true);
                setIndex(0);
                onShow(routeIds(route), route.lesion!.ids);
              }}
            >
              {revealed ? "Return to route" : "Reveal muscle targets"}
            </button>
          </div>
        )}
      </div>
      {index !== null && (
        <button className="pathways-return" type="button" onClick={restore}>
          Restore previous view
        </button>
      )}
      {route.source && (
        <a
          className="ref-link"
          href={"https://teachmeanatomy.info/" + route.source}
          target="_blank"
          rel="noreferrer"
        >
          TeachMeAnatomy · Reference ↗
        </a>
      )}
    </details>
  );
}
