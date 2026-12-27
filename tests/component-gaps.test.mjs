// Dropdown keyboard, controlled Tabs, Drawer close size and Button links, in React, Svelte and HTML.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { JSDOM } from "jsdom";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { compile } from "svelte/compiler";
import { Button } from "../dist/button.js";
import { Drawer } from "../dist/drawer.js";
import { Dropdown } from "../dist/dropdown.js";
import { Tabs } from "../dist/tabs.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const h = React.createElement;
const tick = (ms = 0) => new Promise((done) => setTimeout(done, ms));

const dom = new JSDOM("<!doctype html><body></body>", { pretendToBeVisual: true });
const globals = ["window", "document", "Node", "Element", "HTMLElement", "Text", "Comment", "DocumentFragment", "Event", "KeyboardEvent", "MouseEvent", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame"];
for (const name of globals) {
  const value = name === "window" ? dom.window : dom.window[name];
  globalThis[name] = /^(get|request|cancel)/.test(name) ? value.bind(dom.window) : value;
}
for (const name of ["Node", "Element", "HTMLMediaElement", "Text"]) globalThis[name] ??= dom.window[name];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const press = (key, target = document.activeElement) =>
  target.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
const focused = () => document.activeElement.textContent.replace("✓", "").trim();
const options = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blocked", label: "Blocked", disabled: true },
  { value: "blueberry", label: "Blueberry" },
  { value: "cherry", label: "Cherry" },
];

/** The same keys, whichever implementation drew the list. `run` presses one and settles. */
async function checkKeys(trigger, run) {
  trigger.focus();
  await run("ArrowDown");
  assert.equal(focused(), "Banana", "opens on the current choice");
  await run("ArrowDown");
  assert.equal(focused(), "Blueberry", "skips the disabled option");
  await run("ArrowUp");
  assert.equal(focused(), "Banana");
  await run("End");
  assert.equal(focused(), "Cherry");
  await run("ArrowDown");
  assert.equal(focused(), "Apple", "wraps");
  await run("Home");
  assert.equal(focused(), "Apple");
  await run("c");
  assert.equal(focused(), "Cherry");
  await tick(520);
  await run("b");
  assert.equal(focused(), "Banana");
  await run("b");
  assert.equal(focused(), "Blueberry", "a repeated letter steps on");
  await tick(520);
  for (const key of "blu") await run(key);
  assert.equal(focused(), "Blueberry", "typing part of a name");
}

async function mount(element) {
  const host = document.body.appendChild(document.createElement("div"));
  const app = createRoot(host);
  await act(async () => app.render(element));
  return { host, render: (next) => act(async () => app.render(next)), async done() { await act(async () => app.unmount()); host.remove(); } };
}

test("React Dropdown: arrows, Home, End and typing", async () => {
  const view = await mount(h(Dropdown, { options, defaultValue: "banana", "aria-label": "Fruit" }));
  const trigger = view.host.querySelector("button");
  const run = async (key) => { await act(async () => { press(key); }); await act(() => tick(60)); };
  await checkKeys(trigger, run);
  await run("Tab");
  assert.equal(document.activeElement, trigger, "Tab leaves from the trigger");
  assert.equal(trigger.getAttribute("aria-expanded") === "true" && document.querySelector('.haki-menu-panel[data-state="open"]') !== null, false);
  await view.done();
});

test("React Tabs: uncontrolled as before, controlled with value and onChange", async () => {
  const items = ["one", "two", "three"].map((id) => ({ id, label: id, content: `${id} panel` }));
  const picked = [];
  const view = await mount(h(Tabs, { items, onChange: (id) => picked.push(id) }));
  const tab = (name) => [...view.host.querySelectorAll('[role="tab"]')].find((b) => b.textContent === name);
  const selected = () => view.host.querySelector('[aria-selected="true"]').textContent;
  await act(async () => tab("two").click());
  assert.equal(selected(), "two");
  await view.render(h(Tabs, { items, value: "three", onChange: (id) => picked.push(id) }));
  assert.equal(selected(), "three");
  await act(async () => tab("one").click());
  assert.equal(selected(), "three", "stays until the owner changes value");
  assert.deepEqual(picked, ["two", "one"]);
  await act(async () => { press("Home", tab("three")); });
  assert.deepEqual(picked, ["two", "one", "one"]);
  await view.done();
});

