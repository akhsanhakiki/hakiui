/**
 * hakiui setup: install the package and load its stylesheet, in one step.
 *
 * Finds the package manager and the framework, installs HakiUI, and imports its
 * styles after the app's own, so a starter's variables do not replace HakiUI's.
 * It never changes a file twice, and prints the line to paste when it cannot
 * tell where that line belongs.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, relative, resolve } from "node:path";
import { name, version, SITE } from "./release.mjs";

const PREBUILT = `${name}/hakiui.css`;
const TAILWIND = `${name}/styles.css`;
const SYSTEM = `${name}/system.css`;
const TAILWIND_IMPORT = /^[ \t]*@import\s+(?:url\()?["']tailwindcss["'][^;\n]*;/m;
const SKIP = new Set(["node_modules", "dist", "build", "out", "public", "static", "coverage"]);
const LOCKS = [["pnpm-lock.yaml", "pnpm"], ["yarn.lock", "yarn"], ["bun.lock", "bun"], ["bun.lockb", "bun"], ["package-lock.json", "npm"]];
const ADD = { npm: "install", pnpm: "add", yarn: "add", bun: "add" };

/** The lockfile decides, also when it sits higher up in a monorepo. */
export function packageManager(cwd, agent = process.env.npm_config_user_agent ?? "") {
  for (let dir = resolve(cwd); ; dir = dirname(dir)) {
    for (const [file, manager] of LOCKS) if (existsSync(join(dir, file))) return manager;
    if (existsSync(join(dir, ".git")) || dirname(dir) === dir) break;
  }
  return ["pnpm", "yarn", "bun"].find((manager) => agent.startsWith(manager)) ?? "npm";
}

function cssFiles(dir, depth = 0, found = []) {
  if (depth > 5 || !existsSync(dir)) return found;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || SKIP.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) cssFiles(path, depth + 1, found);
    else if (entry.name.endsWith(".css")) found.push(path);
  }
  return found;
}

const ENTRIES = {
  react: ["app/layout.tsx", "app/layout.jsx", "app/layout.js", "src/app/layout.tsx", "src/app/layout.jsx", "src/app/layout.js", "pages/_app.tsx", "pages/_app.jsx", "pages/_app.js", "src/pages/_app.tsx", "src/pages/_app.jsx", "src/pages/_app.js", "app/root.tsx", "app/root.jsx", "src/main.tsx", "src/main.jsx", "src/index.tsx", "src/index.jsx", "src/main.ts", "src/main.js", "src/index.js"],
  svelte: ["src/routes/+layout.svelte", "src/main.ts", "src/main.js"],
};

