export type Mode = "application" | "delivery";
export type State = { mode: Mode; playing: boolean };
export const paths = {
  application: ["UI", "API", "Storage", "Response"],
  delivery: ["Commit", "Build & Test", "Preview Deploy", "Smoke Test"],
} as const;
export const duration = 4.5;
export function frame(seconds: number) {
  const progress = Math.min(1, Math.max(0, seconds / duration));
  return { stage: Math.floor(progress * 3), progress, done: progress >= 1 };
}
export const initial: State = { mode: "application", playing: false };
export function control(state: State, command: Mode | "play" | "stop"): State {
  if (command === "application" || command === "delivery")
    return { mode: command, playing: false };
  return { mode: state.mode, playing: command === "play" };
}
