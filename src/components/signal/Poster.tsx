import { assembly, project, signalPoint, type Point } from "./assembly";
import { paths, type Mode } from "./model";

const outline = (points: Point[], closed = false) =>
  "M" +
  points
    .map((p) =>
      project(p)
        .map((n) => Math.round(n * 10) / 10)
        .join(" "),
    )
    .join("L") +
  (closed ? "Z" : "");
// Group adjacent engraving strokes without changing the painter's order.
const strokes: { tone: string; wire: boolean; d: string }[] = [];
for (const piece of assembly) {
  const wire = piece.kind === "wire",
    d = outline(piece.points, !wire),
    last = strokes.at(-1);
  if (last && last.tone === piece.tone && last.wire === wire) last.d += d;
  else strokes.push({ tone: piece.tone, wire, d });
}
export function Poster() {
  return (
    <svg viewBox="0 0 600 382" aria-hidden="true">
      {strokes.map(({ tone, wire, d }, i) => (
        <path
          key={i}
          d={d}
          fill={wire ? "none" : `var(--sg-${tone})`}
          stroke={wire ? `var(--sg-${tone})` : "none"}
          strokeWidth={tone === "edge" ? 0.95 : 0.8}
        />
      ))}
    </svg>
  );
}
export function Draft({ mode, stage }: { mode: Mode; stage: number }) {
  const taps = paths[mode].map((_, i) => project(signalPoint(mode, i / 3)));
  return (
    <svg viewBox="0 0 600 382" aria-hidden="true" fill="none">
      <path
        d={"M" + taps.map((p) => p.join(" ")).join("L")}
        stroke="var(--sg-hot)"
        strokeWidth="1.2"
        strokeDasharray="2 4"
      />
      {taps.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`} stroke="var(--sg-edge)">
          <circle r="3" fill="var(--sg-socket)" />
          {i < 3 && <path d="m-2.5 13 2.5 3 2.5-3" />}
        </g>
      ))}
      {paths[mode].map((label, i) => {
        const right = i % 2 === 0,
          y = 85 + i * 62,
          sign = right ? 1 : -1,
          x = right ? 445 : 150;
        return (
          <g key={i} stroke="var(--sg-trace)" strokeWidth=".9">
            <path
              d={`M${x - sign * 25} ${y + 11}l${sign * 18} -12h${sign * 21}`}
            />
            <circle
              cx={x - sign * 25}
              cy={y + 11}
              r="2"
              fill="var(--sg-hot)"
              stroke="none"
            />
            <text
              x={x + sign * 19}
              y={y + 2}
              stroke="none"
              fill={stage === i ? "var(--ink)" : "var(--muted)"}
              textAnchor={right ? "start" : "end"}
              fontFamily="monospace"
              fontSize="12"
            >
              {label}
            </text>
          </g>
        );
      })}
      <g transform="translate(35 330)" stroke="var(--sg-trace)">
        <path d="M0 12V-8M0 12l16 8M0 12l-13 8" />
        <circle cy="12" r="2" fill="var(--sg-hot)" />
      </g>
    </svg>
  );
}
