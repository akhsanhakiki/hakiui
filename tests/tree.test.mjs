import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { JSDOM } from "jsdom";

const script = readFileSync(new URL("../dist/hakiui.js", import.meta.url), "utf8");

test("Tree excludes collapsed descendants from keyboard navigation and preserves nested expansion", (t) => {
  const { window } = new JSDOM("<div data-haki-tree></div>", { runScripts: "outside-only" });
  t.after(() => window.close());
  const { document } = window;
  const tree = document.querySelector("[data-haki-tree]");
  tree.dataset.treeItems = JSON.stringify([
    { id: "src", label: "src", children: [
      { id: "hooks", label: "hooks", children: [{ id: "state", label: "state.ts" }] },
    ] },
    { id: "readme", label: "README.md" },
  ]);
  tree.dataset.treeValue = "readme";
  window.eval(script);
  window.HakiUI.init();

  const item = (id) => tree.querySelector(`[data-tree-id="${id}"]`);
  const key = (key) => document.activeElement.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true }));
  const events = [];
  tree.addEventListener("hakiui:expand", (event) => events.push([...event.detail.ids]));
  tree.addEventListener("hakiui:change", (event) => events.push(event.detail.value));
  assert.equal(item("readme").tabIndex, 0);

  item("src").querySelector("[data-tree-toggle]").click();
  assert.equal(document.activeElement, item("src"));
  assert.equal(item("src").getAttribute("aria-expanded"), "false");
  assert.equal(item("readme").getAttribute("aria-selected"), "true");
  assert.ok(item("hooks").closest("[inert][aria-hidden=true]"));
  key("ArrowDown");
  assert.equal(document.activeElement, item("readme"));
  key("Home");
  key("ArrowRight");
  key("ArrowRight");
  assert.equal(document.activeElement, item("hooks"));
  key("ArrowRight");
  assert.equal(document.activeElement, item("state"));
  key(" ");
  assert.equal(item("state").getAttribute("aria-selected"), "true");
  key("ArrowLeft");
  assert.equal(document.activeElement, item("hooks"));
  key("ArrowLeft");
  assert.equal(item("hooks").getAttribute("aria-expanded"), "false");
  key("r");
  assert.equal(document.activeElement, item("readme"));
  assert.equal(tree.querySelectorAll('[tabindex="0"]').length, 1);
  assert.deepEqual(events, [["hooks"], ["src", "hooks"], "state", ["src"]]);
});
