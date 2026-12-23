// Renders <App/> into dist/index.html so crawlers that skip JavaScript
// (GPTBot, ClaudeBot, PerplexityBot...) receive the full page content.
import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const EMPTY_ROOT = '<div id="root"></div>';
const file = new URL("../dist/index.html", import.meta.url);

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
try {
  const { default: App } = await vite.ssrLoadModule("/src/App.jsx");
  const html = await readFile(file, "utf8");
  if (!html.includes(EMPTY_ROOT)) throw new Error("dist/index.html has no empty #root to fill");
  const app = renderToString(createElement(App));
  await writeFile(file, html.replace(EMPTY_ROOT, () => `<div id="root">${app}</div>`));
  console.log(`prerendered dist/index.html (${app.length} chars)`);
} finally {
  await vite.close();
}
