import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { JSDOM } from "jsdom";

const script = readFileSync(new URL("../dist/hakiui.js", import.meta.url), "utf8");

function fixture(config) {
  const dom = new JSDOM("<div data-haki-combo-chart></div>", { runScripts: "outside-only" });
  const { window } = dom;
  const host = window.document.querySelector("[data-haki-combo-chart]");
  host.dataset.chart = JSON.stringify(config);
  window.HTMLElement.prototype.getBoundingClientRect = () => ({ width: 520 });
  window.eval(script);
  window.HakiUI.init();
  return { dom, window, host };
}

test("combo chart retains independent values through keyboard inspection and period changes", () => {
  const { dom, window, host } = fixture({
    bar: { key: "sessions" },
    line: { key: "rate", unit: "percent" },
    ranges: [
      {
        id: "first", label: "First",
        data: [{ label: "Jan", sessions: 1200, rate: 3 }, { label: "Feb", sessions: 350, rate: 9 }],
      },
      { id: "empty", label: "No results", data: [] },
    ],
  });
  try {
    const value = () => host.querySelector(".haki-combo-chart__value").textContent;
    const plot = host.querySelector(".haki-combo-chart__plot");
    const key = (key) => plot.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true }));
    assert.equal(value(), (1550).toLocaleString());
    assert.match(host.querySelector(".haki-combo-chart__summary").textContent, /6%/);
    key("End");
    assert.equal(value(), "350");
    assert.match(host.querySelector('[role="status"]').textContent, /Feb.*9%/);
    assert.equal(host.querySelectorAll(".haki-combo-chart__bar[data-current]").length, 1);
    key("Escape");
    assert.equal(value(), (1550).toLocaleString());
    assert.equal(host.querySelectorAll(".haki-combo-chart__bar[data-current]").length, 0);

    const select = host.querySelector("select");
    select.value = "empty";
    select.dispatchEvent(new window.Event("change"));
    assert.match(plot.textContent, /No data/);
    assert.equal(plot.tabIndex, -1);
    select.value = "first";
    select.dispatchEvent(new window.Event("change"));
    assert.equal(value(), (1550).toLocaleString());
    assert.equal(plot.tabIndex, 0);
    assert.equal(host.querySelectorAll("tbody tr").length, 2);
  } finally {
    dom.window.close();
  }
});

test("negative bars grow from zero and missing line data breaks the path", () => {
  const { dom, host } = fixture({
    bar: { key: "net" },
    line: { key: "margin", unit: "percent" },
    data: [
      { label: "A", net: -200, margin: -2 },
      { label: "B", net: 100, margin: null },
      { label: "C", net: 100, margin: 6 },
    ],
  });
  try {
    const negative = host.querySelector(".haki-combo-chart__bar[data-negative]");
    const positive = host.querySelector(".haki-combo-chart__bar:not([data-negative])");
    assert.equal(Number(negative.getAttribute("y")), Number(positive.getAttribute("y")) + Number(positive.getAttribute("height")));
    assert.equal(host.querySelector(".haki-combo-chart__line").getAttribute("d").match(/M/g).length, 2);
    assert.match(host.querySelector(".haki-combo-chart__summary").textContent, /2%/);
    assert.equal(host.querySelectorAll("tbody tr")[1].cells[2].textContent, "—");
  } finally {
    dom.window.close();
  }
});
