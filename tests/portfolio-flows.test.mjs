import test from "node:test";
import assert from "node:assert/strict";
import { flows } from "../src/portfolio/flows.ts";
test("request returns through API to the browser", () =>
  assert.deepEqual(
    flows.full.route.map((i) => flows.full.nodes[i]),
    ["Browser", "API", "PostgreSQL", "API", "Browser"],
  ));
test("health check follows deployment", () =>
  assert.deepEqual(
    flows.ops.route.map((i) => flows.ops.nodes[i]),
    ["Git Push", "CI Test", "Docker Build", "Deploy", "Health Check"],
  ));
