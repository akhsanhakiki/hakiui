#!/usr/bin/env node
/**
 * hakiui: copy HakiUI components, agent rules and MCP config into an app.
 *
 *   npx hakiui <command>
 *
 * Reads the design-system registry shipped with this package. Never overwrites
 * a file unless --force is passed.
 */
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CLI, CLI_ARGS, SITE } from "./release.mjs";
import { setup } from "./setup.mjs";

const here = dirname(fileURLToPath(import.meta.url));

function findDesignSystem(start) {
  const candidates = [
    resolve(start, ".."),
    resolve(start, "..", "design-system"),
  ];
  for (const dir of candidates) {
    if (existsSync(join(dir, "registry", "index.json"))) return dir;
  }
  throw new Error("hakiui: could not find the design-system registry in this install.");
}

const ds = findDesignSystem(here);
const registry = join(ds, "registry");
export { CLI };
const FRAMEWORKS = ["react", "svelte", "html"];
const DEFAULT_DIR = { react: "src/hakiui", svelte: "src/lib/hakiui", html: "hakiui" };

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const reg = (p) => {
  const file = join(registry, p);
  return existsSync(file) ? readJson(file) : null;
};

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const [k, v] = a.slice(2).split("=");
      if (v !== undefined) flags[k] = v;
      else if (argv[i + 1] && !argv[i + 1].startsWith("--") && ["framework", "dir", "out", "page", "cwd", "style", "palette", "accent"].includes(k)) flags[k] = argv[++i];
      else flags[k] = true;
    } else positional.push(a);
  }
  return { positional, flags };
}

function createContext(flags, log = console.log) {
  const cwd = resolve(flags.cwd ?? process.cwd());
  const configPath = join(cwd, "hakiui.json");
  const config = existsSync(configPath) ? readJson(configPath) : null;
  const detect = () => {
    const pkgPath = join(cwd, "package.json");
    if (!existsSync(pkgPath)) return "html";
    const pkg = readJson(pkgPath);
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    if (deps.svelte || deps["@sveltejs/kit"]) return "svelte";
    if (deps.react) return "react";
    return "html";
  };
  const framework = flags.framework ?? config?.framework ?? detect();
  if (!FRAMEWORKS.includes(framework)) throw new Error(`Unknown framework "${framework}". Use react, svelte or html.`);
  const dir = flags.dir ?? config?.dir ?? DEFAULT_DIR[framework];
  const written = [];
  const skipped = [];
  const write = (rel, content) => {
    const target = join(cwd, rel);
    if (existsSync(target) && !flags.force) {
      if (readFileSync(target, "utf8") !== content) skipped.push(rel);
      return;
    }
    if (flags["dry-run"]) {
      written.push(rel);
      return;
    }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
    written.push(rel);
  };
  const report = () => {
    for (const f of written) log(`  ${flags["dry-run"] ? "would write" : "wrote"} ${f}`);
    for (const f of skipped) log(`  skipped ${f} (exists and differs; pass --force to overwrite)`);
  };
  return { cwd, config, configPath, framework, dir, write, report, written, skipped, log, flags };
}

const stylesFor = (ctx) => {
  const s = (f) => readFileSync(join(registry, "styles", f), "utf8");
  const themed = Boolean(themeOf(ctx).style || themeOf(ctx).palette || themeOf(ctx).accent);
  if (ctx.framework === "html") {
    return {
      [`${ctx.dir}/hakiui.css`]: s("hakiui.css"),
      [`${ctx.dir}/hakiui.js`]: s("hakiui.js"),
      ...(themed && { [`${ctx.dir}/themes.css`]: s("themes.css") }),
    };
  }
  return {
    [`${ctx.dir}/styles/copy.css`]: s("copy.css"),
    [`${ctx.dir}/styles/theme.css`]: s("theme.css"),
    [`${ctx.dir}/styles/components.css`]: s("components.css"),
    [`${ctx.dir}/styles/presets.css`]: s("presets.css"),
    ...(themed && { [`${ctx.dir}/styles/themes.css`]: s("themes.css") }),
  };
};

