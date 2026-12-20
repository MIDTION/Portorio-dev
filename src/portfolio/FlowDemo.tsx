import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { flows } from "./flows";
export function FlowDemo({ kind }: { kind: keyof typeof flows }) {
  const f = flows[kind],
    [step, setStep] = useState(-1),
    [selected, select] = useState(0),
    [reduced, setReduced] = useState(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  const done = step === f.route.length,
    running = step >= 0 && !done,
    active = f.route[Math.min(Math.max(step, 0), f.route.length - 1)];
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(m.matches);
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setStep((s) => s + 1), reduced ? 190 : 820);
    return () => clearTimeout(id);
  }, [step, running, reduced]);
  return (
    <article id={kind} className="demo panel" aria-labelledby={kind + "-title"}>
      <header>
        <span className="mono">
          {kind === "full" ? "01 / REQUEST" : "02 / DELIVERY"}
        </span>
        <h3 id={kind + "-title"}>{f.name}</h3>
        <p>{f.title}</p>
      </header>
      <div
        className="diagram"
        style={
          {
            "--n": f.nodes.length,
            "--pos": `${((active + 0.5) * 100) / f.nodes.length}%`,
          } as CSSProperties
        }
      >
        <div className="track" aria-hidden="true" />
        {running && <i className="packet" aria-hidden="true" />}
        {f.nodes.map((n, i) => (
          <button
            key={n}
            className="station"
            aria-pressed={selected === i}
            data-active={running && active === i}
            onClick={() => select(i)}
          >
            <span className="socket" aria-hidden="true">
              {["⌘", "◇", "▤", "⇧", "✓"][i]}
            </span>
            <b>{n}</b>
            {kind === "ops" && (
              <small>
                {done || i < step ? "ผ่าน" : i === step ? "กำลังทำ" : "รอ"}
              </small>
            )}
          </button>
        ))}
      </div>
      <p className="explain">{f.details[selected]}</p>
      <button className="run" disabled={running} onClick={() => setStep(0)}>
        <span aria-hidden="true">▷</span> {f.action}
      </button>
      <p className="status" role="status" aria-live="polite">
        {done
          ? kind === "full"
            ? "Browser ได้รับผลลัพธ์แล้ว · 200 OK (จำลอง)"
            : "ครบทุกขั้น · Health Check ผ่าน (จำลอง)"
          : running
            ? f.events[step]
            : "พร้อมจำลอง"}
      </p>
      <small className="note">
        เดโมจำลองในเบราว์เซอร์ ·{" "}
        {kind === "full"
          ? "ไม่เรียก API หรือฐานข้อมูลจริง"
          : "ไม่ build image หรือ deploy ระบบจริง"}
      </small>
    </article>
  );
}
