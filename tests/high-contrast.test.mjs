/**
 * The opt-in high-contrast mode: text on a primary fill reaches 4.5:1, through
 * the `contrast` theme option and through presets.css alone.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { color, contrast, expand, over, split } from "./helpers/css-color.mjs";
import { defaultThemeTokens, highContrastInk, luminance } from "../dist/tokens.js";
import { accents, palettes, resolvePresetTheme, stableStyles, themeInitScript } from "../dist/themes.js";

const presets = readFileSync(new URL("../dist/presets.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

const themes = [];
for (const mode of ["light", "dark"]) {
  themes.push({ mode }, ...accents.map((a) => ({ mode, accent: a.id })));
}
themes.push(...palettes.map((p) => ({ palette: p.id })));

const all = [];
for (const style of stableStyles) {
  for (const theme of themes) {
    all.push({ ...defaultThemeTokens, style: style.id, ...theme });
  }
}
const label = (t) => `${t.style} ${t.palette ?? t.accent ?? "default"} ${t.palette ? "" : t.mode}`;

/** Every colour a label on the primary can sit on. */
function fills(vars) {
  const values = ["var(--ui-primary)"];
  for (const name of ["--ui-primary-bg", "--ui-gradient", "--haki-style-primary-bg"]) {
    let value = vars[name];
    if (value === "var(--ui-gradient)") value = vars["--ui-gradient"];
    if (!value) continue;
    if (value.startsWith("linear-gradient(")) values.push(...split(value.slice(16, -1)).slice(1));
    else values.push(value);
  }
  return values.map((value) => color(value, vars));
}

/** presets.css's ink expression, evaluated as the browser would for `primary`. */
function cssInk(primary) {
  const expression = presets.match(/--ui-on-primary: color\(from var\(--ui-primary\) xyz-d65 (.*?)\) !important;/)[1];
  const y = primary.slice(0, 3).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const clamp = (lo, value, hi) => Math.min(hi, Math.max(lo, value));
  const [X, Y, Z] = split(expression, " ").map((part) => Function("y", "calc", "clamp", `return ${part};`)(y, (n) => n, clamp));
  return [
    3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z,
    -0.969266 * X + 1.8760108 * Y + 0.041556 * Z,
    0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z,
  ].map((c) => clamp(0, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055, 1)).concat(1);
}

test("high contrast text on primary is 4.5:1, from the theme option and from CSS", () => {
  const failures = [];
  for (const theme of all) {
    const { variables, attributes } = resolvePresetTheme({ ...theme, contrast: "high" });
    assert.equal(attributes["data-haki-contrast"], "high");
    const option = color(variables["--ui-on-primary"], variables);
    const css = cssInk(color(variables["--ui-primary"], variables));
    for (const [from, ink] of [["option", option], ["CSS", css]]) {
      for (const fill of fills(variables)) {
        const ratio = contrast(ink, fill);
        if (ratio < 4.5) failures.push(`${label(theme)} ${from} ${ratio.toFixed(2)}`);
      }
    }
  }
  assert.equal(all.length, 6 * 48);
  assert.deepEqual(failures, []);
});

