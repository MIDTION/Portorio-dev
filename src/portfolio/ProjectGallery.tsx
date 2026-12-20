import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Project, Screenshot } from "./projects.data";

export function Modal({ label, close, children, large = false }: {
  label: string; close: () => void; children: ReactNode; large?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    const opener = document.activeElement;
    node.showModal();
    return () => {
      node.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={dialog} className={large ? "viewer" : "study"} aria-label={label}
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === dialog.current) close(); }}>
    <div className="modal-inner">
      <button type="button" className="close-modal" aria-label={"Close " + label} onClick={close}>×</button>
      {children}
    </div>
  </dialog>;
}

function Slides({ shots, current, select, enlarge, failed }: {
  shots: Screenshot[]; current: number; select: (index: number) => void;
  enlarge?: () => void; failed: (shot: Screenshot) => void;
}) {
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const thumbs = row.current;
    const item = thumbs?.children[current];
    if (thumbs && item && thumbs.scrollWidth > thumbs.clientWidth) {
      const a = item.getBoundingClientRect(), b = thumbs.getBoundingClientRect();
      if (a.left < b.left || a.right > b.right) thumbs.scrollLeft += a.left - b.left;
    }
  }, [current]);
  const shot = shots[current];
  const multiple = shots.length > 1;
  const step = (delta: number) => select((current + delta + shots.length) % shots.length);
  useEffect(() => {
    if (enlarge) return;
    const keys = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        select((current + (event.key === "ArrowRight" ? 1 : -1) + shots.length) % shots.length);
      }
    };
    window.addEventListener("keydown",keys);
    return () => window.removeEventListener("keydown",keys);
  }, [current, enlarge, select, shots.length]);
  const image = <img key={shot.src} src={enlarge ? shot.preview : shot.src}
    width={shot.width} height={shot.height} alt={shot.alt}
    loading={enlarge ? "lazy" : "eager"} decoding="async" onError={() => failed(shot)} />;
  return <div className="slides" onKeyDown={event => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }
  }}>
    <div className="shot" onTouchStart={event => {
      swiped.current = false;
      const point = event.touches[0];
      touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
    }} onTouchEnd={event => {
      if (!touch.current) return;
      const point = event.changedTouches[0];
      const dx = point.clientX - touch.current.x;
      if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(point.clientY - touch.current.y)) {
        swiped.current = true;
        step(dx < 0 ? 1 : -1);
      }
      touch.current = null;
    }}>
      {enlarge ? <button type="button" aria-label={"Enlarge screenshot — " + shot.alt}
        onClick={event => { if (!event.detail || !swiped.current) enlarge(); swiped.current = false; }}
        onPointerDown={() => { swiped.current = false; }}>{image}<span aria-hidden="true">⤢</span></button> : image}
    </div>
    <div className="slide-controls">
      {multiple && <button type="button" aria-label="Previous screenshot" onClick={() => step(-1)}>←</button>}
      <div ref={row} className="thumbs">
        {multiple && shots.map((item, index) => <button type="button" key={item.src}
          aria-label={"Show " + item.alt} aria-pressed={current === index} onClick={() => select(index)}>
          <img src={item.thumb} width="60" height="42" loading="lazy" alt="" />
        </button>)}
      </div>
      <output aria-live="polite">{current + 1} / {shots.length}<span className="visually-hidden"> {shot.alt}</span></output>
      {multiple && <button type="button" aria-label="Next screenshot" onClick={() => step(1)}>→</button>}
    </div>
  </div>;
}

export function ProjectGallery({ project }: {project: Project}) {
  const [index, select] = useState(0);
  const [open, setOpen] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);
  const shots = project.shots.filter(item => !missing.includes(item.src));
  if (!shots.length) return null;
  const current = Math.min(index, shots.length - 1);
  const title = project.title + " screenshots";
  const props = {shots, current, select, failed: (item: Screenshot) => setMissing(prev => [...prev, item.src])};
  return <div className="gallery" role="group" aria-label={title}>
    <Slides {...props} enlarge={() => setOpen(true)} />
    <div className="gallery-caption">
      <span>{project.prototype ? "Figma prototype" : "Interface"}</span>
      <button type="button" onClick={() => setOpen(true)}>View Screenshots ↗</button>
    </div>
    {open && <Modal large label={title} close={() => setOpen(false)}>
      <h2>{project.title}</h2>
      <Slides {...props} />
      <p>{shots[current].alt}</p>
    </Modal>}
  </div>;
}

