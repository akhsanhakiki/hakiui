import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { packageManager, resetEdit, setup, stylesheetEdit } from "../cli/setup.mjs";

const app = (files) => {
  const cwd = mkdtempSync(join(tmpdir(), "haki-setup-"));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), content);
  }
  return cwd;
};
const context = (cwd, framework, flags = {}) => {
  const lines = [];
  return { cwd, framework, flags, log: (line) => lines.push(line), lines };
};
const ok = () => ({ status: 0 });

test("the lockfile picks the package manager, also from a folder inside a monorepo", () => {
  const cwd = app({ "pnpm-lock.yaml": "", "apps/web/package.json": "{}" });
  assert.equal(packageManager(join(cwd, "apps/web"), "npm/11"), "pnpm");
  assert.equal(packageManager(app({ ".git/HEAD": "" }), "bun/1.3"), "bun");
  assert.equal(packageManager(app({ ".git/HEAD": "" }), ""), "npm");
});

test("a React app gets one import, after its own styles, and only once", () => {
  const cwd = app({ "package.json": "{}", "src/main.tsx": 'import "./index.css";\n', "src/index.css": "body{}" });
  setup(context(cwd, "react"), ok);
  setup(context(cwd, "react"), ok);
  assert.equal(readFileSync(join(cwd, "src/main.tsx"), "utf8"), 'import "./index.css";\nimport "@hakistudio/hakiui/hakiui.css";\n');
});

test("Tailwind v4 apps import the source styles right after Tailwind", () => {
  const cwd = app({ "app/layout.tsx": "", "app/globals.css": "@import 'tailwindcss' source(\"../src\");\n:root{}" });
  assert.equal(stylesheetEdit(cwd, "react").content, "@import 'tailwindcss' source(\"../src\");\n@import \"@hakistudio/hakiui/styles.css\";\n:root{}");
});

test("an app that turns dark with the system gets the matching dark tokens", () => {
  const dark = "@media (prefers-color-scheme: dark) {\n  :root { --bg: #000; }\n}";
  const vite = app({ "src/main.tsx": 'import "./index.css"\nimport App from "./App"\n', "src/index.css": dark });
  assert.equal(stylesheetEdit(vite, "react").content, 'import "./index.css"\nimport "@hakistudio/hakiui/hakiui.css";\nimport "@hakistudio/hakiui/system.css";\nimport App from "./App"\n');
  const next = app({ "app/globals.css": `@import "tailwindcss";\n${dark}` });
  assert.deepEqual(stylesheetEdit(next, "react").lines, ['@import "@hakistudio/hakiui/styles.css";', '@import "@hakistudio/hakiui/system.css";']);
  const icon = app({ "src/main.tsx": "", "src/a.css": "@media (prefers-color-scheme: dark) { .logo { filter: invert(); } }" });
  assert.equal(stylesheetEdit(icon, "react").lines.length, 1);
});

test("a universal reset moves into the base layer once, and other rules stay", () => {
  const cwd = app({ "package.json": "{}", "app/layout.tsx": 'import "./globals.css";\n', "app/globals.css": "a { color: red; }\n\n* {\n  padding: 0;\n  margin: 0;\n}\n" });
  setup(context(cwd, "react", { "dry-run": true }), ok);
  assert.doesNotMatch(readFileSync(join(cwd, "app/globals.css"), "utf8"), /@layer/);
  setup(context(cwd, "react"), ok);
  assert.equal(readFileSync(join(cwd, "app/globals.css"), "utf8"), "a { color: red; }\n\n@layer base {\n  * {\n    padding: 0;\n    margin: 0;\n  }\n}\n");
  assert.equal(resetEdit(cwd), null);
  assert.equal(resetEdit(app({ "a.css": "* { box-sizing: border-box; }\n.x * { margin: 0; }" })), null);
});

test("directives stay first", () => {
  const cwd = app({ "app/layout.tsx": '// shell\n"use client";\nimport React from "react";\n' });
  assert.match(stylesheetEdit(cwd, "react").content, /^\/\/ shell\n"use client";\nimport "@hakistudio\/hakiui\/hakiui\.css";\nimport React/);
});

test("Svelte layouts get the import inside the instance script", () => {
  const cwd = app({ "src/routes/+layout.svelte": '<script module>\n\tlet a;\n</script>\n<script lang="ts">\n\tlet b;\n</script>\n' });
  assert.match(stylesheetEdit(cwd, "svelte").content, /<script lang="ts">\n\timport "@hakistudio\/hakiui\/hakiui\.css";\n\tlet b;/);
  assert.match(stylesheetEdit(app({ "src/routes/+layout.svelte": "<slot />" }), "svelte").content, /^<script>\n {2}import .+\n<\/script>\n\n<slot \/>$/);
});

test("a dry run writes nothing and a failed install stops before the styles", () => {
  const cwd = app({ "package.json": "{}", "src/main.tsx": "x" });
  setup(context(cwd, "react", { "dry-run": true }), () => assert.fail("must not install"));
  assert.throws(() => setup(context(cwd, "react"), () => ({ status: 1 })), /did not finish/);
  assert.equal(readFileSync(join(cwd, "src/main.tsx"), "utf8"), "x");
});

test("an unknown layout is explained instead of guessed", () => {
  const ctx = context(app({ "package.json": "{}" }), "react");
  setup(ctx, ok);
  assert.match(ctx.lines.join("\n"), /todo.+load the styles once/);
});

test("the package brings no other package along", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.dependencies, undefined);
  for (const file of ["index.js", "index.cjs", "button.js", "input.js", "mcp.mjs"]) {
    const source = readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8");
    for (const [, id] of source.matchAll(/(?:^|[;\n}])\s*(?:import|export)\b[^;"'`]*?from\s*["']([^."'][^"']*)["']/g)) {
      assert.match(id, /^(react(-dom)?(\/.*)?|node:.+|process|crypto|fs|path|url)$/, `${file} imports ${id}`);
    }
  }
});