// ------------------------------------------------------------------ themes

const themeData = () => reg("tokens.json");

/** Theme choice from flags, falling back to hakiui.json. Validates ids. */
function themeOf(ctx) {
  const data = themeData();
  const saved = ctx.config?.theme ?? {};
  const pick = (key, table) => {
    const value = ctx.flags[key] ?? saved[key];
    if (value === undefined || value === true) return undefined;
    if (!data?.[table]?.[value]) throw new Error(`Unknown ${key} "${value}". Run: ${CLI} theme list`);
    return value;
  };
  return { style: pick("style", "styles"), palette: pick("palette", "palettes"), accent: pick("accent", "accents") };
}

/** Ready-to-paste code that applies a theme in the current framework. */
export function themeSnippet(framework, theme, dir = DEFAULT_DIR[framework]) {
  const data = themeData();
  const entries = Object.entries(theme).filter(([, v]) => v);
  const mode = theme.palette ? data.palettes[theme.palette].mode : undefined;
  if (framework === "react") {
    const fields = entries.map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ");
    return `import { HakiProvider, defaultTheme } from "./${dir.replace(/^src\//, "")}/components/theme-provider";\n\n<HakiProvider persist initialTheme={{ ...defaultTheme${fields ? `, ${fields}` : ""} }}>\n  <App />\n</HakiProvider>`;
  }
  if (framework === "svelte") {
    const props = entries.map(([k, v]) => `${k}="${v}"`).join(" ");
    return `<HakiProvider${props ? ` ${props}` : ""}${mode ? ` mode="${mode}"` : ""}>\n  <slot />\n</HakiProvider>`;
  }
  const attrs = entries.map(([k, v]) => `data-haki-${k}="${v}"`).join(" ");
  return `<html${mode === "dark" ? ' class="dark"' : ""}${attrs ? ` ${attrs}` : ""}>\n  <link rel="stylesheet" href="./${dir}/hakiui.css" />\n  <link rel="stylesheet" href="./${dir}/themes.css" />`;
}

export function theme(ctx, sub = "list") {
  const data = themeData();
  if (sub === "list") {
    if (ctx.flags.json) {
      ctx.log(JSON.stringify({ styles: data.styles, palettes: data.palettes, accents: data.accents }, null, 2));
      return;
    }
    ctx.log("UI styles (data-haki-style / theme.style):");
    for (const [id, s] of Object.entries(data.styles)) ctx.log(`  ${id.padEnd(10)} ${s.status === "stable" ? "" : "(experimental) "}${s.description}`);
    ctx.log("\nAccents (data-haki-accent / theme.accent), on HakiUI neutrals:");
    ctx.log(`  ${Object.keys(data.accents).join(", ")}`);
    ctx.log("\nPalettes (data-haki-palette / theme.palette), light and dark:");
    const families = {};
    for (const [id, p] of Object.entries(data.palettes)) (families[p.family] ??= []).push(`${id} (${p.mode})`);
    for (const [family, ids] of Object.entries(families)) ctx.log(`  ${family.padEnd(11)} ${ids.join(", ")}`);
    ctx.log(`\nApply: ${CLI} theme set --style glass --palette nord   (agent docs: ai/styles/<style>/SKILL.md)`);
    return;
  }
  if (sub !== "set") throw new Error(`Usage: ${CLI} theme list | theme set [--style <id>] [--palette <id>] [--accent <id>]`);
  const chosen = themeOf(ctx);
  const config = ctx.config ?? { $schema: "https://github.com/akhsanhakiki/hakiui", framework: ctx.framework, dir: ctx.dir };
  const next = { ...config, theme: Object.fromEntries(Object.entries(chosen).filter(([, v]) => v)) };
  if (!ctx.flags["dry-run"]) writeFileSync(ctx.configPath, JSON.stringify(next, null, 2) + "\n");
  const themesCss = ctx.framework === "html" ? `${ctx.dir}/themes.css` : `${ctx.dir}/styles/themes.css`;
  ctx.write(themesCss, readFileSync(join(registry, "styles", "themes.css"), "utf8"));
  if (ctx.framework !== "html") ctx.write(`${ctx.dir}/styles/presets.css`, readFileSync(join(registry, "styles", "presets.css"), "utf8"));
  ctx.report();
  ctx.log(`  saved theme to hakiui.json\n\nApply it (${ctx.framework}):\n\n${themeSnippet(ctx.framework, chosen, ctx.dir)}`);
}

