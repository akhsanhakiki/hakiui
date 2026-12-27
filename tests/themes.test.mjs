import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { HakiProvider } from "../dist/theme-provider.js";
import { defaultThemeTokens, resolveThemeVariables, darkNeutrals, lightNeutrals } from "../dist/tokens.js";
import {
  accents,
  contrastRatio,
  palettes,
  paletteCounterpart,
  paletteFamilies,
  resolvePresetTheme,
  stableStyles,
  STYLE_VARIABLES,
  themeInitScript,
  uiStyleKnobs,
  uiStyleVariables,
  uiStyles,
  getUiStyle,
} from "../dist/themes.js";

const themesCss = readFileSync(new URL("../dist/themes.css", import.meta.url), "utf8");
const presetsCss = readFileSync(new URL("../dist/presets.css", import.meta.url), "utf8");
const render = (theme) =>
  new JSDOM(renderToStaticMarkup(React.createElement(HakiProvider, { initialTheme: { ...defaultThemeTokens, ...theme } }, "x"))).window.document.querySelector("div");

/** Splits a selector list on commas outside parentheses. */
const topLevel = (list) => {
  const parts = [];
  let depth = 0, current = "";
  for (const ch of list) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { parts.push(current.trim()); current = ""; } else current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
};

/** The declarations of every block whose selector list contains `selector`. */
const declarationsFor = (css, selector) => {
  const out = new Map();
  for (const match of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = topLevel(match[1]);
    if (!selectors.includes(selector)) continue;
    for (const line of match[2].split(";\n")) {
      const i = line.indexOf(":");
      if (i > 0) out.set(line.slice(0, i).trim(), line.slice(i + 1).trim().replace(/;$/, ""));
    }
  }
  return out;
};

test("every non-default style fills the whole --haki-style-* contract in both modes", () => {
  for (const style of uiStyles) {
    if (style.id === "default") continue;
    for (const mode of ["light", "dark"]) {
      const vars = uiStyleVariables(style, mode);
      const missing = STYLE_VARIABLES.filter((key) => !(key in vars));
      assert.deepEqual(missing, [], `${style.id} ${mode} is missing ${missing.join(", ")}`);
    }
  }
  assert.deepEqual(stableStyles.map((s) => s.id), ["default", "glass", "liquid", "clay", "brutal", "noir"]);
  assert.ok(stableStyles.every((s) => s.status === "stable"));
  assert.ok(uiStyles.filter((s) => !stableStyles.includes(s)).every((s) => s.status === "experimental"));
});