test("the CSS ink and highContrastInk make the same choice", () => {
  for (let n = 0; n < 256; n += 1) {
    for (const hex of [[n, n, n], [n, 90, 200], [240, n, 35]].map((c) => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`)) {
      const css = cssInk(color(hex));
      const expected = color(highContrastInk(hex));
      assert.ok(css.every((c, i) => Math.abs(c - expected[i]) < 0.005), `${hex} (${luminance(hex)}) ${css}`);
      assert.ok(contrast(expected, color(hex)) >= 4.5, hex);
    }
  }
});

// Update the hash only when the default look is meant to change.
test("with contrast off, every theme resolves as before the mode existed", () => {
  const out = [];
  for (const style of [undefined, ...stableStyles.map((s) => s.id)]) {
    for (const mode of ["light", "dark"]) {
      for (const extra of [{}, ...palettes.map((p) => ({ palette: p.id })), ...accents.map((a) => ({ accent: a.id }))]) {
        const theme = { ...defaultThemeTokens, mode, style, ...extra };
        const off = resolvePresetTheme(theme);
        assert.deepEqual(resolvePresetTheme({ ...theme, contrast: "standard" }), off);
        out.push([off.variables, off.attributes]);
      }
    }
  }
  assert.equal(
    createHash("sha256").update(JSON.stringify(out)).digest("hex"),
    "67b10044ddab2300053c7addbf6025d1a240eb2a9e0d6686480662d17828a433",
  );
});

test("the system-preference block mirrors the attribute block", () => {
  const section = presets.slice(presets.indexOf(':is([data-haki-contrast="high"]'));
  const at = section.indexOf("@media (prefers-contrast: more)");
  const tidy = (css) => css.replace(/\s+/g, " ").trim();
  const scopes = '.haki-provider, [data-theme-root], [data-haki-theme], [data-haki-palette], [data-haki-accent], [data-haki-style], [style*="--ui-"], .light, .dark';
  const expected = section.slice(0, at)
    .replaceAll(`:is([data-haki-contrast="high"], [data-haki-contrast="high"] :is(${scopes}))`, `:is(:root, ${scopes})`)
    .replaceAll('[data-haki-contrast="high"]', ":root");
  const system = section.slice(at);
  assert.equal(tidy(system.slice(system.indexOf("{") + 1, system.lastIndexOf("}"))), tidy(expected));
});

test("themeInitScript restores the saved contrast", () => {
  const attributes = {};
  const document = { documentElement: { setAttribute: (k, v) => (attributes[k] = v), classList: {} } };
  const localStorage = { getItem: () => JSON.stringify({ contrast: "high" }) };
  Function("document", "localStorage", themeInitScript())(document, localStorage);
  assert.deepEqual(attributes, { "data-haki-contrast": "high" });
});

/* The rules below nest color(from …) inside color-mix(in xyz-d65, …), so they
   are evaluated in XYZ, unclamped, as the browser does. */
const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const encoded = (c) => Math.min(1, Math.max(0, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055));
const toXyz = ([r, g, b]) => {
  const [R, G, B] = [r, g, b].map(linear);
  return [0.4123908 * R + 0.3575843 * G + 0.1804808 * B, 0.212639 * R + 0.7151687 * G + 0.0721923 * B, 0.0193308 * R + 0.1191948 * G + 0.9505322 * B];
};
const toSrgb = ([X, Y, Z]) => [
  3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z,
  -0.969266 * X + 1.8760108 * Y + 0.041556 * Z,
  0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z,
].map(encoded).concat(1);

function xyz(value, vars) {
  const v = expand(value.replace(/\s*!important$/, ""), vars).trim();
  if (v.startsWith("color-mix(in xyz-d65,")) {
    const [a, b] = split(v.slice(v.indexOf(",") + 1, -1)).map((part) => xyz(part, vars));
    return a.map((n, i) => (n + b[i]) / 2);
  }
  if (v.startsWith("color(from ")) {
    const [origin, space, ...channels] = split(v.slice(11, -1), " ");
    assert.equal(space, "xyz-d65");
    const [x, y, z] = xyz(origin, vars);
    const clamp = (lo, n, hi) => Math.min(hi, Math.max(lo, n));
    return channels.map((c) => Function("x", "y", "z", "calc", "clamp", "min", "max", `return ${c};`)(x, y, z, (n) => n, clamp, Math.min, Math.max));
  }
  return toXyz(color(v, vars));
}
const paint = (value, vars) => toSrgb(xyz(value, vars));

/** A declaration's value in the attribute block. */
const attributeBlock = presets.slice(presets.indexOf(':is([data-haki-contrast="high"]'), presets.lastIndexOf("@media (prefers-contrast: more)"));
const declared = (name, from = attributeBlock) => {
  const found = from.match(new RegExp(`(?<![\\w-])${name}:\\s*([^;]*?)\\s*(!important)?;`));
  assert.ok(found, `${name} is declared`);
  return found[1];
};

/** The variables a theme has in high contrast, with what presets.css overrides. */
function highVars(theme) {
  const vars = { ...resolvePresetTheme({ ...theme, contrast: "high" }).variables };
  vars["--text-muted"] = paint(declared("--text-muted"), vars);
  vars["--text-muted"] = `rgb(${vars["--text-muted"].slice(0, 3).map((c) => c * 255).join(" ")})`;
  return vars;
}
const everyPalette = [{ mode: "light" }, { mode: "dark" }, ...palettes.map((p) => ({ palette: p.id }))].map((t) => ({ ...defaultThemeTokens, ...t }));
const report = (failures, ink, ground, what) => {
  const ratio = contrast(ink, ground);
  if (ratio < 4.5) failures.push(`${what} ${ratio.toFixed(2)}`);
};

test("high contrast: text and muted text stay at 4.5:1 on the glass backdrop", () => {
  const mesh = declared("--haki-style-page-backdrop");
  const layers = split(mesh);
  const failures = [];
  for (const theme of everyPalette) {
    const vars = highVars(theme);
    const floor = attributeBlock.match(new RegExp(`data-haki-palette="${theme.palette}"\\] \\{ --haki-mesh-floor: ([\\d.]+)`));
    if (floor) vars["--haki-mesh-floor"] = floor[1];
    const bg = color(vars["--bg"]);
    const blobs = layers.slice(0, 3).map((layer) => {
      const stop = split(layer.slice("radial-gradient(".length, -1))[1];
      const [, from, strength] = stop.match(/^color-mix\(in srgb, (.*) (\d+)%, transparent\) 0$/s);
      return [...paint(from, vars).slice(0, 3), strength / 100];
    });
    const grounds = [bg, ...blobs.map((blob) => over(blob, bg)), blobs.reduce((under, blob) => over(blob, under), bg)];
    for (const name of ["--text", "--text-muted"]) {
      for (const ground of grounds) report(failures, color(vars[name]), ground, `${theme.palette ?? theme.mode} ${name}`);
    }
  }
  assert.deepEqual(failures, []);
});

test("high contrast: text on a glass or liquid overlay stays at 4.5:1 over anything", () => {
  const overlay = presets.match(/--haki-style-overlay-bg: (color-mix\(in srgb, var\(--surface\) 9\d%, transparent\)) !important/)[1];
  const failures = [];
  for (const theme of everyPalette) {
    const vars = highVars(theme);
    // Behind an overlay is the page, dimmed or not: its colour and its text.
    for (const behind of [color(vars["--bg"]), color(vars["--surface"]), color(vars["--ui-primary"])]) {
      report(failures, color(vars["--text-muted"]), over(color(overlay, vars), behind), theme.palette ?? theme.mode);
    }
  }
  assert.deepEqual(failures, []);
});

test("high contrast: muted text stays at 4.5:1 on every neutral ground", () => {
  const failures = [];
  for (const theme of everyPalette) {
    const vars = highVars(theme);
    for (const ground of ["--bg", "--bg-soft", "--surface", "--hover", "--input"]) {
      report(failures, color(vars["--text-muted"]), color(vars[ground]), `${theme.palette ?? theme.mode} ${ground}`);
    }
  }
  assert.deepEqual(failures, []);
});

test("high contrast: status inks and solid status labels reach 4.5:1", () => {
  const failures = [];
  for (const theme of everyPalette) {
    const vars = highVars(theme);
    for (const tone of ["success", "warning", "danger", "info"]) {
      const fill = color(vars[`--ui-${tone}`] ?? vars["--ui-primary"], vars);
      const ink = paint(declared(`--haki-${tone}-ink`), vars);
      for (const name of ["--surface", "--bg"]) {
        const ground = color(vars[name]);
        for (const tint of [0, 0.13]) report(failures, ink, over([...fill.slice(0, 3), tint], ground), `${theme.palette ?? theme.mode} ${tone} on ${name} ${tint}`);
      }
      if (tone !== "info") report(failures, paint(declared(`--haki-on-${tone}`), vars), fill, `${theme.palette ?? theme.mode} solid ${tone}`);
    }
  }
  assert.deepEqual(failures, []);
});

test("high contrast: a gradient button takes one ink for both stops", () => {
  const rule = attributeBlock.match(/\.haki-btn--gradient \{([^}]*)\}/)[1];
  const ink = declared("--haki-gradient-ink", rule);
  const image = declared("background-image", rule);
  const stops = split(image.slice("linear-gradient(".length, -1)).slice(1);
  const pairs = [["#7C3AED", "#EC4899"], ["#0EA5E9", "#10B981"], ["#F05423", "#FF8C42"], ["#000000", "#ffffff"], ["#ff0000", "#00a000"], ["#777777", "#777777"]];
  const steps = [0, 45, 90, 135, 180, 220, 255];
  const some = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`)));
  for (let i = 0; i < some.length; i += 1) pairs.push([some[i], some[(i * 37 + 11) % some.length]]);
  const failures = [];
  for (const [from, to] of pairs) {
    const vars = { "--haki-btn-gradient-from": from, "--haki-btn-gradient-to": to, "--ui-primary": from };
    vars["--haki-gradient-ink"] = ink;
    const label = paint(ink, vars);
    const ends = stops.map((stop) => paint(stop, vars));
    // Mixed in linear light, so no point between is darker or lighter than both ends.
    assert.match(image, / in srgb-linear,/);
    const middle = ends[0].map((c, i) => (i === 3 ? c : encoded((linear(c) + linear(ends[1][i])) / 2)));
    for (const at of [...ends, middle]) report(failures, label, at, `${from} ${to}`);
    const passes = [label].every((c) => contrast(c, color(from)) >= 4.5 && contrast(c, color(to)) >= 4.5);
    if (passes) [from, to].forEach((value, i) => assert.ok(ends[i].every((c, k) => Math.abs(c - color(value)[k]) < 0.01), `${value} is left alone`));
  }
  assert.deepEqual(failures.slice(0, 10), []);
});
