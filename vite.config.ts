import { existsSync, readdirSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  define: {
    __PROJECT_IMAGES__: JSON.stringify(existsSync("public/projects") ? readdirSync("public/projects", { recursive: true, encoding: "utf8" })
      .filter(file => file.endsWith(".webp"))
      .map(file => "/projects/" + file.replaceAll("\\", "/")) : []),
  },
  plugins: [react()],
  css: { postcss: { plugins: [] } },
  server: { host: "127.0.0.1" },
  preview: { host: "127.0.0.1" },
});
