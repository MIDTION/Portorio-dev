import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const alt = "MIDTION — Full-Stack Developer & DevOps Engineer portfolio";
export const contentType = "image/png";

export default function ShareImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#05070b",
        color: "#f8faff",
        padding: "60px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ color: "#78ceff", fontSize: 26 }}>
          Signal Path / Portfolio
        </span>
        <span style={{ fontSize: 108, letterSpacing: -5 }}>MIDTION</span>
        <span style={{ fontSize: 33 }}>Full-Stack Developer</span>
        <span style={{ fontSize: 33 }}>&amp; DevOps Engineer</span>
      </div>
      <svg width="370" height="400" viewBox="0 0 370 400">
        {[180, 110, 40].map((y) => (
          <g key={y}>
            <path
              d={`M10 ${y + 80} L180 ${y} L350 ${y + 80} L180 ${y + 160} Z`}
              fill="#193349"
              stroke="#78ceff"
              strokeWidth="3"
            />
            <path
              d={`M45 ${y + 80} L180 ${y + 16} L315 ${y + 80} L180 ${y + 144} Z`}
              fill="none"
              stroke="#456e89"
            />
          </g>
        ))}
      </svg>
    </div>,
    size,
  );
}
