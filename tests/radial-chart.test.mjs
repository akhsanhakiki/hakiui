import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { DonutChart } from "../dist/donut-chart.js";
import { PieChart } from "../dist/pie-chart.js";

const script = readFileSync(new URL("../dist/hakiui.js", import.meta.url), "utf8");

function chart(t, type, config) {
  const dom = new JSDOM(`<div data-haki-${type}-chart aria-label="Traffic"></div>`, { runScripts: "outside-only" });
  t.after(() => dom.window.close());
  const host = dom.window.document.body.firstElementChild;
  host.dataset.chart = JSON.stringify(config);
  dom.window.eval(script);
  dom.window.HakiUI.init();
  return host;
}

test("a half-and-half pie preserves proportions when the total exceeds the number range", (t) => {
  const host = chart(t, "pie", {
    data: [
      { label: "Search", value: Number.MAX_VALUE, color: "#123456" },
      { label: "Direct", value: Number.MAX_VALUE },
      { label: "Email", value: 0 },
    ],
  });
  const slices = [...host.querySelectorAll("svg path")];
  assert.equal(host.getAttribute("aria-label"), "Traffic");
  assert.equal(slices.length, 2);
  assert.ok(slices.every((slice) => slice.getAttribute("d").includes("A 46 46 0 ") && slice.getAttribute("d").endsWith(" Z")));
  assert.equal(slices[0].getAttribute("fill"), "#123456");
  assert.equal(slices[1].getAttribute("fill"), "var(--chart-2)");
  assert.deepEqual([...host.querySelectorAll(".haki-radial-chart__share")].map((share) => share.textContent), ["50%", "50%", "0%"]);
});

test("a single positive category draws a full donut and leaves a hole for the total", (t) => {
  const host = chart(t, "donut", {
    totalLabel: "Seats",
    data: [{ label: "Assigned", value: 12 }, { label: "Available", value: 0 }],
  });
  const slices = host.querySelectorAll("svg path");
  assert.equal(host.querySelector(".haki-radial-chart__track"), null);
  assert.equal(slices.length, 1);
  const d = slices[0].getAttribute("d");
  assert.equal((d.match(/A 46 46 0 0 1 /g) ?? []).length, 2);
  assert.equal((d.match(/A 29 29 0 0 0 /g) ?? []).length, 2);
  assert.equal(host.querySelector(".haki-radial-chart__total").textContent, "12Seats");
  assert.equal(host.querySelectorAll("li").length, 2);
});

test("multi-slice donut and pie charts render rounded tangent corners and sync hover with the legend", (t) => {
  const host = chart(t, "donut", {
    totalLabel: "Seats",
    data: [
      { label: "Assigned", value: 72 },
      { label: "Available", value: 24 },
      { label: "Invited", value: 4 },
    ],
  });
  const slices = [...host.querySelectorAll(".haki-radial-chart__slice")];
  const rows = [...host.querySelectorAll(".haki-radial-chart__item")];
  assert.equal(host.querySelector(".haki-radial-chart__track"), null);
  assert.equal(host.querySelectorAll(".haki-radial-chart__slice-label").length, 0);
  assert.equal(slices.length, 3);
  assert.ok(slices.every((slice) => !slice.getAttribute("d").includes("NaN")));
  assert.ok(slices[0].getAttribute("d").includes("A 3.2 3.2 0 0 1 "));

  const { Event } = host.ownerDocument.defaultView;
  const tooltip = host.querySelector(".haki-radial-chart__tooltip");
  assert.equal(tooltip.hasAttribute("data-visible"), false);

  slices[1].dispatchEvent(new Event("pointerenter"));
  assert.equal(slices[1].hasAttribute("data-active"), true);
  assert.equal(rows[1].hasAttribute("data-active"), true);
  assert.equal(tooltip.hasAttribute("data-visible"), true);
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-label").textContent, "Available");
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-value").textContent, "24");
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-share").textContent, "24%");
  assert.equal(host.querySelector(".haki-radial-chart__total-value").textContent, "24");
  assert.equal(host.querySelector(".haki-radial-chart__total-label").textContent, "Available");

  slices[1].dispatchEvent(new Event("pointerleave"));
  assert.equal(slices[1].hasAttribute("data-active"), false);
  assert.equal(rows[1].hasAttribute("data-active"), false);
  assert.equal(tooltip.hasAttribute("data-visible"), false);
  assert.equal(host.querySelector(".haki-radial-chart__total-value").textContent, "100");
  assert.equal(host.querySelector(".haki-radial-chart__total-label").textContent, "Seats");

  rows[2].dispatchEvent(new Event("pointerenter"));
  assert.equal(slices[2].hasAttribute("data-active"), true);
  assert.equal(tooltip.hasAttribute("data-visible"), true);
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-label").textContent, "Invited");
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-value").textContent, "4");
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-share").textContent, "4%");
  assert.equal(host.querySelector(".haki-radial-chart__total-value").textContent, "4");
  assert.equal(host.querySelector(".haki-radial-chart__total-label").textContent, "Invited");

  rows[2].dispatchEvent(new Event("pointerleave"));
  assert.equal(tooltip.hasAttribute("data-visible"), false);
});

