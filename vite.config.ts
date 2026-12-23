/// <reference types="vitest/config" />
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { entryHtml, entryPages } from "./scripts/lib/entry-pages.ts";
import type { Manifest, SetData } from "./src/lib/data/schema";

/** Routes without parameters, read from the generated route tree, e.g. "/tools/tier-list". */
async function staticRoutes(): Promise<string[]> {
  const tree = await readFile("src/routeTree.gen.ts", "utf8");
  const fullPaths = tree.slice(tree.indexOf("fullPaths:"), tree.indexOf("fileRoutesByTo:"));
  const routes = [...fullPaths.matchAll(/'(\/[^'$]+)'/g)].map((match) => match[1]!);
  // The route tree's format belongs to the router plugin; if it changes, fail rather than drop every route's page.
  if (routes.length === 0) throw new Error("Found no routes in src/routeTree.gen.ts; update staticRoutes()");
  return routes;
}

/**
 * Gives every champion, trait and item of the live set its own page, with its name and icon in link previews. Only the
 * live set, so the site doesn't grow with each one; other sets' entries still open through 404.html.
 */
async function writeEntryPages() {
  if (!existsSync("dist/data/manifest.json")) {
    console.warn("No game data to make champion, trait and item pages from; run `npm run data` first.");
    return;
  }
  const readJson = async <T>(path: string) => JSON.parse(await readFile(path, "utf8")) as T;
  const { patches } = await readJson<Manifest>("dist/data/manifest.json");
  const data = await readJson<SetData>(`dist/data/latest/set${patches.latest.sets[0]}.json`);
  const shell = await readFile("dist/index.html", "utf8");
  for (const kind of ["champions", "traits", "items"]) await mkdir(`dist/${kind}`, { recursive: true });
  // `X.html` answers `/X` directly, where `X/index.html` would redirect to `/X/` first.
  await Promise.all(entryPages(data).map((page) => writeFile(`dist/${page.path}.html`, entryHtml(shell, page))));
}

/**
 * GitHub Pages has no SPA rewrites. A copy of the app shell at each static route answers those URLs with a 200,
 * which link-preview crawlers need for shared links like `/builder?team=…`; 404.html catches the rest (routes
 * with parameters, but see `writeEntryPages`) so they still resolve client-side.
 */
const spaFallback = (): Plugin => ({
  name: "spa-fallback",
  apply: "build",
  async closeBundle() {
    await copyFile("dist/index.html", "dist/404.html");
    for (const route of await staticRoutes()) {
      await mkdir(`dist${route}`, { recursive: true });
      await copyFile("dist/index.html", `dist${route}/index.html`);
    }
    await writeEntryPages();
  },
});

export default defineConfig({
  base: "/tfteam/",
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), react(), tailwindcss(), spaFallback()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // One chunk per set's comp guides (see `loadComps`), rather than one per guide or all sets in one.
          groups: [
            {
              name: (id) => {
                const set = /src[\\/]content[\\/]comps[\\/]set(\d+)[\\/]/.exec(id)?.[1];
                return set ? `guides-set${set}` : null;
              },
            },
          ],
        },
      },
    },
  },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
  },
});
