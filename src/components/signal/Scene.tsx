"use client";
import { createRoot, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OctahedronGeometry,
  OrthographicCamera,
  WebGLRenderer,
} from "three";
import { assembly, sheet, signalPoint, type Tone } from "./assembly";
import { frame, type State } from "./model";

export type SceneProps = State & {
  onReady: () => void;
  onFail: () => void;
  onEnd: () => void;
  onStage: (stage: number) => void;
};
function drawing() {
  const group = new Group();
  const buckets = new Map<
    string,
    { tone: Tone; wire: boolean; xyz: number[] }
  >();
  for (const { kind, tone, points } of assembly) {
    const wire = kind === "wire",
      key = `${wire}-${tone}`;
    const b = buckets.get(key) ?? { tone, wire, xyz: [] };
    buckets.set(key, b);
    if (wire)
      for (let i = 1; i < points.length; i++)
        b.xyz.push(...points[i - 1], ...points[i]);
    else
      for (let i = 2; i < points.length; i++)
        b.xyz.push(...points[0], ...points[i - 1], ...points[i]);
  }
  for (const { tone, wire, xyz } of buckets.values()) {
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(xyz, 3));
    const obj = wire
      ? new LineSegments(geo, new LineBasicMaterial())
      : new Mesh(
          geo,
          new MeshBasicMaterial({
            side: DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          }),
        );
    obj.name = tone;
    group.add(obj);
  }
  const pulse = new Mesh(
    new OctahedronGeometry(6),
    new MeshBasicMaterial({ depthTest: false }),
  );
  pulse.name = "hot";
  pulse.visible = false;
  pulse.renderOrder = 5;
  group.add(pulse);
  return { group, pulse };
}
function Hardware({
  canvas,
  ...props
}: SceneProps & { canvas: HTMLCanvasElement }) {
  const { group, pulse } = useMemo(drawing, []),
    started = useRef<number | null>(null),
    last = useRef(-1),
    announced = useRef(false);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const ctx = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      props.onFail();
      return;
    }
    const recolor = () => {
      const css = getComputedStyle(canvas);
      for (const obj of group.children) {
        ctx.fillStyle = css.getPropertyValue(`--sg-${obj.name}`).trim();
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        ((obj as Mesh).material as MeshBasicMaterial).color.copy(
          new Color((r << 16) | (g << 8) | b),
        );
      }
      invalidate();
    };
    recolor();
    const observer = new MutationObserver(recolor);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "style", "class"],
    });
    const media = window.matchMedia("(prefers-color-scheme: light)");
    media.addEventListener("change", recolor);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", recolor);
    };
  }, [canvas, group, invalidate, props.onFail]);
  useEffect(
    () => () => {
      for (const item of group.children) {
        const obj = item as Mesh;
        obj.geometry.dispose();
        (obj.material as MeshBasicMaterial).dispose();
      }
    },
    [group],
  );
  useLayoutEffect(() => {
    started.current = null;
    last.current = -1;
    pulse.visible = props.playing;
    invalidate();
  }, [props.playing, props.mode, pulse, invalidate]);
  useFrame(() => {
    if (!announced.current) {
      announced.current = true;
      props.onReady();
    }
    if (!props.playing) return;
    const now = performance.now();
    started.current ??= now;
    const f = frame((now - started.current) / 1000);
    pulse.position.set(...signalPoint(props.mode, f.progress));
    if (f.stage !== last.current) {
      last.current = f.stage;
      props.onStage(f.stage);
    }
    if (f.done) {
      pulse.visible = false;
      props.onEnd();
    } else invalidate();
  });
  return <primitive object={group} />;
}
export default function Scene(props: SceneProps) {
  const el = useRef<HTMLCanvasElement>(null),
    [root, setRoot] = useState<ReturnType<typeof createRoot> | null>(null);
  const fail = props.onFail;
  useEffect(() => {
    const canvas = el.current!;
    let dead = false,
      ro: ResizeObserver | undefined,
      r: ReturnType<typeof createRoot> | undefined,
      gl: WebGLRenderer | undefined;
    const lost = () => {
      if (!dead) fail();
    };
    canvas.addEventListener("webglcontextlost", lost);
    // Defer allocation until after the mount has settled (also handles Strict Mode).
    const id = requestAnimationFrame(async () => {
      try {
        const ctx = canvas.getContext("webgl2", {
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        if (!ctx) {
          fail();
          return;
        }
        gl = new WebGLRenderer({
          canvas,
          context: ctx,
          alpha: true,
          antialias: true,
        });
        const camera = Object.assign(
          new OrthographicCamera(
            -sheet.x,
            sheet.w - sheet.x,
            sheet.y,
            sheet.y - sheet.h,
            1,
            2000,
          ),
          { manual: true },
        );
        camera.position.set(
          Math.sqrt(1 - 0.48 ** 2) * Math.SQRT1_2 * 800,
          0.48 * 800,
          Math.sqrt(1 - 0.48 ** 2) * Math.SQRT1_2 * 800,
        );
        camera.lookAt(0, 0, 0);
        const size = () => {
          const { width, height } = canvas.getBoundingClientRect();
          return { width, height, top: 0, left: 0 };
        };
        const options = {
          gl,
          camera,
          frameloop: "demand" as const,
          flat: true,
          dpr: Math.min(devicePixelRatio, 2),
        };
        r = createRoot(canvas);
        await r.configure({ ...options, size: size() });
        if (dead) return;
        ro = new ResizeObserver(() => {
          if (!dead)
            void r?.configure({ ...options, size: size() }).catch(lost);
        });
        ro.observe(canvas);
        setRoot(r);
      } catch {
        lost();
      }
    });
    return () => {
      dead = true;
      cancelAnimationFrame(id);
      ro?.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      r?.unmount();
      gl?.dispose();
    };
  }, [fail]);
  useEffect(() => {
    if (root && el.current)
      root.render(<Hardware canvas={el.current} {...props} />);
  }, [root, props]);
  return <canvas ref={el} aria-hidden="true" />;
}
