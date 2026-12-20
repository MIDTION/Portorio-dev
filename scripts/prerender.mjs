import { createServer } from "vite";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { readFile, writeFile } from "node:fs/promises";

const server = await createServer({
  cacheDir: "node_modules/.vite-prerender",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  appType: "custom",
});
try {
  const { default: App } = await server.ssrLoadModule("/src/portfolio/App.tsx");
  const html = await readFile("dist/index.html", "utf8");
  const markup = renderToString(createElement(App));
  if (!html.includes('<div id="root"></div>')) throw Error("Missing Vite root");
  await writeFile("dist/index.html", html.replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>'));
} finally {
  await server.close();
}