export function init(ctx) {
  const { framework, dir } = ctx;
  if (!existsSync(ctx.configPath) || ctx.flags.force) {
    const chosen = Object.fromEntries(Object.entries(themeOf(ctx)).filter(([, v]) => v));
    ctx.write("hakiui.json", JSON.stringify({ $schema: "https://github.com/akhsanhakiki/hakiui", framework, dir, ...(Object.keys(chosen).length && { theme: chosen }) }, null, 2) + "\n");
  }
  for (const [path, content] of Object.entries(stylesFor(ctx))) ctx.write(path, content);
  let npmDeps = [];
  if (framework === "react") {
    const initReg = reg("init.json");
    for (const f of initReg.files.react) ctx.write(`${dir}/${f.path}`, f.content);
    npmDeps = initReg.npmDeps;
  }
  ctx.report();
  ctx.log("");
  if (framework === "html") {
    ctx.log(`Next: add to every page\n  <link rel="stylesheet" href="./${dir}/hakiui.css" />\n  <script src="./${dir}/hakiui.js" defer></script>`);
  } else {
    const cssFrom = framework === "svelte" ? "src/app.css" : "your global CSS";
    ctx.log(`Next: in ${cssFrom} (path shown relative to src/)\n  @import "tailwindcss";\n  @import "./${relative("src", `${dir}/styles/copy.css`)}";`);
    if (npmDeps.length) ctx.log(`Install: npm install ${npmDeps.join(" ")}`);
  }
  const chosen = themeOf(ctx);
  if (chosen.style || chosen.palette || chosen.accent) ctx.log(`\nTheme:\n${themeSnippet(framework, chosen, dir)}`);
  ctx.log(`Then: ${CLI} add button`);
}

export function list(ctx) {
  const index = reg("index.json");
  if (ctx.flags.json) {
    ctx.log(JSON.stringify({ components: index.components }, null, 2));
    return;
  }
  ctx.log(`Components (${index.components.length}), ${index.package}@${index.version}:`);
  const byCat = {};
  for (const c of index.components) (byCat[c.category] ??= []).push(c.name);
  for (const [cat, names] of Object.entries(byCat)) ctx.log(`  ${cat.padEnd(13)} ${names.join(", ")}`);
  ctx.log(`\nTemplates: ${SITE}/templates`);
}

