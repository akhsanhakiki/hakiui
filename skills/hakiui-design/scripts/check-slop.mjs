#!/usr/bin/env node
// Finds default, unchosen design in HTML, CSS and component files, judged against the HakiUI style in use.
// Run it, there is no need to read it: each finding says why and how to fix it, and --rules lists every rule.
// Usage: node check-slop.mjs [--style <id>] [--json] <file-or-folder>...   or   node check-slop.mjs --rules
// Exit 0 clean, 1 findings, 2 usage error.
// A design with its own fixed look declares its treatments, and is then not judged by the project's style:
//   a comment in the file:        slop-look: <treatment>, <treatment> -- <reason>   (ids in data/styles.json)
//   or slop-look.json in a folder: { "treatments": [...], "fonts": [...], "reason": "..." }
// Keep one rule on purpose with a comment in the file:  slop-ok: <rule> <reason>
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const STYLES = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../data/styles.json"), "utf8")).styles;
const allowedBy = (s) => [...s.allow, ...(s.checker.extra ?? [])];
const EXT = new Set([".html", ".css", ".jsx", ".tsx", ".js", ".ts", ".svelte", ".vue", ".astro"]);
const SKIP = new Set(["node_modules", "dist", "build", "coverage", "vendor", ".git", ".next", ".svelte-kit", ".astro", ".qa"]);
const SKIP_FILE = /\.(?:d\.ts|min\.(?:js|css))$|\.(?:test|spec|stories)\.[jt]sx?$/;

export const isUiFile = (path) => EXT.has(extname(path)) && !SKIP_FILE.test(path);

// ---------------------------------------------------------------- reading a file

/** Blanks comments but keeps offsets and newlines, so line numbers stay right. */
function uncomment(src) {
  const re = /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?<=^|[\s;{}(),])\/\/[^\n]*/gm;
  return src.replace(re, (m, string) => string ?? m.replace(/[^\n]/g, " "));
}
const blank = (src, re) => src.replace(re, (m) => m.replace(/[^\n]/g, " "));

/** Style ids this file says it is drawn in. CSS selectors are handled per rule, not here. */
function declaredStyles(code) {
  const id = `(${Object.keys(STYLES).join("|")})`;
  const patterns = [
    `(?<!\\[)data-haki-style\\s*=\\s*["'{]+${id}["']`,
    `initialTheme\\s*=\\s*\\{[^;<]{0,200}?\\bstyle\\s*:\\s*["']${id}["']`,
    `<(?:HakiProvider|HakiTheme|HakiThemeProvider)\\b[^>]{0,200}?\\sstyle=\\{?["']${id}["']`,
    `\\b(?:defaultTheme|theme)\\b[^;\\n]{0,160}?\\bstyle\\s*:\\s*["']${id}["']`,
  ];
  return [...new Set(patterns.flatMap((p) => [...code.matchAll(new RegExp(p, "g"))].map((m) => m[1])))];
}

/** The nearest hakiui.json above a file that names a style. */
export function projectStyle(file) {
  for (let dir = dirname(resolve(file)), last; dir !== last; last = dir, dir = dirname(dir)) {
    const config = join(dir, "hakiui.json");
    if (!existsSync(config)) continue;
    try {
      const style = JSON.parse(readFileSync(config, "utf8")).theme?.style;
      return STYLES[style] ? style : undefined;
    } catch { return undefined; }
  }
}

export const TREATMENTS = [...new Set(Object.values(STYLES).flatMap(allowedBy))];
/** A declared look keeps the loosest ceiling any style has, so "allowed" never means "unbounded". */
const CEILING = {};
for (const s of Object.values(STYLES)) for (const [k, v] of Object.entries(s.checker.ceilings)) CEILING[k] = Math.max(CEILING[k] ?? 0, v);
const hasReason = (text) => typeof text === "string" && /[A-Za-z]{2}/.test(text);
const ownLook = (treatments, fonts) => ({ ids: ["own look"], declared: true, limits: CEILING, allow: new Set(treatments), fonts: new Set(fonts) });

