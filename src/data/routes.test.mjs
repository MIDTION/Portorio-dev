import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (path) => {
  try {
    return readFileSync(new URL(path, import.meta.url), "utf8");
  } catch {
    return "";
  }
};
test("home exposes all five deep-link destinations and a route into the work", () => {
  const home =
    read("../app/page.tsx") + read("../components/sections/FieldNotes.tsx");
  for (const id of ["home", "projects", "skills", "about", "contact"])
    assert.ok(home.includes(`id="${id}"`), `missing #${id}`);
  assert.match(home, /View Projects/);
  assert.match(home, /\/projects\/\$\{/);
});
test("case routes look up the slug, reject unknown work, and link back to projects", () => {
  const page = read("../app/projects/[slug]/page.tsx");
  assert.match(page, /findProject\(slug\)/);
  assert.match(page, /notFound\(\)/);
  assert.match(page, /href="\/#projects"/);
  assert.match(read("../app/not-found.tsx"), /href="\/#projects"/);
});
