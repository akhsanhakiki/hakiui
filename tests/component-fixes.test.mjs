// Autocomplete keys, list roles, Table options, Sidebar folding and the contrast of focus rings and solid badges.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import React, { act } from "react";
import { color, contrast } from "./helpers/css-color.mjs";

const dom = new JSDOM("<!doctype html><body></body>", { pretendToBeVisual: true, runScripts: "outside-only" });
for (const name of ["window", "document", "Node", "Element", "HTMLElement", "Event", "KeyboardEvent", "MouseEvent"]) globalThis[name] = name === "window" ? dom.window : dom.window[name];
for (const name of ["getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame"]) globalThis[name] = dom.window[name].bind(dom.window);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// After the globals: React looks at them once, when it loads.
const { createRoot } = await import("react-dom/client");
const { renderToStaticMarkup } = await import("react-dom/server");
const { Autocomplete } = await import("../dist/autocomplete.js");
const { Dropdown } = await import("../dist/dropdown.js");
const { Sidebar, SidebarItem, SidebarSection } = await import("../dist/sidebar.js");
const { Table, TableCell, TableColumn, TableHeader, TableBody, TableRow } = await import("../dist/table.js");
const { appearanceVariables, defaultThemeTokens } = await import("../dist/tokens.js");
const { paletteFamilies, resolvePresetTheme } = await import("../dist/themes.js");

const h = React.createElement;
const wait = (ms) => act(() => new Promise((done) => setTimeout(done, ms)));
const press = async (target, key) => {
  await act(async () => target.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })));
};
const options = ["Bandung", "Jakarta", "Jambi"].map((label) => ({ label, value: label.toLowerCase() }));

async function mount(element) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  await act(async () => root.render(element));
  return { host, done: async () => { await act(async () => root.unmount()); host.remove(); } };
}

test("React Autocomplete works from the keyboard and says what is active", async () => {
  const picked = [];
  const { host, done } = await mount(h(Autocomplete, { label: "City", options, onChange: (v) => picked.push(v) }));
  const input = host.querySelector("input");
  const active = () => document.getElementById(input.getAttribute("aria-activedescendant"))?.textContent;
  assert.equal(host.querySelector("label").htmlFor, input.id);
  assert.equal(input.getAttribute("aria-expanded"), "false");
  await act(async () => input.focus());
  await wait(60);
  assert.equal(input.getAttribute("aria-expanded"), "true");
  assert.equal(document.getElementById(input.getAttribute("aria-controls")).getAttribute("role"), "listbox");
  await press(input, "ArrowDown");
  assert.equal(active(), "Bandung");
  await press(input, "ArrowUp");
  assert.equal(active(), "Jambi", "wraps");
  await press(input, "ArrowUp");
  await press(input, "Enter");
  assert.deepEqual(picked, ["jakarta"]);
  assert.equal(document.activeElement, input, "focus stays in the field");
  await wait(700);
  assert.equal(input.value, "Jakarta");
  await press(input, "ArrowDown");
  await wait(60);
  assert.equal(active(), "Jakarta", "opens on the current choice");
  await press(input, "Escape");
  assert.equal(input.getAttribute("aria-expanded"), "false");
  assert.deepEqual(picked, ["jakarta"]);
  await done();
});

test("React Dropdown lists options with their selected state", async () => {
  const { host, done } = await mount(h(Dropdown, { "aria-label": "City", options, value: "jakarta" }));
  const trigger = host.querySelector("button");
  await press(trigger, "ArrowDown");
  await wait(60);
  const list = document.getElementById(trigger.getAttribute("aria-controls"));
  assert.equal(list.getAttribute("role"), "listbox");
  assert.deepEqual([...list.querySelectorAll("[role=option]")].map((o) => o.getAttribute("aria-selected")), ["false", "true", "false"]);
  await done();
});

test("HTML Dropdown and Autocomplete carry the same roles", () => {
  const page = new JSDOM(`<div class="haki-dropdown" data-haki-dropdown><button data-haki-dropdown-trigger aria-label="City"></button>
    <div data-haki-dropdown-menu><button data-haki-dropdown-item="a" aria-current="true">A</button><button data-haki-dropdown-item="b">B</button></div></div>
    <div data-haki-autocomplete data-options='${JSON.stringify(options)}'><input aria-label="Town"></div>`, { runScripts: "outside-only", pretendToBeVisual: true });
  const d = page.window.document;
  page.window.eval(readFileSync(new URL("../src/hakiui.js", import.meta.url), "utf8"));
  d.dispatchEvent(new page.window.Event("DOMContentLoaded"));
  assert.equal(d.querySelector("[data-haki-dropdown-menu]").getAttribute("role"), "listbox");
  assert.deepEqual([...d.querySelectorAll("[data-haki-dropdown-item]")].map((o) => o.getAttribute("aria-selected")), ["true", "false"]);
  const input = d.querySelector("input");
  input.dispatchEvent(new page.window.Event("focus"));
  input.dispatchEvent(new page.window.KeyboardEvent("keydown", { key: "ArrowUp" }));
  assert.match(d.getElementById(input.getAttribute("aria-activedescendant")).textContent, /Jambi/);
  assert.equal(d.getElementById(input.getAttribute("aria-controls")).getAttribute("role"), "listbox");
});

test("Table takes compact rows and numeric columns", () => {
  const html = renderToStaticMarkup(h(Table, { density: "compact" },
    h(TableHeader, null, h(TableColumn, { numeric: true }, "Total")),
    h(TableBody, null, h(TableRow, null, h(TableCell, { numeric: true }, "12"), h(TableCell, null, "Paid")))));
  assert.match(html, /haki-table--compact/);
  assert.equal(html.match(/data-numeric="true"/g).length, 2);
});

test("a folded Sidebar keeps its logo, its names and its icon column", () => {
  const draw = (collapsed, props) => renderToStaticMarkup(h(Sidebar, { collapsed, onCollapsedChange() {}, logo: h("i", { id: "logo" }), header: "Acme", ...props },
    h(SidebarSection, { title: "Work" }, h(SidebarItem, { icon: h("b") }, h("em", null, "Orders")))));
  const [open, folded] = [draw(false), draw(true)];
  for (const html of [open, folded]) {
    assert.match(html, /id="logo"/);
    assert.match(html, /Orders/);
    assert.match(html, /min-h-9 px-\[11px\] py-2/);
    assert.match(html, /Work/, "the title keeps its height");
  }
  assert.doesNotMatch(folded, /Acme/);
  assert.match(folded, /aria-expanded="false"/);
  assert.match(open, /haki-sidebar-surface/);
  assert.doesNotMatch(draw(false, { variant: "plain" }), /haki-sidebar-surface/);
});

test("the field focus ring keeps 3:1 on its fill in every palette", () => {
  const misses = [];
  for (const mode of ["light", "dark"]) {
    for (const palette of [undefined, ...paletteFamilies().map((f) => f[mode]?.id).filter(Boolean)]) {
      const { variables: v } = resolvePresetTheme({ ...defaultThemeTokens, mode, palette });
      const ratio = contrast(color("var(--haki-border-active)", v), color("var(--input)", v));
      if (ratio < 3) misses.push(`${palette ?? mode} ${ratio.toFixed(2)}`);
    }
  }
  assert.deepEqual(misses, []);
});
