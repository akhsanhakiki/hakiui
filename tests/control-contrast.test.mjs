/**
 * Non-text contrast (WCAG 1.4.11) of the controls whose state is a shape or a
 * fill, against the card they sit on. The colours are read from the shipped
 * CSS, then evaluated for 6 styles x 4 palettes x light and dark.
 *
 * The card is the style's surface over --bg. Colour meshes behind glass and
 * liquid are not measured.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { color, contrast, over, split } from "./helpers/css-color.mjs";
import { appearanceVariables, defaultThemeTokens } from "../dist/tokens.js";
import { paletteFamilies, resolvePresetTheme, stableStyles } from "../dist/themes.js";

const css = (name) => readFileSync(new URL(`../dist/${name}.css`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const source = (name) => readFileSync(new URL(`../src/${name}.css`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const components = source("components");
const presets = css("presets");

/** The value of `property` in the last rule whose selector list matches `selector`. */
function declared(sheet, selector, property) {
  let found;
  for (const [, selectors, body] of sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!split(selectors).some((s) => selector.test(s))) continue;
    for (const line of split(body, ";")) {
      const at = line.indexOf(":");
      if (at > 0 && line.slice(0, at).trim() === property) found = line.slice(at + 1).trim();
    }
  }
  assert.ok(found, `no ${property} for ${selector}`);
  return found;
}