export function add(ctx, names) {
  if (!names.length) throw new Error(`Usage: hakiui add <component...>   (see: hakiui list)`);
  const missing = [];
  const done = new Set();
  const npm = new Set();
  const queue = names.map((name) => name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase());
  while (queue.length) {
    const name = queue.shift();
    if (done.has(name)) continue;
    const r = /^[a-z0-9-]+$/.test(name) && reg(`components/${name}.json`);
    if (!r) {
      missing.push(name);
      continue;
    }
    done.add(name);
    if (ctx.framework === "html") continue;
    for (const f of r.files[ctx.framework]) ctx.write(`${ctx.dir}/${f.path}`, f.content);
    if (ctx.framework === "react") {
      r.npmDeps.forEach((d) => npm.add(d));
      queue.push(...r.internalDeps);
    }
  }
  if (missing.length) throw new Error(`Unknown component(s): ${missing.join(", ")}. Run: hakiui list`);
  if (ctx.framework === "html") {
    for (const [path, content] of Object.entries(stylesFor(ctx))) ctx.write(path, content);
  }
  const stylesMissing = ctx.framework !== "html" && !existsSync(join(ctx.cwd, ctx.dir, "styles/copy.css"));
  ctx.report();
  ctx.log("");
  ctx.log(`Added ${[...done].join(", ")} (${ctx.framework}).`);
  if (ctx.framework === "react" && npm.size) ctx.log(`Install: npm install ${[...npm].join(" ")}`);
  if (ctx.framework === "react") ctx.log(`Import: import { ${[...done].map((n) => n.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase()))[0]} } from "./${ctx.dir.replace(/^src\//, "")}/components/ui/${[...done][0]}";`);
  if (ctx.framework === "svelte") ctx.log(`Import: import ${names[0].replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())} from "$lib/${ctx.dir.replace(/^src\/lib\//, "")}/svelte/${names[0].replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())}.svelte";`);
  if (ctx.framework === "html") ctx.log(`Markup: copy the HTML tab at ${SITE}/components/${[...done][0]}, or ask your agent to call the MCP tool get_component_source (framework "html").`);
  if (stylesMissing) ctx.log(`Styles not found in ${ctx.dir}/styles. Run: ${CLI} init`);
}

const RULE_TARGETS = {
  cursor: { path: ".cursor/rules/hakiui.mdc", source: "hakiui.mdc", mode: "write" },
  claude: { path: ".claude/skills/hakiui/SKILL.md", source: "SKILL.md", mode: "write" },
  codex: { path: "AGENTS.md", source: "AGENTS.snippet.md", mode: "append" },
  agents: { path: "AGENTS.md", source: "AGENTS.snippet.md", mode: "append" },
};

export function rules(ctx, target = "agents") {
  const t = RULE_TARGETS[target];
  if (!t) throw new Error(`Unknown target "${target}". Use: ${Object.keys(RULE_TARGETS).join(", ")}`);
  const content = readFileSync(join(ds, "ai", t.source), "utf8");
  const dest = join(ctx.cwd, t.path);
  if (t.mode === "append" && existsSync(dest)) {
    const current = readFileSync(dest, "utf8");
    if (current.includes("## UI: HakiUI")) {
      ctx.log(`  ${t.path} already has the HakiUI section`);
      return;
    }
    if (!ctx.flags["dry-run"]) writeFileSync(dest, current.replace(/\s*$/, "\n\n") + content);
    ctx.log(`  appended HakiUI section to ${t.path}`);
    return;
  }
  ctx.write(t.path, content);
  if (ctx.flags.styles) installStyleRules(ctx, target);
  ctx.report();
}

/** Per-style agent skills (ai/styles/<id>/SKILL.md) for Claude, or one themes rule for Cursor. */
function installStyleRules(ctx, target) {
  const styles = join(ds, "ai", "styles");
  if (target === "claude") {
    for (const id of Object.keys(themeData().styles)) {
      const file = join(styles, id, "SKILL.md");
      if (existsSync(file)) ctx.write(`.claude/skills/hakiui-${id}/SKILL.md`, readFileSync(file, "utf8"));
    }
    ctx.write(".claude/skills/hakiui-themes/SKILL.md", readFileSync(join(ds, "ai", "THEMES.md"), "utf8"));
  } else if (target === "cursor") {
    ctx.write(".cursor/rules/hakiui-themes.mdc", `---\ndescription: HakiUI palettes, accents and UI styles (glass, liquid, clay, brutal, noir)\nalwaysApply: false\n---\n\n${readFileSync(join(ds, "ai", "THEMES.md"), "utf8").replace(/^---[\s\S]*?---\n+/, "")}`);
  } else {
    ctx.log(`  style skills: read node_modules/@hakistudio/hakiui/ai/THEMES.md and ai/styles/<style>/SKILL.md`);
  }
}

