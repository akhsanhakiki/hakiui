#!/usr/bin/env node
/**
 * Motion lint. Every animated surface must go through the --haki-* motion
 * tokens and the recipe layer in src/components.css so that motionSpeed and
 * data-haki-motion="reduced|none" reach it. Fails on:
 *   - `transition-all` (animates layout properties, hard to reason about)
 *   - hard-coded durations (Tailwind duration-NNN, animate-spin/pulse/…,
 *     literal ms/s values in transition or animation declarations)
 *   - @keyframes outside src/components.css
 *   - looping (infinite) animations with no data-haki-motion="none" guard
 *   - a theme without the reduced/none/prefers-reduced-motion token blocks
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const src = join(root, "src");
const errors = [];
const fail = (file, line, msg) => errors.push(`${relative(root, file)}:${line}  ${msg}`);

const list = (dir, ext) =>
  readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => join(dir, f));

const sourceFiles = [
  ...list(join(src, "components/ui"), ".tsx"),
  ...list(join(src, "svelte"), ".svelte"),
  join(src, "hakiui.js"),
];

const TIME = /(?<![\w.-])(?!0+m?s\b)\d*\.?\d+m?s\b/;
const stripTokenFallbacks = (text) => text.replace(/var\(--haki-[\w-]+,\s*[^()]*?\)/g, "var()");

for (const file of sourceFiles) {
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    const n = i + 1;
    if (/\btransition-all\b|transition:\s*all\b/.test(line)) fail(file, n, "transition-all: list the animated properties");
    if (/\bduration-\d+\b|\bdelay-\d+\b/.test(line)) fail(file, n, "hard-coded Tailwind duration; use duration-(--haki-duration-*)");
    if (/\banimate-(spin|pulse|ping|bounce)\b/.test(line)) fail(file, n, "Tailwind animate-* has a fixed duration; use .haki-spin / .haki-caret");
    if (/@keyframes/.test(line)) fail(file, n, "@keyframes belong in the recipe layer (src/components.css)");
    const clean = stripTokenFallbacks(line);
    const decl = clean.match(/(transition|animation)(-duration|-delay)?\s*:\s*([^;"'`]*)/i);
    if (decl && TIME.test(decl[3])) fail(file, n, `literal time in ${decl[1]}: use --haki-duration-* tokens`);
  });
}

const cssFile = join(src, "components.css");
const css = readFileSync(cssFile, "utf8");
const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
cssNoComments.split("\n").forEach((line, i) => {
  const n = i + 1;
  if (/transition:\s*all\b|transition-property:\s*all\b/.test(line)) fail(cssFile, n, "transition: all");
  const clean = stripTokenFallbacks(line).replace(/@keyframes[^{]*\{.*$/, "");
  const decls = clean.matchAll(/(?:^|[;{\s])(transition|animation)(?:-duration|-delay)?\s*:\s*([^;}]*)/g);
  for (const m of decls) if (TIME.test(m[2])) fail(cssFile, n, `literal time in ${m[1]}: use --haki-duration-* tokens`);
});

const rules = [...cssNoComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
const guarded = new Set();
for (const [, sel, body] of rules) {
  if (!/animation(-name)?\s*:\s*none/.test(body) || !/data-haki-motion="none"/.test(sel)) continue;
  for (const cls of sel.matchAll(/\.(haki-[\w-]+)/g)) guarded.add(cls[1]);
}
for (const [, sel, body] of rules) {
  if (!/infinite/.test(body) || /@keyframes/.test(sel)) continue;
  const classes = [...sel.matchAll(/\.(haki-[\w-]+)/g)].map((m) => m[1]);
  const last = classes[classes.length - 1];
  if (last && !guarded.has(last)) {
    const line = css.slice(0, css.indexOf(sel.trim())).split("\n").length;
    fail(cssFile, line, `infinite animation on .${last} has no [data-haki-motion="none"] guard`);
  }
}

const theme = join(root, "dist/theme.css");
const themeSrc = existsSync(theme) ? readFileSync(theme, "utf8") : readFileSync(join(root, "scripts/generate-theme-css.mjs"), "utf8");
for (const needle of ['data-haki-motion="reduced"', 'data-haki-motion="none"', "prefers-reduced-motion"]) {
  if (!themeSrc.includes(needle)) fail(theme, 1, `motion tokens missing a ${needle} block`);
}

if (errors.length) {
  console.error(`check-motion: ${errors.length} problem(s)\n` + errors.map((e) => "  " + e).join("\n"));
  process.exit(1);
}
console.log(`check-motion: ok (${sourceFiles.length} sources + components.css)`);
