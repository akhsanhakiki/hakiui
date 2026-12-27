import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const trdSource = readFileSync(new URL("../src/hakiui.js", import.meta.url), "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function page(body) {
  const dom = new JSDOM(`<!doctype html><body>${body}</body>`, { runScripts: "outside-only", pretendToBeVisual: true });
  dom.window.eval(trdSource);
  dom.window.HakiUI.init(dom.window.document);
  return dom.window;
}

test("modal keeps rendering through its exit recipe, then hides", async () => {
  const w = page(`
    <button data-haki-modal-open="m">Open</button>
    <div class="haki-modal" id="m" hidden>
      <div class="haki-modal__backdrop"></div>
      <div class="haki-modal__panel" style="animation-duration:60ms"><button data-haki-modal-close>Close</button></div>
    </div>`);
  const modal = w.document.getElementById("m");
  w.document.querySelector("[data-haki-modal-open]").click();
  assert.equal(modal.hidden, false);
  assert.equal(modal.getAttribute("data-state"), "open");

  w.document.querySelector("[data-haki-modal-close]").click();
  assert.equal(modal.getAttribute("data-state"), "closed");
  assert.equal(modal.hidden, false, "still rendered while the exit plays");
  await sleep(150);
  assert.equal(modal.hidden, true);
});

test("reopening during an exit cancels the pending hide", async () => {
  const w = page(`
    <div class="haki-dropdown" data-haki-dropdown>
      <button data-haki-dropdown-trigger>Pick</button>
      <div class="haki-dropdown__menu" data-haki-dropdown-menu style="animation-duration:60ms" hidden>
        <button data-haki-dropdown-item="a">A</button>
      </div>
    </div>`);
  const trigger = w.document.querySelector("[data-haki-dropdown-trigger]");
  const menu = w.document.querySelector("[data-haki-dropdown-menu]");
  trigger.click();
  trigger.click();
  assert.equal(menu.getAttribute("data-state"), "closed");
  trigger.click();
  assert.equal(menu.getAttribute("data-state"), "open");
  await sleep(150);
  assert.equal(menu.hidden, false);
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
});

test("motion: none (zero durations) hides immediately", () => {
  const w = page(`<button data-haki-drawer-open="d">Open</button><div class="haki-drawer" id="d" hidden><div class="haki-drawer__panel"></div></div>`);
  const drawer = w.document.getElementById("d");
  w.HakiUI.openDrawer(drawer);
  w.HakiUI.closeDrawer(drawer);
  assert.equal(drawer.hidden, true);
});

test("tabs get a sliding indicator", () => {
  const w = page(`
    <div class="haki-tabs" data-haki-tabs>
      <div class="haki-tabs__list" role="tablist">
        <button class="haki-tabs__tab" data-haki-tab="a" aria-selected="true">A</button>
        <button class="haki-tabs__tab" data-haki-tab="b">B</button>
      </div>
      <div class="haki-tabs__panel" data-haki-panel="a">A</div>
      <div class="haki-tabs__panel" data-haki-panel="b">B</div>
    </div>`);
  const indicator = w.document.querySelector(".haki-tabs__indicator");
  assert.ok(indicator, "indicator created");
  assert.ok(indicator.classList.contains("haki-indicator"));
  assert.ok(indicator.style.getPropertyValue("--haki-ind-x"));
  w.document.querySelector('[data-haki-tab="b"]').click();
  assert.equal(w.document.querySelector('[data-haki-panel="b"]').hidden, false);
});

test("toast exits with the rise recipe before removal", async () => {
  const w = page("");
  const el = w.HakiUI.toast("Saved", { duration: 10 });
  el.style.animationDuration = "60ms";
  assert.ok(el.classList.contains("haki-toast"));
  await sleep(30);
  assert.equal(el.getAttribute("data-state"), "closed");
  assert.ok(el.isConnected);
  await sleep(150);
  assert.equal(el.isConnected, false);
});

test("otp cells expose data-filled", () => {
  const w = page(`<div class="haki-otp" data-haki-otp><input class="haki-otp__input" /><input class="haki-otp__input" /></div>`);
  const [a, b] = w.document.querySelectorAll("input");
  assert.equal(a.getAttribute("data-filled"), "false");
  a.value = "4";
  a.dispatchEvent(new w.Event("input", { bubbles: true }));
  assert.equal(a.getAttribute("data-filled"), "true");
  assert.equal(b.getAttribute("data-filled"), "false");
});

test("theme ships reduced/none motion fallbacks for every recipe token", () => {
  const theme = readFileSync(new URL("../dist/theme.css", import.meta.url), "utf8");
  for (const v of ["--haki-motion-distance", "--haki-scale-enter", "--haki-blur-enter", "--haki-press-scale"]) {
    assert.ok(theme.includes(v), `${v} declared`);
  }
  assert.match(theme, /\[data-haki-motion="none"\][^{]*\{[^}]*--haki-motion-speed:\s*0/);
  assert.match(theme, /prefers-reduced-motion/);
});