/** `slop-look: backdrop-blur, font:Fraunces -- reason` anywhere in a file. No reason, no effect. */
function fileLook(src) {
  const found = all(src, /slop-look:[ \t]*((?:(?!\*\/|-->|--|—| - )[^\n])+?)[ \t]*(?:--|—| - )((?:(?!\*\/|-->)[^\n])*)/g).filter((m) => hasReason(m[2]));
  if (!found.length) return;
  const items = found.flatMap((m) => m[1].split(",").map((i) => i.trim()));
  return ownLook(items.filter((i) => TREATMENTS.includes(i)), items.filter((i) => i.startsWith("font:")).map((i) => i.slice(5).trim()));
}

/**
 * The look a folder declares for itself and everything under it: the nearest slop-look.json,
 * or a HakiUI template folder (index.ts with `look: { mode ...`), which never follows the site's style.
 */
export function folderLook(file) {
  for (let dir = dirname(resolve(file)), last; dir !== last; last = dir, dir = dirname(dir)) {
    try {
      const look = JSON.parse(readFileSync(join(dir, "slop-look.json"), "utf8"));
      if (hasReason(look.reason)) return ownLook((look.treatments ?? []).filter((t) => TREATMENTS.includes(t)), look.fonts ?? []);
    } catch {}
    try {
      if (/\blook\s*:\s*\{\s*mode\b/.test(readFileSync(join(dir, "index.ts"), "utf8"))) return ownLook([], []);
    } catch {}
  }
}

/** Several styles (a switcher) get the union of what they allow and the loosest limits. */
function profile(ids, declared) {
  const list = ids.map((i) => STYLES[i]);
  const limits = {};
  for (const s of list) for (const [k, v] of Object.entries(s.checker.ceilings)) limits[k] = Math.max(limits[k] ?? 0, v);
  return {
    ids, declared, limits, allow: new Set(list.flatMap(allowedBy)), fonts: new Set(list.flatMap((s) => s.checker.fonts)),
    noShadows: list.every((s) => s.limits.shadows === false),
  };
}

// ---------------------------------------------------------------- helpers

const all = (src, re) => [...src.matchAll(re)];
const at = (src, re, test = () => true) => all(src, re).filter(test).map((m) => m.index);

/** `property: value` in CSS, or `property: "value"` in a style object. */
const declarations = (src, names) =>
  all(src, new RegExp(`(?<![\\w-])(?:${names})["']?\\s*:\\s*(?:(["'\`])(.*?)\\1|([^;{}"'\`\\n\\]]+))`, "g"))
    .map((m) => ({ index: m.index, value: (m[2] ?? m[3].replaceAll("_", " ")).trim() }));

const layers = (value) => value.split(/,(?![^()]*\))/).map((l) => l.trim());

/** The offsets and blur of one shadow layer, in px. */
function shadow(layer) {
  const bare = layer.replace(/[a-z-]+\((?:[^()]|\([^()]*\))*\)|#[0-9a-f]{3,8}/gi, " ");
  const [x = 0, y = 0, blur = 0] = (bare.match(/(?<![\w.])-?\d*\.?\d+(?:px|rem|em)?(?![\w%])/g) ?? [])
    .map((v) => parseFloat(v) * (/r?em$/.test(v) ? 16 : 1));
  return { x, y, blur, inset: /\binset\b/.test(layer) };
}
const shadows = (src) => [
  ...declarations(src, "box-shadow|boxShadow|--[\\w-]*(?<!text-)shadow[\\w-]*"),
  ...all(src, /(?<![\w-])shadow-\[([^\]]+)\]/g).map((m) => ({ index: m.index, value: m[1].replaceAll("_", " ") })),
].flatMap((d) => layers(d.value).map((l) => ({ index: d.index, layer: l, ...shadow(l) })));