test("the default style and an empty theme change nothing", () => {
  for (const mode of ["light", "dark"]) {
    const base = resolveThemeVariables({ ...defaultThemeTokens, mode });
    assert.deepEqual(resolvePresetTheme({ ...defaultThemeTokens, mode }).variables, base);
    const preset = resolvePresetTheme({ ...defaultThemeTokens, mode, style: "default" });
    assert.deepEqual(preset.variables, base);
    assert.equal(preset.attributes["data-haki-style"], "default");
  }
  // Without a style, presets.css matches nothing: every rule is scoped to a non-default style.
  // The high-contrast section at the end is opt-in (or the system's preference).
  const rules = presetsCss.split("---------- high contrast")[0].replace(/\/\*[\s\S]*?\*\//g, "");
  for (const match of rules.matchAll(/([^{}@]+)\{[^{}]*\}/g)) {
    const selectors = match[1].trim();
    if (!selectors || selectors.startsWith(".haki-page-backdrop") || selectors.startsWith("[data-haki-switching]") || selectors.startsWith("@")) continue;
    for (const selector of topLevel(selectors)) {
      assert.match(selector, /data-haki-style/, `unscoped preset rule: ${selector.trim()}`);
    }
  }
});

test("HakiProvider and themes.css agree for styles, accents and palettes", () => {
  for (const style of stableStyles.slice(1)) {
    for (const mode of ["light", "dark"]) {
      const el = render({ mode, style: style.id });
      assert.equal(el.getAttribute("data-haki-style"), style.id);
      const css = declarationsFor(themesCss, mode === "light" ? `[data-haki-style="${style.id}"]` : `.dark[data-haki-style="${style.id}"]`);
      for (const [key, value] of Object.entries(uiStyleVariables(style, mode))) {
        assert.equal(el.style.getPropertyValue(key), value, `${style.id} ${mode} provider ${key}`);
        assert.equal(css.get(key), value, `${style.id} ${mode} CSS ${key}`);
      }
    }
  }
  for (const accent of accents) {
    for (const mode of ["light", "dark"]) {
      const el = render({ mode, accent: accent.id });
      const tone = mode === "dark" ? accent.dark : accent.light;
      assert.equal(el.getAttribute("data-haki-accent"), accent.id);
      assert.equal(el.style.getPropertyValue("--ui-primary"), tone.primary);
      const css = declarationsFor(themesCss, mode === "light" ? `[data-haki-accent="${accent.id}"]` : `.dark[data-haki-accent="${accent.id}"]`);
      assert.equal(css.get("--ui-primary"), tone.primary, `${accent.id} ${mode} CSS primary`);
    }
  }
  const shared = declarationsFor(themesCss, "[data-haki-palette]");
  for (const palette of palettes) {
    const el = render({ palette: palette.id });
    assert.ok(el.classList.contains(palette.mode), `${palette.id} sets its mode`);
    const own = declarationsFor(themesCss, `[data-haki-palette="${palette.id}"]`);
    for (const key of ["--bg", "--surface", "--text", "--ui-primary", "--chart-2"]) {
      const value = el.style.getPropertyValue(key);
      assert.equal(own.get(key) ?? shared.get(key), value, `${palette.id} ${key}`);
    }
  }
});

test("palette text roles and accent tones meet contrast targets", () => {
  for (const palette of palettes) {
    const r = palette.roles;
    for (const [fg, bg, label] of [[r.text, r.bg, "text/bg"], [r.textMuted, r.bg, "muted/bg"], [r.text, r.surface, "text/surface"], [r.textMuted, r.surface, "muted/surface"]]) {
      assert.ok(contrastRatio(fg, bg) >= 4.5, `${palette.id} ${label} ${contrastRatio(fg, bg).toFixed(2)}`);
    }
  }
  for (const accent of accents) {
    assert.ok(contrastRatio(accent.dark.primary, darkNeutrals.bg) >= 4.5, `${accent.id} dark tone reads as text`);
    assert.ok(contrastRatio(accent.light.primary, lightNeutrals.bg) >= 3, `${accent.id} light tone meets non-text contrast`);
  }
  assert.equal(accents[0].light.primary, defaultThemeTokens.primaryColor, "HakiUI orange stays the first accent");
});

test("palette families pair light and dark variants for the mode toggle", () => {
  const families = paletteFamilies();
  assert.ok(families.length >= 10);
  for (const family of families) {
    assert.ok(family.light && family.dark, `${family.id} has both modes`);
    assert.equal(paletteCounterpart(family.light.id, "dark").id, family.dark.id);
    assert.equal(paletteCounterpart(family.dark.id, "light").id, family.light.id);
  }
  assert.equal(families.find((f) => f.id === "catppuccin").dark.id, "catppuccin-mocha");
});

test("style knobs map to variables and leave an untuned style alone", () => {
  const glass = getUiStyle("glass");
  assert.deepEqual(uiStyleKnobs(glass, undefined, "light"), {});
  assert.deepEqual(uiStyleKnobs(glass, { brutal: { borderWidth: 4 } }, "light"), {}, "knobs for another style are ignored");
  const tuned = uiStyleKnobs(glass, { glass: { blur: 12, opacity: 0.1 } }, "light");
  assert.equal(tuned["--haki-style-surface-filter"], "blur(12px) saturate(160%)");
  assert.match(tuned["--haki-style-surface-bg"], / 45%,/, "opacity is clamped so text stays readable");
  const brutal = uiStyleKnobs(getUiStyle("brutal"), { brutal: { borderWidth: 3, shadowX: 6, shadowY: 6, press: "sink" } }, "dark");
  assert.equal(brutal["--haki-style-surface-border"], "3px solid var(--text)");
  assert.equal(brutal["--haki-style-surface-shadow"], "6px 6px 0 0 var(--text)");
  assert.equal(brutal["--haki-style-control-shadow-active"], "0 0 0 0 var(--text)");
  assert.equal(brutal["--haki-style-control-transform-active"], "translate(5px, 5px)");
  const noir = uiStyleKnobs(getUiStyle("noir"), { noir: { serifDisplay: false, accent: "#E11D2E" } }, "light");
  assert.equal(noir["--haki-style-font-display"], "var(--ui-font)");
  assert.equal(noir["--haki-style-focus-outline"], "2px solid #E11D2E");
  const el = render({ style: "clay", styleOptions: { clay: { radius: 20 } } });
  assert.equal(el.style.getPropertyValue("--haki-radius-card"), "20px");
  const liquid = resolvePresetTheme({ ...defaultThemeTokens, style: "liquid", styleOptions: { liquid: { refraction: true } } });
  assert.equal(liquid.attributes["data-haki-refract"], "");
});

test("palette wins over accent, accent wins over primaryColor", () => {
  const both = resolvePresetTheme({ ...defaultThemeTokens, palette: "nord", accent: "pink" });
  assert.equal(both.accent, undefined);
  assert.equal(both.attributes["data-haki-accent"], undefined);
  assert.equal(both.variables["--ui-primary"], palettes.find((p) => p.id === "nord").roles.primary);
  const accent = resolvePresetTheme({ ...defaultThemeTokens, primaryColor: "#123456", accent: "blue" });
  assert.equal(accent.variables["--ui-primary"], "#2563EB");
});

test("portals copy the theme attributes of their trigger", async () => {
  const result = await build({ entryPoints: [new URL("../src/lib/resolve-menu-portal-tokens.ts", import.meta.url).pathname], bundle: true, platform: "node", format: "esm", write: false });
  const { resolvePortalAttributes } = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
  const doc = new JSDOM('<div data-haki-palette="nord" data-haki-style="glass"><section data-haki-accent="blue"><button id="t"></button></section></div>').window.document;
  assert.deepEqual(resolvePortalAttributes(doc.getElementById("t")), { "data-haki-style": "glass", "data-haki-palette": "nord", "data-haki-accent": "blue" });
  assert.deepEqual(resolvePortalAttributes(null), {});
  const runtime = readFileSync(new URL("../dist/hakiui.js", import.meta.url), "utf8");
  for (const key of ["--haki-style-overlay-bg", "--haki-style-surface-border", "data-haki-style"]) assert.ok(runtime.includes(key), `hakiui.js portals copy ${key}`);
});

test("themeInitScript restores the saved theme on <html> before paint", () => {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { runScripts: "outside-only", url: "https://example.test/" });
  dom.window.localStorage.setItem("hakiui-theme", JSON.stringify({ palette: "catppuccin-mocha", style: "glass", accent: "blue", mode: "dark" }));
  dom.window.eval(themeInitScript());
  const html = dom.window.document.documentElement;
  assert.equal(html.getAttribute("data-haki-palette"), "catppuccin-mocha");
  assert.equal(html.getAttribute("data-haki-style"), "glass");
  assert.equal(html.getAttribute("data-haki-accent"), "blue");
  assert.ok(html.classList.contains("dark"));
  const broken = new JSDOM("<!doctype html><html></html>", { runScripts: "outside-only", url: "https://example.test/" });
  broken.window.localStorage.setItem("hakiui-theme", "{not json");
  assert.doesNotThrow(() => broken.window.eval(themeInitScript()));
});

