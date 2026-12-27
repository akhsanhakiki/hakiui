#!/usr/bin/env node
/**
 * Copy-source registry. One JSON file per component with every file needed to
 * own the component in an app (React + Svelte), its internal and npm
 * dependencies, and the CSS variables it reads. The hakiui CLI, the MCP server
 * and the docs "Copy source" buttons all read these files.
 *
 *   registry/index.json
 *   registry/components/<name>.json
 *   registry/styles/{theme.css,components.css,presets.css,themes.css,hakiui.css,hakiui.js,copy.css}
 *
 * `--check` fails when the committed registry differs from a fresh build.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, normalize, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const out = join(root, "registry");
const check = process.argv.includes("--check");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const pascal = (s) => s.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());

const written = new Map();
const emit = (file, content) => written.set(file, content);

const resolveLocal = (fromFile, spec) => {
  const base = normalize(join(dirname(fromFile), spec));
  for (const ext of ["", ".ts", ".tsx", ".svelte", "/index.ts"]) {
    if (existsSync(base + ext) && !base.endsWith("/") && readdirSafe(base + ext)) return base + ext;
  }
  return null;
};
const readdirSafe = (p) => {
  try {
    readdirSync(p);
    return false;
  } catch {
    return true;
  }
};

/** Walk relative imports; collect files, npm packages and sibling ui components. */
function collect(entry, uiDir) {
  const files = new Set();
  const npm = new Set();
  const internal = new Set();
  const stack = [entry];
  while (stack.length) {
    const file = stack.pop();
    if (files.has(file)) continue;
    files.add(file);
    const code = readFileSync(file, "utf8");
    for (const m of code.matchAll(/(?:import|export)[^"']*?from\s*["']([^"']+)["']|import\s*["']([^"']+)["']/g)) {
      const spec = m[1] ?? m[2];
      if (spec.startsWith(".")) {
        const target = resolveLocal(file, spec);
        if (!target) continue;
        if (uiDir && dirname(target) === uiDir && target !== entry) {
          internal.add(relative(uiDir, target).replace(/\.(tsx|svelte)$/, ""));
        }
        stack.push(target);
      } else if (!/^(react|svelte)(\/|$)/.test(spec)) {
        npm.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
      }
    }
  }
  return { files: [...files], npm: [...npm], internal: [...internal] };
}

const tokensIn = (text) => [...new Set(text.match(/--(?:hakiui|ui)-[\w-]+|--(?:bg|bg-soft|surface|border|input|text|text-muted|hover|chart-\d)\b/g) ?? [])].sort();

const manifest = readdirSync(join(root, "docs/components"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(root, "docs/components", f), "utf8")));

const standaloneJs = readFileSync(join(root, "dist/hakiui.js"), "utf8");
const uiDir = join(src, "components/ui");
const index = [];

for (const c of manifest) {
  const reactEntry = join(uiDir, `${c.name}.tsx`);
  const svelteEntry = join(src, "svelte", `${pascal(c.name)}.svelte`);
  const react = existsSync(reactEntry) ? collect(reactEntry, uiDir) : { files: [], npm: [], internal: [] };
  const svelte = existsSync(svelteEntry) ? collect(svelteEntry, null) : { files: [], npm: [], internal: [] };
  const read = (f) => ({ path: relative(src, f), content: readFileSync(f, "utf8") });
  const reactFiles = react.files.filter((f) => !(dirname(f) === uiDir && f !== reactEntry)).map(read);
  const svelteFiles = svelte.files.map(read);
  const all = [...reactFiles, ...svelteFiles].map((f) => f.content).join("\n");
  const hook = `data-haki-${c.name === "date-picker" ? "datepicker" : c.name === "line-chart" || c.name === "bar-chart" ? c.name : c.name}`;
  const entry = {
    name: c.name,
    title: c.title,
    description: c.description,
    package: pkg.name,
    version: pkg.version,
    internalDeps: react.internal.sort(),
    npmDeps: react.npm.sort(),
    tokens: tokensIn(all),
    recipes: c.recipes ?? [],
    files: {
      react: reactFiles,
      svelte: svelteFiles,
      html: {
        assets: ["styles/hakiui.css", "styles/hakiui.js"],
        needsScript: standaloneJs.includes(hook),
      },
    },
    styles: "Import registry/styles/copy.css after Tailwind (React/Svelte), or link styles/hakiui.css (+ hakiui.js) in plain HTML.",
  };
  emit(`components/${c.name}.json`, JSON.stringify(entry, null, 2) + "\n");
  index.push({ name: c.name, title: c.title, category: c.category, description: c.description, internalDeps: entry.internalDeps, npmDeps: entry.npmDeps });
}

