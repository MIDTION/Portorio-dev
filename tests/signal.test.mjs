import test from "node:test";
import assert from "node:assert/strict";

test("switching perspectives stops playback and leaves the selected path idle", async () => {
  const { initial, control } =
    await import("../src/components/signal/model.ts");
  const playing = control(initial, "play");
  assert.equal(playing.playing, true);
  assert.deepEqual(control(playing, "delivery"), {
    mode: "delivery",
    playing: false,
  });
  assert.deepEqual(control(playing, "stop"), initial);
});

test("both perspectives share four physical plates and place the signal on the selected side", async () => {
  const { assembly, signalPoint, project } =
    await import("../src/components/signal/assembly.ts");
  assert.equal(assembly.filter((piece) => piece.kind === "lid").length, 4);
  for (const mode of ["application", "delivery"]) {
    const start = signalPoint(mode, 0),
      end = signalPoint(mode, 1);
    assert.ok(project(start)[1] < project(end)[1]);
    assert.notDeepEqual(start, end);
  }
  assert.notDeepEqual(
    signalPoint("application", 0.5),
    signalPoint("delivery", 0.5),
  );
});

test("a signal visits four labeled stations in order and cannot wrap after completion", async () => {
  const { frame, paths, duration } =
    await import("../src/components/signal/model.ts");
  for (const [mode, expected] of Object.entries({
    application: ["UI", "API", "Storage", "Response"],
    delivery: ["Commit", "Build & Test", "Preview Deploy", "Smoke Test"],
  })) {
    assert.deepEqual(paths[mode], expected);
    for (let i = 0; i < 4; i++)
      assert.equal(frame((duration * i) / 3).stage, i);
    assert.deepEqual(frame(duration * 2), {
      stage: 3,
      progress: 1,
      done: true,
    });
  }
});
