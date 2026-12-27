import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import React, { act } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { JSDOM } from "jsdom";
import { Modal } from "../dist/modal.js";
import { Input } from "../dist/input.js";
import { WorkflowStepper } from "../dist/workflow-stepper.js";
import { HakiProvider } from "../dist/theme-provider.js";
import { defaultThemeTokens, resolveThemeVariables, lightNeutrals, darkNeutrals, luminance, readableOn } from "../dist/tokens.js";

const markup = props => new JSDOM(renderToStaticMarkup(React.createElement(Input, props))).window.document;

test("Input connects its label and helper while preserving consumer ARIA references", () => {
  const doc = markup({ id: "email", label: "Email", description: "Private", "aria-describedby": "policy", required: true, type: "email", className: "consumer-class" });
  const input = doc.querySelector("input");
  assert.equal(doc.querySelector("label").htmlFor, input.id);
  assert.equal(input.getAttribute("aria-describedby"), "policy email-description");
  assert.equal(doc.getElementById("email-description").textContent, "Private");
  assert.ok(input.classList.contains("consumer-class"));
  assert.equal(input.checkValidity(), false, "native required validation is retained");
});

test("Input uses unique generated IDs and replaces helper text when invalid", () => {
  const doc = new JSDOM(renderToStaticMarkup(React.createElement("form", null,
    React.createElement(Input, { label: "First", description: "Hint", errorMessage: "Required", isInvalid: true }),
    React.createElement(Input, { label: "Second" })))).window.document;
  const [a, b] = doc.querySelectorAll("input");
  assert.notEqual(a.id, b.id);
  assert.equal(a.getAttribute("aria-invalid"), "true");
  assert.equal(doc.getElementById(a.getAttribute("aria-describedby")).textContent, "Required");
  assert.ok(!doc.body.textContent.includes("Hint"));
  const disabled = markup({ "aria-invalid": "true", disabled: true, type: "password", label: "Password" });
  assert.equal(disabled.querySelector(".haki-input-shell").dataset.disabled, "true");
  assert.equal(disabled.querySelector("button").disabled, true);
});

