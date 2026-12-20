// Orthographic assembly coordinates: millimetres, Y up. The poster and GPU
// renderer consume the same drawing so the first frame never changes layout.
export type Point = [number, number, number];
export type Tone =
  "cap" | "side" | "front" | "glass" | "edge" | "trace" | "socket" | "hot";
export type Piece = {
  kind: "lid" | "face" | "wire";
  tone: Tone;
  points: Point[];
};
export const sheet = { w: 600, h: 382, x: 298, y: 280 };
export function project([x, h, z]: Point): [number, number] {
  return [
    sheet.x + (x - z) * Math.SQRT1_2,
    sheet.y + (x + z) * Math.SQRT1_2 * 0.48 - h * Math.sqrt(1 - 0.48 ** 2),
  ];
}
export const heights = [214, 145, 76, 7];
export function signalPoint(
  mode: "application" | "delivery",
  progress: number,
): Point {
  const t = Math.min(1, Math.max(0, progress)) * 3;
  return [mode === "application" ? 81 : -80, heights[0] - 69 * t + 1, 80];
}
function build() {
  const out: Piece[] = [];
  function line(tone: Tone, points: Point[]) {
    out.push({ kind: "wire", tone, points });
  }
  function plate(
    x: number,
    z: number,
    w: number,
    d: number,
    y: number,
    th: number,
    tone: Tone,
    lid = false,
    bevel = 6,
  ) {
    const a = w / 2,
      b = d / 2,
      c = Math.min(a / 2, b / 2, bevel);
    const ring: Point[] = [
      [-a + c, -b],
      [a - c, -b],
      [a, -b + c],
      [a, b - c],
      [a - c, b],
      [-a + c, b],
      [-a, b - c],
      [-a, -b + c],
    ].map(([u, v]) => [u + x, y, v + z]);
    for (const i of [1, 2, 3, 4, 5]) {
      const p = ring[i],
        q = ring[(i + 1) % 8];
      out.push({
        kind: "face",
        tone: i <= 3 ? "side" : "front",
        points: [p, q, [q[0], y - th, q[2]], [p[0], y - th, p[2]]],
      });
      line("trace", [
        [p[0], y - th, p[2]],
        [q[0], y - th, q[2]],
      ]);
    }
    out.push({ kind: lid ? "lid" : "face", tone, points: ring });
    line("edge", [...ring, ring[0]]);
  }
  for (let layer = 3; layer >= 0; layer--) {
    const y = heights[layer],
      size = layer === 3 ? 209 : layer === 2 ? 196 : layer === 1 ? 202 : 196;
    if (layer < 3)
      for (const x of [-76, 76])
        for (const z of [-76, 76])
          plate(x, z, 5, 5, y - 6, 55, "socket", false, 1);
    plate(0, 0, size - 8, size - 8, y - 5, 7, "socket");
    plate(0, 0, size, size, y, 5, layer === 0 ? "glass" : "cap", true);
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        const u = x * (size / 2 - 12),
          v = z * (size / 2 - 12);
        plate(u, v, 5, 5, y + 0.8, 0.8, "trace", false, 1);
      }
    // Etched fan-out traces follow 45 degree bends, like a routed PCB.
    for (const sign of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const u = -25 + i * 8,
          e = 43 + i * 1.7;
        line(i === 2 ? "edge" : "trace", [
          [u, y + 0.5, sign * 30],
          [u, y + 0.5, sign * e],
          [u + 12, y + 0.5, sign * (e + 12)],
          [u + 12, y + 0.5, sign * (78 + (i % 3) * 3)],
        ]);
        line("trace", [
          [sign * 30, y + 0.5, u],
          [sign * 50, y + 0.5, u],
          [sign * 62, y + 0.5, u - 12],
          [sign * 82, y + 0.5, u - 12],
        ]);
      }
    // Sidewall castellations keep the exploded layers legible at phone size.
    for (let i = 0; i < 15; i++)
      line(i % 4 === 0 ? "hot" : "trace", [
        [size / 2, y - 2, -66 + i * 9],
        [size / 2, y - 4, -66 + i * 9],
      ]);
    plate(0, 0, 68, 68, y + 2, 2, "socket");
    if (layer === 0) {
      for (let j = 0; j < 10; j++)
        for (const s of [-1, 1]) {
          const u = -23 + j * 5;
          line("hot", [
            [u, y + 3, 26 * s],
            [u, y + 3, 34 * s],
          ]);
          line("hot", [
            [26 * s, y + 3, u],
            [34 * s, y + 3, u],
          ]);
        }
      plate(0, 0, 52, 52, y + 8, 6, "cap");
      // A pair of chevrons engraved on the processor lid.
      for (const shift of [-8, 4])
        line("hot", [
          [-8 + shift, y + 8.2, -10],
          [3 + shift, y + 8.2, 0],
          [-8 + shift, y + 8.2, 10],
        ]);
    } else
      for (let i = 0; i < 5; i++)
        plate(-22 + i * 11, 0, 5, 49, y + 5, 3, "cap", false, 1);
  }
  return out;
}
export const assembly = build();