const providerFiles = collect(join(src, "components/theme-provider.tsx"), null);
emit(
  "init.json",
  JSON.stringify(
    {
      description: "Files `hakiui init` writes: the theme provider and the shared styles.",
      files: { react: providerFiles.files.map((f) => ({ path: relative(src, f), content: readFileSync(f, "utf8") })) },
      npmDeps: providerFiles.npm.sort(),
    },
    null,
    2,
  ) + "\n",
);

emit("index.json", JSON.stringify({ package: pkg.name, version: pkg.version, components: index.sort((a, b) => a.name.localeCompare(b.name)) }, null, 2) + "\n");

const t = await import(pathToFileURL(join(root, "dist/tokens.js")).href);
const th = await import(pathToFileURL(join(root, "dist/themes.js")).href);
emit(
  "tokens.json",
  JSON.stringify(
    {
      brand: { "--ui-primary": t.defaultThemeTokens.primaryColor, "--ui-on-primary": t.resolveThemeVariables(t.defaultThemeTokens)["--ui-on-primary"], "--ui-font": t.defaultThemeTokens.fontFamily, "--ui-radius": `${t.defaultThemeTokens.borderRadius}px` },
      color: { light: t.lightNeutrals, dark: t.darkNeutrals },
      status: { light: t.defaultStatusColors, dark: t.darkStatusColors },
      chart: { light: t.LIGHT_CHART_COLORS, dark: t.DARK_CHART_COLORS },
      motion: { durationsMs: t.motionDurations, easings: t.motionEasings, distance: t.motionDistance, shape: t.motionShape },
      styles: Object.fromEntries(th.uiStyles.map((s) => [s.id, {
        name: s.name, status: s.status, description: s.description, needsBackdrop: s.needsBackdrop, source: s.source,
        light: th.uiStyleVariables(s, "light"), dark: th.uiStyleVariables(s, "dark"),
      }])),
      palettes: Object.fromEntries(th.palettes.map((p) => [p.id, { name: p.name, family: p.family, mode: p.mode, source: p.source, roles: p.roles }])),
      accents: Object.fromEntries(th.accents.map((a) => [a.id, { name: a.name, light: a.light, dark: a.dark }])),
    },
    null,
    2,
  ) + "\n",
);
emit("styles/theme.css", readFileSync(join(root, "dist/theme.css"), "utf8"));
emit("styles/components.css", readFileSync(join(src, "components.css"), "utf8"));
emit("styles/presets.css", readFileSync(join(src, "presets.css"), "utf8"));
emit("styles/themes.css", readFileSync(join(root, "dist/themes.css"), "utf8"));
emit("styles/hakiui.js", standaloneJs);
emit("styles/hakiui.css", readFileSync(join(root, "dist/hakiui.css"), "utf8"));
emit("styles/copy.css", `/* HakiUI styles for copied components. Import after Tailwind:\n *   @import "tailwindcss";\n *   @import "./hakiui/styles/copy.css";\n */\n@import "./theme.css";\n@import "./components.css";\n@import "./presets.css";\n/* Optional: palettes, accents and styles as data-haki-* attribute blocks. */\n/* @import "./themes.css"; */\n`);

let stale = [];
for (const [file, content] of written) {
  const target = join(out, file);
  const current = existsSync(target) ? readFileSync(target, "utf8") : null;
  if (current === content) continue;
  if (check) stale.push(file);
  else {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}
if (check) {
  if (stale.length) {
    console.error(`registry is stale (${stale.length} file(s)): ${stale.slice(0, 8).join(", ")}${stale.length > 8 ? "…" : ""}\nRun: npm run build && npm run registry`);
    process.exit(1);
  }
  console.log(`registry: up to date (${manifest.length} components)`);
} else {
  console.log(`registry: ${manifest.length} components -> registry/`);
}
