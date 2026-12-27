/**
 * Builds dist/ before the package is packed (`npm pack`) and before a git install.
 *
 * A packed tarball already contains dist/. This script is `prepack`, so it does
 * not run when someone installs that tarball. If it does run without the build
 * tools, skip instead of failing the install.
 */
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const distFile = (name) => fileURLToPath(new URL(`../dist/${name}`, import.meta.url));
const distReady = ["index.js", "styles.css", "hakiui.css", "tokens.js", "theme.css"].every((name) =>
  existsSync(distFile(name)),
);
const canBuild = existsSync(fileURLToPath(new URL("../node_modules/tsup/package.json", import.meta.url)));

if (distReady && !canBuild) process.exit(0);

if (!canBuild) {
  console.error(
    "@hakistudio/hakiui: dist/ is incomplete and the build tools are not installed.",
  );
  process.exit(1);
}

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const result = spawnSync(npm, ["run", "build"], { cwd: root, stdio: "inherit" });
process.exit(result.status ?? 1);
