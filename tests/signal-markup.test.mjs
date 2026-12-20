import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
const require = createRequire(import.meta.url);
// Render the real client component without a browser: neither canvas creation
// nor access to window is permitted in the server/no-JS path.
for (const ext of [".ts", ".tsx"])
  require.extensions[ext] = (mod, file) =>
    mod._compile(
      ts.transpileModule(readFileSync(file, "utf8"), {
        compilerOptions: {
          jsx: ts.JsxEmit.ReactJSX,
          module: ts.ModuleKind.CommonJS,
          esModuleInterop: true,
          target: ts.ScriptTarget.ES2022,
        },
      }).outputText,
      file,
    );
require.extensions[".css"] = (mod) => {
  mod.exports = {};
};
test("server HTML contains the complete static diagram and both routes without dead controls", () => {
  const SignalPath = require("../src/components/signal/SignalPath.tsx").default;
  const html = renderToStaticMarkup(React.createElement(SignalPath));
  assert.match(html, /<svg\b/);
  assert.match(html, /UI → API → Storage → Response/);
  assert.match(html, /Commit → Build &amp; Test → Preview Deploy → Smoke Test/);
  assert.doesNotMatch(html, /<button\b|<canvas\b/);
});
