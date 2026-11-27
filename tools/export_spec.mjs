#!/usr/bin/env node
/**
 * Export the deck's TypeScript slide specs to tools/deck-spec.json.
 *
 * The web player, the background rasteriser and the PPTX builder all read the
 * same spec, so layout geometry can never drift between deliverables.
 */
import { build } from "/workspace/app/frontend/node_modules/.pnpm/esbuild@0.21.5/node_modules/esbuild/lib/main.js";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const project = "/workspace/app/frontend";
const outDir = "/workspace/.tmp_export";
const outFile = path.join(outDir, "deck.cjs");

await mkdir(outDir, { recursive: true });

await build({
  entryPoints: [path.join(project, "src/deck/index.ts")],
  bundle: true,
  format: "cjs",
  platform: "node",
  target: "node20",
  outfile: outFile,
  logLevel: "warning",
});

const require = createRequire(import.meta.url);
delete require.cache[outFile];
const { allSlides } = require(outFile);

const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
const slides = [...allSlides].sort((a, b) => a.num - b.num);

if (slides.length !== order.length) {
  throw new Error(`expected ${order.length} slides, found ${slides.length}`);
}

const spec = slides.map((s) => ({
  id: s.id,
  num: s.num,
  tag: s.tag,
  tagColor: s.tagColor,
  transition: s.transition ?? "fade",
  els: s.els,
  notes: s.notes,
}));

await writeFile("/workspace/tools/deck-spec.json", JSON.stringify(spec, null, 1), "utf8");

const counts = spec.map((s) => `${s.id}:${s.els.filter((e) => e.k === "txt").length}`);
console.log(`slides=${spec.length}`);
console.log(`text blocks per slide -> ${counts.join(" ")}`);