"use client";
import {
  Component,
  useCallback,
  useEffect,
  useReducer,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { Draft, Poster } from "./Poster";
import { control, initial, paths, type Mode } from "./model";
import type { SceneProps } from "./Scene";
import styles from "./SignalPath.module.css";

class SceneGuard extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const modes: Mode[] = ["application", "delivery"];
const titles = { application: "Application Flow", delivery: "Delivery Flow" };
export default function SignalPath() {
  const [state, dispatch] = useReducer(control, initial),
    [stage, setStage] = useState(-1);
  const [interactive, setInteractive] = useState(false),
    [ready, setReady] = useState(false);
  const [Scene, setScene] = useState<ComponentType<SceneProps> | null>(null);
  const stop = useCallback(() => {
    dispatch("stop");
    setStage(-1);
  }, []);
  const fallback = useCallback(() => {
    setReady(false);
    setScene(null);
    stop();
  }, [stop]);
  const show = useCallback(() => setReady(true), []);
  useEffect(() => {
    setInteractive(true);
    if (!window.matchMedia) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let generation = 0;
    const check = () => {
      const token = ++generation;
      fallback();
      if (media.matches || !window.WebGL2RenderingContext) return;
      import("./Scene")
        .then((m) => {
          if (token === generation) setScene(() => m.default);
        })
        .catch(() => {
          if (token === generation) fallback();
        });
    };
    check();
    media.addEventListener("change", check);
    return () => {
      generation++;
      media.removeEventListener("change", check);
    };
  }, [fallback]);
  return (
    <figure
      className={styles.panel}
      aria-label="Signal Path: interactive system diagram"
    >
      <div className={styles.heading}>
        <span className={styles.title}>
          <i aria-hidden="true" />
          Signal Path
        </span>
        <span className={styles.figureId}>
          FIG. 01 <span>/</span> SYSTEM MODEL
        </span>
      </div>
      <div className={styles.stage}>
        <div className={styles.grid} />
        <div
          className={styles.poster}
          style={{ visibility: ready ? "hidden" : "visible" }}
        >
          <Poster />
        </div>
        {Scene && (
          <div
            className={styles.gpu}
            style={{ visibility: ready ? "visible" : "hidden" }}
          >
            <SceneGuard onFail={fallback}>
              <Scene
                {...state}
                onStage={setStage}
                onEnd={stop}
                onFail={fallback}
                onReady={show}
              />
            </SceneGuard>
          </div>
        )}
        <div className={styles.labels}>
          <Draft mode={state.mode} stage={stage} />
        </div>
      </div>
      <figcaption className={styles.caption}>
        {interactive && (
          <div className={styles.controls}>
            <div
              className={styles.tabs}
              role="group"
              aria-label="Signal path perspective"
            >
              {modes.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={state.mode === mode}
                  onClick={() => {
                    dispatch(mode);
                    setStage(-1);
                  }}
                >
                  {titles[mode]}
                </button>
              ))}
            </div>
            {ready && (
              <button
                className={styles.play}
                type="button"
                onClick={() => (state.playing ? stop() : dispatch("play"))}
              >
                <span aria-hidden="true">{state.playing ? "■" : "▶"}</span>
                {state.playing ? "Stop flow" : "Play flow"}
              </button>
            )}
          </div>
        )}
        {ready ? (
          <p className={styles.route} aria-live="polite">
            {paths[state.mode].join(" → ")}
          </p>
        ) : (
          <div className={styles.summaries}>
            {modes.map((mode) => (
              <p key={mode}>
                <b>{titles[mode]}:</b> {paths[mode].join(" → ")}
              </p>
            ))}
          </div>
        )}
      </figcaption>
    </figure>
  );
}