test("pie charts converge near the center without a background track and show percentage labels", (t) => {
  const defaultPie = chart(t, "pie", {
    data: [
      { label: "Organic search", value: 520 },
      { label: "Direct", value: 240 },
    ],
  });
  assert.equal(defaultPie.querySelectorAll(".haki-radial-chart__slice-label").length, 0);

  const host = chart(t, "pie", {
    showPercentages: true,
    data: [
      { label: "Organic search", value: 520 },
      { label: "Direct", value: 240 },
      { label: "Referral", value: 160 },
      { label: "Email", value: 80 },
      { label: "Other", value: 20 },
    ],
  });
  assert.equal(host.querySelector(".haki-radial-chart__track"), null);
  const slices = [...host.querySelectorAll(".haki-radial-chart__slice")];
  const labels = [...host.querySelectorAll(".haki-radial-chart__slice-label")];
  const rows = [...host.querySelectorAll(".haki-radial-chart__item")];
  const tooltip = host.querySelector(".haki-radial-chart__tooltip");
  assert.equal(slices.length, 5);
  assert.ok(slices.every((slice) => !slice.getAttribute("d").includes("NaN")));
  // 50.98%, 23.53%, 15.69%, 7.84% (>= 6%) render labels; 1.96% (< 6%) is omitted.
  assert.deepEqual(labels.map((el) => el.textContent), ["51%", "24%", "16%", "8%"]);
  assert.equal(labels[0].getAttribute("fill"), "#ffffff");
  assert.equal(labels[0].style.fill, "#ffffff");
  assert.equal(labels[0].style.stroke, "none");
  assert.equal(labels[0].getAttribute("font-size"), "7");
  assert.equal(labels[3].getAttribute("font-size"), "5.8");

  // Verify the narrow 8% slice (index 3) converges within 3 units of the center.
  const narrowD = slices[3].getAttribute("d");
  const innerMatch = narrowD.match(/L ([\d.-]+) ([\d.-]+)/);
  assert.ok(innerMatch);
  const innerDist = Math.hypot(Number(innerMatch[1]), Number(innerMatch[2]));
  assert.ok(innerDist < 3, `expected narrow slice inner tip near center, got ${innerDist}`);

  const { Event } = host.ownerDocument.defaultView;
  slices[0].dispatchEvent(new Event("pointerenter"));
  assert.equal(labels[0].hasAttribute("data-active"), true);
  assert.equal(tooltip.hasAttribute("data-visible"), true);
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-label").textContent, "Organic search");
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-value").textContent, "520");
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-share").textContent, "51%");
  slices[0].dispatchEvent(new Event("pointerleave"));
  assert.equal(labels[0].hasAttribute("data-active"), false);
  assert.equal(tooltip.hasAttribute("data-visible"), false);

  rows[1].dispatchEvent(new Event("pointerenter"));
  assert.equal(tooltip.hasAttribute("data-visible"), true);
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-label").textContent, "Direct");
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-value").textContent, "240");
  assert.equal(tooltip.querySelector(".haki-radial-chart__tooltip-share").textContent, "23.5%");
  rows[1].dispatchEvent(new Event("pointerleave"));
  assert.equal(tooltip.hasAttribute("data-visible"), false);
});

test("a chart without positive values shows an empty plot and keeps valid zero entries", (t) => {
  const host = chart(t, "donut", {
    data: [null, { label: "Invalid", value: -1 }, { label: "Missing", value: null }, { label: "Available", value: 0 }],
  });
  assert.equal(host.querySelector("svg"), null);
  assert.equal(host.querySelector(".haki-radial-chart__empty").textContent, "No data");
  assert.deepEqual([...host.querySelectorAll(".haki-radial-chart__label")].map((label) => label.textContent), ["Available"]);
});

test("the sweep is scoped to each plot and replays only when the data changes", async () => {
  const dom = new JSDOM('<div id="app"></div>');
  const previous = { window: globalThis.window, document: globalThis.document, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  const { document, Event } = dom.window;
  Object.assign(globalThis, { window: dom.window, document, IS_REACT_ACT_ENVIRONMENT: true });
  const root = createRoot(document.querySelector("#app"));
  const data = [{ label: "Assigned", value: 12 }];
  const render = (props) => act(async () => root.render(createElement("div", null,
    createElement(DonutChart, { data, ...props }), createElement(PieChart, { data }),
  )));

  try {
    await render();
    const host = document.querySelector('[aria-label="Donut chart"]');
    const pie = document.querySelector('[aria-label="Pie chart"]');
    const plot = host.querySelector("svg");
    const sweep = plot.querySelector(".haki-stroke-in");
    const slices = plot.querySelector(".haki-radial-chart__slices");
    assert.notEqual(plot.querySelector("mask").id, pie.querySelector("mask").id);
    assert.equal(slices.getAttribute("mask"), `url(#${plot.querySelector("mask").id})`);

    await render({ data: [...data], height: 180, totalLabel: "Seats" });
    assert.equal(host.querySelector("svg"), plot);
    assert.equal(plot.parentElement.style.width, "180px");
    assert.equal(host.querySelector(".haki-radial-chart__total-label").textContent, "Seats");

    sweep.dispatchEvent(new Event("animationend"));
    assert.equal(plot.querySelector("mask"), null);
    assert.equal(slices.hasAttribute("mask"), false);

    await render({ data: [{ label: "Assigned", value: 24 }] });
    assert.notEqual(host.querySelector("svg"), plot);
    assert.ok(host.querySelector(".haki-stroke-in"));
  } finally {
    await act(async () => root.unmount());
    Object.assign(globalThis, previous);
    dom.window.close();
  }
});