test("every style's icon and motion variables are usable values", () => {
  for (const style of uiStyles.slice(1)) {
    for (const mode of ["light", "dark"]) {
      const v = uiStyleVariables(style, mode);
      assert.match(v["--haki-style-icon-family"], /^"HakiUI Icons (Rounded|Sharp|Outlined)"$/, style.id);
      const weight = Number(v["--haki-style-icon-weight"]);
      assert.ok(weight >= 200 && weight <= 700, `${style.id} weight ${weight} is on the font's wght axis`);
      assert.match(v["--haki-style-icon-fill"], /^[01]$/, style.id);
      assert.match(v["--haki-style-motion-duration"], /^\d+ms$/, style.id);
      assert.match(v["--haki-style-motion-distance"], /^\d+px$/, style.id);
      assert.ok(Number(v["--haki-style-motion-scale"]) > 0 && Number(v["--haki-style-motion-scale"]) <= 1, style.id);
      assert.match(v["--haki-style-motion-ease"], /^cubic-bezier\([^)]+\)$/, style.id);
    }
  }
});

test("reduced motion wins over the style's motion values", () => {
  const css = presetsCss.replace(/\/\*[\s\S]*?\*\//g, "");
  const scoped = '[data-haki-style]:not([data-haki-style="default"])';
  const motion = ["duration", "distance", "scale", "ease"].map((k) => `--haki-style-motion-${k}`);
  const check = (source, selector, duration) => {
    const vars = declarationsFor(source, selector);
    for (const key of motion) assert.match(vars.get(key) ?? "", /!important$/, `${selector} ${key} beats the provider's inline value`);
    assert.equal(vars.get("--haki-style-motion-duration"), `${duration} !important`, selector);
    assert.equal(vars.get("--haki-style-motion-distance"), "0px !important", selector);
    assert.equal(vars.get("--haki-style-motion-scale"), "1 !important", selector);
  };
  // The declaration lines are split on ";\n", so give each block one per line.
  const lines = css.replace(/;\s*/g, ";\n");
  for (const [value, duration] of [["reduced", "150ms"], ["none", "0ms"]]) {
    const attr = `[data-haki-motion="${value}"]`;
    check(lines, `${attr}${scoped}`, duration);
    check(lines, `${attr} ${scoped}`, duration);
    check(lines, `${scoped} ${attr}`, duration);
  }
  const os = [...lines.matchAll(/@media \(prefers-reduced-motion: reduce\) \{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].map((m) => m[1]).join("\n");
  check(os, scoped, "150ms");
});

test("presets.css ships accessibility fallbacks for translucent styles", () => {
  for (const query of ["prefers-reduced-transparency: reduce", "prefers-contrast: more", "prefers-reduced-motion: reduce", "@supports not"]) {
    assert.ok(presetsCss.includes(query), `presets.css handles ${query}`);
  }
  assert.ok(!readFileSync(new URL("../dist/themes.js", import.meta.url), "utf8").startsWith('"use client"'), "themes entry is React-free");
});

test("theme changes pause transitions for one frame", async () => {
  const dom = new JSDOM('<div id="app"></div>', { pretendToBeVisual: true });
  const previous = { window: globalThis.window, document: globalThis.document, requestAnimationFrame: globalThis.requestAnimationFrame, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  const frames = [];
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, requestAnimationFrame: (cb) => frames.push(cb), IS_REACT_ACT_ENVIRONMENT: true });
  try {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { useTheme } = await import("../dist/theme-provider.js");
    let set;
    const Probe = () => { set = useTheme().setTheme; return null; };
    const root = createRoot(document.getElementById("app"));
    await act(async () => root.render(React.createElement(HakiProvider, { initialTheme: defaultThemeTokens }, React.createElement(Probe))));
    const el = document.querySelector("#app > div");
    assert.equal(el.hasAttribute("data-haki-switching"), false, "first render does not pause");
    await act(async () => set((t) => ({ ...t, style: "clay" })));
    assert.equal(el.getAttribute("data-haki-style"), "clay");
    assert.equal(el.hasAttribute("data-haki-switching"), true, "switch pauses transitions");
    while (frames.length) frames.shift()();
    assert.equal(el.hasAttribute("data-haki-switching"), false, "transitions come back after two frames");
    await act(async () => root.unmount());
  } finally {
    Object.assign(globalThis, previous);
  }
  assert.match(presetsCss, /\[data-haki-switching\][^{]*\{\s*transition: none !important;/);
  assert.ok(!/background-attachment:\s*fixed\s*;/.test(presetsCss), "page backdrop is a composited layer, not a fixed background");
});

test("buttons on saturated brand colours keep white labels", async () => {
  const { onPrimary } = await import("../dist/tokens.js");
  for (const hex of ["#F05423", "#2563EB", "#7C3AED", "#DC2626", "#D97706", "#16A34A", "#0D9488", "#4B8BF5"]) {
    assert.equal(onPrimary(hex), "#ffffff", `${hex} keeps white`);
  }
  for (const hex of ["#F59E0B", "#22C55E", "#F4F1A4", "#cba6f7"]) assert.equal(onPrimary(hex), "#121614", `${hex} gets dark text`);
  for (const accent of accents) {
    const light = resolvePresetTheme({ ...defaultThemeTokens, accent: accent.id, mode: "light" });
    assert.equal(light.variables["--ui-on-primary"], onPrimary(accent.light.primary), `${accent.id} label follows the primary, not the gradient end`);
  }
  assert.equal(resolveThemeVariables(defaultThemeTokens)["--ui-on-primary"], "#ffffff");
});