const MCP_CLIENTS = {
  cursor: { file: ".cursor/mcp.json", key: "mcpServers" },
  vscode: { file: ".vscode/mcp.json", key: "servers" },
  claude: { file: ".mcp.json", key: "mcpServers" },
};
export const mcpServerEntry = () => ({ command: "npx", args: [...CLI_ARGS, "mcp", "serve"] });

export async function mcp(ctx, client) {
  if (client === "serve") {
    // The published package carries one bundled file; a checkout without a build runs the source.
    await import(existsSync(join(ds, "dist/mcp.mjs")) ? "../dist/mcp.mjs" : "../mcp/server.mjs");
    return;
  }
  if (client === "codex") {
    ctx.log(`Add to ~/.codex/config.toml:\n\n[mcp_servers.hakiui]\ncommand = "npx"\nargs = ${JSON.stringify(mcpServerEntry().args)}`);
    return;
  }
  const c = MCP_CLIENTS[client];
  if (!c) {
    ctx.log(`MCP server entry (stdio):\n${JSON.stringify({ hakiui: mcpServerEntry() }, null, 2)}\n\nWrite it for a client: hakiui mcp cursor | vscode | claude, or print TOML: hakiui mcp codex`);
    return;
  }
  const dest = join(ctx.cwd, c.file);
  const current = existsSync(dest) ? readJson(dest) : {};
  current[c.key] = { ...(current[c.key] ?? {}), hakiui: client === "vscode" ? { type: "stdio", ...mcpServerEntry() } : mcpServerEntry() };
  if (!ctx.flags["dry-run"]) {
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, JSON.stringify(current, null, 2) + "\n");
  }
  ctx.log(`  ${existsSync(dest) ? "updated" : "wrote"} ${c.file} (server "hakiui")`);
}

const HELP = `hakiui: use HakiUI in an app

Usage: ${CLI} <command>

  setup                        install the package and load its styles
  init                         copy mode: write hakiui.json, styles (and the React theme provider)
  list [--json]                component names
  add <component...>           copy component source (+ internal deps) into hakiui.dir
  rules [cursor|claude|codex|agents] [--styles]
                               install agent rules / skill for HakiUI;
                               --styles adds the per-style theme skills
  theme list [--json]          UI styles, accents and palettes
  theme set --style <id> [--palette <id>] [--accent <id>]
                               save a theme to hakiui.json, copy themes.css,
                               print the code that applies it
  mcp [cursor|vscode|claude|codex]
                               register the HakiUI MCP server (no arg: print config)

Flags: --framework react|svelte|html  --dir <path>  --force  --dry-run  --cwd <path>
       init also takes --style, --palette and --accent`;

export async function run(argv, log = console.log) {
  const { positional, flags } = parseArgs(argv);
  const [cmd, ...rest] = positional;
  if (!cmd || cmd === "help" || flags.help) {
    log(HELP);
    return 0;
  }
  const ctx = createContext(flags, log);
  switch (cmd) {
    case "setup":
      setup(ctx);
      break;
    case "init":
      init(ctx);
      break;
    case "list":
      list(ctx);
      break;
    case "add":
      if (rest[0] === "template") throw new Error(`Templates are .zip downloads now: ${SITE}/templates`);
      add(ctx, rest);
      break;
    case "rules":
      rules(ctx, rest[0]);
      break;
    case "mcp":
      await mcp(ctx, rest[0]);
      break;
    case "theme":
      theme(ctx, rest[0]);
      break;
    default:
      throw new Error(`Unknown command "${cmd}".\n\n${HELP}`);
  }
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  run(process.argv.slice(2)).catch((err) => {
    console.error(`hakiui: ${err.message}`);
    process.exit(1);
  });
}
