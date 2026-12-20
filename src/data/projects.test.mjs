import { test } from "node:test";
import assert from "node:assert/strict";

test("the public index resolves each case study and rejects unknown slugs", async () => {
  const data = await import("./projects.ts").catch(() => null);
  assert.ok(data, "project index must exist");
  assert.ok(data.projects.length >= 2);
  assert.equal(
    new Set(data.projects.map((p) => p.slug)).size,
    data.projects.length,
  );
  for (const project of data.projects) {
    assert.equal(data.findProject(project.slug), project);
    assert.match(project.source, /^https:\/\/github\.com\/MIDTION\//);
    assert.ok(
      project.flow.length >= 3 &&
        project.tradeoff &&
        project.role &&
        project.scope,
    );
  }
  assert.equal(data.findProject("unknown-project"), undefined);
});