test("React Button: href renders a link with the same classes", async () => {
  const view = await mount(h("div", null,
    h(Button, { variant: "outline", size: "lg" }, "Button"),
    h(Button, { variant: "outline", size: "lg", href: "/docs", target: "_blank" }, "Link"),
    h(Button, { href: "/no", disabled: true }, "Off")));
  const [button] = view.host.querySelectorAll("button");
  const [link, off] = view.host.querySelectorAll("a");
  assert.equal(link.className, button.className);
  assert.equal(link.getAttribute("href"), "/docs");
  assert.equal(link.getAttribute("rel"), "noopener noreferrer");
  assert.equal(link.hasAttribute("type"), false);
  assert.equal(off.hasAttribute("href"), false);
  assert.equal(off.getAttribute("aria-disabled"), "true");
  assert.equal(off.getAttribute("role"), "link");
  await view.done();
});

test("Drawer close button is 40px, 44px on touch", async () => {
  const view = await mount(h(Drawer, { isOpen: true, onClose() {}, title: "Filters" }, "Body"));
  assert.ok(view.host.querySelector('button[aria-label="Close"]').classList.contains("haki-drawer__close"));
  await view.done();
  const css = read("src/components.css");
  assert.match(css, /\.haki-drawer__close \{[^}]*width:2\.5rem; height:2\.5rem/);
  assert.match(css, /pointer: coarse\) \{\s*\.haki-drawer__close \{ width:2\.75rem; height:2\.75rem/);
  assert.match(read("dist/hakiui.css"), /haki-drawer__close/);
});

test("a disabled link button gets no hover or press change", () => {
  const css = read("src/components.css");
  for (const rule of css.match(/^\.haki-btn[^{\n]*:not\(:disabled\)[^{\n]*(?=\{)/gm)) {
    for (const selector of rule.split(",").filter((s) => s.includes(".haki-btn") && /:(hover|active)/.test(s))) {
      assert.match(selector, /:not\(\[aria-disabled="true"\]\)/, selector);
    }
  }
  assert.match(css, /\.haki-btn \{[\s\S]*?text-decoration: none;/);
});

// ------------------------------------------------------------------ HTML
function page(body) {
  const view = new JSDOM(`<!doctype html><body>${body}</body>`, { runScripts: "outside-only", pretendToBeVisual: true });
  view.window.eval(read("dist/hakiui.js"));
  view.window.HakiUI.init(view.window.document);
  return view.window;
}

test("HTML Dropdown: the same keys", async () => {
  const w = page(`<div class="haki-dropdown" data-haki-dropdown>
    <button data-haki-dropdown-trigger>Fruit</button>
    <div data-haki-dropdown-menu hidden>${options.map((o) => `<button data-haki-dropdown-item="${o.value}"${o.disabled ? " disabled" : ""}${o.value === "banana" ? ' aria-current="true"' : ""}>${o.label}</button>`).join("")}</div>
  </div>`);
  const trigger = w.document.querySelector("[data-haki-dropdown-trigger]");
  trigger.focus();
  const send = (key) => w.document.activeElement.dispatchEvent(new w.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  const previous = globalThis.document;
  globalThis.document = w.document;
  try {
    await checkKeys(trigger, async (key) => send(key));
    send("Escape");
    assert.equal(w.document.activeElement, trigger);
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
  } finally { globalThis.document = previous; }
});

const tabsMarkup = (attributes = "") => `<div class="haki-tabs" ${attributes}>
  <div class="haki-tabs__list" role="tablist">
    <button class="haki-tabs__tab" data-haki-tab="a" aria-selected="true">A</button>
    <button class="haki-tabs__tab" data-haki-tab="b">B</button>
    <button class="haki-tabs__tab" data-haki-tab="c">C</button>
  </div>
  <div data-haki-panel="a">A</div><div data-haki-panel="b">B</div><div data-haki-panel="c">C</div>
</div>`;
const shown = (doc) => [...doc.querySelectorAll("[data-haki-panel]")].filter((p) => !p.hidden).map((p) => p.dataset.hakiPanel);

test("HTML Tabs: data-value controls them from outside", async () => {
  const w = page(tabsMarkup('data-haki-tabs data-value="b"'));
  const box = w.document.querySelector("[data-haki-tabs]");
  const picked = [];
  box.addEventListener("hakiui:tabchange", (event) => picked.push(event.detail.id));
  assert.deepEqual(shown(w.document), ["b"]);
  box.setAttribute("data-value", "c");
  await tick();
  assert.deepEqual(shown(w.document), ["c"]);
  assert.deepEqual(picked, [], "setting the value is not a user change");
  w.document.querySelector('[data-haki-tab="a"]').click();
  assert.equal(box.getAttribute("data-value"), "a");
  assert.deepEqual(picked, ["a"]);
  w.document.querySelector('[data-haki-tab="a"]').dispatchEvent(new w.KeyboardEvent("keydown", { key: "End", bubbles: true }));
  assert.deepEqual(shown(w.document), ["c"]);
});

test("HTML Tabs without data-value keep their behaviour", () => {
  const w = page(tabsMarkup("data-haki-tabs"));
  assert.deepEqual(shown(w.document), ["a"]);
  w.document.querySelector('[data-haki-tab="b"]').click();
  assert.deepEqual(shown(w.document), ["b"]);
  assert.equal(w.document.querySelector("[data-haki-tabs]").hasAttribute("data-value"), false);
});

// ------------------------------------------------------------------ Svelte
const work = mkdtempSync(join(tmpdir(), "haki-gaps-"));
after(() => rmSync(work, { recursive: true, force: true }));

const entry = `
export { mount, unmount, flushSync } from "svelte";
export { default as Dropdown } from "./Dropdown.svelte";
export { default as Tabs } from "./Tabs.svelte";
export { default as Button } from "./Button.svelte";
`;
let svelte;
async function loadSvelte() {
  if (svelte) return svelte;
  await build({
    stdin: { contents: entry, resolveDir: join(root, "src/svelte"), loader: "js" },
    bundle: true, format: "esm", outfile: join(work, "svelte.mjs"), conditions: ["browser"], nodePaths: [join(root, "node_modules")],
    plugins: [{ name: "svelte", setup: (b) => b.onLoad({ filter: /\.svelte$/ }, ({ path }) => ({
      contents: compile(readFileSync(path, "utf8"), { filename: path, css: "injected" }).js.code,
      loader: "js", resolveDir: dirname(path),
    })) }],
  });
  return (svelte = await import(pathToFileURL(join(work, "svelte.mjs")).href));
}

test("Svelte Dropdown: the same keys", async () => {
  const s = await loadSvelte();
  const target = document.body.appendChild(document.createElement("div"));
  const app = s.mount(s.Dropdown, { target, props: { options, value: "banana" } });
  s.flushSync();
  const trigger = target.querySelector("button");
  await checkKeys(trigger, async (key) => { press(key); await tick(5); });
  press("Tab");
  await tick(5);
  assert.equal(document.activeElement, trigger);
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
  s.unmount(app);
  target.remove();
});

test("Svelte Tabs: value and onChange drive the slot markup", async () => {
  const s = await loadSvelte();
  const target = document.body.appendChild(document.createElement("div"));
  const picked = [];
  const app = s.mount(s.Tabs, { target, props: { value: "b", onChange: (id) => picked.push(id) } });
  s.flushSync();
  const box = target.querySelector(".haki-tabs");
  box.innerHTML = tabsMarkup();
  // The slot is filled by hand here, so apply the value again the way an update does.
  box.querySelector('[data-haki-tab="c"]').click();
  assert.deepEqual(picked, ["c"]);
  assert.deepEqual(shown(document), ["c"]);
  press("Home", box.querySelector('[data-haki-tab="c"]'));
  assert.deepEqual(picked, ["c", "a"]);
  assert.deepEqual(shown(document), ["a"]);
  s.unmount(app);
  target.remove();
});

test("Svelte Button: href renders a link with the same classes", async () => {
  const s = await loadSvelte();
  const target = document.body.appendChild(document.createElement("div"));
  const apps = [{}, { href: "/docs" }, { href: "/no", disabled: true }, { disabled: true }]
    .map((props) => s.mount(s.Button, { target, props: { ...props, variant: "outline" } }));
  s.flushSync();
  const [button, off] = target.querySelectorAll("button");
  const [link, dead] = target.querySelectorAll("a");
  assert.equal(link.className, button.className);
  assert.equal(link.getAttribute("href"), "/docs");
  assert.equal(link.hasAttribute("type"), false);
  assert.equal(button.type, "button");
  assert.equal(off.disabled, true);
  assert.equal(dead.hasAttribute("href"), false);
  assert.equal(dead.getAttribute("aria-disabled"), "true");
  apps.forEach((app) => s.unmount(app));
  target.remove();
});
