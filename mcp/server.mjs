#!/usr/bin/env node
/**
 * HakiUI MCP server (stdio). Reads the generated manifest from the design-system
 * package so answers always match the shipped API.
 *
 *   HAKIUI_ROOT   path to the design-system package (defaults to this package)
 *
 * Tools: list_components, get_component, get_component_source, get_tokens, get_theme,
 *        search_patterns, validate_usage. stdout is the MCP transport;
 * logging goes to stderr.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { validateUsage } from "./lint.mjs";
import { CLI, SITE, version } from "../cli/release.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.env.HAKIUI_ROOT ?? join(here, ".."));
const json = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const text = (t) => ({ content: [{ type: "text", text: typeof t === "string" ? t : JSON.stringify(t, null, 2) }] });
const fail = (message) => ({ isError: true, content: [{ type: "text", text: message }] });

const manifest = json("docs/manifest.json");
const components = manifest.components.map((c) => json(`docs/components/${c.name}.json`));
const fullText = existsSync(join(root, "llms-full.txt")) ? readFileSync(join(root, "llms-full.txt"), "utf8") : "";
const notes = (name) => {
  const p = join(root, `docs/notes/${name}.md`);
  return existsSync(p) ? readFileSync(p, "utf8").trim() : "";
};

const find = (name) => {
  const n = name.toLowerCase().replace(/[\s_]/g, "-");
  return components.find((c) => c.name === n || c.title.toLowerCase() === name.toLowerCase() || c.exports.some((e) => e.name.toLowerCase() === name.toLowerCase()));
};

const server = new McpServer({ name: "haki-mcp", version });

server.registerTool(
  "list_components",
  {
    title: "List HakiUI components",
    description: "List every component in the HakiUI with category and one-line description. Optionally filter by category (Actions, Inputs, Navigation, Overlays, Feedback, Data display, Charts, AI, Disclosure).",
    inputSchema: { category: z.string().optional() },
  },
  async ({ category }) => {
    const list = components
      .filter((c) => !category || c.category.toLowerCase() === category.toLowerCase())
      .map((c) => ({ name: c.name, title: c.title, category: c.category, exports: c.exports.map((e) => e.name), description: c.description }));
    return text({ package: manifest.package, version: manifest.version, count: list.length, components: list });
  },
);

const RECIPES = {
  "haki-pop": "Pop from the trigger side: scale --haki-scale-enter + blur --haki-blur-enter on enter, faster ease-in exit. data-state=open|closed, data-side.",
  "haki-pop-t": "Transition form of haki-pop for always-mounted nodes (toggle data-state).",
  "haki-panel": "Modal panel: scale + blur + small rise on --haki-duration-slow.",
  "haki-scrim": "Backdrop fade.",
  "haki-slide-panel": "Drawer panel slides from its edge; fades only under reduced motion.",
  "haki-rise": "Rise in by --haki-motion-distance (data-from=top flips); used for toasts, alerts, list items.",
  "haki-collapse": "Height disclosure via grid rows; data-state=open.",
  "haki-collapse-x": "Width disclosure via grid columns; data-state=open.",
  "haki-swap": "Cross-swap children in place; children carry data-active=true|false.",
  "haki-draw": "SVG path draws on (pathLength=1, data-state=on).",
  "haki-stroke-in": "Chart line draws left to right on mount.",
  "haki-stagger": "Children enter in sequence by --haki-duration-stagger.",
  "haki-press": "Press feedback to --haki-press-scale.",
  "haki-lift-group": "Hovered child lifts with --haki-ease-bounce, neighbours follow.",
  "haki-indicator": "Sliding active marker positioned by --haki-ind-x / --haki-ind-w.",
  "haki-page-next": "Content slides in from the right (next).",
  "haki-page-prev": "Content slides in from the left (previous).",
  "haki-num-in": "Number rolls in on change (key the element by value).",
  "haki-grow-y": "Bar grows from its baseline, staggered by --i.",
  "haki-fade": "Plain fade on mount.",
  "haki-dot": "Radio dot scales in with --haki-ease-bounce.",
  "haki-thumb": "Switch thumb slides with spring and stretches while pressed.",
  "haki-tip": "Tooltip: 4px slide from data-side + scale; data-state=open|closed.",
  "haki-keycap": "Key depresses on :active.",
  "haki-cell": "OTP cell settles in when data-filled=true.",
  "haki-indeterminate": "Indeterminate progress sweep; stops under motion none.",
  "haki-spin": "Tokenized spinner rotation; stops under motion none.",
  "haki-caret": "Streaming caret blink; off under reduced and none.",
  color: "Color-only transitions on --haki-duration-fast/base; no movement.",
};

server.registerTool(
  "get_component",
  {
    title: "Get a component",
    description: "Full spec for one component: imports (React/Svelte), props with types and defaults, when to use/avoid, accessibility, motion, related components, and gotchas/examples. Call this before using a component.",
    inputSchema: { name: z.string().describe('Component name, e.g. "button", "Button", "date-picker", "DatePicker"') },
  },
  async ({ name }) => {
    const c = find(name);
    if (!c) return fail(`No component "${name}". Use list_components. Closest: ${components.filter((x) => x.name.includes(name.toLowerCase().slice(0, 3))).map((x) => x.name).join(", ") || "none"}`);
    return text({ ...c, motionRecipes: Object.fromEntries((c.recipes ?? []).map((r) => [r, RECIPES[r] ?? ""])), gotchasAndExamples: notes(c.name) });
  },
);

server.registerTool(
  "get_tokens",
  {
    title: "Get design tokens",
    description: "Design tokens as CSS variables with light/dark values: colors, status, chart palette, motion durations/easings, radius, font. Filter by group.",
    inputSchema: { group: z.enum(["all", "color", "status", "chart", "motion", "brand"]).default("all") },
  },
  async ({ group }) => {
    if (!existsSync(join(root, "registry/tokens.json"))) return fail("registry/tokens.json not found; run `npm run registry` in design-system.");
    const t = json("registry/tokens.json");
    const out = {
      brand: t.brand,
      color: t.color,
      status: t.status,
      chart: { ...t.chart, note: "Assign series in order --chart-1..8; never reorder." },
      motion: { ...t.motion, shape: { "--haki-scale-enter": t.motion.shape?.scale, "--haki-blur-enter": t.motion.shape?.blur, "--haki-press-scale": "0.98" }, modes: ["full", "reduced", "none"], recipes: RECIPES, note: "Durations are scaled by --haki-motion-speed. Animate through recipe classes; never hard-code ms or use transition-all." },
    };
    return text(group === "all" ? out : { [group]: out[group] });
  },
);

server.registerTool(
  "get_theme",
  {
    title: "Get a theme (UI style, palette or accent)",
    description: "Without arguments: list UI styles (default, glass, liquid, clay, brutal, noir, plus experimental), accents and palette families. With style: the style's skill (how to apply, tune and compose it, a11y rules) and its --haki-style-* variables in light and dark. With palette or accent: its colour roles. Use before building UI in glassmorphism, liquid glass, claymorphism, neo-brutalism or noir.",
    inputSchema: {
      style: z.string().optional().describe('UI style id, e.g. "glass", "clay", "brutal"'),
      palette: z.string().optional().describe('Palette id, e.g. "nord", "catppuccin-mocha"'),
      accent: z.string().optional().describe('Accent id, e.g. "blue"'),
    },
  },
  async ({ style, palette, accent }) => {
    if (!existsSync(join(root, "registry/tokens.json"))) return fail("registry/tokens.json not found; run `npm run registry` in design-system.");
    const t = json("registry/tokens.json");
    if (!style && !palette && !accent) {
      return text({
        styles: Object.fromEntries(Object.entries(t.styles).map(([id, s]) => [id, { name: s.name, status: s.status, description: s.description, needsBackdrop: s.needsBackdrop }])),
        accents: Object.keys(t.accents),
        palettes: Object.entries(t.palettes).map(([id, p]) => `${id} (${p.family}, ${p.mode})`),
        apply: { react: "<HakiProvider initialTheme={{ ...defaultTheme, style, palette | accent }}>", svelte: "<HakiProvider style palette accent>", html: '<html data-haki-style data-haki-palette data-haki-accent> + themes.css' },
        docs: "ai/THEMES.md",
      });
    }
    const out = {};
    if (style) {
      const s = t.styles[style];
      if (!s) return fail(`Unknown style "${style}". Styles: ${Object.keys(t.styles).join(", ")}`);
      const skill = join(root, `ai/styles/${style}/SKILL.md`);
      out.style = { id: style, ...s, skill: existsSync(skill) ? readFileSync(skill, "utf8") : undefined };
    }
    if (palette) {
      const p = t.palettes[palette];
      if (!p) return fail(`Unknown palette "${palette}". Palettes: ${Object.keys(t.palettes).join(", ")}`);
      out.palette = { id: palette, ...p, counterpart: Object.entries(t.palettes).find(([, q]) => q.family === p.family && q.mode !== p.mode)?.[0] };
    }
    if (accent) {
      const a = t.accents[accent];
      if (!a) return fail(`Unknown accent "${accent}". Accents: ${Object.keys(t.accents).join(", ")}`);
      out.accent = { id: accent, ...a };
    }
    return text(out);
  },
);

const registryJson = (p) => (existsSync(join(root, "registry", p)) ? json(`registry/${p}`) : null);

server.registerTool(
  "get_component_source",
  {
    title: "Get component source",
    description: "Copy-paste source for one component (React and/or Svelte) with every internal file it needs (lib helpers, sibling components), npm dependencies, CSS variables it reads, and the CLI command that writes the same files. Use when the app should own the code instead of importing the package.",
    inputSchema: {
      name: z.string().describe('Component name, e.g. "button" or "DatePicker"'),
      framework: z.enum(["react", "svelte", "html"]).default("react"),
    },
  },
  async ({ name, framework }) => {
    const c = find(name);
    if (!c) return fail(`No component "${name}". Use list_components.`);
    const seen = new Set();
    const files = new Map();
    let npmDeps = new Set();
    const visit = (n) => {
      if (seen.has(n)) return;
      seen.add(n);
      const r = registryJson(`components/${n}.json`);
      if (!r) return;
      r.npmDeps.forEach((d) => npmDeps.add(d));
      if (framework !== "html") for (const f of r.files[framework]) files.set(f.path, f.content);
      if (framework === "react") r.internalDeps.forEach(visit);
    };
    visit(c.name);
    if (!seen.size || (framework !== "html" && !files.size)) return fail("registry not found; run `npm run registry` in design-system.");
    const r = registryJson(`components/${c.name}.json`);
    return text({
      name: c.name,
      framework,
      command: `${CLI} add ${c.name} --framework ${framework}`,
      install: framework === "react" && npmDeps.size ? `npm install ${[...npmDeps].join(" ")}` : null,
      styles: framework === "html" ? `Use the assets from ${SITE}/install#html and the markup at ${SITE}/components/${c.name}.` : "Import the copied styles/copy.css after Tailwind (written by `hakiui init`).",
      needsScript: framework === "html" ? r.files.html.needsScript : undefined,
      tokens: r.tokens,
      recipes: r.recipes,
      files: [...files].map(([path, content]) => ({ path, content })),
    });
  },
);

server.registerTool(
  "search_patterns",
  {
    title: "Search patterns and guidance",
    description: "Keyword search across components and the agent reference (rules, patterns, gotchas). Returns the best matching snippets.",
    inputSchema: { query: z.string(), limit: z.number().int().min(1).max(20).default(6) },
  },
  async ({ query, limit }) => {
    const words = query.toLowerCase().split(/\W+/).filter((w) => w.length > 1);
    const score = (s) => words.reduce((n, w) => n + (s.toLowerCase().includes(w) ? 1 : 0), 0);
    const hits = [];
    for (const c of components) hits.push({ type: "component", id: c.name, score: score(`${c.title} ${c.description} ${c.use} ${c.avoid}`) * 3, snippet: `${c.title}: ${c.description} Use: ${c.use}` });
    for (const sec of fullText.split(/\n(?=#{2,4} )/)) {
      const s = score(sec);
      if (s) hits.push({ type: "reference", id: sec.split("\n")[0].replace(/^#+\s*/, ""), score: s, snippet: sec.slice(0, 600) });
    }
    return text(hits.filter((h) => h.score > 0).sort((a, b) => b.score - a.score).slice(0, limit));
  },
);

server.registerTool(
  "validate_usage",
  {
    title: "Validate HakiUI usage",
    description: "Lint a code snippet for HakiUI mistakes: unknown/invented props, bad radius or Button variants, raw hex colors, Tailwind palette colors, dark: classes, hard-coded durations, raw button/input. Returns issues with line numbers.",
    inputSchema: { code: z.string() },
  },
  async ({ code }) => text(validateUsage(code, components)),
);

await server.connect(new StdioServerTransport());
console.error(`[haki-mcp] ready: ${components.length} components (root ${root})`);
