/** A pressed control must scale with its size, and a disabled one must not react. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(new URL("../dist/components.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }));
const size = /(?:^|;)\s*((?:min-|max-)?(?:width|height)|transform|translate)\s*:\s*([^;]+)/g;

test("no pressed size or travel is a fixed length", () => {
  const fixed = [];
  for (const { selector, body } of rules.filter((r) => r.selector.includes(":active"))) {
    for (const [, property, value] of body.matchAll(size)) {
      // A one pixel nudge is the same at every size.
      if (/(?<![\w.-])-?(?!1px)\d*\.?\d+(px|rem|em)\b/.test(value)) fixed.push(`${selector} { ${property}: ${value} }`);
    }
  }
  assert.deepEqual(fixed, []);
});

test("a disabled switch does not stretch when pressed", () => {
  const pressed = rules.filter((r) => r.selector.includes(".haki-switch:active"));
  assert.equal(pressed.length, 2);
  for (const { selector } of pressed) assert.match(selector, /:not\(:disabled\)/);
});

test("the pressed thumb stays inside the pill at every size", () => {
  for (const name of [".haki-switch", ".haki-switch--sm", ".haki-switch--lg"]) {
    const body = rules.find((r) => r.selector === name).body;
    const [w, h, inset] = ["w", "h", "inset"].map((k) => Number(body.match(new RegExp(`--switch-${k}: (\\d+)px`))[1]));
    const thumb = h - inset * 2 + h / 12;
    assert.ok(Math.abs(inset + (w - (h * 13) / 12) + thumb - (w - inset)) < 1e-9, `${name} checked`);
    assert.ok(inset + thumb <= w - inset, `${name} off`);
  }
});
