import { useMemo, useState } from "react";
import { Close, Modal } from "./controls";
import { assembleEar } from "./male-ear";
import { earViews } from "./ear-views";
import AnatomyScene from "./scene";
import { initial } from "./studio";
import type { Atlas, SceneState } from "./anatomy";
import "./ear-study.css";

const ear = assembleEar<Atlas>({
  sex: "male",
  version: "Z-Anatomy ear",
  triangles: 0,
  parts: [],
  concepts: [],
  chunks: [],
});
const stepFor = (id: string) =>
  Math.max(
    0,
    earViews.findIndex(([key]) => id === "ZA:ear-" + key + "-" + id.slice(-1)),
  );

export default function EarStudy({ start, onClose }: { start: string; onClose: () => void }) {
  const [side, setSide] = useState(start.endsWith("-r") ? "r" : "l");
  const [step, setStep] = useState(stepFor(start));
  const [isolate, setIsolate] = useState(false);
  const [reset, setReset] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [error, setError] = useState("");
  const [key, label, description] = earViews[step];
  const state = useMemo<SceneState>(() => {
    const only = ear.concepts.find((c) => c.id === "ZA:ear-" + side)!.elements;
    const selected = ["ZA:ear-" + key + "-" + side];
    return {
      ...initial("male"),
      only,
      selected,
      isolate,
      reset,
      view: "front",
      angle: side === "l" ? 25 : -25,
      focus: isolate ? selected : undefined,
    };
  }, [side, key, isolate, reset]);

  return (
    <Modal kind="ear-study" label="Middle and inner ear" onClose={onClose}>
      <header>
        <h2>Middle and inner ear</h2>
        <Close label="Close ear study" onClick={onClose} />
      </header>
      <div className="ear-toolbar">
        <div role="group" aria-label="Ear side">
          {["l", "r"].map((s) => (
            <button key={s} aria-pressed={side === s} onClick={() => setSide(s)}>
              {s === "l" ? "Left" : "Right"}
            </button>
          ))}
        </div>
        <button aria-pressed={isolate} onClick={() => setIsolate(!isolate)}>
          {isolate ? "Show all" : "Isolate"}
        </button>
        <button onClick={() => setReset((r) => r + 1)}>Refocus</button>
      </div>
      <div className="ear-model">
        <AnatomyScene
          atlas={ear}
          state={state}
          onSelect={(id) => setStep(stepFor(id))}
          onProgress={setLoaded}
          onError={setError}
        />
        {(error || loaded < 100) && <span role="status">{error || "Loading ear…"}</span>}
      </div>
      <section className="ear-guide">
        <div role="group" aria-label="Ear structures">
          {earViews.map(([id, title], i) => (
            <button key={id} aria-pressed={step === i} onClick={() => setStep(i)}>
              {title}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <h3>{label}</h3>
          <p>{description}</p>
        </div>
        <small>
          Isolated Z-Anatomy meshes · CC BY-SA 4.0. The reference skull omits the ear cavities.{" "}
          <a
            href={
              "https://teachmeanatomy.info/head/organs/ear/" +
              (step < 4 ? "middle" : "inner") +
              "-ear/"
            }
            target="_blank"
            rel="noreferrer"
          >
            Anatomy reference ↗
          </a>
        </small>
      </section>
    </Modal>
  );
}