test("password visibility is an accessible non-submit action and retains its value", async () => {
  const dom = new JSDOM('<div id="app"></div>');
  const previous = { window: globalThis.window, document: globalThis.document, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  const root = createRoot(document.getElementById("app"));
  try {
    await act(async () => root.render(React.createElement(Input, { type: "password", label: "Password", defaultValue: "secret" })));
    const button = document.querySelector("button");
    assert.equal(button.type, "button");
    assert.equal(button.getAttribute("aria-label"), "Show password");
    await act(async () => button.click());
    assert.equal(document.querySelector("input").type, "text");
    assert.equal(document.querySelector("input").value, "secret");
    assert.equal(button.getAttribute("aria-label"), "Hide password");
    assert.equal(button.getAttribute("aria-pressed"), "true");
  } finally { await act(async () => root.unmount()); Object.assign(globalThis, previous); dom.window.close(); }
});

test("money Input formats its initial value and submits the selected currency separately", () => {
  const doc = new JSDOM(renderToStaticMarkup(React.createElement("form", null,
    React.createElement(Input, {
      variant: "money", label: "Amount", name: "amount", currencyName: "currency",
      defaultValue: "1250.50", currencies: ["USD", "IDR"], defaultCurrency: "IDR",
    }),
  ))).window.document;
  const form = doc.querySelector("form");
  const input = form.elements.amount;
  const currency = form.elements.currency;
  assert.equal(input.inputMode, "decimal");
  assert.equal(input.value, "1,250.50");
  assert.equal(input.checkValidity(), true);
  assert.equal(currency.value, "IDR");
  assert.equal(currency.type, "hidden");
  const trigger = form.querySelector(".haki-dropdown__trigger");
  assert.equal(trigger.textContent, "IDR");
  assert.equal(trigger.getAttribute("aria-label"), "Currency");
  assert.deepEqual([...new doc.defaultView.FormData(form)], [["amount", "1,250.50"], ["currency", "IDR"]]);
});

test("plain HTML money Input formats pasted and edited amounts and keeps the caret near the edit", () => {
  const dom = new JSDOM('<input type="text" data-haki-input-money value="1250.50">', { runScripts: "outside-only" });
  try {
    dom.window.eval(readFileSync(new URL("../dist/hakiui.js", import.meta.url), "utf8"));
    dom.window.HakiUI.init();
    const input = dom.window.document.querySelector("input");
    assert.equal(input.value, "1,250.50");
    input.value = "-$12345.60";
    input.setSelectionRange(5, 5);
    input.dispatchEvent(new dom.window.InputEvent("input", { inputType: "insertFromPaste" }));
    assert.equal(input.value, "-12,345.60");
    assert.equal(input.selectionStart, 5);
  } finally {
    dom.window.close();
  }
});

test("workflow stepper tracks completed, current and upcoming steps", () => {
  const view = activeStep => new JSDOM(renderToStaticMarkup(React.createElement(WorkflowStepper, {
    steps: [{ label: "Account" }, { label: "Profile" }, { label: "Review", disabled: true }],
    activeStep, interactive: true, orientation: "vertical", variant: "dots",
  })), { runScripts: "outside-only" }).window;
  const window = view(1);
  try {
    const list = window.document.querySelector("ol");
    assert.equal(list.dataset.orientation, "vertical");
    assert.equal(list.dataset.variant, "dots");
    assert.deepEqual([...list.children].map(item => item.dataset.state), ["complete", "current", "upcoming"]);
    assert.equal(list.querySelector("[aria-current]").textContent.includes("Profile"), true);
    assert.equal(list.children[2].querySelector("button").disabled, true);

    list.setAttribute("data-haki-workflow-stepper", "");
    list.setAttribute("data-active-step", "1");
    window.eval(readFileSync(new URL("../dist/hakiui.js", import.meta.url), "utf8"));
    window.HakiUI.init();
    let selected;
    list.addEventListener("hakiui:change", event => { selected = event.detail.activeStep; });
    list.children[0].querySelector("button").click();
    assert.equal(selected, 0);
    assert.equal(list.querySelector("[aria-current]"), list.children[0]);
    assert.deepEqual([...list.children].map(item => item.dataset.state), ["current", "upcoming", "upcoming"]);
  } finally {
    window.close();
  }
  const completed = view(3);
  try {
    assert.equal(completed.document.querySelectorAll('[data-state="complete"]').length, 3);
    assert.equal(completed.document.querySelector("[aria-current]"), null);
  } finally {
    completed.close();
  }
});

test("provider and generated CSS agree in both modes, including custom theme roles", () => {
  const css = readFileSync(new URL("../dist/theme.css", import.meta.url), "utf8");
  for (const mode of ["light", "dark"]) {
    const vars = resolveThemeVariables({ ...defaultThemeTokens, mode });
    const doc = new JSDOM(renderToStaticMarkup(React.createElement(HakiProvider, { initialTheme: { ...defaultThemeTokens, mode } }, "content"))).window.document;
    const style = doc.querySelector("div").style;
    for (const [key, value] of Object.entries(vars)) {
      assert.equal(style.getPropertyValue(key), value, `${mode} provider ${key}`);
      assert.ok(css.includes(`${key}: ${value};`), `${mode} CSS ${key}`);
    }
  }
  const custom = resolveThemeVariables({ ...defaultThemeTokens, primaryColor: "#804000", borderRadius: 6, motion: "none", dangerColor: "#A00000" });
  assert.equal(custom["--ui-primary"], "#804000");
  assert.equal(custom["--ui-radius"], "6px");
  assert.equal(custom["--ui-danger"], "#A00000");
  assert.equal(custom["--haki-motion-speed"], "0");
  assert.equal(resolveThemeVariables(defaultThemeTokens)["--ui-on-primary"], "#ffffff", "default orange uses white labels");
  assert.equal(readableOn("#F4F1A4"), "#121614", "a pale custom brand still picks dark text");
  for (const n of [lightNeutrals, darkNeutrals]) {
    const a = luminance(n.textMuted), b = luminance(n.surface);
    assert.ok((Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 4.5, "secondary text retains AA contrast");
  }
});

test("portals carry semantic, status, chart and motion roles from their trigger", async () => {
  const result = await build({ entryPoints: [new URL("../src/lib/resolve-menu-portal-tokens.ts", import.meta.url).pathname], bundle: true, platform: "node", format: "esm", write: false });
  const { resolveMenuPortalTokens, resolveThemeVarStyle } = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
  const values = resolveThemeVariables({ ...defaultThemeTokens, mode: "dark", dangerColor: "#FFAAAA" });
  const keys = Object.keys(values);
  const computed = { length: keys.length, item: i => keys[i], getPropertyValue: k => values[k] ?? "" };
  const copied = resolveThemeVarStyle(computed);
  for (const key of ["--ui-on-primary", "--ui-danger", "--haki-placeholder", "--haki-radius-card", "--haki-shadow-menu", "--haki-motion-speed", "--chart-1"]) assert.equal(copied[key], values[key]);
  const menu = resolveMenuPortalTokens(computed);
  assert.equal(menu.backgroundColor, darkNeutrals.surface);
  assert.equal(menu["--dropdown-hover-fg"], darkNeutrals.text);
  assert.equal(menu.borderRadius, values["--haki-radius-card"]);
});

test("modal keeps Tab within its actions and restores the trigger on close", async () => {
  const dom = new JSDOM('<button id="trigger">Open</button><div id="app"></div>');
  const previous = { window: globalThis.window, document: globalThis.document, getComputedStyle: globalThis.getComputedStyle, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, getComputedStyle: dom.window.getComputedStyle, IS_REACT_ACT_ENVIRONMENT: true });
  const trigger = document.getElementById("trigger");
  trigger.focus();
  const root = createRoot(document.getElementById("app"));
  const render = open => root.render(React.createElement(Modal, { isOpen: open, onClose: () => {}, title: "Confirm" }, React.createElement("button", { id: "last-action" }, "Confirm")));
  try {
    await act(async () => render(true));
    const close = document.querySelector('[aria-label="Close"]');
    assert.equal(document.activeElement, close);
    document.getElementById("last-action").focus();
    await act(async () => document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true })));
    assert.equal(document.activeElement, close);
    await act(async () => render(false));
    assert.equal(document.activeElement, trigger);
  } finally { await act(async () => root.unmount()); Object.assign(globalThis, previous); dom.window.close(); }
});