/** The page turns dark with the system, so the components have to follow. */
const FOLLOWS_SYSTEM = /@media[^{]*prefers-color-scheme:\s*dark[^{]*\{\s*(?::root|html|body)\b/;
const CSS_IMPORT = /^[ \t]*import\s+(?:[\w*{}\s,]+\s+from\s+)?["'][^"']+\.css["'];?[ \t]*$/gm;
/** `* { margin: 0; padding: 0 }` outside a layer beats every layered component style. */
const RESET = /^\*(?:\s*,\s*\*?::?(?:before|after))*\s*\{[^{}]*\b(?:margin|padding)\s*:\s*0[^{}]*\}/m;

/** Moves a universal reset into Tailwind's base layer: { file, content }, or null when there is none. */
export function resetEdit(cwd) {
  for (const file of cssFiles(cwd)) {
    const content = readFileSync(file, "utf8");
    const rule = content.match(RESET);
    if (rule) return { file, content: content.replace(rule[0], () => `@layer base {\n${rule[0].replace(/^(?=.)/gm, "  ")}\n}`) };
  }
  return null;
}

/** Where the stylesheet goes: { file, content } to write, { file, done } when present, or null when unsure. */
export function stylesheetEdit(cwd, framework) {
  const sheets = cssFiles(cwd).map((file) => ({ file, content: readFileSync(file, "utf8") }));
  const entries = (ENTRIES[framework] ?? []).map((path) => join(cwd, path)).filter(existsSync).map((file) => ({ file, content: readFileSync(file, "utf8") }));
  const present = [...sheets, ...entries].find(({ content }) => content.includes(PREBUILT) || content.includes(TAILWIND));
  if (present) return { file: present.file, done: true };

  // Tailwind v4 reads our source and shares its utilities, so nothing is loaded twice.
  const tailwind = framework === "react" && sheets.find(({ content }) => TAILWIND_IMPORT.test(content));
  const wanted = (main) => (sheets.some(({ content }) => FOLLOWS_SYSTEM.test(content)) ? [main, SYSTEM] : [main]);
  if (tailwind) {
    const lines = wanted(TAILWIND).map((path) => `@import "${path}";`);
    return { file: tailwind.file, lines, content: tailwind.content.replace(TAILWIND_IMPORT, (line) => [line, ...lines].join("\n")) };
  }

  const entry = entries[0];
  if (!entry) return null;
  const lines = wanted(PREBUILT).map((path) => `import "${path}";`);
  const last = [...entry.content.matchAll(CSS_IMPORT)].at(-1);
  if (last) {
    const end = last.index + last[0].length;
    const indent = last[0].match(/^[ \t]*/)[0];
    return { file: entry.file, lines, content: entry.content.slice(0, end) + lines.map((line) => `\n${indent}${line}`).join("") + entry.content.slice(end) };
  }
  if (entry.file.endsWith(".svelte")) {
    const open = entry.content.match(/<script(?![^>]*\bmodule\b)[^>]*>/);
    const indent = open && (entry.content.slice(open.index + open[0].length).match(/^\s*\n([ \t]+)/)?.[1] ?? "  ");
    const block = (space) => lines.map((line) => `\n${space}${line}`).join("");
    return { file: entry.file, lines, content: open ? entry.content.replace(open[0], () => open[0] + block(indent)) : `<script>${block("  ")}\n</script>\n\n${entry.content}` };
  }
  // Directives such as "use client" have to stay first.
  const head = entry.content.match(/^(?:\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*|["']use [a-z]+["'];?[ \t]*\n))*/)[0];
  return { file: entry.file, lines, content: `${head}${lines.join("\n")}\n${entry.content.slice(head.length)}` };
}

const EXAMPLE = {
  react: `import { Button } from "${name}";\n\n<Button>Continue</Button>`,
  svelte: `import { Button } from "${name}/svelte";\n\n<Button>Continue</Button>`,
};

export function setup(ctx, run = spawnSync) {
  const { cwd, framework, flags, log } = ctx;
  if (framework === "html") {
    if (existsSync(join(cwd, "package.json"))) throw new Error("No React or Svelte in package.json. Run this inside your app, or pass --framework react.");
    log(`Plain HTML needs no install. Add these two lines to your page:\n\n  <link rel="stylesheet" href="${SITE}/pkg/${version}/hakiui.css" />\n  <script src="${SITE}/pkg/${version}/hakiui.js" defer></script>`);
    return;
  }
  if (!existsSync(join(cwd, "package.json"))) throw new Error("No package.json here. Run this inside your app.");
  const pkg = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"));
  const manager = packageManager(cwd);
  const command = `${manager} ${ADD[manager]} ${name}`;
  if ({ ...pkg.dependencies, ...pkg.devDependencies }[name]) log(`  ok     ${name} is already installed`);
  else if (flags["dry-run"]) log(`  would run  ${command}`);
  else {
    log(`  run    ${command}`);
    const result = run(manager, [ADD[manager], name], { cwd, stdio: "inherit", shell: process.platform === "win32" });
    if (result.status !== 0) throw new Error(`The install did not finish. Run it yourself, then run setup again:\n  ${command}`);
  }

  const edit = stylesheetEdit(cwd, framework);
  if (!edit) log(`  todo   load the styles once, in the first file of your app:\n         import "${PREBUILT}";`);
  else if (edit.done) log(`  ok     styles are already loaded in ${relative(cwd, edit.file)}`);
  else {
    const dry = flags["dry-run"];
    if (!dry) writeFileSync(edit.file, edit.content);
    for (const line of edit.lines) log(`  ${dry ? "would add " : "added "} ${line}  to ${relative(cwd, edit.file)}`);
    // Read after the write above: the reset can sit in the same file.
    const reset = resetEdit(cwd);
    if (reset) {
      if (!dry) writeFileSync(reset.file, reset.content);
      log(`  ${dry ? "would move " : "moved "} the * reset in ${relative(cwd, reset.file)} into @layer base, so it does not remove component padding`);
    }
  }
  log(`\nReady. Use a component:\n\n${EXAMPLE[framework].replace(/^/gm, "  ")}\n\nAll components: ${SITE}/components`);
}
