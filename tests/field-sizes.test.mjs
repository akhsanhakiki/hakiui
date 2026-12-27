/** Input, SearchField, DatePicker, Autocomplete and Dropdown sit side by side: one height and radius per size. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(new URL("../dist/components.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selectors: selector.split(",").map((s) => s.trim()), body }));
/** The last value a plain selector gives a property. */
const value = (selector, property) => rules.filter((r) => r.selectors.includes(selector))
  .flatMap((r) => [...r.body.matchAll(new RegExp(`(?:^|;)\\s*${property}:\\s*([^;]+)`, "g"))].map((m) => m[1].trim())).at(-1);

test("the dropdown trigger matches the input at every size", () => {
  for (const [size, height] of [["", "36px"], ["--sm", "32px"], ["--lg", "40px"]]) {
    assert.equal(value(`.haki-input${size}`, "height") ?? value(".haki-input", "height"), height);
    assert.equal(value(`.haki-dropdown__trigger${size}`, "height"), height);
    assert.equal(value(`.haki-dropdown__trigger${size}`, "border-radius") ?? value(".haki-dropdown__trigger", "border-radius"), value(".haki-input", "border-radius"));
  }
});
