import test from "node:test";
import assert from "node:assert/strict";
import { projectPath } from "../scripts/smoke.mjs";

test("smoke follows a case linked by the home page", () => {
  assert.equal(
    projectPath('<a href="/projects/my-case">Open</a>'),
    "/projects/my-case",
  );
});
test("smoke does not follow a foreign or missing project link", () => {
  assert.throws(() =>
    projectPath('<a href="https://example.org/projects/my-case">Open</a>'),
  );
});