const TW_BLUR = { xs: 4, sm: 8, "": 8, md: 12, lg: 16, xl: 24, "2xl": 40, "3xl": 64 };
const backdrops = (src) => [
  ...all(src, /(?:backdrop-filter|backdropFilter)["']?\s*:\s*["'`]?[^;"'`}\n\]]*?blur\(\s*(\d*\.?\d+)px/g)
    // A -webkit- copy of a declaration that follows is the same finding.
    .filter((m) => !(src.slice(m.index - 8, m.index) === "-webkit-" && /(?<![\w-])backdrop-filter\s*:/.test(src.slice(m.index, m.index + 120)))).map((m) => ({ index: m.index, px: +m[1] })),
  ...all(src, /(?<![\w-])backdrop-blur(?:-(xs|sm|md|lg|xl|2xl|3xl)|-\[(\d+)px\])?(?=[\s"'`])/g).map((m) => ({ index: m.index, px: m[2] ? +m[2] : TW_BLUR[m[1] ?? ""] })),
];

/** Innermost CSS blocks and style objects. */
const blocks = (src) => all(src, /\{[^{}]*\}/g).map((m) => ({ index: m.index, body: m[0] }));
const selectorOf = (src, index) => src.slice(Math.max(src.lastIndexOf("}", index - 1), src.lastIndexOf("{", index - 1), src.lastIndexOf(";", index - 1)) + 1, index);
const classStrings = (src) => all(src, /class(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)
  .map((m) => ({ index: m.index, value: m[1] ?? m[2] ?? m[3] }));

/** First index of a run of `count` or more matches, each close to the one before. */
function run(indexes, count, gap) {
  let start = 0;
  for (let i = 1; i <= indexes.length; i++) {
    if (i < indexes.length && indexes[i] - indexes[i - 1] <= gap) continue;
    if (i - start >= count) return [indexes[start]];
    start = i;
  }
  return [];
}

function isPurple(hex) {
  let h = hex.slice(1);
  if (h.length < 6) h = [...h.slice(0, 3)].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  if (d < 0.25) return false;
  const hue = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return hue >= 236 && hue <= 300;
}

/** A coloured shadow: not black, white or grey. */
function chromatic(layer) {
  if (/var\(--(?:ui-primary|ui-accent|haki-accent|primary|accent)/.test(layer)) return true;
  const hex = layer.match(/#([0-9a-f]{6}|[0-9a-f]{3})/i)?.[1];
  const rgb = hex ? (hex.length === 3 ? [...hex].map((c) => parseInt(c + c, 16)) : [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)))
    : layer.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/)?.slice(1).map(Number);
  return !!rgb && Math.max(...rgb) - Math.min(...rgb) > 90;
}

// ---------------------------------------------------------------- rules
// find(code, ctx) returns indexes. `ctx.profile(index)` is the style in force at that point.

const CHART_TAG = /<(?:LineChart|BarChart|ComboChart|LayeredBarChart)\b(?:[^>{}]|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*?\/>/g;
const SPARK_HEIGHT = /\bheight=\{(?:[1-9]|[1-5]\d|6[0-4])\}/;
const rule = (id, why, fix, find) => ({ id, why, fix, find });

export const RULES = [
  rule("backdrop-blur", "Frosted blur belongs to the glass styles; elsewhere it costs legibility and repaint time for no reason.",
    "Use an opaque surface, or choose the glass style and give it a backdrop worth seeing through.",
    (s, c) => backdrops(s).filter((b) => b.px > 4 && !c.profile(b.index).allow.has("backdrop-blur")).map((b) => b.index)),
  rule("hard-shadow", "A hard offset shadow is the brutal style's signature and reads as a mistake in any other.",
    "Use the style's shadow variable, a soft small shadow, or switch to brutal.",
    (s, c) => shadows(s).filter((x) => !x.inset && x.blur === 0 && (Math.max(Math.abs(x.x), Math.abs(x.y)) >= 3 || Math.min(Math.abs(x.x), Math.abs(x.y)) >= 2) && !c.profile(x.index).allow.has("hard-offset-shadow")).map((x) => x.index)),
  rule("tracked-label", "Small uppercase tracked labels are the default decoration and are slower to read.",
    "Write the label in sentence case and let size or weight carry it.",
    (s, c) => [
      ...blocks(s).filter((b) => /text-?[tT]ransform["']?\s*:\s*["']?uppercase/.test(b.body) && /letter-?[sS]pacing["']?\s*:\s*["']?(?:0?\.(?:0[4-9]|[1-9])\d*em|[1-9])/.test(b.body)),
      ...classStrings(s).filter((x) => /(?<![\w-])uppercase(?![\w-])/.test(x.value) && /(?<![\w-])tracking-(?:wide|wider|widest|\[0?\.(?:0[4-9]|[1-9]))/.test(x.value)),
    ].filter((b) => !c.profile(b.index).allow.has("tracked-labels")).map((b) => b.index)),
  rule("style-limit", "Past this point the style's own treatment stops being readable or affordable.",
    "Bring the value back inside the limit for this style (see references/styles.md).",
    (s, c) => {
      const over = (index, key, value) => {
        const p = c.profile(index);
        return p.declared && p.limits[key] !== undefined && value > p.limits[key];
      };
      const allowed = (index, id) => c.profile(index).allow.has(id);
      return [
        ...backdrops(s).filter((b) => allowed(b.index, "backdrop-blur") && over(b.index, "backdropBlurPx", b.px)).map((b) => b.index),
        ...shadows(s).filter((x) => !x.inset && x.blur === 0 && allowed(x.index, "hard-offset-shadow") && over(x.index, "hardShadowPx", Math.max(Math.abs(x.x), Math.abs(x.y)))).map((x) => x.index),
        ...shadows(s).filter((x) => !x.inset && (over(x.index, "shadowBlurPx", x.blur) || (x.blur > 0 && c.profile(x.index).noShadows))).map((x) => x.index),
        ...declarations(s, "letter-spacing|letterSpacing").filter((d) => /em$/.test(d.value) && allowed(d.index, "tracked-labels") && over(d.index, "trackingEm", parseFloat(d.value))).map((d) => d.index),
        ...declarations(s, "border-radius|borderRadius").filter((d) => /^\d+px$/.test(d.value) && parseInt(d.value) < 999 && /card|panel|tile|dialog|modal/i.test(selectorOf(s, s.lastIndexOf("{", d.index))) && over(d.index, "cardRadiusPx", parseInt(d.value))).map((d) => d.index),
      ];
    }),
  rule("glow", "A coloured glow or blurred blob fills space without saying anything.",
    "Delete it. If a surface needs depth, use a neutral shadow or a solid tint.",
    (s, c) => {
      const without = (i, ...ids) => !ids.some((id) => c.profile(i).allow.has(id));
      return [
        ...[...at(s, /(?<![\w-])filter["']?\s*:\s*["']?[^;"'}\n]*?blur\((?:[4-9]\d|\d{3,})px\)/g),
          ...at(s, /(?<![\w-])blur-(?:2xl|3xl|\[(?:[4-9]\d|\d{3,})px\])/g)].filter((i) => without(i, "glow", "mesh-backdrop")),
        ...shadows(s).filter((x) => !x.inset && !x.x && !x.y && x.blur >= 16 && chromatic(x.layer) && without(x.index, "glow", "tinted-shadow")).map((x) => x.index),
      ];
    }),
  rule("purple-gradient", "The indigo-to-purple gradient is the most recognisable generated look.",
    "Take one flat colour from the subject or the project's palette.",
    (s) => [
      ...at(s, /gradient\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/gi, (m) => (m[0].match(/#[0-9a-f]{3,8}\b/gi) ?? []).some(isPurple)),
      ...at(s, /(?<![\w-])(?:from|via|to)-(?:indigo|violet|purple|fuchsia)-\d{2,3}\b/g)]),
  rule("gradient-text", "Gradient text weakens contrast and marks the page as templated.",
    "Set the words in one solid colour; use size or weight for emphasis.",
    (s) => at(s, /(?<!-webkit-)(?:background-clip|backgroundClip)["']?\s*:\s*["']?text|(?<![\w-])bg-clip-text\b/g)),
  rule("default-font", "This font arrives by default, so it says nothing about the subject.",
    "Choose a face for this subject, or declare the HakiUI style that is built on this one.",
    (s, c) => at(s, /(?:font-family|fontFamily|(?<![\w-])font|--ui-font|--font-sans)["']?\s*:[^;{}\n]*?\b(Inter(?!\s+Tight)\b|Geist\b(?!\s+Mono)|Space Grotesk|Instrument Serif|Playfair Display|Fraunces)/g,
      (m) => { const p = c.profile(m.index); return !(p.declared && p.fonts.has(m[1])); }).slice(0, 1)),
  rule("side-stripe", "A thick coloured stripe on a rounded card is a reflex, not a status system.",
    "Show status with a word and a mark, or tint the whole row.",
    (s) => blocks(s).filter((b) => /border-?(?:left|Left)["']?\s*:\s*["']?[3-9]px solid/.test(b.body) && /border-?[rR]adius["']?\s*:\s*["']?(?:[1-9]|var)/.test(b.body)).map((b) => b.index)),
  rule("hero-badge", "A pill above the headline delays the headline and usually repeats it.",
    "Remove it, or fold its one fact into the subheadline.",
    (s) => at(s, /class(?:Name)?=["'{`][^"'`]*(?<![\w-])(?:badge|pill|eyebrow|chip)(?![\w-])[^"'`]*["'`][^<]{0,100}>[^]{0,300}?<h1\b/gi)),
  rule("icon-cards", "Three identical icon cards flatten three different points into one shape.",
    "Give each point the form that shows it: a screen, a number, a short sequence.",
    (s) => at(s, /(?:<(?:div|li|article)\b[^>]*class(?:Name)?=["'][^"']*(?:card|feature)[^"']*["'][^>]*>\s*(?:<(?:svg\b[^]*?<\/svg|[^>]*\bicon\b[^>]*>[^<]*<\/\w+)>)\s*<h[2-4][^]*?<\/p>\s*<\/(?:div|li|article)>\s*){3}/gi)),
  rule("emoji-icon", "Emoji change shape per device and ignore the palette.",
    "Use the HakiUI icon set or an inline SVG.",
    (s) => at(s, />\s*(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)\s*(?=<|\p{L})/gu)),
  rule("hype-copy", "This claim would fit any product, so the reader learns nothing.",
    "Say what happens: who does what, and what changes.",
    (s) => at(blank(s, /class(?:Name)?=("[^"]*"|'[^']*')/g), /\b(?:supercharge|unleash|elevate your|seamless(?:ly)?|effortless(?:ly)?|game.chang(?:ing|er)|next.gen(?:eration)?|world.class|cutting.edge|revolutioni[sz]e|everything (?:you|your \w+) needs?(?!\s+to know)|ready to get started)\b/gi)),
  rule("filler-content", "Placeholder text hides how the layout behaves with real content.",
    "Use real content, or believable sample data with real lengths.",
    (s) => at(s, /lorem ipsum|\b(?:John|Jane) Doe\b|\bAcme\b/gi)),
  rule("kpi-row", "A row of equal stat tiles gives every number the same weight and names no next step.",
    "Lead with the one thing to decide; put the other numbers beside the rows they explain (references/dashboard.md).",
    (s) => {
      const tiles = (re, gap) => run(at(s, re), 3, gap);
      const arrays = all(s, /\b(stats|kpis|metrics|statCards|kpiCards|STATS|KPIS|METRICS)\b\s*(?::[^=\n]+)?=\s*\[([^\]]*)\]/g)
        .filter((m) => (m[2].match(/\{/g) ?? []).length >= 3)
        .flatMap((m) => at(s, new RegExp(`\\b${m[1]}\\.map\\(`, "g")));
      return [...new Set([
        ...tiles(/class(?:Name)?=["'`](?:[^"'`]*\s)?(?:stat|kpi|metric)(?:[-_](?:card|tile|box))?(?=[\s"'`])/gi, 700),
        ...tiles(/<(?:Stat|Kpi|KPI|Metric)(?:Card|Tile|Box)?(?=[\s/>])/g, 500),
        ...tiles(/(?<![\w.])(?:stat|kpi|metric|statCard|kpiCard)\(\s*["'`]/g, 250),
        ...arrays,
      ])];
    }),
  rule("chart-unlabelled", "Without a unit or a labelled scale, the reader cannot tell what the chart's height means.",
    "Format values with their unit (valueFormatter), label each series, and title the chart with what is measured.",
    (s) => [
      ...at(s, CHART_TAG,
        (m) => !/valueFormatter|\blabel\s*:|series=\{[A-Za-z_]/.test(m[0]) && !SPARK_HEIGHT.test(m[0])),
      ...at(s, /<(?:LineChart|BarChart|AreaChart|ComposedChart)\b[^]{0,1500}?<\/(?:LineChart|BarChart|AreaChart|ComposedChart)>/g,
        (m) => /<(?:Line|Bar|Area)\b/.test(m[0]) && !/<YAxis|<LabelList/.test(m[0])),
      ...at(s, /<(figure|div|section)\b[^>]*class(?:Name)?=["'](?:[^"']*\s)?(?:[\w]+-)?chart(?:\s[^"']*)?["'][^>]*>(?:(?!<\/\1>)[^])*?<svg\b[^]*?<\/svg>(?:(?!<\/\1>)[^])*<\/\1>/g,
        (m) => !/<text\b|<figcaption\b|class(?:Name)?=["'][^"']*(?:axis|tick|label|legend|unit)/.test(m[0])),
    ]),
  rule("decorative-sparkline", "A sparkline with no label, range or period is a squiggle.",
    "Name it and state the period and end values, or remove it.",
    (s) => [
      ...at(s, /<Sparkline\b[^>]*>/g, (m) => !/aria-label|\blabel=|\btitle=/.test(m[0])),
      // A chart squeezed to sparkline height has no room for a scale, so it must format its values.
      ...at(s, CHART_TAG, (m) => SPARK_HEIGHT.test(m[0]) && !/valueFormatter/.test(m[0])),
      ...at(s, /<(?:svg|div|span)\b[^>]*class(?:Name)?=["'](?:[^"']*\s)?spark(?:line)?(?:\s[^"']*)?["'][^>]*>/g,
        (m) => !/aria-label|\btitle=/.test(m[0]) && !/^\s*<title>/.test(m.input.slice(m.index + m[0].length, m.index + m[0].length + 80))),
    ]),
  rule("table-no-states", "A table fed by data will be empty, loading or broken on some day, and this one has nothing to show then.",
    "Add the empty, loading and error rows, each saying what to do next.",
    (s, c) => {
      if (!/\.(?:jsx|tsx|svelte|vue|astro)$/.test(c.file)) return [];
      // A renderer that turns component names into components shows whatever its caller defines.
      if (/\bcase\s+["']Table["']\s*:/.test(s)) return [];
      if (/\b(?:isLoading|loading|isError|error|Skeleton|EmptyState|isEmpty|empty[A-Z]\w*)\b|\.length\s*(?:===?|!==?|>|<|\?|\|\|)|!\s*[\w.?]+\.length\b|\{#if|\{:else\}|v-if=|["'>]No \w+/.test(s)) return [];
      return [
        ...at(s, /<(?:tbody|TableBody)\b[^>]*>\s*(?:\{[^<]{0,120}?\.map\(|\{#each|<\w+[^>]*v-for=)/g),
        ...at(s, /<(?:Table|DataTable)\b[^>]*\s(?:data|rows|items)=\{[A-Za-z_][\w.]*\}/g),
      ].slice(0, 1);
    }),
  rule("invented-precision", "Decimals nobody measured make every other number look invented.",
    "Round to what the source supports and the decision needs.",
    (s) => [
      ...at(s, />[^<>{}\n]*?(?<![\d.])(?!99\.)\d{1,3}\.\d{2,}\s?%[^<>{}\n]*</g),
      ...at(s, /(?<!(?:width|height|left|right|top|bottom|offset|basis|inset|flex)["']?\s*[:=]\s*\{?)["'`][+\-−]?(?!99\.)\d{1,3}\.\d{2,}%["'`]/gi),
    ]),
  rule("transition-all", "transition: all animates layout by accident and stutters.",
    "Name the properties, usually transform and opacity.",
    (s) => at(s, /transition:\s*["']?all\b|(?<![\w-])transition-all\b/g)),
  rule("from-nothing", "It grows out of a single point, which nothing in the world does.",
    "Start at scale(.95) with opacity 0.",
    (s) => at(s, /(?:\bfrom|(?<![\d.])0%|@starting-style)\s*\{[^}]*\bscale\(\s*0?(?:\.0+)?\s*\)|\binitial=\{\{[^}]*\bscale:\s*0(?![.\d])|gsap\.from\([^)]*?\bscale:\s*0(?![.\d])/g)),
  rule("slow-start", "A curve that starts slowly makes the screen hesitate at the moment of the click.",
    "Use ease-out or a stronger curve, and make leaving shorter instead.",
    (s) => at(s, /transition(?:-timing-function)?\s*:[^;{}]*(?<![\w-])ease-in(?![\w-])|class(?:Name)?=["'{`][^"'`]*(?<![\w-])ease-in(?![\w-])/g)),
  rule("sticky-hover", "On a touch screen this hover movement stays on after a tap.",
    "Put it inside @media (hover: hover) and (pointer: fine), and give :active its own change.",
    (s) => (/\(\s*hover:\s*hover\s*\)/.test(s) ? [] : at(s, /:hover\b[^{};]*\{[^}]*(?:transform|scale|translate|rotate)\s*:(?!\s*none)/g).slice(0, 1))),
  rule("no-focus", "Keyboard users cannot see where they are.",
    "Add a :focus-visible style as strong as the hover style.",
    (s) => (/focus-visible|:focus\b|focus:(?:ring|outline|border)/.test(s) ? [] : at(s, /outline["']?\s*:\s*["']?(?:none|0)\b|(?<![\w-])outline-none\b/g,
      // A heading focused by script (tabindex -1) is not something a keyboard user tabs to.
      (m) => !/tab[iI]ndex=\{?["']?-1/.test(m.input.slice(m.input.lastIndexOf("<", m.index), m.index))).slice(0, 1))),
  rule("no-reduced-motion", "People who ask their system for less motion still get it.",
    "Add a prefers-reduced-motion rule that shows the final state at once.",
    (s, c) => (c.reducedGlobally || /prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion|withMotion/.test(s) ? [] : at(s, /@keyframes\b|transition:[^;}\n]*\btransform\b/g).slice(0, 1))),
];

// ---------------------------------------------------------------- checking

/** Checks one source string. `options.style` is --style, `options.fallback` the project's hakiui.json. */
export function check(src, { file = "page.html", style, fallback, folder, reducedGlobally = false } = {}) {
  // The reason has to sit inside the same comment: text after */ or --> does not count.
  const kept = new Set(all(src, /slop-ok:[ \t]*([\w-]+)((?:(?!\*\/|-->)[^\n])*)/g).filter((m) => /[A-Za-z]{2}/.test(m[2])).map((m) => m[1]));
  const code = uncomment(src);
  const inFile = fileLook(src);
  // A design's own look outranks --style and hakiui.json: those describe the site, not this design.
  const look = inFile && folder ? ownLook([...inFile.allow, ...folder.allow], [...inFile.fonts, ...folder.fonts]) : inFile ?? folder;
  const own = style ? [style] : declaredStyles(code);
  const base = look ?? (own.length ? profile(own, true) : fallback ? profile([fallback], true) : profile(["default"], false));
  const ctx = {
    file, reducedGlobally,
    profile(index) {
      if (style || look) return base;
      // A rule written for one style, such as [data-haki-style="brutal"] .x, is judged by that style.
      const open = code.lastIndexOf("{", index);
      const scoped = open < 0 ? null : selectorOf(code, open).match(/data-haki-style=["']?(\w+)/)?.[1];
      return STYLES[scoped] ? profile([scoped], true) : base;
    },
  };
  return RULES.filter((r) => !kept.has(r.id)).flatMap((r) =>
    [...new Set(r.find(code, ctx))].map((i) => ({
      rule: r.id, line: code.slice(0, i).split("\n").length, why: r.why, fix: r.fix, style: ctx.profile(i).ids.join("+"),
    }))).filter((f, i, list) => list.findIndex((g) => g.rule === f.rule && g.line === f.line) === i)
    .sort((a, b) => a.line - b.line);
}

function walk(path) {
  if (statSync(path).isFile()) return isUiFile(path) ? [path] : [];
  return readdirSync(path, { withFileTypes: true }).flatMap((e) =>
    SKIP.has(e.name) || e.isSymbolicLink() ? [] : walk(join(path, e.name)));
}

export function checkPaths(targets, { style } = {}) {
  const files = [...new Set(targets.flatMap(walk))];
  const sources = new Map(files.map((f) => [f, readFileSync(f, "utf8")]));
  const reducedGlobally = [...sources].some(([f, s]) => f.endsWith(".css") && /prefers-reduced-motion[^{]*\{[^}]*(?<![\w-])\*/.test(s));
  const findings = files.flatMap((file) =>
    check(sources.get(file), { file, style, fallback: projectStyle(file), folder: folderLook(file), reducedGlobally }).map((f) => ({ file, ...f })));
  return { files, findings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const usage = (message) => { console.error(`${message}\nUsage: node check-slop.mjs [--style <id>] [--json] <file-or-folder>...\nStyles: ${Object.keys(STYLES).join(", ")}`); process.exit(2); };
  let style, json = false;
  const targets = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--json") json = true;
    else if (args[i] === "--rules") {
      for (const r of RULES) console.log(`${r.id}: ${r.why}`);
      console.log(`\nKeep one on purpose, in a comment in the file:  slop-ok: <rule> <reason>\nDeclare a design's own look:                    slop-look: <treatment>, font:<name> -- <reason>   (or: none)\nTreatments: ${Object.keys(JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../data/styles.json"), "utf8")).treatments).join(", ")}, tracked-labels`);
      process.exit(0);
    }
    else if (args[i] === "--style") { style = args[++i]; if (!Object.hasOwn(STYLES, style ?? "")) usage(`Unknown style: ${style ?? "(none)"}`); }
    else if (args[i].startsWith("--")) usage(`Unknown option: ${args[i]}`);
    else targets.push(args[i]);
  }
  if (!targets.length) usage("No files given.");
  const missing = targets.find((t) => !existsSync(t));
  if (missing) usage(`Not found: ${missing}`);
  const { files, findings } = checkPaths(targets, { style });
  if (!files.length) usage("No HTML, CSS or component files found.");
  if (json) console.log(JSON.stringify({ files: files.length, findings }, null, 2));
  else {
    for (const f of findings) console.log(`${f.file}:${f.line}  ${f.rule}  [${f.style}]\n    why: ${f.why}\n    fix: ${f.fix}`);
    console.log(`${findings.length} finding${findings.length === 1 ? "" : "s"} in ${files.length} file${files.length === 1 ? "" : "s"}.`);
  }
  process.exitCode = findings.length ? 1 : 0;
}
