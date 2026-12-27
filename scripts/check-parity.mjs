#!/usr/bin/env node
/**
 * React / Svelte / HTML parity check.
 * A component is every file in src/components/ui. It must exist as
 * - React:  src/components/ui/<name>.tsx
 * - Svelte: src/svelte/<PascalName>.svelte
 * - HTML:   a `.haki-<name>` class in src/components.css (or JS in src/hakiui.js)
 *
 * KNOWN_GAPS lists accepted gaps per layer. The check fails on any gap that is
 * not listed, and also on listed gaps that were fixed (so the list only shrinks).
 */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ui = join(root, "src/components/ui");
const css = readFileSync(join(root, "src/components.css"), "utf8");
const js = readFileSync(join(root, "src/hakiui.js"), "utf8");

const KNOWN_GAPS = {
  html: [],
  svelte: [],
};

/** HTML class stems that differ from the file name. */
const HTML_ALIASES = {
  button: "btn",
  "otp-input": "otp",
  "thinking-steps": "thinking",
  "bar-chart": "chart",
  "line-chart": "chart",
  "pie-chart": "radial-chart",
  "donut-chart": "radial-chart",
  "date-picker": "datepicker",
};

const pascal = (n) => n.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
const names = readdirSync(ui)
  .filter((f) => f.endsWith(".tsx"))
  .map((f) => f.replace(/\.tsx$/, ""))
  .sort();

const has = {
  svelte: (n) => existsSync(join(root, "src/svelte", `${pascal(n)}.svelte`)),
  html: (n) => {
    const stem = HTML_ALIASES[n] ?? n;
    return new RegExp(`\\.haki-${stem}\\b`).test(css) || js.includes(`haki-${stem}`);
  },
};

let failed = false;
const rows = [];
for (const n of names) {
  const row = { name: n, react: true, svelte: has.svelte(n), html: has.html(n) };
  rows.push(row);
  for (const layer of ["svelte", "html"]) {
    const known = KNOWN_GAPS[layer].includes(n);
    if (!row[layer] && !known) {
      console.error(`FAIL  ${n}: missing ${layer} implementation`);
      failed = true;
    }
    if (row[layer] && known) {
      console.error(`FAIL  ${n}: ${layer} now exists, remove it from KNOWN_GAPS`);
      failed = true;
    }
  }
}

const mark = (b) => (b ? "yes" : "NO ");
console.log("component".padEnd(20), "react svelte html");
for (const r of rows) {
  console.log(r.name.padEnd(20), mark(r.react), "  ", mark(r.svelte), "  ", mark(r.html));
}
const open = rows.filter((r) => !r.svelte || !r.html).length;
console.log(`\n${rows.length} components, ${open} with known gaps`);
process.exit(failed ? 1 : 0);
