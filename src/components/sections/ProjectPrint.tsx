import type { Project } from "../../data/projects";

/** Original schematics, not screenshots of coursework or user data. */
export default function ProjectPrint({
  motif,
  index,
}: {
  motif: Project["motif"];
  index: number;
}) {
  const store = motif === "store";
  return (
    <div className={`pf-print pf-print-${motif}`} aria-hidden="true">
      <span className="pf-plate">FIG. {String(index).padStart(2, "0")}</span>
      <svg
        viewBox="0 0 400 145"
        fill="none"
        focusable="false"
        preserveAspectRatio="xMidYMid meet"
      >
        <g stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          {store ? (
            <>
              <path
                opacity=".45"
                strokeDasharray="3 5"
                d="M20 110h365M20 55h365"
              />
              {[0, 1, 2].map((n) => (
                <g
                  key={n}
                  transform={`translate(${92 + n * 59} ${27 + n * 9})`}
                >
                  <path className="pf-slab" d="m0 30 67-28 47 21-67 30z" />
                  <path d="m0 30 47 23 67-30v8l-67 31L0 38z" />
                  <path opacity=".55" d="m18 30 43-18m-32 23 24-10" />
                </g>
              ))}
            </>
          ) : (
            <>
              <path
                strokeDasharray="3 5"
                opacity=".5"
                d="M18 115h364M18 29h364"
              />
              {[
                { x: 60, y: 25, w: 126, h: 86 },
                { x: 198, y: 41, w: 76, h: 70 },
                { x: 286, y: 54, w: 39, h: 57 },
              ].map(({ x, y, w, h }) => (
                <g key={x} transform={`translate(${x} ${y})`}>
                  <rect className="pf-slab" width={w} height={h} rx="3" />
                  <path d={`M0 13h${w}`} />
                  {[0, 1, 2, 3].map((n) => (
                    <path
                      key={n}
                      opacity={n === 0 ? 1 : 0.55}
                      d={`M${w * 0.18} ${24 + n * 8}h${w * (n === 3 ? 0.34 : 0.62)}`}
                    />
                  ))}
                </g>
              ))}
            </>
          )}
        </g>
      </svg>
      <span className="pf-legend">
        {store ? "Selection / inventory" : "Viewport / measure"}
      </span>
    </div>
  );
}
