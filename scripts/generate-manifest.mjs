#!/usr/bin/env node
/**
 * Builds the component manifest consumed by the docs site, llms.txt, the
 * agent rules and the MCP server.
 *
 *   docs/meta.json              hand-written: description, when to use, a11y, motion
 *   (TypeScript source)  --->   generated props via react-docgen-typescript
 *   (Svelte source)      --->   generated svelte props, diffed against React
 *
 * Writes docs/components/<name>.json and docs/manifest.json.
 * Fails if a component has no entry in meta.json.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const docgen = require("react-docgen-typescript");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const uiDir = join(root, "src/components/ui");
const outDir = join(root, "docs/components");
const meta = JSON.parse(readFileSync(join(root, "docs/meta.json"), "utf8"));
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const parser = docgen.withCustomConfig(join(root, "tsconfig.json"), {
  shouldRemoveUndefinedFromOptional: true,
  propFilter: (p) => !p.parent || !/node_modules/.test(p.parent.fileName),
});

const pascal = (n) => n.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
const clean = (s) => (s ?? "").replace(/^"|"$/g, "");
const names = readdirSync(uiDir).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4)).sort();

mkdirSync(outDir, { recursive: true });
let failed = false;
const index = [];

for (const name of names) {
  const m = meta[name];
  if (!m) {
    console.error(`FAIL  ${name}: no entry in docs/meta.json`);
    failed = true;
    continue;
  }
  const parsed = parser.parse(join(uiDir, `${name}.tsx`));
  const exportsList = parsed.map((c) => ({
    name: c.displayName,
    props: Object.values(c.props)
      .map((p) => ({
        name: p.name,
        type: p.type?.raw ?? p.type?.name ?? "unknown",
        required: p.required,
        default: p.defaultValue ? clean(String(p.defaultValue.value)) : null,
        description: p.description || "",
      }))
      .sort((a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name)),
  }));

  const svelteFile = join(root, "src/svelte", `${pascal(name)}.svelte`);
  const sveltePropNames = existsSync(svelteFile)
    ? [...readFileSync(svelteFile, "utf8").matchAll(/export let (\w+)/g)].map((x) => x[1])
    : [];
  const reactProps = new Set(exportsList.flatMap((e) => e.props.map((p) => p.name)));
  const svelteOnly = sveltePropNames.filter((p) => !reactProps.has(p) && p !== "className");

  const entry = {
    name,
    title: m.title ?? exportsList[0]?.name ?? pascal(name),
    category: m.category,
    description: m.description,
    use: m.use,
    avoid: m.avoid,
    a11y: m.a11y,
    motion: m.motion,
    recipes: m.recipes ?? [],
    related: m.related ?? [],
    import: {
      react: `import { ${exportsList.map((e) => e.name).join(", ")} } from "${pkg.name}";`,
      subpath: `${pkg.name}/${name}`,
      svelte: `import { ${pascal(name)} } from "${pkg.name}/svelte";`,
    },
    exports: exportsList,
    svelte: { file: `src/svelte/${pascal(name)}.svelte`, props: sveltePropNames, notInReact: svelteOnly },
  };
  writeFileSync(join(outDir, `${name}.json`), JSON.stringify(entry, null, 2) + "\n");
  index.push({ name, title: entry.title, category: entry.category, description: entry.description, exports: exportsList.map((e) => e.name) });
}

for (const key of Object.keys(meta)) {
  if (!names.includes(key)) {
    console.error(`FAIL  meta.json has "${key}" but no component file exists`);
    failed = true;
  }
}
if (failed) process.exit(1);

writeFileSync(
  join(root, "docs/manifest.json"),
  JSON.stringify({ package: pkg.name, version: pkg.version, components: index }, null, 2) + "\n",
);
console.log(`manifest: ${index.length} components -> docs/components/*.json`);
