#!/usr/bin/env node
/**
 * Builds "HakiUI Icons, based on Material Symbols by Google" from
 * docs/icons/list.json. Writes:
 *
 *   assets/icons/hakiui-icons-{rounded,sharp,outlined}.woff2     first 1,000
 *   assets/icons/hakiui-icons-{rounded,sharp,outlined}-2.woff2   the rest
 *   src/icons.css              (copied to dist/icons.css by the build)
 *   src/lib/icons.ts
 *   icons-svg/<variant>.json   (in the repo, not in the npm package)
 *
 * Upstream files come from google/material-design-icons (Apache-2.0) at a
 * pinned commit, so a rebuild gives the same output. Downloads are cached
 * outside the repo (HAKI_ICONS_CACHE, default ~/.cache/hakiui-icons).
 *
 *   npm run icons
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";
import subsetFont from "subset-font";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const UPSTREAM_COMMIT = "10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7";
const UPSTREAM = `https://raw.githubusercontent.com/google/material-design-icons/${UPSTREAM_COMMIT}`;
const ICON_COUNT = 2000;
/** Icons in the first font file. The rest load from a second file, on use. */
const PART_SIZE = 1000;
const VIEW_BOX = "0 -960 960 960";
const FAMILIES = ["rounded", "sharp", "outlined"];
/** One SVG file per distinct family / weight / fill in the style table (src/lib/styles.ts). */
const SVG_VARIANTS = [
  { family: "rounded", weight: 300, fill: 0 }, // glass, liquid
  { family: "rounded", weight: 400, fill: 0 }, // default, soft
  { family: "rounded", weight: 600, fill: 1 }, // clay, skeuo
  { family: "sharp", weight: 200, fill: 0 }, // noir
  { family: "sharp", weight: 400, fill: 0 }, // terminal
  { family: "sharp", weight: 700, fill: 0 }, // brutal
  { family: "outlined", weight: 300, fill: 0 }, // aurora
];

const cache = join(resolve(process.env.HAKI_ICONS_CACHE || join(homedir(), ".cache/hakiui-icons")), UPSTREAM_COMMIT);
if (!relative(root, cache).startsWith("..")) throw new Error(`The icon cache must be outside the repo: ${cache}`);

const title = (s) => s[0].toUpperCase() + s.slice(1);
const variantName = (v) => `${v.family}-${v.weight}${v.fill ? "-fill" : ""}`;
const write = (path, content) => {
  const target = join(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
};

async function download(path) {
  const target = join(cache, path);
  if (existsSync(target)) return readFileSync(target);
  const url = `${UPSTREAM}/${path.split("/").map(encodeURIComponent).join("/")}`;
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (!response.ok) throw Object.assign(new Error(`${response.status} ${url}`), { status: response.status });
      const body = Buffer.from(await response.arrayBuffer());
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(`${target}.part`, body);
      renameSync(`${target}.part`, target);
      return body;
    } catch (error) {
      if (error.status === 404 || attempt === 5) throw error;
      await new Promise((done) => setTimeout(done, attempt * 2000));
    }
  }
}

async function pool(items, size, run) {
  let next = 0;
  await Promise.all(Array.from({ length: size }, async () => {
    while (next < items.length) await run(items[next++]);
  }));
}

// ---------------------------------------------------------------- the list
const list = JSON.parse(readFileSync(join(root, "docs/icons/list.json"), "utf8"));
const names = list.map((icon) => icon.name);
if (list.length !== ICON_COUNT) throw new Error(`list.json has ${list.length} entries, expected ${ICON_COUNT}`);
if (new Set(names).size !== ICON_COUNT) throw new Error("list.json repeats a name");
if (new Set(list.map((icon) => icon.code)).size !== ICON_COUNT) throw new Error("list.json repeats a code point (an alias of another icon)");
const characters = (icons) => icons.map((icon) => String.fromCodePoint(parseInt(icon.code, 16))).join("");
const parts = [
  { suffix: "", icons: list.slice(0, PART_SIZE) },
  { suffix: "-2", icons: list.slice(PART_SIZE) },
];

/**
 * unicode-range for the second file. A range may run over unused code points
 * but never over one that the first file draws.
 */
function unicodeRange(icons, others) {
  const mine = new Set(icons.map((icon) => parseInt(icon.code, 16)));
  const all = [...mine, ...others.map((icon) => parseInt(icon.code, 16))].sort((a, b) => a - b);
  const ranges = [];
  let open = null;
  for (const code of all) {
    if (!mine.has(code)) open = null;
    else if (open) open[1] = code;
    else ranges.push((open = [code, code]));
  }
  const hex = (n) => n.toString(16).toUpperCase();
  return ranges.map(([from, to]) => (from === to ? `U+${hex(from)}` : `U+${hex(from)}-${hex(to)}`)).join(", ");
}

// ---------------------------------------------------------------- fonts
const sizes = [];
for (const family of FAMILIES) {
  const base = `variablefont/MaterialSymbols${title(family)}[FILL,GRAD,opsz,wght]`;
  const codepoints = new Map(
    (await download(`${base}.codepoints`)).toString("utf8").trim().split("\n").map((line) => line.split(" ")),
  );
  const wrong = list.filter((icon) => codepoints.get(icon.name) !== icon.code);
  if (wrong.length) throw new Error(`${family}: list.json code differs from upstream for ${wrong.map((i) => i.name).join(", ")}`);

  const source = await download(`${base}.ttf`);
  for (const part of parts) {
    const font = await subsetFont(source, characters(part.icons), {
      targetFormat: "woff2",
      // No ligatures: glyphs are addressed by code point. rclt/rvrn swap in the filled shapes.
      keepFeatures: ["rclt", "rvrn"],
      noHinting: true,
      variationAxes: {
        FILL: { min: 0, max: 1, default: 0 },
        wght: { min: 200, max: 700, default: 400 },
        GRAD: 0,
        opsz: 24,
      },
    });
    const file = `assets/icons/hakiui-icons-${family}${part.suffix}.woff2`;
    // The subsetter drops the variation data without an error when the set is too large.
    if (!fontkit.create(font).directory.tables.gvar) throw new Error(`${file}: the weight and fill variations were lost`);
    write(file, font);
    sizes.push({ file, bytes: font.length });
  }
}

