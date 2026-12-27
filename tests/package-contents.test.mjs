import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

const published = (relativePath) =>
  pkg.files.some((entry) => relativePath === entry || relativePath.startsWith(entry.endsWith("/") ? entry : `${entry}/`));

test("published package includes every module the Svelte entry imports", () => {
  const svelteDir = join(root, "src/svelte");
  const files = ["HakiProvider.svelte"];
  for (const file of files) {
    const source = readFileSync(join(svelteDir, file), "utf8");
    for (const match of source.matchAll(/from "(\.[^"]+)"/g)) {
      const spec = match[1];
      const base = join("src/svelte", spec);
      const candidate = [`${base}.ts`, `${base}.js`, `${base}.svelte`, base].find((path) =>
        existsSync(join(root, path)),
      );
      assert.ok(candidate, `${file} imports ${spec}, but that file does not exist`);
      assert.ok(published(candidate), `${candidate} is imported by ${file} but omitted from package.json "files"`);
    }
  }
});

test("client entries are marked for Next.js and token entries stay server-safe", () => {
  const index = readFileSync(join(root, "dist/index.js"), "utf8");
  const button = readFileSync(join(root, "dist/button.js"), "utf8");
  const tokens = readFileSync(join(root, "dist/tokens.js"), "utf8");
  assert.match(index, /^"use client";/);
  assert.match(button, /^"use client";/);
  assert.doesNotMatch(tokens, /^"use client";/);
});
