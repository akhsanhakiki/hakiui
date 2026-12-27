import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";
import { iconCodepoints, iconList, iconNames } from "../dist/icons.js";
import { uiStyles, uiStyleVariables } from "../dist/themes.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const list = JSON.parse(read("docs/icons/list.json"));
const names = list.map((icon) => icon.name);
const families = ["rounded", "sharp", "outlined"];
const svgFiles = readdirSync(join(root, "icons-svg"));

test("the set has exactly 2,000 icons with no duplicate names or code points", () => {
  assert.equal(list.length, 2000);
  assert.equal(new Set(names).size, 2000);
  assert.equal(new Set(list.map((icon) => icon.code)).size, 2000);
  assert.deepEqual([...iconNames], names);
  assert.deepEqual(iconList.map((icon) => icon.name), names);
  for (const icon of list) {
    assert.equal(iconCodepoints[icon.name], String.fromCodePoint(parseInt(icon.code, 16)), icon.name);
  }
});

test("each category a designer needs has at least 25 icons", () => {
  for (const category of ["finance", "health", "logistics", "education", "ai", "food", "travel", "home", "energy", "farming", "media", "people", "ui", "weather", "transport", "sport"]) {
    const count = list.filter((icon) => icon.category === category).length;
    assert.ok(count >= 25, `${category} has ${count}`);
  }
});

const parts = [["", list.slice(0, 1000)], ["-2", list.slice(1000)]];

test("every icon is drawn in its font file, with working weight and fill axes", () => {
  for (const family of families) {
    for (const [suffix, icons] of parts) {
      const name = `${family}${suffix}`;
      const font = fontkit.openSync(join(root, `assets/icons/hakiui-icons-${name}.woff2`));
      assert.deepEqual(Object.keys(font.variationAxes).sort(), ["FILL", "wght"], name);
      assert.deepEqual([font.variationAxes.wght.min, font.variationAxes.wght.max], [200, 700], name);
      assert.deepEqual([font.variationAxes.FILL.min, font.variationAxes.FILL.max], [0, 1], name);
      // fvar alone only names the axes; the shapes move only with gvar.
      assert.ok(font.directory.tables.gvar, `${name} has no variation data`);
      const missing = icons.filter((icon) => !font.hasGlyphForCodePoint(parseInt(icon.code, 16))).map((icon) => icon.name);
      assert.deepEqual(missing, [], `${name} is missing ${missing.join(", ")}`);
    }
  }
});

test("every SVG file holds a path for every icon", () => {
  assert.equal(svgFiles.length, 7);
  for (const file of svgFiles) {
    const { viewBox, icons } = JSON.parse(read(`icons-svg/${file}`));
    assert.equal(viewBox, "0 -960 960 960", file);
    assert.deepEqual(Object.keys(icons).sort(), [...names].sort(), file);
    for (const [name, path] of Object.entries(icons)) assert.match(path, /^[Mm][\d\sMmLlHhVvCcSsQqTtAaZz.,-]+$/, `${file} ${name}`);
  }
});

test("every style's family, weight and fill has its SVG file", () => {
  const combos = new Set(["rounded-400"]); // the fallbacks, used by the default style
  for (const style of uiStyles.slice(1)) {
    const v = uiStyleVariables(style, "light");
    const family = v["--haki-style-icon-family"].replace(/"/g, "").split(" ").pop().toLowerCase();
    combos.add(`${family}-${v["--haki-style-icon-weight"]}${v["--haki-style-icon-fill"] === "1" ? "-fill" : ""}`);
  }
  assert.deepEqual([...combos].map((c) => `${c}.json`).sort(), [...svgFiles].sort());
});

test("icons.css ships, resolves its fonts and keeps the style fallbacks", () => {
  const css = read("dist/icons.css");
  const urls = [...css.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 6);
  for (const url of urls) assert.ok(existsSync(join(root, "dist", url)), url);
  assert.equal(css.match(/font-display: block;/g).length, 6);
  const ranges = [...css.matchAll(/unicode-range: ([^;]+);/g)].map((m) => m[1].split(", ").map((r) => r.slice(2).split("-").map((n) => parseInt(n, 16))));
  assert.equal(ranges.length, 3);
  for (const range of ranges) {
    const covered = (icon) => range.some(([from, to = from]) => parseInt(icon.code, 16) >= from && parseInt(icon.code, 16) <= to);
    assert.ok(list.slice(1000).every(covered), "the second file covers its icons");
    assert.ok(!list.slice(0, 1000).some(covered), "the second file never claims a first-file icon");
  }
  assert.match(css, /var\(--haki-style-icon-family, "HakiUI Icons Rounded"\)/);
  assert.match(css, /var\(--haki-style-icon-weight, 400\)/);
  assert.match(css, /var\(--haki-style-icon-fill, 0\)/);
  const pkg = JSON.parse(read("package.json"));
  assert.ok(!pkg.files.some((entry) => entry.startsWith("icons-svg")), "icons-svg stays out of the package");
  assert.ok(pkg.files.includes("LICENSE-ICONS"));
  assert.ok(!pkg.files.includes("!docs/icons"), "the design skill reads docs/icons/list.json from the package");
});