// ---------------------------------------------------------------- SVG paths
for (const variant of SVG_VARIANTS) {
  const axes = `${variant.weight === 400 ? "" : `wght${variant.weight}`}${variant.fill ? "fill1" : ""}`;
  const paths = new Map();
  const odd = [];
  await pool(names, 24, async (name) => {
    const file = `symbols/web/${name}/materialsymbols${variant.family}/${name}${axes ? `_${axes}` : ""}_24px.svg`;
    let svg;
    try {
      svg = (await download(file)).toString("utf8");
    } catch (error) {
      if (error.status !== 404) throw error;
      odd.push(name);
      return;
    }
    const found = [...svg.matchAll(/<path d="([^"]+)"\s*\/>/g)];
    if (found.length !== 1 || !svg.includes(`viewBox="${VIEW_BOX}"`)) odd.push(name);
    else paths.set(name, found[0][1]);
  });
  if (odd.length) throw new Error(`${variantName(variant)}: missing or unexpected SVG for ${odd.sort().join(", ")}`);
  const lines = names.map((name) => `    ${JSON.stringify(name)}: ${JSON.stringify(paths.get(name))}`);
  write(
    `icons-svg/${variantName(variant)}.json`,
    `{\n  "viewBox": "${VIEW_BOX}",\n  "icons": {\n${lines.join(",\n")}\n  }\n}\n`,
  );
  console.log(`SVG   icons-svg/${variantName(variant)}.json`);
}

// ---------------------------------------------------------------- module
// TypeScript cannot check one literal of this length, so the list is written in chunks.
const chunks = Array.from({ length: Math.ceil(list.length / 500) }, (_, i) => list.slice(i * 500, (i + 1) * 500));
const escape = (code) => (code.length > 4 ? `"\\u{${code}}"` : `"\\u${code}"`);
write("src/lib/icons.ts", `/**
 * HakiUI Icons, based on Material Symbols by Google (Apache-2.0, see
 * LICENSE-ICONS). Generated by scripts/build-icons.mjs from
 * docs/icons/list.json. Do not edit by hand.
 *
 *   <span class="haki-icon" aria-hidden="true">{iconCodepoints.home}</span>
 */

export const iconNames = [
${names.map((name) => `  ${JSON.stringify(name)},`).join("\n")}
] as const;

export type IconName = (typeof iconNames)[number];

export type IconCategory =
${[...new Set(list.map((icon) => icon.category))].sort().map((c) => `  | ${JSON.stringify(c)}`).join("\n")};

export type IconInfo = {
  name: IconName;
  category: IconCategory;
  tags: readonly string[];
};

/** Name to the character the icon font draws. */
export const iconCodepoints: Readonly<Record<IconName, string>> = {
${list.map((icon) => `  ${JSON.stringify(icon.name)}: ${escape(icon.code)},`).join("\n")}
};

${chunks.map((chunk, i) => `const part${i}: readonly IconInfo[] = [
${chunk.map(({ name, category, tags }) => `  ${JSON.stringify({ name, category, tags })},`).join("\n")}
];`).join("\n\n")}

export const iconList: readonly IconInfo[] = ([] as IconInfo[]).concat(${chunks.map((_, i) => `part${i}`).join(", ")});
`);

// ---------------------------------------------------------------- CSS
const range = unicodeRange(parts[1].icons, parts[0].icons);
const face = (family, suffix, extra = "") => `@font-face {
  font-family: "HakiUI Icons ${title(family)}";
  font-style: normal;
  font-weight: 200 700;
  font-display: block;
  src: url("../assets/icons/hakiui-icons-${family}${suffix}.woff2") format("woff2");${extra}
}`;
// The second face comes later, so it wins for its own code points.
const faces = FAMILIES.flatMap((family) => [face(family, ""), face(family, "-2", `\n  unicode-range: ${range};`)]);
write("src/icons.css", `/* Generated by scripts/build-icons.mjs. Do not edit by hand.
 *
 * HakiUI Icons, based on Material Symbols by Google (Apache-2.0, see
 * LICENSE-ICONS).
 *
 *   <span class="haki-icon" aria-hidden="true">&#xE9B2;</span>
 *
 * Size follows font-size, colour follows color. The active UI style picks the
 * family, weight and fill. A browser downloads only the family in use, and the
 * second file of that family only when the page shows one of its icons.
 */

${faces.join("\n\n")}

@layer components {
  .haki-icon {
    display: inline-block;
    flex-shrink: 0;
    width: 1em;
    height: 1em;
    overflow: hidden;
    vertical-align: middle;
    font-family: var(--haki-style-icon-family, "HakiUI Icons Rounded");
    font-variation-settings: "wght" var(--haki-style-icon-weight, 400), "FILL" var(--haki-style-icon-fill, 0);
    font-style: normal;
    font-weight: 400;
    font-synthesis: none;
    line-height: 1;
    letter-spacing: normal;
    text-transform: none;
    white-space: nowrap;
    direction: ltr;
    user-select: none;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}
`);

for (const { file, bytes } of sizes) console.log(`FONT  ${file}  ${(bytes / 1000).toFixed(1)} KB (${bytes} bytes)`);
console.log(`icons: ${ICON_COUNT} icons`);
