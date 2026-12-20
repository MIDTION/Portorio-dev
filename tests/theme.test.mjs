import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
const source = new URL(
  "../src/components/layout/theme-init.mjs",
  import.meta.url,
);
for (const [saved, system, expected] of [
  ["dark", true, "dark"],
  ["light", false, "light"],
  [null, true, "light"],
  ["invalid", false, "dark"],
]) {
  test(`initial theme: ${saved} / system light=${system}`, async () => {
    const { themeInit } = await import(source);
    const root = { dataset: {} };
    vm.runInNewContext(themeInit, {
      document: { documentElement: root },
      localStorage: { getItem: () => saved },
      matchMedia: () => ({ matches: system }),
    });
    assert.equal(root.dataset.theme, expected);
  });
}