const rules = {
  offTrack: declared(components, /^\.haki-switch__track$/, "background"),
  onThumb: declared(components, /input:checked \+ \.haki-switch__track \.haki-switch__thumb$/, "background"),
  checkboxBorder: declared(components, /^\.haki-checkbox__box$/, "border"),
  edge: declared(presets, /:is\(\.haki-switch, /, "--haki-control-edge"),
  uncheckedBorder: declared(presets, /input:not\(:checked\):not\(:indeterminate\)/, "border-color"),
  offThumb: declared(presets, /input:not\(:checked\):not\(:disabled\) \+ \.haki-switch__track \.haki-switch__thumb$/, "background"),
  offOutline: declared(presets, /input:not\(:checked\):not\(:disabled\) \+ \.haki-switch__track$/, "box-shadow"),
  tabOutline: declared(presets, /data-haki-style="noir".*\.haki-indicator--surface$/, "outline"),
  softSegment: declared(presets, /data-haki-style="clay".*\.haki-indicator--surface$/, "--haki-segment-bg"),
  softShadow: declared(presets, /data-haki-style="clay".*\.haki-indicator--surface$/, "--haki-segment-shadow"),
  softOutline: declared(presets, /data-haki-style="clay".*\.haki-indicator--surface$/, "outline"),
  softList: declared(presets, /data-haki-style="clay".*\.haki-tabs__list$/, "background"),
};

const families = paletteFamilies();
const cases = [];
for (const style of stableStyles) {
  for (const palette of ["default", "nord", "catppuccin", "gruvbox"]) {
    for (const mode of ["light", "dark"]) {
      const id = palette === "default" ? undefined : families.find((f) => f.id === palette)[mode].id;
      const { variables: vars } = resolvePresetTheme({ ...defaultThemeTokens, mode, style: style.id, palette: id });
      cases.push({ style: style.id, palette, id, mode, vars, name: `${style.id} ${palette} ${mode}` });
    }
  }
}

/** These styles tell the selected segment apart by its label and raise, not a 3:1 edge. */
const raised = ["glass", "liquid", "clay"];

/** Every measured pair: [what, ratio]. */
function measure({ style, vars: theme, high = false }) {
  const bg = color(theme["--bg"], theme);
  const card = over(color(theme["--haki-style-surface-bg"] ?? "var(--surface)", theme), bg);
  const vars = { ...theme };
  const outlined = style !== "default" || high;
  if (outlined) vars["--haki-control-edge"] = rules.edge;
  const on = (value) => over(color(value, vars), card);
  const primary = theme["--ui-primary-bg"] === "var(--ui-gradient)" ? [theme["--ui-primary"], theme["--ui-gradient-to"]] : [theme["--ui-primary"]];
  const track = on(rules.offTrack);
  const thumbStops = split(rules.onThumb.slice(rules.onThumb.indexOf("(") + 1, -1)).slice(1);
  const onThumb = over(color(thumbStops[0], vars), card);
  const pairs = [];
  primary.forEach((fill, i) => {
    const end = i ? " (gradient end)" : "";
    pairs.push([`on: fill against card${end}`, contrast(on(fill), card)]);
    pairs.push([`on: thumb against track${end}`, contrast(onThumb, on(fill))]);
  });
  if (!outlined) {
    pairs.push(["off: switch thumb against track", contrast(on("white"), track)]);
    pairs.push(["off: switch track against card", contrast(track, card)]);
    pairs.push(["off: checkbox and radio outline", contrast(on(rules.checkboxBorder.split(" solid ")[1]), card)]);
  } else {
    const outline = on(rules.offOutline.slice("inset 0 0 0 1px ".length));
    const thumb = on(rules.offThumb);
    pairs.push(["off: switch outline against card", contrast(outline, card)]);
    pairs.push(["off: switch thumb against track", contrast(thumb, track)]);
    const box = style === "brutal" ? theme["--haki-style-control-border"].split(" solid ")[1] : rules.uncheckedBorder;
    pairs.push(["off: checkbox and radio outline", contrast(on(box), card)]);
    if (!raised.includes(style)) pairs.push(["selected segment outline", contrast(on(rules.tabOutline.split(" solid ")[1]), card)]);
    pairs.push(["pressed chip ring", contrast(on("var(--haki-accent-ink)"), card)]);
  }
  return pairs;
}

/**
 * Accepted misses, each one a decision:
 * - HakiUI orange with white, at the lighter end of the brand gradient: the
 *   pair is kept as it is.
 * - The default style keeps its quiet look. In light mode it is unchanged. In
 *   dark mode only the off track became visible; there the white thumb carries
 *   the off state and the outlines are unchanged.
 */
function accepted({ style, palette, mode, name }, what) {
  if (palette === "default" && style !== "noir" && /^on:.*gradient end/.test(what)) return "brand orange with white";
  if (style === "default" && mode === "light" && /^off:/.test(what)) return "default light is unchanged";
  if (style === "default" && mode === "dark" && /track against card|outline/.test(what)) return "default dark keeps a subtle off state";
  return null;
}

test("on and off states keep 3:1 non-text contrast", () => {
  const failures = [];
  for (const c of cases) {
    for (const [what, ratio] of measure(c)) {
      if (ratio < 3 && !accepted(c, what)) failures.push(`${c.name}: ${what} ${ratio.toFixed(2)}`);
    }
  }
  assert.equal(cases.length, 48);
  assert.deepEqual(failures, []);
});

test("high contrast has no accepted misses", () => {
  const failures = [];
  for (const c of cases) {
    const { variables: vars } = resolvePresetTheme({ ...defaultThemeTokens, mode: c.mode, style: c.style, palette: c.id, contrast: "high" });
    for (const [what, ratio] of measure({ style: c.style, vars, high: true })) {
      if (ratio < 3) failures.push(`${c.name}: ${what} ${ratio.toFixed(2)}`);
    }
  }
  assert.deepEqual(failures, []);
});

test("the default dark off track is visible but quiet", () => {
  for (const c of cases.filter((c) => c.style === "default" && c.mode === "dark")) {
    const card = color(c.vars["--surface"], c.vars);
    const ratio = contrast(color(rules.offTrack, c.vars), card);
    assert.ok(ratio >= 1.25 && ratio < 3, `${c.name} ${ratio.toFixed(2)}`);
    assert.ok(contrast(color("white"), card) >= 3, `${c.name} thumb against card`);
  }
});

test("default light keeps its switch colours", () => {
  const { variables } = resolvePresetTheme({ ...defaultThemeTokens, mode: "light" });
  assert.deepEqual(color(variables["--haki-track"], variables), color(variables["--input"], variables));
  assert.equal(variables["--ui-on-primary"], "#ffffff");
  assert.equal(rules.onThumb, "linear-gradient(180deg, var(--ui-on-primary, #fff), color-mix(in srgb, var(--ui-on-primary, #fff) 97%, black))");
});

// WCAG 1.4.11 is met by the labels here: both readable, plus a visible change of
// surface. The plain-HTML list is washed by presets.css; React's list is --bg-soft.
test("glass, liquid and clay identify the selected segment by text and surface", () => {
  // The sliding indicators' own rules are unlayered, so they must read these.
  const components = readFileSync(new URL("../src/components.css", import.meta.url), "utf8");
  assert.match(components, /\.haki-indicator--surface \{[^}]*var\(--haki-segment-bg/);
  assert.match(components, /\.haki-indicator--raised[^{]*\{[^}]*var\(--haki-segment-shadow/);
  assert.match(components, /\.haki-tabs--segmented \.haki-tabs__indicator \{[^}]*var\(--haki-segment-bg[^}]*var\(--haki-segment-shadow/);
  assert.match(rules.softShadow, /rgb\(0 0 0 \/ \.\d+\)/, "the segment casts a shadow");
  const edge = Number(rules.softOutline.match(/var\(--text\) (\d+)%/)[1]);
  assert.ok(edge <= 25, `outline ${edge}%`);
  const failures = [];
  for (const c of cases.filter((c) => raised.includes(c.style))) {
    const vars = c.vars;
    const bg = color(vars["--bg"], vars);
    const card = over(color(vars["--haki-style-surface-bg"], vars), bg);
    const segment = over(color(rules.softSegment, vars), card);
    for (const [list, value] of [["HTML", rules.softList], ["React", "var(--bg-soft)"]]) {
      const behind = over(color(value, vars), card);
      for (const [what, ratio, least] of [
        ["selected label", contrast(color(vars["--haki-accent-ink"], vars), segment), 4.5],
        ["other label", contrast(color(vars["--text-muted"], vars), behind), 4.5],
        ["surface change", contrast(segment, behind), 1.05],
      ]) if (ratio < least) failures.push(`${c.name} ${list}: ${what} ${ratio.toFixed(2)}`);
    }
  }
  assert.deepEqual(failures, []);
});

// theme.css re-declares the light var() values on any element with an inline
// --ui-* style, dark or not, so those values must read the same in both modes.
test("appearance values that reference variables do not differ by mode", () => {
  const light = appearanceVariables("light");
  const dark = appearanceVariables("dark");
  for (const [key, value] of Object.entries(light)) {
    if (value.includes("var(")) assert.equal(dark[key], value, key);
  }
});
