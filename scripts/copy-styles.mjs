import { copyFile, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// styles.css @imports ./theme.css and ./components.css, so every piece has to
// land in dist for the Tailwind path to resolve them from node_modules.
// (theme.css is emitted by generate-theme-css.mjs, which runs before this.)
const files = ["styles.css", "components.css", "presets.css", "icons.css"];

for (const file of files) {
  const outputPath = resolve(root, "dist", file);
  await mkdir(dirname(outputPath), { recursive: true });
  await copyFile(resolve(root, "src", file), outputPath);
}

// Embed the shared component logic in the standalone classic script.
const runtimePath = resolve(root, "dist/standalone-runtime.js");
const [script, runtime] = await Promise.all([
  readFile(resolve(root, "src/hakiui.js"), "utf8"),
  readFile(runtimePath, "utf8"),
]);
await writeFile(resolve(root, "dist/hakiui.js"), script.replace("/* @haki-standalone-runtime */", () => runtime));
await unlink(runtimePath);
