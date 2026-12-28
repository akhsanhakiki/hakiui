/*!
 * HakiUI — vanilla behaviour layer
 *
 * Progressive enhancement for the components that need JS. Pair with
 * hakiui.css and drop in with a plain script tag — no bundler required:
 *
 *   <link rel="stylesheet" href="hakiui.css" />
 *   <script src="hakiui.js" defer></script>
 *
 * Everything is opt-in via data attributes and wires up on DOMContentLoaded.
 * Call HakiUI.init(root) again after injecting markup dynamically; handlers
 * are idempotent, so re-initialising the same nodes is safe.
 *
 * Components that are pure CSS (button, badge, alert, input, progress, table,
 * switch, checkbox, radio, tooltip, breadcrumbs, skeleton, spinner) need
 * nothing from this file.
 */
(function (global) {
  "use strict";

  "use strict";
var hakiStandalone = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/lib/standalone.ts
  var standalone_exports = {};
  __export(standalone_exports, {
    clampWorkflowStep: () => clampWorkflowStep,
    formatMoneyEdit: () => formatMoneyEdit,
    formatMoneyInput: () => formatMoneyInput,
    moneyInputPattern: () => moneyInputPattern,
    mountComboChart: () => mountComboChart,
    mountHtmlDocumentEditor: () => mountHtmlDocumentEditor,
    mountHtmlTree: () => mountHtmlTree,
    renderGauge: () => renderGauge,
    renderLayeredBarChart: () => renderLayeredBarChart,
    renderRadialChart: () => renderRadialChart,
    workflowStepState: () => workflowStepState
  });

  // src/lib/chart-scale.ts
  var niceNum = (value, round) => {
    const exp = Math.floor(Math.log10(value));
    const frac = value / 10 ** exp;
    let niceFrac;
    if (round) {
      niceFrac = frac < 1.5 ? 1 : frac < 3 ? 2 : frac < 7 ? 5 : 10;
    } else {
      niceFrac = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 5 ? 5 : 10;
    }
    return niceFrac * 10 ** exp;
  };
  var niceScale = (dataMin, dataMax, tickCount = 4) => {
    let lo = Math.min(dataMin, 0);
    let hi = Math.max(dataMax, 0);
    if (lo === hi) hi = lo + 1;
    const range = niceNum(hi - lo, false);
    const step = niceNum(range / Math.max(1, tickCount), true);
    const min = Math.floor(lo / step) * step;
    const max = Math.ceil(hi / step) * step;
    const ticks = [];
    for (let v = min; v <= max + step / 2; v += step) {
      ticks.push(Math.abs(v) < step / 1e6 ? 0 : Number(v.toPrecision(12)));
    }
    return { min, max, ticks };
  };
  var formatChartValue = (value) => {
    if (!Number.isFinite(value)) return "\u2013";
    const abs = Math.abs(value);
    if (abs >= 1e9) return `${trimZeros(value / 1e9)}B`;
    if (abs >= 1e6) return `${trimZeros(value / 1e6)}M`;
    if (abs >= 1e4) return `${trimZeros(value / 1e3)}K`;
    return value.toLocaleString();
  };
  var trimZeros = (value) => value.toFixed(1).replace(/\.0$/, "");

  // src/lib/layered-bar-chart.ts
  function renderLayeredBarChart(host, options) {
    const {
      data,
      series,
      xKey,
      tooltipLabelKey,
      height = 260,
      defaultActiveIndex = -1,
      valueFormatter = formatChartValue
    } = options;
    const document = host.ownerDocument;
    function make(tag, name, content = "") {
      const element = document.createElement(tag);
      element.className = `haki-layered-bar-chart__${name}`;
      element.textContent = content;
      return element;
    }
    host.classList.add("haki-layered-bar-chart");
    host.setAttribute("role", "group");
    host.setAttribute("aria-label", options["aria-label"] ?? "Layered bar chart");
    if (!data.length || !series.length) {
      host.replaceChildren(make("div", "empty", "No data"));
      return;
    }
    let min = 0;
    let max = 0;
    const values = data.map((row) => series.map(({ key }) => {
      const raw = row[key];
      const value = typeof raw === "number" && Number.isFinite(raw) ? raw : 0;
      min = Math.min(min, value);
      max = Math.max(max, value);
      return value;
    }));
    const scale2 = niceScale(min, max);
    const position = (value) => (scale2.max - value) / (scale2.max - scale2.min) * 100;
    const baseline = position(0);
    const plot = make("div", "plot");
    plot.style.setProperty("--haki-layered-plot-height", `${Number.isFinite(height) ? Math.max(100, height - 28) : 232}px`);
    const axis = make("div", "axis");
    const grid = make("div", "grid");
    axis.setAttribute("aria-hidden", "true");
    grid.setAttribute("aria-hidden", "true");
    for (const tick of scale2.ticks) {
      const label = make("span", "tick", valueFormatter(tick));
      const line = make("span", "line");
      label.style.top = line.style.top = `${position(tick)}%`;
      axis.append(label);
      grid.append(line);
    }
    const columns = make("div", "columns");
    columns.style.gridTemplateColumns = `repeat(${data.length}, minmax(0, 1fr))`;
    const tooltip = make("div", "tooltip");
    tooltip.setAttribute("aria-hidden", "true");
    tooltip.hidden = true;
    const fallback = Number.isInteger(defaultActiveIndex) && defaultActiveIndex < data.length ? defaultActiveIndex : -1;
    let hovered = -1;
    let focused = -1;
    let active = -1;
    const buttons = values.map((row, index) => {
      const category = String(data[index][xKey] ?? "");
      const detail = String(data[index][tooltipLabelKey ?? xKey] ?? category);
      const column = make("button", "column");
      column.type = "button";
      column.setAttribute("aria-label", [detail, ...series.map((item, i) => `${item.label ?? item.key}: ${valueFormatter(row[i])}`)].join(", "));
      const bars = make("span", "bars");
      bars.setAttribute("aria-hidden", "true");
      row.forEach((value, i) => {
        const bar = make("span", "bar");
        const isFront = i === row.length - 1;
        if (isFront) bar.dataset.front = "";
        const color = series[i].color;
        if (color) bar.style.setProperty("--haki-layered-series", color);
        const top = position(value);
        bar.style.top = `${Math.min(top, baseline)}%`;
        bar.style.height = `${Math.abs(top - baseline)}%`;
        const inset = Math.min(i * 2, 24);
        bar.style.insetInline = `${8 + inset}%`;
        if (isFront && value !== 0) bar.append(make("span", "marker"));
        bars.append(bar);
      });
      const label = make("span", "category", category);
      label.setAttribute("aria-hidden", "true");
      column.append(bars, label);
      columns.append(column);
      column.addEventListener("pointerenter", () => {
        hovered = index;
        refresh();
      });
      column.addEventListener("focus", () => {
        focused = index;
        refresh();
      });
      column.addEventListener("blur", () => {
        focused = -1;
        refresh();
      });
      column.addEventListener("click", () => column.focus());
      column.addEventListener("keydown", (event) => {
        const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: values.length - 1 };
        if (event.key === "Escape") {
          hovered = focused = -1;
          show(-1);
        } else if (Object.prototype.hasOwnProperty.call(next, event.key)) {
          event.preventDefault();
          hovered = -1;
          buttons[Math.max(0, Math.min(values.length - 1, next[event.key]))].focus();
          refresh();
        }
      });
      return column;
    });
    function show(index) {
      if (active === index) return;
      buttons[active]?.removeAttribute("data-active");
      active = index;
      tooltip.hidden = index < 0;
      if (index < 0) return;
      buttons[index].dataset.active = "";
      const row = data[index];
      tooltip.style.setProperty("--haki-layered-x", `${(index + 0.5) / data.length * 100}%`);
      tooltip.style.setProperty("--haki-layered-y", `${Math.min(position(values[index][series.length - 1]), baseline)}%`);
      tooltip.replaceChildren(make("strong", "tooltip-title", String(row[tooltipLabelKey ?? xKey] ?? row[xKey] ?? "")));
      series.forEach((item, i) => {
        const entry = make("div", "readout");
        const label = make("span", "readout-label", item.label ?? item.key);
        const swatch = make("span", "swatch");
        if (i === series.length - 1) swatch.dataset.front = "";
        if (item.color) swatch.style.setProperty("--haki-layered-series", item.color);
        label.prepend(swatch);
        entry.append(label, make("strong", "readout-value", valueFormatter(values[index][i])));
        tooltip.append(entry);
      });
    }
    function refresh() {
      show(hovered >= 0 ? hovered : focused >= 0 ? focused : fallback);
    }
    columns.addEventListener("pointerleave", () => {
      hovered = -1;
      refresh();
    });
    grid.append(columns, tooltip);
    plot.append(axis, grid);
    host.replaceChildren(plot);
    refresh();
  }

  // src/lib/gauge.ts
  var centerX = 140;
  var centerY = 139;
  var outerRadius = 134;
  var innerRadius = 84;
  function wedge(start, end) {
    const point = (radius, angle) => `${centerX - radius * Math.cos(angle)} ${centerY - radius * Math.sin(angle)}`;
    return `M ${point(outerRadius, start)} A ${outerRadius} ${outerRadius} 0 0 1 ${point(outerRadius, end)} L ${point(innerRadius, end)} A ${innerRadius} ${innerRadius} 0 0 0 ${point(innerRadius, start)} Z`;
  }
  function renderGauge(host, options) {
    const { label, color, valueFormatter } = options;
    const min = Number.isFinite(options.min) ? options.min : 0;
    const max = Number.isFinite(options.max) && options.max > min ? options.max : Math.max(100, min + 100);
    const value = Number.isFinite(options.value) ? Math.max(min, Math.min(max, options.value)) : min;
    const count = Number.isFinite(options.segments) ? Math.min(40, Math.max(3, Math.round(options.segments))) : 14;
    const progress = (value - min) / (max - min) * count;
    const displayValue = valueFormatter?.(value) ?? (min === 0 && max === 100 ? `${value}%` : value.toLocaleString());
    const document = host.ownerDocument;
    const svg2 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg2.setAttribute("viewBox", "0 0 280 142");
    svg2.setAttribute("aria-hidden", "true");
    const step = Math.PI / count;
    const gap = Math.min(0.055, step / 4);
    for (let i = 0; i < count; i++) {
      const path = document.createElementNS(svg2.namespaceURI, "path");
      path.setAttribute("d", wedge(i * step + gap / 2, (i + 1) * step - gap / 2));
      path.setAttribute("class", "haki-gauge__segment");
      path.setAttribute("stroke-width", String(Math.min(3, innerRadius * gap * 0.55)));
      const fill = Math.max(0, Math.min(1, progress - i));
      if (fill > 0) {
        const edge = Math.max(0, Math.min(1, i + 2 - progress, count - progress));
        path.setAttribute("opacity", String(fill * (1 - 0.4 * edge)));
        path.setAttribute("data-filled", "");
      }
      svg2.append(path);
    }
    const readout2 = document.createElement("div");
    readout2.className = "haki-gauge__readout";
    readout2.setAttribute("aria-hidden", "true");
    const number2 = document.createElement("span");
    number2.className = "haki-gauge__value";
    number2.textContent = displayValue;
    readout2.append(number2);
    if (label) {
      const caption = document.createElement("span");
      caption.className = "haki-gauge__label";
      caption.textContent = label;
      readout2.append(caption);
    }
    host.classList.add("haki-gauge");
    host.setAttribute("role", "meter");
    host.setAttribute("aria-valuemin", String(min));
    host.setAttribute("aria-valuemax", String(max));
    host.setAttribute("aria-valuenow", String(value));
    host.setAttribute("aria-valuetext", displayValue);
    host.setAttribute("aria-label", options["aria-label"] ?? label ?? "Gauge");
    if (color) host.style.setProperty("--haki-gauge-color", color);
    else host.style.removeProperty("--haki-gauge-color");
    host.replaceChildren(svg2, readout2);
  }

  // src/lib/combo-chart.ts
  var svgNamespace = "http://www.w3.org/2000/svg";
  var emptyRows = [];
  var number = new Intl.NumberFormat(void 0, { maximumFractionDigits: 2 });
  var compact = new Intl.NumberFormat(void 0, { notation: "compact", maximumFractionDigits: 2 });
  var percent = new Intl.NumberFormat(void 0, { style: "percent", maximumFractionDigits: 1 });
  var deltaFormat = new Intl.NumberFormat(void 0, {
    style: "percent",
    signDisplay: "exceptZero",
    maximumFractionDigits: 1
  });
  var missing = "\u2014";
  var finite = (value) => typeof value === "number" && Number.isFinite(value) ? value : null;
  function readout(value, series, axis = false) {
    if (value === null) return missing;
    const format = axis ? series.axisFormat ?? series.format : series.format;
    if (format) return format(value);
    if (series.unit === "percent") return percent.format(value / 100);
    if (axis && Math.abs(value) >= 1e3) return compact.format(value);
    return number.format(value);
  }
  function summarize(values, average = false) {
    let magnitude = 0;
    let count = 0;
    for (const value of values) {
      if (value === null) continue;
      magnitude = Math.max(magnitude, Math.abs(value));
      count++;
    }
    if (!count) return null;
    if (!magnitude) return 0;
    const sum = values.reduce((total, value) => total + (value ?? 0) / magnitude, 0);
    return finite((average ? sum / count : sum) * magnitude);
  }
  function scale(values) {
    let min = 0;
    let max = 0;
    for (const value of values) {
      if (value === null) continue;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
    const magnitude = Math.max(Math.abs(min), max) || 1;
    const low = min / magnitude;
    const high = (max || (min ? 0 : 1)) / magnitude;
    const rawStep = (high - low) / 3;
    const stepValue = rawStep * magnitude;
    const unit = 10 ** Math.floor(Math.log10(stepValue));
    const step = ([1, 2, 2.5, 3.5, 5, 10].find((factor) => factor >= stepValue / unit) ?? 10) * unit / magnitude;
    const niceLow = Math.floor(low / step) * step;
    const niceHigh = Math.ceil(high / step) * step;
    const useNice = step > 0 && Number.isFinite(niceLow * magnitude) && Number.isFinite(niceHigh * magnitude);
    const start = useNice ? niceLow : low;
    const end = useNice ? niceHigh : high;
    const divisions = useNice ? Math.round((end - start) / step) : 3;
    return {
      position: (value) => (value / magnitude - start) / (end - start),
      ticks: Array.from({ length: divisions + 1 }, (_, index) => ({
        position: index / divisions,
        value: (start * (1 - index / divisions) + end * (index / divisions)) * magnitude
      }))
    };
  }
  function smoothLine(points) {
    let path = "";
    for (let i = 0; i < points.length; i++) {
      const point = points[i];
      if (!point) continue;
      const previous = points[i - 1];
      if (!previous) {
        path += `M${point.x} ${point.y}`;
        continue;
      }
      const before = points[i - 2];
      const after = points[i + 1];
      const rise = point.y - previous.y;
      const run = (point.x - previous.x) / 3;
      const tangent = (a, b) => Math.sign(a) === Math.sign(b) ? 2 * a * b / (a + b || 1) : 0;
      const startSlope = before ? tangent(previous.y - before.y, rise) : rise;
      const endSlope = after ? tangent(rise, after.y - point.y) : rise;
      path += `C${previous.x + run} ${previous.y + startSlope / 3} ${point.x - run} ${point.y - endSlope / 3} ${point.x} ${point.y}`;
    }
    return path;
  }
  function svg(document, name, attributes) {
    const element = document.createElementNS(svgNamespace, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
    return element;
  }
  var clipPrefix = `haki-combo-line-${Math.random().toString(36).slice(2)}`;
  var nextClip = 0;
  function mountComboChart(host) {
    const document = host.ownerDocument;
    const window = document.defaultView;
    const make = (name, className, text) => {
      const element = document.createElement(name);
      element.className = className;
      if (text !== void 0) element.textContent = text;
      return element;
    };
    const block = (name) => make("div", `haki-combo-chart__${name}`);
    const header = block("header");
    const headline = block("headline");
    const caption = block("caption");
    const amount = block("amount");
    const value = block("value");
    const delta = block("delta");
    const period = block("period");
    const select = make("select", "haki-combo-chart__select");
    select.setAttribute("aria-label", "Chart period");
    const periodLabel = make("span", "haki-combo-chart__period-label");
    const icon = (d) => {
      const graphic = svg(document, "svg", { viewBox: "0 0 24 24", "aria-hidden": "true" });
      graphic.append(svg(document, "path", { d }));
      return graphic;
    };
    const calendar = icon("M8 3v4m8-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z");
    const chevron = icon("m6 9 6 6 6-6");
    chevron.classList.add("haki-combo-chart__chevron");
    const plot = block("plot");
    const summary = make("dl", "haki-combo-chart__summary");
    const table = make("table", "haki-combo-chart__sr");
    const status = block("sr");
    status.setAttribute("role", "status");
    const empty = block("empty");
    empty.textContent = "No data for this period.";
    const clipId = `${clipPrefix}-${++nextClip}`;
    amount.append(value, delta);
    headline.append(caption, amount);
    period.append(calendar, select, periodLabel, chevron);
    header.append(headline, period);
    host.replaceChildren(header, plot, summary, table, status);
    let options;
    let rangeId;
    let rows = emptyRows;
    let barValues = [];
    let lineValues = [];
    let labels = [];
    let total = null;
    let average = null;
    let change = null;
    let selected = -1;
    let input;
    let width = 0;
    let graph;
    let bars = [];
    let points = [];
    let marker;
    let guide;
    let plotLeft = 0;
    let band = 0;
    let barColor = "";
    let lineColor = "";
    const barLabel = () => options.bar.label ?? options.bar.key;
    const lineLabel = () => options.line.label ?? options.line.key;
    const paintHeadline = () => {
      if (!options) return;
      const active = selected >= 0;
      caption.textContent = active ? `${labels[selected]} \xB7 ${lineLabel()} ${readout(lineValues[selected], options.line)}` : `${options.title ?? barLabel()} \xB7 ${lineLabel()} ${readout(average, options.line)}`;
      value.textContent = readout(active ? barValues[selected] : total, options.bar);
      delta.hidden = active || change === null;
      delta.dataset.tone = change === null || change === 0 ? "neutral" : change > 0 ? "positive" : "negative";
      delta.textContent = change === null ? "" : deltaFormat.format(change);
    };
    const highlight = (index, source) => {
      if (index === selected && source === input) return;
      bars[selected]?.removeAttribute("data-current");
      selected = index;
      input = source;
      bars[index]?.setAttribute("data-current", "");
      graph?.toggleAttribute("data-active", index >= 0);
      const point = points[index];
      marker?.toggleAttribute("data-visible", !!point);
      if (point && marker) marker.setAttribute("transform", `translate(${point.x}, ${point.y})`);
      if (guide) {
        guide.toggleAttribute("data-visible", index >= 0);
        guide.setAttribute("transform", `translate(${plotLeft + band * (index + 0.5)} 0)`);
      }
      paintHeadline();
      if (source === "keyboard" && options) {
        status.textContent = `${labels[index]}. ${barLabel()} ${readout(barValues[index], options.bar)}. ${lineLabel()} ${readout(lineValues[index], options.line)}.`;
      } else {
        status.textContent = "";
      }
    };
    const draw = (animate) => {
      if (!options) return;
      graph = void 0;
      guide = void 0;
      marker = void 0;
      bars = [];
      points = [];
      const height = Math.max(64, Math.round(finite(options.height) ?? 220));
      plot.style.minHeight = `${height}px`;
      plot.tabIndex = rows.length ? 0 : -1;
      if (!rows.length || !width) {
        plot.replaceChildren(...rows.length ? [] : [empty]);
        return;
      }
      const left = scale(barValues);
      const right = scale(lineValues);
      const leftTicks = left.ticks.map((tick) => readout(finite(tick.value), options.bar, true));
      const rightTicks = right.ticks.map((tick) => readout(finite(tick.value), options.line, true));
      const axisWidth = (ticks) => Math.min(width * 0.26, Math.max(26, ...ticks.map((text) => text.length * 6.5 + 8)));
      plotLeft = axisWidth(leftTicks);
      const plotRight = width - axisWidth(rightTicks);
      const top = 12;
      const bottom = height - 27;
      const y = (position) => bottom - position * (bottom - top);
      band = (plotRight - plotLeft) / rows.length;
      const center = (index) => plotLeft + band * (index + 0.5);
      const baseline = y(left.position(0));
      const barWidth = Math.min(band * 0.56, 36);
      const labelEvery = Math.max(1, Math.ceil(34 / band));
      graph = svg(document, "svg", { viewBox: `0 0 ${width} ${height}`, width, height, "aria-hidden": "true" });
      const axis = (text, x, y2, anchor, maxChars = 32) => {
        const node = svg(document, "text", {
          class: "haki-combo-chart__axis",
          x,
          y: y2,
          "text-anchor": anchor,
          "dominant-baseline": "middle"
        });
        node.textContent = text.length > maxChars ? text.slice(0, maxChars - 1) + "\u2026" : text;
        graph.append(node);
      };
      left.ticks.forEach((tick, index) => {
        const row = y(tick.position);
        graph.append(svg(document, "line", {
          class: "haki-combo-chart__grid",
          x1: plotLeft,
          x2: plotRight,
          y1: row,
          y2: row
        }));
        axis(leftTicks[index], plotLeft - 7, row, "end", Math.max(2, Math.floor((plotLeft - 7) / 6)));
      });
      right.ticks.forEach(
        (tick, index) => axis(rightTicks[index], plotRight + 7, y(tick.position), "start", Math.max(2, Math.floor((width - plotRight - 7) / 6)))
      );
      labels.forEach((label, index) => {
        if (index % labelEvery !== 0) return;
        axis(label, center(index), height - 8, "middle", Math.max(3, Math.floor(band * labelEvery / 7)));
      });
      guide = svg(document, "line", { class: "haki-combo-chart__guide", x1: 0, x2: 0, y1: top, y2: bottom });
      graph.append(guide);
      bars = barValues.map((value2, index) => {
        if (value2 === null || value2 === 0) return null;
        const end = y(left.position(value2));
        const rect = svg(document, "rect", {
          class: `haki-combo-chart__bar${animate ? " haki-grow-y" : ""}`,
          x: center(index) - barWidth / 2,
          y: Math.min(baseline, end),
          width: barWidth,
          height: Math.abs(end - baseline),
          rx: Math.min(barWidth / 2, Math.abs(end - baseline) / 2, 9),
          fill: barColor
        });
        rect.style.setProperty("--i", String(Math.min(index, 6)));
        if (value2 < 0) rect.dataset.negative = "";
        graph.append(rect);
        return rect;
      });
      points = lineValues.map(
        (value2, index) => value2 === null ? null : { x: center(index), y: y(right.position(value2)) }
      );
      const lineGroup = svg(document, "g", {});
      if (animate) {
        const defs = svg(document, "defs", {});
        const clip = svg(document, "clipPath", { id: clipId });
        clip.append(svg(document, "rect", { class: "haki-combo-chart__reveal", width, height }));
        defs.append(clip);
        graph.append(defs);
        lineGroup.setAttribute("clip-path", `url(#${clipId})`);
      }
      const d = smoothLine(points);
      lineGroup.append(
        svg(document, "path", { class: "haki-combo-chart__casing", d }),
        svg(document, "path", { class: "haki-combo-chart__line", d, stroke: lineColor })
      );
      const showAllDots = band >= 11;
      points.forEach((point, index) => {
        if (point && (showAllDots || !points[index - 1] && !points[index + 1])) {
          lineGroup.append(svg(document, "circle", {
            class: "haki-combo-chart__dot",
            cx: point.x,
            cy: point.y,
            r: 2.8,
            fill: lineColor
          }));
        }
      });
      marker = svg(document, "g", { class: "haki-combo-chart__marker" });
      marker.append(
        svg(document, "circle", { class: "haki-combo-chart__halo", r: 8, fill: lineColor }),
        svg(document, "circle", { class: "haki-combo-chart__dot", r: 4, fill: lineColor })
      );
      graph.append(lineGroup, marker);
      plot.replaceChildren(graph);
      if (selected >= 0) {
        const index = selected;
        selected = -1;
        highlight(index, input);
      }
    };
    const readWidth = () => {
      const next = Math.round(plot.getBoundingClientRect().width);
      if (next === width) return;
      width = next;
      draw(false);
    };
    const resize = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
      if (!host.isConnected) {
        resize?.disconnect();
        return;
      }
      readWidth();
    }) : void 0;
    if (resize) resize.observe(plot);
    else window?.addEventListener("resize", readWidth);
    const paintData = () => {
      if (!options) return;
      const current = options.ranges?.find((range) => range.id === rangeId);
      rows = current?.data ?? options.data ?? emptyRows;
      barValues = rows.map((row) => finite(row?.[options.bar.key]));
      lineValues = rows.map((row) => finite(row?.[options.line.key]));
      labels = rows.map((row, index) => String(row?.[options.xKey ?? "label"] ?? index + 1));
      total = summarize(barValues);
      average = summarize(lineValues, true);
      change = finite(current ? current.delta : options.delta);
      selected = -1;
      input = void 0;
      status.textContent = "";
      paintHeadline();
      summary.hidden = options.tiles === false;
      summary.replaceChildren();
      if (!summary.hidden) {
        for (const [label, metric, color] of [
          [`${barLabel()} \xB7 total`, readout(total, options.bar), barColor],
          [`${lineLabel()} \xB7 average`, readout(average, options.line), lineColor]
        ]) {
          const tile = block("tile");
          const term = make("dt", "", label);
          const swatch = make("span", "haki-combo-chart__swatch");
          swatch.style.backgroundColor = color;
          swatch.setAttribute("aria-hidden", "true");
          term.prepend(swatch);
          tile.append(term, make("dd", "", metric));
          summary.append(tile);
        }
      }
      const tableLabel = options["aria-label"] ?? options.title ?? `${barLabel()} and ${lineLabel()}`;
      plot.setAttribute("role", "group");
      plot.setAttribute("aria-label", `${tableLabel}. Use arrow keys to explore the chart.`);
      table.replaceChildren();
      table.createCaption().textContent = tableLabel;
      const heading = table.createTHead().insertRow();
      for (const text of ["Category", barLabel(), lineLabel()]) {
        const cell = make("th", "", text);
        cell.scope = "col";
        heading.append(cell);
      }
      const body = table.createTBody();
      labels.forEach((label, index) => {
        const row = body.insertRow();
        const heading2 = make("th", "", label);
        heading2.scope = "row";
        row.append(heading2);
        row.insertCell().textContent = readout(barValues[index], options.bar);
        row.insertCell().textContent = readout(lineValues[index], options.line);
      });
      width = Math.round(plot.getBoundingClientRect().width);
      draw(true);
    };
    select.onchange = () => {
      rangeId = select.value;
      paintData();
      options?.onRangeChange?.(rangeId);
    };
    const hit = (event) => {
      if (!graph || !band) return -1;
      const bounds = graph.getBoundingClientRect();
      if (!bounds.width) return -1;
      const x = (event.clientX - bounds.left) * width / bounds.width;
      const index = Math.floor((x - plotLeft) / band);
      return index >= 0 && index < rows.length ? index : -1;
    };
    plot.onpointermove = (event) => {
      if (event.pointerType !== "touch") highlight(hit(event), "pointer");
    };
    plot.onpointerleave = () => {
      if (input === "pointer") highlight(-1);
    };
    plot.onpointerup = (event) => {
      if (event.pointerType === "touch") {
        const index = hit(event);
        highlight(index === selected ? -1 : index, "touch");
      }
    };
    plot.onblur = () => {
      if (input === "keyboard") highlight(-1);
    };
    plot.onkeydown = (event) => {
      if (!rows.length || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      let index;
      switch (event.key) {
        case "ArrowRight":
          index = Math.min(rows.length - 1, selected + 1);
          break;
        case "ArrowLeft":
          index = selected < 0 ? rows.length - 1 : Math.max(0, selected - 1);
          break;
        case "Home":
          index = 0;
          break;
        case "End":
          index = rows.length - 1;
          break;
        case "Escape":
          if (selected < 0) return;
          event.stopPropagation();
          highlight(-1);
          return;
        default:
          return;
      }
      event.preventDefault();
      highlight(index, "keyboard");
    };
    return {
      update(next) {
        const previous = options;
        options = next;
        const sameSeries = (a, b) => a.key === b.key && a.label === b.label && a.color === b.color && a.unit === b.unit && a.format === b.format && a.axisFormat === b.axisFormat;
        if (previous && sameSeries(previous.bar, next.bar) && sameSeries(previous.line, next.line) && previous.data === next.data && previous.ranges === next.ranges && previous.defaultRange === next.defaultRange && previous.title === next.title && previous.xKey === next.xKey && previous.delta === next.delta && previous.range === next.range && previous.height === next.height && previous.tiles === next.tiles && previous["aria-label"] === next["aria-label"]) return;
        const ranges = next.ranges ?? [];
        if (!ranges.some((range) => range.id === rangeId)) {
          rangeId = (ranges.find((range) => range.id === next.defaultRange) ?? ranges[0])?.id;
        }
        period.hidden = !ranges.length && !next.range;
        select.hidden = ranges.length < 2;
        chevron.toggleAttribute("hidden", select.hidden);
        periodLabel.hidden = ranges.length >= 2;
        periodLabel.textContent = ranges[0]?.label ?? next.range ?? "";
        select.replaceChildren(...ranges.map((range) => {
          const option = make("option", "", range.label);
          option.value = range.id;
          return option;
        }));
        select.value = rangeId ?? "";
        barColor = next.bar.color ?? "var(--chart-2, #EFBA15)";
        lineColor = next.line.color ?? "var(--chart-1, var(--ui-primary, #F05423))";
        paintData();
      },
      destroy() {
        resize?.disconnect();
        window?.removeEventListener("resize", readWidth);
        host.replaceChildren();
      }
    };
  }

  // src/lib/radial-chart.ts
  var radialSvgNamespace = "http://www.w3.org/2000/svg";
  var turn = 2 * Math.PI;
  var outerRadius2 = 46;
  var donutInnerRadius = 29;
  var donutCornerRadius = 3.2;
  var pieCornerRadius = 2.6;
  var donutPad = 1.4;
  var piePad = 1.1;
  var hoverPopDistance = 2.6;
  var minSliceLabelShare = 0.06;
  var defaultPlotSize = 220;
  var sweepPrefix = `haki-radial-sweep-${Math.random().toString(36).slice(2)}`;
  var nextSweepId = 0;
  var palette = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
    "var(--chart-6)",
    "var(--chart-7)",
    "var(--chart-8)"
  ];
  var numberFormat = new Intl.NumberFormat(void 0, { maximumSignificantDigits: 12 });
  var percentFormat = new Intl.NumberFormat(void 0, { style: "percent", maximumFractionDigits: 1 });
  var fmt = (n) => Number(n.toFixed(3));
  var pt = ([x, y]) => `${fmt(x)} ${fmt(y)}`;
  var radialVec = (angle) => [Math.sin(angle), -Math.cos(angle)];
  var scaleVec = ([x, y], s) => [x * s, y * s];
  var radialPoint = (angle, radius) => pt(scaleVec(radialVec(angle), radius));
  function fullCircleArc(radius, sweep) {
    return `A ${radius} ${radius} 0 0 ${sweep} ${radialPoint(Math.PI, radius)} A ${radius} ${radius} 0 0 ${sweep} ${radialPoint(0, radius)}`;
  }
  function roundedSlicePath(start, end, donut) {
    const span = end - start;
    const r1 = outerRadius2;
    if (span >= turn - 1e-6) {
      const outer = `M ${radialPoint(0, r1)} ${fullCircleArc(r1, 1)} Z`;
      if (donut) {
        const r0 = donutInnerRadius;
        return `${outer} M ${radialPoint(0, r0)} ${fullCircleArc(r0, 0)} Z`;
      }
      return outer;
    }
    const halfSpan = span / 2;
    const s = halfSpan < Math.PI / 2 ? Math.sin(halfSpan) : 1;
    const sBound = Math.sin(Math.min(halfSpan, Math.max(0, (turn - span) / 2)));
    const desiredPad = donut ? donutPad : piePad;
    const cornerRadius = donut ? donutCornerRadius : pieCornerRadius;
    const maxPadForRadius = donut ? sBound * donutInnerRadius * 0.45 : sBound * 1.4;
    const d = Math.min(desiredPad / 2, maxPadForRadius);
    const u0 = [Math.sin(start), -Math.cos(start)];
    const n0 = [Math.cos(start), Math.sin(start)];
    const u1 = [Math.sin(end), -Math.cos(end)];
    const n1 = [-Math.cos(end), -Math.sin(end)];
    const combine = (u, n, cu, cn) => [
      cu * u[0] + cn * n[0],
      cu * u[1] + cn * n[1]
    ];
    if (donut) {
      const r0 = donutInnerRadius;
      const hasInnerArc = span >= Math.PI || s * r0 > d * 1.05;
      if (hasInnerArc) {
        const maxRc1Angle2 = (s * r1 - d) / (1 + s);
        const maxRcRadial = (r1 - r0) * 0.48;
        const rc12 = Math.max(0, Math.min(cornerRadius, maxRc1Angle2, maxRcRadial));
        const maxRc0Angle = span < Math.PI ? (s * r0 - d) / (1 - s) : cornerRadius;
        const rc0 = Math.max(0, Math.min(cornerRadius, maxRc0Angle, maxRcRadial));
        const cn12 = d + rc12;
        const cu12 = Math.sqrt(Math.max(0, (r1 - rc12) ** 2 - cn12 ** 2));
        const pStartOutEdge2 = combine(u0, n0, cu12, d);
        const pStartOutArc2 = scaleVec(combine(u0, n0, cu12, cn12), r1 / (r1 - rc12));
        const pEndOutEdge2 = combine(u1, n1, cu12, d);
        const pEndOutArc2 = scaleVec(combine(u1, n1, cu12, cn12), r1 / (r1 - rc12));
        const cn0 = d + rc0;
        const cu0 = Math.sqrt(Math.max(0, (r0 + rc0) ** 2 - cn0 ** 2));
        const pStartInEdge = combine(u0, n0, cu0, d);
        const pStartInArc = scaleVec(combine(u0, n0, cu0, cn0), r0 / (r0 + rc0));
        const pEndInEdge = combine(u1, n1, cu0, d);
        const pEndInArc = scaleVec(combine(u1, n1, cu0, cn0), r0 / (r0 + rc0));
        const daOut2 = span - 2 * Math.asin(Math.min(1, cn12 / (r1 - rc12)));
        const daIn = span - 2 * Math.asin(Math.min(1, cn0 / (r0 + rc0)));
        const largeOut2 = daOut2 > Math.PI ? 1 : 0;
        const largeIn = daIn > Math.PI ? 1 : 0;
        const parts2 = [`M ${pt(pStartOutEdge2)}`];
        if (rc12 > 0.05) parts2.push(`A ${fmt(rc12)} ${fmt(rc12)} 0 0 1 ${pt(pStartOutArc2)}`);
        parts2.push(`A ${r1} ${r1} 0 ${largeOut2} 1 ${pt(pEndOutArc2)}`);
        if (rc12 > 0.05) parts2.push(`A ${fmt(rc12)} ${fmt(rc12)} 0 0 1 ${pt(pEndOutEdge2)}`);
        parts2.push(`L ${pt(pEndInEdge)}`);
        if (rc0 > 0.05) parts2.push(`A ${fmt(rc0)} ${fmt(rc0)} 0 0 1 ${pt(pEndInArc)}`);
        parts2.push(`A ${r0} ${r0} 0 ${largeIn} 0 ${pt(pStartInArc)}`);
        if (rc0 > 0.05) parts2.push(`A ${fmt(rc0)} ${fmt(rc0)} 0 0 1 ${pt(pStartInEdge)}`);
        parts2.push("Z");
        return parts2.join(" ");
      }
    }
    const rTip = s > 0 ? d / s : 0;
    const maxRc1Angle = (s * r1 - d) / (1 + s);
    const maxRc1Radial = Math.max(0, (r1 - rTip) * 0.45);
    const rc1 = Math.max(0, Math.min(cornerRadius, maxRc1Angle, maxRc1Radial));
    const cn1 = d + rc1;
    const cu1 = Math.sqrt(Math.max(0, (r1 - rc1) ** 2 - cn1 ** 2));
    const pStartOutEdge = combine(u0, n0, cu1, d);
    const pStartOutArc = scaleVec(combine(u0, n0, cu1, cn1), r1 / (r1 - rc1));
    const pEndOutEdge = combine(u1, n1, cu1, d);
    const pEndOutArc = scaleVec(combine(u1, n1, cu1, cn1), r1 / (r1 - rc1));
    const daOut = span - 2 * Math.asin(Math.min(1, cn1 / (r1 - rc1)));
    const largeOut = daOut > Math.PI ? 1 : 0;
    const parts = [`M ${pt(pStartOutEdge)}`];
    if (rc1 > 0.05) parts.push(`A ${fmt(rc1)} ${fmt(rc1)} 0 0 1 ${pt(pStartOutArc)}`);
    parts.push(`A ${r1} ${r1} 0 ${largeOut} 1 ${pt(pEndOutArc)}`);
    if (rc1 > 0.05) parts.push(`A ${fmt(rc1)} ${fmt(rc1)} 0 0 1 ${pt(pEndOutEdge)}`);
    if (span >= Math.PI) {
      const tIntersect = d / Math.tan(halfSpan);
      const pIntersect = combine(u0, n0, tIntersect, d);
      const pEndCenter = combine(u1, n1, 1.2, d);
      const pStartCenter = combine(u0, n0, 1.2, d);
      parts.push(`L ${pt(pEndCenter)} Q ${pt(pIntersect)} ${pt(pStartCenter)}`);
    } else {
      const tanHalf = Math.tan(halfSpan);
      const rcApex = Math.max(0, Math.min(0.6, s * 1.2, cu1 * tanHalf - d - 0.05));
      const tApex = (d + rcApex) / tanHalf;
      const pEndApex = combine(u1, n1, tApex, d);
      const pStartApex = combine(u0, n0, tApex, d);
      parts.push(`L ${pt(pEndApex)}`);
      if (rcApex > 0.05) parts.push(`A ${fmt(rcApex)} ${fmt(rcApex)} 0 0 1 ${pt(pStartApex)}`);
    }
    parts.push("Z");
    return parts.join(" ");
  }
  function radialSvg(document, tag, attributes) {
    const el = document.createElementNS(radialSvgNamespace, tag);
    for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, String(value));
    return el;
  }
  function revealSlices(svg2, slices) {
    const document = svg2.ownerDocument;
    const id = `${sweepPrefix}-${++nextSweepId}`;
    const defs = radialSvg(document, "defs", {});
    const mask = radialSvg(document, "mask", {
      id,
      maskUnits: "userSpaceOnUse",
      x: -56,
      y: -56,
      width: 112,
      height: 112
    });
    const sweep = radialSvg(document, "circle", {
      class: "haki-stroke-in haki-radial-chart__sweep",
      r: 28,
      pathLength: 1,
      transform: "rotate(-90)",
      fill: "none",
      stroke: "white",
      "stroke-width": 56
    });
    mask.append(sweep);
    defs.append(mask);
    svg2.prepend(defs);
    slices.classList.add("haki-radial-chart__slices--enter");
    slices.setAttribute("mask", `url(#${id})`);
    sweep.addEventListener("animationend", () => {
      slices.removeAttribute("mask");
      slices.classList.remove("haki-radial-chart__slices--enter");
      defs.remove();
    }, { once: true });
  }
  var radialViews = /* @__PURE__ */ new WeakMap();
  function applyRadialStyles(el, styles) {
    Object.assign(el.style, styles);
  }
  function renderRadialChart(host, options) {
    const { data, variant, height, showPercentages = false, totalLabel = "Total", valueFormatter = numberFormat.format } = options;
    const donut = variant === "donut";
    const document = host.ownerDocument;
    const plotDiameter = height !== void 0 && Number.isFinite(height) && height > 0 ? height : defaultPlotSize;
    const plotWidth = `${plotDiameter}px`;
    const make = (tag, className, content) => {
      const el = document.createElement(tag);
      el.className = className;
      if (content !== void 0) el.textContent = content;
      return el;
    };
    applyRadialStyles(host, {
      boxSizing: "border-box",
      display: "grid",
      justifyItems: "center",
      gap: "0.875rem",
      width: "100%",
      minWidth: "0",
      padding: "1rem",
      border: "1px solid var(--border)",
      borderRadius: "var(--haki-radius-card, 16px)",
      background: "var(--surface)",
      color: "var(--text)",
      fontFamily: "var(--ui-font, system-ui)",
      fontSize: "0.8125rem",
      lineHeight: "1.4",
      fontVariantNumeric: "tabular-nums"
    });
    const slices = data.flatMap((datum, index) => {
      if (typeof datum?.label !== "string" || !Number.isFinite(datum.value) || datum.value < 0) return [];
      const color = typeof datum.color === "string" && datum.color || palette[index % palette.length];
      return [{ label: datum.label, value: datum.value, color }];
    });
    const dataKey = JSON.stringify([variant, Boolean(showPercentages), slices]);
    const previous = radialViews.get(host);
    host.setAttribute("role", "group");
    host.setAttribute("aria-label", options["aria-label"] || (donut ? "Donut chart" : "Pie chart"));
    if (previous?.dataKey === dataKey && previous.valueFormatter === valueFormatter) {
      previous.plot.style.width = plotWidth;
      previous.defaultTotalLabel = totalLabel;
      if (previous.totalCaption && !previous.plot.hasAttribute("data-active-slice")) {
        previous.totalCaption.textContent = totalLabel;
      }
      return;
    }
    let largest = 0;
    let total = 0;
    for (const { value } of slices) {
      largest = Math.max(largest, value);
      total += value;
    }
    const scale2 = largest || 1;
    const scaledTotal = slices.reduce((sum, { value }) => sum + value / scale2, 0);
    const plot = make("div", "haki-radial-chart__plot");
    applyRadialStyles(plot, {
      position: "relative",
      display: "grid",
      placeItems: "center",
      width: plotWidth,
      maxWidth: "100%",
      aspectRatio: "1",
      containerType: "inline-size"
    });
    const svg2 = radialSvg(document, "svg", { viewBox: "-56 -56 112 112", "aria-hidden": "true" });
    svg2.style.display = "block";
    svg2.style.width = "100%";
    svg2.style.height = "auto";
    svg2.style.overflow = "visible";
    const paths = radialSvg(document, "g", { class: "haki-radial-chart__slices" });
    const sliceLabels = showPercentages && plotDiameter > 110 ? radialSvg(document, "g", { class: "haki-radial-chart__labels", "aria-hidden": "true" }) : null;
    const tooltip = make("div", "haki-radial-chart__tooltip");
    tooltip.setAttribute("aria-hidden", "true");
    applyRadialStyles(tooltip, {
      position: "absolute",
      zIndex: "10",
      display: "inline-flex",
      alignItems: "center",
      gap: "0.375rem",
      padding: "0.3125rem 0.5625rem",
      border: "1px solid var(--border)",
      borderRadius: "var(--haki-radius-sm, 8px)",
      background: "var(--surface)",
      boxShadow: "var(--haki-shadow-menu, 0 4px 12px rgb(0 0 0 / .12))",
      color: "var(--text)",
      fontSize: "0.75rem",
      lineHeight: "1.25",
      whiteSpace: "nowrap",
      pointerEvents: "none",
      opacity: "0",
      transform: "translate(-50%, calc(-100% - 6px)) scale(var(--haki-scale-enter, .96))"
    });
    const tooltipSwatch = make("span", "haki-radial-chart__tooltip-swatch");
    applyRadialStyles(tooltipSwatch, {
      display: "inline-block",
      width: "0.5rem",
      height: "0.5rem",
      borderRadius: "999px",
      flexShrink: "0"
    });
    const tooltipLabel = make("span", "haki-radial-chart__tooltip-label");
    applyRadialStyles(tooltipLabel, {
      fontWeight: "500",
      color: "var(--text-muted)"
    });
    const tooltipValue = make("span", "haki-radial-chart__tooltip-value");
    applyRadialStyles(tooltipValue, {
      fontWeight: "600",
      fontVariantNumeric: "tabular-nums"
    });
    const tooltipShare = make("span", "haki-radial-chart__tooltip-share");
    applyRadialStyles(tooltipShare, {
      display: "inline-block",
      padding: "0.0625rem 0.3125rem",
      borderRadius: "999px",
      background: "var(--bg-soft)",
      color: "var(--text-muted)",
      fontSize: "0.6875rem",
      fontVariantNumeric: "tabular-nums"
    });
    tooltip.append(tooltipSwatch, tooltipLabel, tooltipValue, tooltipShare);
    const legend = make("ul", "haki-radial-chart__legend");
    legend.classList.add("haki-stagger");
    legend.setAttribute("role", "list");
    applyRadialStyles(legend, {
      boxSizing: "border-box",
      display: "grid",
      gap: "0.125rem",
      width: "100%",
      maxWidth: "20rem",
      listStyle: "none",
      margin: "0",
      padding: "0.5rem 0 0",
      borderTop: "1px solid var(--border)",
      background: "transparent"
    });
    const sliceEls = /* @__PURE__ */ new Map();
    const labelEls = /* @__PURE__ */ new Map();
    const rowEls = /* @__PURE__ */ new Map();
    const sliceMeta = /* @__PURE__ */ new Map();
    let totalValueEl;
    let totalCaption;
    const formattedTotal = valueFormatter(total);
    const viewState = {
      dataKey,
      valueFormatter,
      plot,
      totalCaption,
      defaultTotalLabel: totalLabel
    };
    const positionTooltip = (index, event) => {
      const meta = sliceMeta.get(index);
      if (!meta) return;
      if (event && typeof event.clientX === "number" && typeof event.clientY === "number") {
        const rect = plot.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const padX = Math.min(28, rect.width / 4);
          const x = Math.min(rect.width - padX, Math.max(padX, event.clientX - rect.left));
          const y = Math.min(rect.height - 8, Math.max(12, event.clientY - rect.top));
          tooltip.style.left = `${Math.round(x)}px`;
          tooltip.style.top = `${Math.round(y)}px`;
          return;
        }
      }
      tooltip.style.left = `${fmt(50 + meta.cx / 56 * 50)}%`;
      tooltip.style.top = `${fmt(50 + meta.cy / 56 * 50)}%`;
    };
    let activeIndex = null;
    const setActive = (index, event) => {
      if (activeIndex === index) {
        if (index !== null && event) positionTooltip(index, event);
        return;
      }
      if (activeIndex !== null) {
        sliceEls.get(activeIndex)?.removeAttribute("data-active");
        labelEls.get(activeIndex)?.removeAttribute("data-active");
        const prevRow = rowEls.get(activeIndex);
        if (prevRow) {
          prevRow.removeAttribute("data-active");
          prevRow.style.background = "transparent";
        }
      }
      activeIndex = index;
      if (index !== null && sliceEls.has(index)) {
        sliceEls.get(index)?.setAttribute("data-active", "");
        labelEls.get(index)?.setAttribute("data-active", "");
        const nextRow = rowEls.get(index);
        if (nextRow) {
          nextRow.setAttribute("data-active", "");
          nextRow.style.background = "var(--bg-soft)";
        }
        paths.setAttribute("data-has-active", "");
        legend.setAttribute("data-has-active", "");
        plot.setAttribute("data-active-slice", String(index));
        const meta = sliceMeta.get(index);
        if (meta) {
          tooltipSwatch.style.backgroundColor = meta.color;
          tooltipLabel.textContent = meta.label;
          tooltipValue.textContent = meta.formatted;
          tooltipShare.textContent = meta.share;
          positionTooltip(index, event);
          tooltip.setAttribute("data-visible", "");
          tooltip.style.opacity = "1";
          tooltip.style.transform = "translate(-50%, calc(-100% - 10px)) scale(1)";
        }
        if (donut && meta && totalValueEl && totalCaption) {
          totalValueEl.textContent = meta.formatted;
          totalValueEl.title = meta.formatted;
          totalCaption.textContent = meta.label;
        }
      } else {
        paths.removeAttribute("data-has-active");
        legend.removeAttribute("data-has-active");
        plot.removeAttribute("data-active-slice");
        tooltip.removeAttribute("data-visible");
        tooltip.style.opacity = "0";
        tooltip.style.transform = "translate(-50%, calc(-100% - 6px)) scale(var(--haki-scale-enter, .96))";
        if (donut && totalValueEl && totalCaption) {
          totalValueEl.textContent = formattedTotal;
          totalValueEl.title = formattedTotal;
          totalCaption.textContent = viewState.defaultTotalLabel;
        }
      }
    };
    let start = 0;
    let cumulative = 0;
    slices.forEach(({ label, value, color }, index) => {
      const weight = value / scale2;
      const pct = scaledTotal ? weight / scaledTotal : 0;
      const share = percentFormat.format(pct);
      const formatted = valueFormatter(value);
      cumulative += weight;
      const end = scaledTotal ? cumulative / scaledTotal * turn : 0;
      const hasSlice = end > start;
      if (hasSlice) {
        const span = end - start;
        const mid = (start + end) / 2;
        const isFull = span >= turn - 1e-6;
        const [dx, dy] = isFull ? [0, 0] : scaleVec(radialVec(mid), hoverPopDistance);
        const centroidRadius = donut ? (outerRadius2 + donutInnerRadius) / 2 : isFull ? 0 : outerRadius2 * 0.54;
        const [cx, cy] = scaleVec(radialVec(isFull && donut ? 0 : mid), centroidRadius);
        const slice = radialSvg(document, "path", {
          class: "haki-radial-chart__slice",
          fill: color,
          d: roundedSlicePath(start, end, donut),
          "data-slice-index": index
        });
        slice.style.setProperty("--haki-slice-dx", `${fmt(dx)}px`);
        slice.style.setProperty("--haki-slice-dy", `${fmt(dy)}px`);
        const title = radialSvg(document, "title", {});
        title.textContent = `${label}: ${formatted} (${share})`;
        slice.append(title);
        slice.addEventListener("pointerenter", (event) => setActive(index, event));
        slice.addEventListener("pointermove", (event) => setActive(index, event));
        slice.addEventListener("pointerleave", () => setActive(null));
        paths.append(slice);
        sliceEls.set(index, slice);
        sliceMeta.set(index, { label, formatted, share, color, cx, cy });
        if (sliceLabels && pct >= minSliceLabelShare) {
          const labelRadius = donut ? (outerRadius2 + donutInnerRadius) / 2 : isFull ? 0 : pct < 0.14 ? outerRadius2 * 0.68 : outerRadius2 * 0.58;
          const labelFontSize = !donut && pct >= 0.14 ? 7 : 5.8;
          const [lx, ly] = scaleVec(radialVec(mid), labelRadius);
          const sliceLabel = radialSvg(document, "text", {
            class: "haki-radial-chart__slice-label",
            x: fmt(lx),
            y: fmt(ly),
            "text-anchor": "middle",
            "dominant-baseline": "central",
            "font-size": labelFontSize,
            "font-weight": 700,
            fill: "#ffffff",
            "data-slice-index": index
          });
          sliceLabel.style.fill = "#ffffff";
          sliceLabel.style.stroke = "none";
          sliceLabel.style.fontSize = `${labelFontSize}px`;
          sliceLabel.style.fontWeight = "700";
          sliceLabel.style.setProperty("--haki-slice-dx", `${fmt(dx)}px`);
          sliceLabel.style.setProperty("--haki-slice-dy", `${fmt(dy)}px`);
          sliceLabel.textContent = `${Math.round(pct * 100)}%`;
          sliceLabels.append(sliceLabel);
          labelEls.set(index, sliceLabel);
        }
      }
      start = end;
      const row = make("li", "haki-radial-chart__item");
      applyRadialStyles(row, {
        display: "grid",
        gridTemplateColumns: "auto minmax(0, 1fr) auto",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.3125rem 0.5rem",
        borderRadius: "var(--haki-radius-sm, 8px)",
        background: "transparent"
      });
      if (hasSlice) {
        row.setAttribute("data-interactive", "");
        row.style.cursor = "pointer";
        row.addEventListener("pointerenter", () => setActive(index));
        row.addEventListener("pointerleave", () => setActive(null));
        rowEls.set(index, row);
      }
      const swatch = make("span", "haki-radial-chart__swatch");
      applyRadialStyles(swatch, {
        display: "inline-block",
        alignSelf: "center",
        width: "0.5625rem",
        height: "0.5625rem",
        borderRadius: "999px",
        flexShrink: "0",
        backgroundColor: color
      });
      swatch.setAttribute("aria-hidden", "true");
      const rowLabel = make("span", "haki-radial-chart__label", label);
      applyRadialStyles(rowLabel, {
        fontWeight: "500",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap"
      });
      const readout2 = make("span", "haki-radial-chart__readout");
      applyRadialStyles(readout2, {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: "0.375rem",
        textAlign: "end",
        fontVariantNumeric: "tabular-nums"
      });
      const rowValue = make("span", "haki-radial-chart__value", formatted);
      rowValue.style.fontWeight = "600";
      const rowShare = make("span", "haki-radial-chart__share", share);
      applyRadialStyles(rowShare, {
        display: "inline-block",
        minWidth: "3.25em",
        padding: "0.0625rem 0.375rem",
        borderRadius: "999px",
        background: "var(--bg-soft)",
        color: "var(--text-muted)",
        fontSize: "0.75rem",
        textAlign: "center"
      });
      readout2.append(rowValue, rowShare);
      row.append(swatch, rowLabel, readout2);
      legend.append(row);
    });
    if (scaledTotal) {
      if (sliceLabels && sliceLabels.childNodes.length) paths.append(sliceLabels);
      svg2.append(paths);
      if (previous?.dataKey !== dataKey) revealSlices(svg2, paths);
      plot.append(svg2);
      if (donut) {
        const center = make("div", "haki-radial-chart__total");
        applyRadialStyles(center, {
          position: "absolute",
          inset: "0",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          pointerEvents: "none",
          padding: "0 18%"
        });
        totalValueEl = make("span", "haki-radial-chart__total-value", formattedTotal);
        totalValueEl.classList.add("haki-num-in");
        totalValueEl.title = totalValueEl.textContent ?? "";
        applyRadialStyles(totalValueEl, {
          display: "block",
          maxWidth: "100%",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          fontSize: "clamp(0.6875rem, 12cqi, 1.375rem)",
          fontWeight: "700",
          letterSpacing: "-0.04em",
          lineHeight: "1.15",
          color: "var(--text)"
        });
        totalCaption = make("span", "haki-radial-chart__total-label", totalLabel);
        applyRadialStyles(totalCaption, {
          display: "block",
          maxWidth: "100%",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          marginTop: "0.125rem",
          fontSize: "clamp(0.5625rem, 5.8cqi, 0.75rem)",
          fontWeight: "500",
          color: "var(--text-muted)"
        });
        viewState.totalCaption = totalCaption;
        center.append(totalValueEl, totalCaption);
        plot.append(center);
      }
      plot.append(tooltip);
    } else {
      const empty = make("p", "haki-radial-chart__empty", "No data");
      empty.style.margin = "0";
      empty.style.color = "var(--text-muted)";
      plot.append(empty);
    }
    host.replaceChildren(...slices.length ? [plot, legend] : [plot]);
    radialViews.set(host, viewState);
  }

  // src/lib/workflow-stepper.ts
  function clampWorkflowStep(index, count) {
    return Number.isFinite(index) ? Math.max(0, Math.min(Math.trunc(index), count)) : 0;
  }
  function workflowStepState(index, active) {
    return index < active ? "complete" : index === active ? "current" : "upcoming";
  }

  // src/lib/tree.ts
  function treeFileTone(label) {
    const extension = label.split(".").pop()?.toLowerCase();
    if (extension === "ts" || extension === "tsx" || extension === "js" || extension === "jsx") return "code";
    if (extension === "css" || extension === "scss") return "style";
    if (extension === "md" || extension === "mdx") return "document";
    return void 0;
  }
  var itemSelector = "[data-tree-id][role=treeitem]";
  var branchSelector = "[data-tree-branch]";
  var parentOf = (item) => item.parentElement?.closest(itemSelector);
  function bindTree(root, actions) {
    const getItems = () => [...root.querySelectorAll(itemSelector)].filter((item) => item.closest('[role="tree"]') === root);
    const getVisible = (items = getItems()) => items.filter((item) => !item.closest(`${branchSelector}[data-state="closed"]`));
    const findItem = (target) => {
      const item = target?.closest?.(itemSelector);
      return item?.closest('[role="tree"]') === root ? item : void 0;
    };
    const document = root.ownerDocument;
    let tabStop;
    let focusedWithin = false;
    let search = "";
    let lastKeyTime = 0;
    function sync() {
      const items = getItems();
      const visible = new Set(getVisible(items));
      const active = findItem(document.activeElement);
      const previous = active ?? tabStop;
      let next = previous;
      while (next && !visible.has(next)) next = parentOf(next) ?? void 0;
      next ?? (next = [...visible].find((item) => item.getAttribute("aria-selected") === "true") ?? visible.values().next().value);
      for (const item of items) item.tabIndex = item === next ? 0 : -1;
      tabStop = next;
      if (previous && previous !== next && (active || focusedWithin && document.activeElement === document.body)) {
        next?.focus({ preventScroll: true });
      }
    }
    function focusin(event) {
      const item = findItem(event.target);
      if (!item || !getVisible().includes(item)) return;
      focusedWithin = true;
      sync();
    }
    function focusout(event) {
      if (event.relatedTarget && !root.contains(event.relatedTarget)) focusedWithin = false;
    }
    function click(event) {
      const row = event.target.closest?.(".haki-tree__item");
      const item = row && findItem(row);
      if (!item || !getVisible().includes(item)) return;
      const id = item.dataset.treeId;
      item.focus({ preventScroll: true });
      if (!event.target.closest("[data-tree-toggle]")) actions.select(id);
      if (item.hasAttribute("aria-expanded")) actions.toggle(id);
    }
    function keydown(event) {
      const item = findItem(event.target);
      if (!item || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
      const visible = getVisible();
      const index = visible.indexOf(item);
      if (index < 0) return;
      const id = item.dataset.treeId;
      const open = item.getAttribute("aria-expanded");
      const rtl = document.defaultView?.getComputedStyle(root).direction === "rtl";
      const expandKey = rtl ? "ArrowLeft" : "ArrowRight";
      const collapseKey = rtl ? "ArrowRight" : "ArrowLeft";
      let next;
      switch (event.key) {
        case "ArrowDown":
          next = visible[index + 1];
          break;
        case "ArrowUp":
          next = visible[index - 1];
          break;
        case "Home":
          next = visible[0];
          break;
        case "End":
          next = visible[visible.length - 1];
          break;
        case expandKey:
          if (open === "false") actions.toggle(id);
          else if (open === "true" && visible[index + 1] && parentOf(visible[index + 1]) === item) next = visible[index + 1];
          break;
        case collapseKey:
          if (open === "true") actions.toggle(id);
          else next = parentOf(item) ?? void 0;
          break;
        case "Enter":
          actions.select(id);
          if (open !== null) actions.toggle(id);
          break;
        case " ":
          actions.select(id);
          break;
        default: {
          if (event.key.length !== 1) return;
          const now = Date.now();
          const character = event.key.toLocaleLowerCase();
          search = now - lastKeyTime > 500 || search === character ? character : search + character;
          lastKeyTime = now;
          const candidates = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
          next = candidates.find((candidate) => candidate.dataset.treeLabel?.toLocaleLowerCase().startsWith(search));
        }
      }
      event.preventDefault();
      next?.focus();
    }
    root.addEventListener("click", click);
    root.addEventListener("keydown", keydown);
    root.addEventListener("focusin", focusin);
    root.addEventListener("focusout", focusout);
    sync();
    return {
      sync,
      destroy() {
        root.removeEventListener("click", click);
        root.removeEventListener("keydown", keydown);
        root.removeEventListener("focusin", focusin);
        root.removeEventListener("focusout", focusout);
      }
    };
  }

  // src/lib/tree-html.ts
  function mountHtmlTree(root) {
    const document = root.ownerDocument;
    const create = (tag, className) => {
      const element = document.createElement(tag);
      element.className = className;
      return element;
    };
    const nodes = /* @__PURE__ */ new Map();
    function setOpen(node, open) {
      const branch = node.querySelector(":scope > [data-tree-branch]");
      if (!branch) return;
      node.setAttribute("aria-expanded", String(open));
      branch.dataset.state = open ? "open" : "closed";
      branch.toggleAttribute("inert", !open);
      if (open) branch.removeAttribute("aria-hidden");
      else branch.setAttribute("aria-hidden", "true");
      node.querySelector(":scope > .haki-tree__item > .haki-tree__icon").dataset.icon = open ? "open-folder" : "folder";
    }
    function rows(container, items2, expanded2) {
      for (const item of items2) {
        if (!item || typeof item.id !== "string" || typeof item.label !== "string") continue;
        const node = create("div", "haki-tree__node");
        node.setAttribute("role", "treeitem");
        node.setAttribute("aria-label", item.meta ? `${item.label}, ${item.meta}` : item.label);
        node.setAttribute("aria-selected", String(root.dataset.treeValue === item.id));
        node.dataset.treeId = item.id;
        node.dataset.treeLabel = item.label;
        nodes.set(item.id, node);
        const row = create("div", "haki-tree__item");
        const icon = create("span", "haki-tree__icon");
        icon.setAttribute("aria-hidden", "true");
        icon.dataset.icon = "file";
        const tone = treeFileTone(item.label);
        if (tone) icon.dataset.tone = tone;
        const label = create("span", "haki-tree__label");
        label.textContent = item.label;
        row.append(icon, label);
        if (item.meta) {
          const meta = create("span", "haki-tree__meta");
          meta.textContent = item.meta;
          row.append(meta);
        }
        node.append(row);
        if (Array.isArray(item.children) && item.children.length) {
          const toggle = create("span", "haki-tree__chevron");
          toggle.dataset.treeToggle = "";
          toggle.setAttribute("aria-hidden", "true");
          row.prepend(toggle);
          const branch = create("div", "haki-tree__branch haki-collapse");
          branch.dataset.treeBranch = "";
          const group = create("div", "haki-tree__group");
          group.setAttribute("role", "group");
          branch.append(group);
          node.append(branch);
          setOpen(node, expanded2?.has(item.id) ?? true);
          rows(group, item.children, expanded2);
        }
        container.append(node);
      }
    }
    const source = root.dataset.treeItems;
    if (!source) return;
    let items;
    let expanded;
    try {
      items = JSON.parse(source);
      if (!Array.isArray(items)) return;
      if (root.dataset.treeExpanded !== void 0) {
        const ids = JSON.parse(root.dataset.treeExpanded);
        if (Array.isArray(ids)) expanded = new Set(ids);
      }
    } catch {
      return;
    }
    root.classList.add("haki-tree");
    root.setAttribute("role", "tree");
    if (!root.hasAttribute("aria-label") && !root.hasAttribute("aria-labelledby")) root.setAttribute("aria-label", "Tree");
    root.replaceChildren();
    rows(root, items, expanded);
    const tree = bindTree(root, {
      select(id) {
        for (const [key, node] of nodes) node.setAttribute("aria-selected", String(key === id));
        root.dataset.treeValue = id;
        root.dispatchEvent(new CustomEvent("hakiui:change", { detail: { value: id } }));
      },
      toggle(id) {
        const node = nodes.get(id);
        if (!node) return;
        setOpen(node, node.getAttribute("aria-expanded") === "false");
        tree.sync();
        const ids = [...nodes].filter(([, item]) => item.getAttribute("aria-expanded") === "true").map(([key]) => key);
        root.dataset.treeExpanded = JSON.stringify(ids);
        root.dispatchEvent(new CustomEvent("hakiui:expand", { detail: { ids } }));
      }
    });
  }

  // src/lib/document-editor.ts
  var DOCUMENT_EDITOR_TOOLS = [
    "undo",
    "redo",
    "|",
    "block",
    "fontSize",
    "|",
    "bold",
    "italic",
    "underline",
    "strike",
    "code",
    "link",
    "|",
    "bulletList",
    "orderedList",
    "quote",
    "codeBlock",
    "|",
    "alignLeft",
    "alignCenter",
    "alignRight",
    "|",
    "image",
    "divider",
    "clear",
    "|",
    "print"
  ];
  var DOCUMENT_EDITOR_ZOOM_LEVELS = [50, 75, 100, 125, 150];
  var BLOCKS = /* @__PURE__ */ new Set(["P", "H1", "H2", "H3", "BLOCKQUOTE", "PRE", "UL", "OL", "LI", "HR", "DIV"]);
  var ALIGNABLE = /* @__PURE__ */ new Set(["p", "h1", "h2", "h3", "blockquote", "li"]);
  var DOCUMENT_EDITOR_FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 40, 48];
  function fontSizeOf(style) {
    const match = /(?:^|;)\s*font-size\s*:\s*(\d*\.?\d+)(px|pt)\b/i.exec(style ?? "");
    if (!match) return void 0;
    const px = Math.round(match[2].toLowerCase() === "pt" ? Number(match[1]) * 4 / 3 : Number(match[1]));
    return DOCUMENT_EDITOR_FONT_SIZES.includes(px) ? px : void 0;
  }
  var DROP = /* @__PURE__ */ new Set([
    "SCRIPT",
    "STYLE",
    "IFRAME",
    "OBJECT",
    "EMBED",
    "TEMPLATE",
    "NOSCRIPT",
    "SVG",
    "MATH",
    "HEAD",
    "TITLE",
    "META",
    "LINK",
    "FORM",
    "INPUT",
    "BUTTON",
    "SELECT",
    "TEXTAREA",
    "CANVAS",
    "VIDEO",
    "AUDIO"
  ]);
  var RENAME = {
    B: "strong",
    STRONG: "strong",
    I: "em",
    EM: "em",
    U: "u",
    S: "s",
    STRIKE: "s",
    DEL: "s",
    CODE: "code",
    P: "p",
    H1: "h1",
    H2: "h2",
    H3: "h3",
    H4: "h3",
    H5: "h3",
    H6: "h3",
    BLOCKQUOTE: "blockquote",
    PRE: "pre",
    UL: "ul",
    OL: "ol",
    LI: "li",
    A: "a",
    IMG: "img",
    BR: "br",
    HR: "hr"
  };
  var CONTAINERS = /* @__PURE__ */ new Set(["DIV", "SECTION", "ARTICLE", "MAIN", "HEADER", "FOOTER", "ASIDE", "NAV", "FIGURE", "TABLE", "TBODY", "THEAD", "TR"]);
  var LINE_LIKE = /* @__PURE__ */ new Set(["TD", "TH", "FIGCAPTION", "DT", "DD"]);
  var schemeOf = (value) => {
    const compact2 = value.replace(/[\u0000- \u007f]/g, "");
    return /^([a-z][a-z0-9+.-]*):/i.exec(compact2)?.[1].toLowerCase();
  };
  function safeDocumentHref(value) {
    const href = (value ?? "").trim();
    if (!href) return "";
    const scheme = schemeOf(href);
    return !scheme || scheme === "http" || scheme === "https" || scheme === "mailto" || scheme === "tel" ? href : "";
  }
  function safeImageSrc(value) {
    const src = (value ?? "").trim();
    if (!src) return "";
    const scheme = schemeOf(src);
    if (!scheme || scheme === "http" || scheme === "https" || scheme === "blob") return src;
    return /^data:image\/(png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=\s]+$/i.test(src) ? src : "";
  }
  var escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function parseInert(html, doc) {
    const Parser = doc.defaultView?.DOMParser ?? (typeof DOMParser !== "undefined" ? DOMParser : void 0);
    const inert = Parser ? new Parser().parseFromString(`<!doctype html><body>${html}`, "text/html") : doc.implementation.createHTMLDocument("");
    if (!Parser) inert.body.innerHTML = html;
    return inert.body;
  }
  function styleMarks(el) {
    const style = (el.getAttribute("style") ?? "").toLowerCase();
    if (!style) return [];
    const marks = [];
    const weight = /font-weight\s*:\s*(\w+)/.exec(style)?.[1];
    if (weight && (weight === "bold" || weight === "bolder" || Number(weight) >= 600)) marks.push("strong");
    if (/font-style\s*:\s*italic/.test(style)) marks.push("em");
    if (/text-decoration[\w-]*\s*:[^;]*underline/.test(style)) marks.push("u");
    if (/text-decoration[\w-]*\s*:[^;]*line-through/.test(style)) marks.push("s");
    return marks;
  }
  function cleanInto(source, out, doc, inPre) {
    for (const node of Array.from(source.childNodes)) {
      if (node.nodeType === 3) {
        out.appendChild(doc.createTextNode(node.nodeValue ?? ""));
        continue;
      }
      if (node.nodeType !== 1) continue;
      const el = node;
      const tag = el.tagName.toUpperCase();
      if (DROP.has(tag)) continue;
      if (inPre) {
        if (tag === "BR") out.appendChild(doc.createTextNode("\n"));
        else cleanInto(el, out, doc, true);
        continue;
      }
      let name = RENAME[tag];
      if (tag === "B" && /font-weight\s*:\s*(normal|[1-5]00)\b/i.test(el.getAttribute("style") ?? "")) name = void 0;
      if (CONTAINERS.has(tag) || LINE_LIKE.has(tag)) {
        const hasBlock = Array.from(el.children).some((c) => {
          const child = c.tagName.toUpperCase();
          return BLOCKS.has(child) || CONTAINERS.has(child) || LINE_LIKE.has(child);
        });
        name = hasBlock ? void 0 : "p";
      }
      if (!name) {
        let target = out;
        const size = tag === "SPAN" ? fontSizeOf(el.getAttribute("style")) : void 0;
        if (size) {
          const span = doc.createElement("span");
          span.setAttribute("style", `font-size: ${size}px;`);
          target.appendChild(span);
          target = span;
        }
        for (const mark of styleMarks(el)) {
          const wrap = doc.createElement(mark);
          target.appendChild(wrap);
          target = wrap;
        }
        cleanInto(el, target, doc, false);
        continue;
      }
      const next = doc.createElement(name);
      if (name === "a") {
        const href = safeDocumentHref(el.getAttribute("href"));
        if (!href) {
          cleanInto(el, out, doc, false);
          continue;
        }
        next.setAttribute("href", href);
        next.setAttribute("rel", "noopener noreferrer");
        if (el.getAttribute("target") === "_blank") next.setAttribute("target", "_blank");
      } else if (name === "img") {
        const src = safeImageSrc(el.getAttribute("src"));
        if (!src) continue;
        next.setAttribute("src", src);
        next.setAttribute("alt", el.getAttribute("alt") ?? "");
        out.appendChild(next);
        continue;
      } else if (name === "br" || name === "hr") {
        out.appendChild(next);
        continue;
      }
      if (ALIGNABLE.has(name)) {
        const align = /text-align\s*:\s*(center|right|left)/i.exec(el.getAttribute("style") ?? "")?.[1] ?? el.getAttribute("align")?.toLowerCase();
        const size = fontSizeOf(el.getAttribute("style"));
        const declarations = [
          align === "center" || align === "right" ? `text-align: ${align};` : "",
          size ? `font-size: ${size}px;` : ""
        ].filter(Boolean);
        if (declarations.length) next.setAttribute("style", declarations.join(" "));
      }
      let inner = next;
      if (name === "a" || name === "code" || RENAME[tag] === name && !BLOCKS.has(tag)) {
        for (const mark of styleMarks(el)) {
          if (mark === name) continue;
          const wrap = doc.createElement(mark);
          inner.appendChild(wrap);
          inner = wrap;
        }
      }
      cleanInto(el, inner, doc, name === "pre");
      out.appendChild(next);
    }
  }
  var isBlockNode = (node) => node.nodeType === 1 && BLOCKS.has(node.tagName.toUpperCase());
  function wrapLoose(container, doc) {
    let paragraph = null;
    for (const node of Array.from(container.childNodes)) {
      if (isBlockNode(node)) {
        paragraph = null;
        continue;
      }
      if (node.nodeType === 3 && !node.nodeValue?.trim() && !paragraph) {
        node.remove();
        continue;
      }
      if (!paragraph) {
        paragraph = doc.createElement("p");
        container.insertBefore(paragraph, node);
      }
      paragraph.appendChild(node);
    }
    for (const p of Array.from(container.querySelectorAll("p,h1,h2,h3,li,blockquote,pre"))) {
      if (!p.firstChild) p.appendChild(doc.createElement("br"));
    }
    for (const li of Array.from(container.querySelectorAll("li"))) {
      const parent = li.parentElement?.tagName;
      if (parent !== "UL" && parent !== "OL") {
        const p = doc.createElement("p");
        while (li.firstChild) p.appendChild(li.firstChild);
        li.replaceWith(p);
      }
    }
  }
  function sanitizeDocumentHtml(html, options = {}) {
    const doc = options.document ?? globalThis.document;
    const out = doc.createElement("div");
    cleanInto(parseInert(html, doc), out, doc, false);
    for (const mark of Array.from(out.querySelectorAll("strong,em,u,s,code"))) {
      if (mark.parentElement?.closest(mark.tagName) && out.contains(mark.parentElement.closest(mark.tagName))) {
        mark.replaceWith(...Array.from(mark.childNodes));
      }
    }
    if (!options.inline) wrapLoose(out, doc);
    return out.innerHTML;
  }
  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }
  var ICON_PATHS = {
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"/>',
    bold: '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"/>',
    italic: '<line x1="19" x2="10" y1="4" y2="4"/><line x1="14" x2="5" y1="20" y2="20"/><line x1="15" x2="9" y1="4" y2="20"/>',
    underline: '<path d="M6 4v6a6 6 0 0 0 12 0V4"/><line x1="4" x2="20" y1="20" y2="20"/>',
    strike: '<path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" x2="20" y1="12" y2="12"/>',
    code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    bulletList: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    orderedList: '<path d="M10 12h11"/><path d="M10 18h11"/><path d="M10 6h11"/><path d="M4 10h2"/><path d="M4 6h1v4"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
    quote: '<path d="M17 6H3"/><path d="M21 12H8"/><path d="M21 18H8"/><path d="M3 12v6"/>',
    codeBlock: '<path d="m10 9-3 3 3 3"/><path d="m14 15 3-3-3-3"/><rect x="3" y="3" width="18" height="18" rx="2"/>',
    alignLeft: '<path d="M15 12H3"/><path d="M17 18H3"/><path d="M21 6H3"/>',
    alignCenter: '<path d="M17 12H7"/><path d="M19 18H5"/><path d="M21 6H3"/>',
    alignRight: '<path d="M21 12H9"/><path d="M21 18H7"/><path d="M21 6H3"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    divider: '<path d="M5 12h14"/><path d="M8 6h8"/><path d="M8 18h8"/>',
    clear: '<path d="M4 7V4h16v3"/><path d="M5 20h6"/><path d="M13 4 8 20"/><path d="m15 15 5 5"/><path d="m20 15-5 5"/>',
    print: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>'
  };
  var toolIcon = (name, size = 16) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name]}</svg>`;
  var TOOL_LABELS = {
    undo: ["Undo", "Mod+Z"],
    redo: ["Redo", "Mod+Shift+Z"],
    block: ["Text style"],
    fontSize: ["Font size"],
    bold: ["Bold", "Mod+B"],
    italic: ["Italic", "Mod+I"],
    underline: ["Underline", "Mod+U"],
    strike: ["Strikethrough", "Mod+Shift+X"],
    code: ["Inline code", "Mod+E"],
    link: ["Link", "Mod+K"],
    bulletList: ["Bulleted list", "Mod+Shift+8"],
    orderedList: ["Numbered list", "Mod+Shift+7"],
    quote: ["Quote", "Mod+Shift+9"],
    codeBlock: ["Code block", "Mod+Alt+C"],
    alignLeft: ["Align left", "Mod+Shift+L"],
    alignCenter: ["Align center", "Mod+Shift+E"],
    alignRight: ["Align right", "Mod+Shift+R"],
    image: ["Insert image"],
    divider: ["Divider"],
    clear: ["Clear formatting", "Mod+\\"],
    print: ["Print or save as PDF", "Mod+P"]
  };
  var BLOCK_OPTIONS = [
    ["p", "Paragraph"],
    ["h1", "Heading 1"],
    ["h2", "Heading 2"],
    ["h3", "Heading 3"]
  ];
  var TOGGLES = /* @__PURE__ */ new Set([
    "bold",
    "italic",
    "underline",
    "strike",
    "code",
    "link",
    "bulletList",
    "orderedList",
    "quote",
    "codeBlock",
    "alignLeft",
    "alignCenter",
    "alignRight"
  ]);
  var TEXT_BLOCKS = "p,h1,h2,h3,pre,blockquote,li";
  function mountDocumentEditor(root, initial = {}) {
    const doc = root.ownerDocument;
    const win = doc.defaultView;
    const opts = { ...initial };
    const mac = /Mac|iPhone|iPad/.test(win?.navigator?.platform || win?.navigator?.userAgent || "");
    const keyLabel = (shortcut) => shortcut.replace("Mod", mac ? "\u2318" : "Ctrl").replace("Shift", mac ? "\u21E7" : "Shift").replace("Alt", mac ? "\u2325" : "Alt").replace(/\+/g, mac ? "" : "+");
    const plainText = opts.plainText === true;
    const startValue = opts.value ?? (plainText ? root.textContent ?? "" : root.innerHTML);
    const make = (tag, className) => {
      const el = doc.createElement(tag);
      if (className) el.className = className;
      return el;
    };
    root.classList.add("haki-document-editor");
    root.replaceChildren();
    const toolbar = make("div", "haki-document-editor__toolbar");
    toolbar.setAttribute("role", "toolbar");
    toolbar.setAttribute("aria-label", plainText ? "Edit history" : "Formatting");
    const canvas = make("div", "haki-document-editor__canvas");
    const page = make("div", "haki-document-editor__page");
    const content = make("div", "haki-document-editor__content");
    content.setAttribute("role", "textbox");
    content.setAttribute("aria-multiline", "true");
    content.spellcheck = true;
    if (plainText) content.style.whiteSpace = "pre-wrap";
    page.append(content);
    canvas.append(page);
    const status = make("div", "haki-document-editor__status");
    status.setAttribute("aria-live", "polite");
    const popover = make("div", "haki-document-editor__popover");
    popover.hidden = true;
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-label", "Edit link");
    const linkInput = make("input", "haki-input haki-input--sm haki-document-editor__link-input");
    linkInput.type = "url";
    linkInput.placeholder = "Paste or type a link";
    linkInput.setAttribute("aria-label", "Link URL");
    const linkApply = make("button", "haki-btn haki-btn--sm");
    linkApply.type = "button";
    linkApply.textContent = "Apply";
    const linkRemove = make("button", "haki-btn haki-btn--sm haki-btn--outline");
    linkRemove.type = "button";
    linkRemove.textContent = "Remove";
    popover.append(linkInput, linkApply, linkRemove);
    const fileInput = make("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.hidden = true;
    fileInput.tabIndex = -1;
    const hidden = make("input");
    hidden.type = "hidden";
    root.append(toolbar, popover, canvas, status, fileInput);
    let saved = null;
    let lastValue = "";
    let toolsKey;
    let controls = [];
    let focusIndex = 0;
    let blockSelect = null;
    let sizeSelect = null;
    const exec = (command, value) => {
      try {
        return typeof doc.execCommand === "function" && doc.execCommand(command, false, value);
      } catch {
        return false;
      }
    };
    const queryState = (command) => {
      try {
        return typeof doc.queryCommandState === "function" && doc.queryCommandState(command);
      } catch {
        return false;
      }
    };
    const selection = () => doc.getSelection();
    const currentRange = () => {
      const sel = selection();
      if (sel && sel.rangeCount && content.contains(sel.getRangeAt(0).commonAncestorContainer)) return sel.getRangeAt(0);
      return saved;
    };
    const select = (range) => {
      const sel = selection();
      if (!sel) return;
      sel.removeAllRanges();
      sel.addRange(range);
      saved = range.cloneRange();
    };
    const caretAtEnd = () => {
      const range = doc.createRange();
      range.selectNodeContents(content.lastElementChild ?? content);
      range.collapse(false);
      return range;
    };
    const restore = () => {
      content.focus({ preventScroll: true });
      select(saved && content.contains(saved.commonAncestorContainer) ? saved : caretAtEnd());
    };
    const elementOf = (node) => !node ? null : node.nodeType === 1 ? node : node.parentElement;
    const closest = (selector) => {
      const range = currentRange();
      const found = elementOf(range?.startContainer ?? null)?.closest(selector) ?? null;
      return found && content.contains(found) && found !== content ? found : null;
    };
    const currentBlock = () => closest(TEXT_BLOCKS);
    const insertHTML = (html) => {
      if (exec("insertHTML", html)) return;
      const range = currentRange();
      if (!range) return;
      range.deleteContents();
      const fragment = range.createContextualFragment(html);
      const last = fragment.lastChild;
      range.insertNode(fragment);
      if (last) {
        const after = doc.createRange();
        after.setStartAfter(last);
        after.collapse(true);
        select(after);
      }
    };
    const formatBlock = (tag) => {
      if (exec("formatBlock", `<${tag}>`)) return;
      const block = currentBlock();
      if (!block || block.tagName.toLowerCase() === tag || block.tagName === "LI") return;
      const next = doc.createElement(tag);
      while (block.firstChild) next.appendChild(block.firstChild);
      if (block.style.textAlign) next.style.textAlign = block.style.textAlign;
      block.replaceWith(next);
      const range = doc.createRange();
      range.selectNodeContents(next);
      range.collapse(false);
      select(range);
    };
    const setFontSize = (size) => {
      const range = currentRange();
      if (!range) return;
      const styled = (html) => size ? `<span data-haki-fs style="font-size: ${size}px">${html}</span>` : html;
      if (!range.collapsed) {
        const holder = make("div");
        holder.append(range.cloneContents());
        if (!holder.querySelector("p,h1,h2,h3,li,ul,ol,blockquote,pre,hr,div")) {
          for (const span of Array.from(holder.querySelectorAll("span[style]"))) {
            if (fontSizeOf(span.getAttribute("style"))) span.replaceWith(...Array.from(span.childNodes));
          }
          let inner = holder.innerHTML;
          for (let node = elementOf(range.commonAncestorContainer); node && node !== content && content.contains(node); node = node.parentElement) {
            if (BLOCKS.has(node.tagName) || node.tagName === "SPAN" && fontSizeOf(node.getAttribute("style"))) continue;
            const shell = node.cloneNode(false);
            shell.innerHTML = inner;
            inner = shell.outerHTML;
          }
          insertHTML(styled(sanitizeDocumentHtml(inner, { inline: true, document: doc })));
          const marked = content.querySelector("[data-haki-fs]");
          if (marked) {
            marked.removeAttribute("data-haki-fs");
            const inner2 = doc.createRange();
            inner2.selectNodeContents(marked);
            select(inner2);
          }
          return;
        }
      }
      const blocks = range.collapsed ? [currentBlock()] : Array.from(content.querySelectorAll("p,h1,h2,h3,blockquote,li")).filter((el) => range.intersectsNode(el));
      for (const block of blocks) {
        if (!block || block.tagName === "PRE") continue;
        if (size) block.style.fontSize = `${size}px`;
        else block.style.removeProperty("font-size");
        if (!block.getAttribute("style")) block.removeAttribute("style");
      }
    };
    const align = (side) => {
      const command = side === "left" ? "justifyLeft" : side === "center" ? "justifyCenter" : "justifyRight";
      if (exec(command)) return;
      const block = currentBlock();
      if (block) block.style.textAlign = side === "left" ? "" : side;
    };
    const isEmpty = () => !content.textContent?.trim() && !content.querySelector("img,hr,li");
    function textOf(node) {
      let out = "";
      for (const child of Array.from(node.childNodes)) {
        if (child.nodeType === 3) out += child.nodeValue ?? "";
        else if (child.nodeType === 1) {
          const tag = child.tagName;
          if (tag === "BR") out += "\n";
          else {
            out += textOf(child);
            if (BLOCKS.has(tag) && !out.endsWith("\n")) out += "\n";
          }
        }
      }
      return out;
    }
    const getText = () => plainText ? content.innerText ?? textOf(content) : isEmpty() ? "" : textOf(content).replace(/\n{3,}/g, "\n\n").trim();
    const getHTML = () => isEmpty() ? "" : sanitizeDocumentHtml(content.innerHTML, { document: doc });
    const renderCount = () => {
      if (!opts.showCount) return;
      const text = getText();
      const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
      const chars = text.replace(/\n/g, "").length;
      status.textContent = `${words} ${words === 1 ? "word" : "words"} \xB7 ${chars} ${chars === 1 ? "character" : "characters"}`;
    };
    const markEmpty = () => content.toggleAttribute("data-empty", isEmpty());
    function syncState() {
      const range = currentRange();
      const anchor = elementOf(range?.startContainer ?? null);
      const within = (selector) => {
        const el = anchor?.closest(selector);
        return !!el && content.contains(el) && el !== content;
      };
      const block = currentBlock();
      const textAlign = block ? block.style.textAlign || win?.getComputedStyle(block).textAlign || "" : "";
      const state = {
        bold: within("strong,b") || queryState("bold"),
        italic: within("em,i") || queryState("italic"),
        underline: within("u") || queryState("underline"),
        strike: within("s,strike,del") || queryState("strikeThrough"),
        code: within("code") && !within("pre"),
        link: within("a"),
        bulletList: within("ul"),
        orderedList: within("ol"),
        quote: within("blockquote"),
        codeBlock: within("pre"),
        alignCenter: textAlign === "center",
        alignRight: textAlign === "right" || textAlign === "end"
      };
      state.alignLeft = !!block && !state.alignCenter && !state.alignRight;
      for (const control of controls) {
        const tool = control.dataset.tool;
        if (TOGGLES.has(tool)) control.setAttribute("aria-pressed", String(!!state[tool]));
      }
      if (blockSelect) {
        const tag = block?.tagName.toLowerCase();
        blockSelect.value = tag === "h1" || tag === "h2" || tag === "h3" ? tag : "p";
      }
      if (sizeSelect) {
        const span = anchor?.closest("span[style]");
        const size = fontSizeOf(span && content.contains(span) ? span.getAttribute("style") : null) ?? fontSizeOf(block?.getAttribute("style") ?? null);
        sizeSelect.value = size ? String(size) : "";
      }
    }
    function emit() {
      markEmpty();
      renderCount();
      const value = plainText ? getText() : getHTML();
      if (value === lastValue) return;
      lastValue = value;
      hidden.value = value;
      opts.onChange?.(value);
      root.dispatchEvent(new CustomEvent("hakiui:change", { detail: { value } }));
    }
    async function insertImage(file) {
      if (!file.type.startsWith("image/")) return;
      let url;
      try {
        url = await (opts.onImageUpload ?? readFileAsDataUrl)(file);
      } catch {
        return;
      }
      const src = safeImageSrc(url);
      if (!src) return;
      restore();
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      insertHTML(`<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">`);
      emit();
    }
    function toggleInlineCode() {
      const code = closest("code");
      const range = currentRange();
      if (!range || closest("pre")) return;
      if (code) {
        const whole = doc.createRange();
        whole.selectNode(code);
        select(whole);
        insertHTML(escapeHtml(code.textContent ?? ""));
      } else if (!range.collapsed) {
        insertHTML(`<code>${escapeHtml(range.toString())}</code>`);
      }
    }
    function openLink() {
      const anchor = closest("a");
      linkInput.value = anchor?.getAttribute("href") ?? "";
      linkRemove.hidden = !anchor;
      const button = controls.find((c) => c.dataset.tool === "link");
      const box = root.getBoundingClientRect();
      const from = button?.getBoundingClientRect();
      popover.style.top = `${toolbar.offsetHeight + 6}px`;
      popover.style.left = from ? `${Math.max(8, Math.min(from.left - box.left, box.width - 340))}px` : "8px";
      popover.hidden = false;
      linkInput.focus();
      linkInput.select();
    }
    function closeLink(refocus = true) {
      if (popover.hidden) return;
      popover.hidden = true;
      if (refocus) restore();
    }
    function applyLink() {
      let href = linkInput.value.trim();
      if (href && !schemeOf(href) && /^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(href)) href = `https://${href}`;
      href = safeDocumentHref(href);
      closeLink();
      if (!href) return;
      const anchor = closest("a");
      if (anchor) {
        anchor.setAttribute("href", href);
      } else {
        const range = currentRange();
        if (!range || range.collapsed) insertHTML(`<a href="${escapeHtml(href)}">${escapeHtml(href)}</a>`);
        else if (!exec("createLink", href)) insertHTML(`<a href="${escapeHtml(href)}">${escapeHtml(range.toString())}</a>`);
      }
      emit();
    }
    function removeLink() {
      closeLink();
      const anchor = closest("a");
      if (!anchor) return;
      const range = doc.createRange();
      range.selectNodeContents(anchor);
      select(range);
      if (!exec("unlink")) anchor.replaceWith(...Array.from(anchor.childNodes));
      emit();
    }
    function print() {
      const frame = make("iframe");
      frame.setAttribute("aria-hidden", "true");
      frame.tabIndex = -1;
      frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
      doc.body.append(frame);
      const view = frame.contentWindow;
      if (!view) return frame.remove();
      const font = (win?.getComputedStyle(root).getPropertyValue("--ui-font") || "").trim() || "ui-sans-serif, system-ui, sans-serif";
      const title = escapeHtml(opts.documentTitle || "Document");
      view.document.open();
      view.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>
@page{margin:20mm}body{margin:0;color:#111;font:11.5pt/1.65 ${font}}
h1{font-size:22pt;line-height:1.25;margin:0 0 10pt}h2{font-size:16pt;line-height:1.3;margin:18pt 0 8pt}h3{font-size:13pt;margin:14pt 0 6pt}
p{margin:0 0 9pt}ul,ol{margin:0 0 9pt;padding-left:18pt}blockquote{margin:0 0 9pt;padding-left:12pt;border-left:3px solid #ddd;color:#444}
pre{white-space:pre-wrap;background:#f5f5f5;padding:8pt 10pt;border-radius:4pt;font:9.5pt/1.5 ui-monospace,Menlo,monospace}
code{font-family:ui-monospace,Menlo,monospace;font-size:.92em}hr{border:0;border-top:1px solid #ddd;margin:14pt 0}
img{max-width:100%;height:auto}a{color:inherit}
</style></head><body>${getHTML()}</body></html>`);
      view.document.close();
      const cleanup = () => frame.remove();
      const images = Array.from(view.document.images).map((img) => img.complete ? Promise.resolve() : new Promise((done) => {
        img.onload = img.onerror = () => done();
      }));
      void Promise.all(images).then(() => {
        view.addEventListener("afterprint", cleanup, { once: true });
        view.focus();
        view.print();
        win?.setTimeout(cleanup, 6e4);
      });
    }
    function run(tool, value) {
      if (opts.readOnly || plainText && tool !== "undo" && tool !== "redo") return;
      if (tool === "print") return print();
      if (tool === "image") {
        restore();
        fileInput.value = "";
        fileInput.click();
        return;
      }
      restore();
      if (tool === "link") return openLink();
      exec("styleWithCSS", "false");
      exec("defaultParagraphSeparator", "p");
      switch (tool) {
        case "undo":
          exec("undo");
          break;
        case "redo":
          exec("redo");
          break;
        case "bold":
          exec("bold");
          break;
        case "italic":
          exec("italic");
          break;
        case "underline":
          exec("underline");
          break;
        case "strike":
          exec("strikeThrough");
          break;
        case "code":
          toggleInlineCode();
          break;
        case "bulletList":
          exec("insertUnorderedList");
          break;
        case "orderedList":
          exec("insertOrderedList");
          break;
        case "quote":
          formatBlock(closest("blockquote") ? "p" : "blockquote");
          break;
        case "codeBlock":
          formatBlock(closest("pre") ? "p" : "pre");
          break;
        case "fontSize":
          setFontSize(Number(value) || null);
          break;
        case "block":
          formatBlock(value && /^(p|h[1-3])$/.test(value) ? value : "p");
          break;
        case "alignLeft":
          align("left");
          break;
        case "alignCenter":
          align("center");
          break;
        case "alignRight":
          align("right");
          break;
        case "divider":
          insertHTML("<hr><p><br></p>");
          break;
        case "clear":
          exec("removeFormat");
          exec("unlink");
          break;
      }
      syncState();
      emit();
    }
    function buildToolbar() {
      const tools = plainText ? (opts.tools ?? ["undo", "redo"]).filter((tool) => tool === "undo" || tool === "redo") : opts.tools ?? DOCUMENT_EDITOR_TOOLS;
      const key = tools.join(",");
      if (key === toolsKey) return;
      toolsKey = key;
      toolbar.replaceChildren();
      controls = [];
      blockSelect = null;
      sizeSelect = null;
      let previous = null;
      for (const tool of tools) {
        if (tool === "|") {
          if (previous && previous !== "|") toolbar.append(make("span", "haki-document-editor__sep"));
          previous = "|";
          continue;
        }
        if (!(tool in TOOL_LABELS)) continue;
        previous = tool;
        const [label, shortcut] = TOOL_LABELS[tool];
        if (tool === "print") {
          if (toolbar.lastElementChild?.classList.contains("haki-document-editor__sep")) toolbar.lastElementChild.remove();
          toolbar.append(make("span", "haki-document-editor__spacer"));
        }
        if (tool === "block") {
          const wrap = make("span", "haki-document-editor__block");
          const field = make("select");
          field.dataset.tool = "block";
          field.setAttribute("aria-label", label);
          for (const [valueOption, text] of BLOCK_OPTIONS) {
            const option = make("option");
            option.value = valueOption;
            option.textContent = text;
            field.append(option);
          }
          field.addEventListener("change", () => run("block", field.value));
          wrap.append(field);
          wrap.insertAdjacentHTML("beforeend", toolIcon("chevron", 14));
          toolbar.append(wrap);
          controls.push(field);
          blockSelect = field;
          continue;
        }
        if (tool === "fontSize") {
          const wrap = make("span", "haki-document-editor__block haki-document-editor__size");
          const field = make("select");
          field.dataset.tool = "fontSize";
          field.setAttribute("aria-label", label);
          for (const [valueOption, text] of [["", "Default"], ...DOCUMENT_EDITOR_FONT_SIZES.map((n) => [String(n), String(n)])]) {
            const option = make("option");
            option.value = valueOption;
            option.textContent = text;
            field.append(option);
          }
          field.addEventListener("change", () => run("fontSize", field.value));
          wrap.append(field);
          wrap.insertAdjacentHTML("beforeend", toolIcon("chevron", 14));
          toolbar.append(wrap);
          controls.push(field);
          sizeSelect = field;
          continue;
        }
        const button = make("button", "haki-document-editor__tool");
        button.type = "button";
        button.dataset.tool = tool;
        button.setAttribute("aria-label", label);
        button.title = shortcut ? `${label} (${keyLabel(shortcut)})` : label;
        if (TOGGLES.has(tool)) button.setAttribute("aria-pressed", "false");
        if (tool === "link") button.setAttribute("aria-haspopup", "dialog");
        button.innerHTML = toolIcon(tool);
        toolbar.append(button);
        controls.push(button);
      }
      toolbar.lastElementChild?.classList.contains("haki-document-editor__sep") && toolbar.lastElementChild.remove();
      focusIndex = Math.min(focusIndex, Math.max(0, controls.length - 1));
      controls.forEach((c, i) => c.tabIndex = i === focusIndex ? 0 : -1);
      toolbar.hidden = controls.length === 0;
      syncState();
    }
    const onToolbarMouseDown = (event) => {
      if (event.target.closest("button")) event.preventDefault();
    };
    const onToolbarClick = (event) => {
      const button = event.target.closest("button[data-tool]");
      if (!button) return;
      focusIndex = controls.indexOf(button);
      controls.forEach((c, i) => c.tabIndex = i === focusIndex ? 0 : -1);
      run(button.dataset.tool);
    };
    const onToolbarKeyDown = (event) => {
      const index = controls.indexOf(event.target);
      if (index < 0) return;
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % controls.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + controls.length) % controls.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = controls.length - 1;
      else if (event.key === "Escape") {
        restore();
        return;
      } else return;
      event.preventDefault();
      focusIndex = next;
      controls.forEach((c, i) => c.tabIndex = i === next ? 0 : -1);
      controls[next].focus();
    };
    const onSelectionChange = () => {
      const sel = selection();
      if (!sel || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      if (!content.contains(range.commonAncestorContainer)) return;
      saved = range.cloneRange();
      syncState();
    };
    const SHORTCUTS = {
      b: "bold",
      i: "italic",
      u: "underline",
      e: "code",
      k: "link",
      "\\": "clear",
      p: "print",
      "shift+x": "strike",
      "shift+8": "bulletList",
      "shift+7": "orderedList",
      "shift+9": "quote",
      "shift+l": "alignLeft",
      "shift+e": "alignCenter",
      "shift+r": "alignRight",
      "alt+c": "codeBlock",
      "alt+0": ["block", "p"],
      "alt+1": ["block", "h1"],
      "alt+2": ["block", "h2"],
      "alt+3": ["block", "h3"]
    };
    const MARKDOWN = {
      "#": "h1",
      "##": "h2",
      "###": "h3",
      ">": "blockquote",
      "```": "pre",
      "-": "ul",
      "*": "ul",
      "1.": "ol"
    };
    function textBeforeCaret(block, range) {
      const before = doc.createRange();
      before.setStart(block, 0);
      before.setEnd(range.startContainer, range.startOffset);
      return before;
    }
    const onKeyDown = (event) => {
      if (opts.readOnly || plainText || event.isComposing) return;
      const mod = mac ? event.metaKey : event.ctrlKey;
      if (mod) {
        const base = /^Digit\d$/.test(event.code) ? event.code.slice(5) : event.code === "Backslash" ? "\\" : event.key.toLowerCase();
        const combo = `${event.altKey ? "alt+" : ""}${event.shiftKey ? "shift+" : ""}${base}`;
        const action = SHORTCUTS[combo];
        const tool = Array.isArray(action) ? action[0] : action;
        if (tool && ((toolsKey ?? "").split(",").includes(tool) || tool === "bold" || tool === "italic" || tool === "underline")) {
          event.preventDefault();
          if (Array.isArray(action)) run(action[0], action[1]);
          else run(action);
        }
        return;
      }
      const range = currentRange();
      if (!range) return;
      if (event.key === "Tab" && closest("li")) {
        event.preventDefault();
        exec(event.shiftKey ? "outdent" : "indent");
        emit();
        return;
      }
      const block = currentBlock();
      if (!block || block.tagName !== "P" || !range.collapsed) return;
      if (event.key === " " && !event.altKey && !event.ctrlKey && !event.metaKey) {
        const prefix = textBeforeCaret(block, range);
        const target = MARKDOWN[prefix.toString()];
        if (!target) return;
        event.preventDefault();
        select(prefix);
        if (!exec("delete")) prefix.deleteContents();
        if (!block.firstChild) block.appendChild(doc.createElement("br"));
        if (target === "ul") exec("insertUnorderedList");
        else if (target === "ol") exec("insertOrderedList");
        else formatBlock(target);
        syncState();
        emit();
      } else if (event.key === "Enter" && !event.shiftKey && block.textContent?.trim() === "---" && !block.querySelector("img")) {
        event.preventDefault();
        const whole = doc.createRange();
        whole.selectNode(block);
        select(whole);
        insertHTML("<hr><p><br></p>");
        emit();
      }
    };
    const onInput = () => {
      const first = content.firstChild;
      if (!plainText && first && !isBlockNode(first) && first.nodeName !== "BR" && content.textContent) exec("formatBlock", "<p>");
      emit();
    };
    const imageFiles = (list) => Array.from(list ?? []).filter((f) => f.type.startsWith("image/"));
    const imagesEnabled = () => (toolsKey ?? "").split(",").includes("image");
    const onPaste = (event) => {
      if (opts.readOnly || plainText) return;
      const data = event.clipboardData;
      if (!data) return;
      event.preventDefault();
      const files = imageFiles(data.files);
      if (files.length && imagesEnabled()) {
        files.forEach((f) => void insertImage(f));
        return;
      }
      const html = data.getData("text/html");
      const text = data.getData("text/plain");
      if (closest("pre")) {
        if (!exec("insertText", text)) insertHTML(escapeHtml(text));
      } else if (html) {
        insertHTML(sanitizeDocumentHtml(html, { inline: !/<(p|div|h[1-6]|ul|ol|li|blockquote|pre|table|tr|br)\b/i.test(html), document: doc }));
      } else if (/\n/.test(text)) {
        insertHTML(text.split(/\r?\n{2,}/).map((part) => `<p>${escapeHtml(part).replace(/\r?\n/g, "<br>")}</p>`).join(""));
      } else if (!exec("insertText", text)) {
        insertHTML(escapeHtml(text));
      }
      emit();
    };
    const onDrop = (event) => {
      const files = imageFiles(event.dataTransfer?.files);
      if (!files.length || opts.readOnly) return;
      event.preventDefault();
      if (!imagesEnabled()) return;
      const caret = doc.caretRangeFromPoint?.(event.clientX, event.clientY);
      if (caret && content.contains(caret.startContainer)) saved = caret;
      files.forEach((f) => void insertImage(f));
    };
    const onFile = () => {
      const file = fileInput.files?.[0];
      if (file) void insertImage(file);
    };
    const onPopoverKey = (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        applyLink();
      } else if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeLink();
      }
    };
    const onDocumentPointer = (event) => {
      if (!popover.hidden && !popover.contains(event.target) && !event.target.closest?.('[data-tool="link"]')) closeLink(false);
    };
    const onContentClick = (event) => {
      const anchor = event.target.closest?.("a");
      if (anchor && (event.metaKey || event.ctrlKey || opts.readOnly)) {
        const href = safeDocumentHref(anchor.getAttribute("href"));
        if (href) win?.open(href, "_blank", "noopener,noreferrer");
        event.preventDefault();
      }
    };
    toolbar.addEventListener("mousedown", onToolbarMouseDown);
    toolbar.addEventListener("click", onToolbarClick);
    toolbar.addEventListener("keydown", onToolbarKeyDown);
    content.addEventListener("keydown", onKeyDown);
    content.addEventListener("input", onInput);
    content.addEventListener("paste", onPaste);
    content.addEventListener("drop", onDrop);
    content.addEventListener("click", onContentClick);
    if (!plainText) content.addEventListener("focus", () => exec("defaultParagraphSeparator", "p"));
    fileInput.addEventListener("change", onFile);
    popover.addEventListener("keydown", onPopoverKey);
    linkApply.addEventListener("click", applyLink);
    linkRemove.addEventListener("click", removeLink);
    doc.addEventListener("selectionchange", onSelectionChange);
    doc.addEventListener("mousedown", onDocumentPointer);
    function apply() {
      root.dataset.variant = opts.variant ?? "page";
      root.toggleAttribute("data-readonly", !!opts.readOnly);
      content.setAttribute("contenteditable", opts.readOnly ? "false" : plainText ? "plaintext-only" : "true");
      content.setAttribute("aria-readonly", String(!!opts.readOnly));
      content.setAttribute("aria-label", opts.label ?? "Document");
      content.dataset.placeholder = opts.placeholder ?? "Start writing\u2026";
      status.hidden = !opts.showCount;
      if (opts.name) {
        hidden.name = opts.name;
        hidden.value = lastValue;
        if (!hidden.isConnected) root.append(hidden);
      } else hidden.remove();
      buildToolbar();
      toolbar.hidden = !!opts.readOnly || controls.length === 0;
      if (opts.readOnly) closeLink(false);
      renderCount();
    }
    function textFromHTML(html) {
      const parsed = make("div");
      parsed.innerHTML = sanitizeDocumentHtml(html, { document: doc });
      return textOf(parsed).trim();
    }
    function setValue(value) {
      if (plainText) content.textContent = value;
      else content.innerHTML = sanitizeDocumentHtml(value, { document: doc }) || "<p><br></p>";
      saved = null;
      markEmpty();
      lastValue = plainText ? getText() : getHTML();
      hidden.value = lastValue;
      renderCount();
      syncState();
    }
    if (opts.showCount === void 0) opts.showCount = true;
    setValue(startValue);
    apply();
    if (opts.autoFocus && !opts.readOnly) restore();
    return {
      getHTML,
      setHTML: (html) => setValue(plainText ? textFromHTML(html) : html),
      getText,
      focus: restore,
      run,
      print,
      update(next) {
        Object.assign(opts, next);
        if ("value" in next && next.value !== void 0 && next.value !== lastValue) setValue(next.value);
        apply();
      },
      destroy() {
        doc.removeEventListener("selectionchange", onSelectionChange);
        doc.removeEventListener("mousedown", onDocumentPointer);
        if (plainText) root.textContent = getText();
        else root.innerHTML = getHTML();
        root.classList.remove("haki-document-editor");
      }
    };
  }
  var TEMPLATE_SHORTCUTS = {
    b: "bold",
    i: "italic",
    u: "underline",
    e: "code",
    k: "link",
    "\\": "clear",
    p: "print",
    "shift+x": "strike",
    "shift+8": "bulletList",
    "shift+7": "orderedList",
    "shift+9": "quote",
    "alt+c": "codeBlock",
    "shift+l": "alignLeft",
    "shift+e": "alignCenter",
    "shift+r": "alignRight",
    "alt+0": ["block", "p"],
    "alt+1": ["block", "h1"],
    "alt+2": ["block", "h2"],
    "alt+3": ["block", "h3"]
  };
  var TEMPLATE_HEADING_STYLES = {
    h1: { fontSize: "24px", fontWeight: "700" },
    h2: { fontSize: "20px", fontWeight: "700" },
    h3: { fontSize: "16px", fontWeight: "600" }
  };
  function attachTemplateDocumentEditor(elements, initial = {}) {
    const { root, toolbar, toolsHost, content } = elements;
    const doc = root.ownerDocument;
    const win = doc.defaultView;
    const opts = { ...initial };
    const mac = /Mac|iPhone|iPad/.test(win?.navigator?.platform || win?.navigator?.userAgent || "");
    const keyLabel = (shortcut) => shortcut.replace("Mod", mac ? "\u2318" : "Ctrl").replace("Shift", mac ? "\u21E7" : "Shift").replace("Alt", mac ? "\u2325" : "Alt").replace(/\+/g, mac ? "" : "+");
    const make = (tag, className) => {
      const el = doc.createElement(tag);
      if (className) el.className = className;
      return el;
    };
    const popover = make("div", "haki-document-editor__popover");
    popover.hidden = true;
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-label", "Edit link");
    const linkInput = make("input", "haki-input haki-input--sm haki-document-editor__link-input");
    linkInput.type = "url";
    linkInput.placeholder = "Paste or type a link";
    linkInput.setAttribute("aria-label", "Link URL");
    const linkApply = make("button", "haki-btn haki-btn--sm");
    linkApply.type = "button";
    linkApply.textContent = "Apply";
    const linkRemove = make("button", "haki-btn haki-btn--sm haki-btn--outline");
    linkRemove.type = "button";
    linkRemove.textContent = "Remove";
    popover.append(linkInput, linkApply, linkRemove);
    const fileInput = make("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.hidden = true;
    fileInput.tabIndex = -1;
    root.append(popover, fileInput);
    let activeEditable = null;
    let savedRange = null;
    let toolsKey;
    let controls = [];
    let focusIndex = 0;
    let blockSelect = null;
    let sizeSelect = null;
    const editableSelector = () => opts.editableSelector || '[contenteditable="true"]';
    const elementOf = (node) => !node ? null : node.nodeType === 1 ? node : node.parentElement;
    const closestEditable = (node) => {
      const el = elementOf(node);
      if (!el) return null;
      try {
        const found = el.closest(editableSelector());
        return found && content.contains(found) ? found : null;
      } catch {
        return null;
      }
    };
    const exec = (command, value) => {
      try {
        return typeof doc.execCommand === "function" && doc.execCommand(command, false, value);
      } catch {
        return false;
      }
    };
    const hasQueryState = typeof doc.queryCommandState === "function";
    const queryState = (command) => {
      try {
        return hasQueryState && doc.queryCommandState(command);
      } catch {
        return false;
      }
    };
    const selection = () => doc.getSelection();
    const selectRange = (range) => {
      const sel = selection();
      if (!sel) return;
      sel.removeAllRanges();
      sel.addRange(range);
      savedRange = range.cloneRange();
    };
    const currentEditableRange = (editable) => {
      const sel = selection();
      if (sel && sel.rangeCount && editable.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        return sel.getRangeAt(0);
      }
      if (savedRange && editable.contains(savedRange.commonAncestorContainer)) return savedRange;
      return null;
    };
    const closestIn = (editable, selector) => {
      const range = currentEditableRange(editable);
      const found = elementOf(range?.startContainer ?? null)?.closest(selector) ?? null;
      return found && editable.contains(found) && found !== editable ? found : null;
    };
    const notifyInput = (editable) => {
      editable.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const insertHtmlIn = (editable, html) => {
      if (exec("insertHTML", html)) return;
      const range = currentEditableRange(editable);
      if (!range) return;
      range.deleteContents();
      const fragment = range.createContextualFragment(html);
      const last = fragment.lastChild;
      range.insertNode(fragment);
      if (last) {
        const after = doc.createRange();
        after.setStartAfter(last);
        after.collapse(true);
        selectRange(after);
      }
      notifyInput(editable);
    };
    const isInlineSlot = (editable) => editable.matches("p,td,th,span");
    function clearBlockStyle(editable) {
      delete editable.dataset.hakiBlock;
      editable.style.removeProperty("font-size");
      editable.style.removeProperty("font-weight");
      editable.style.removeProperty("font-family");
      editable.style.removeProperty("padding-inline-start");
      editable.style.removeProperty("border-inline-start");
    }
    function applyBlock(editable, tag) {
      if (!isInlineSlot(editable)) {
        if (exec("formatBlock", `<${tag}>`)) return;
      }
      clearBlockStyle(editable);
      if (tag in TEMPLATE_HEADING_STYLES) {
        const preset = TEMPLATE_HEADING_STYLES[tag];
        editable.dataset.hakiBlock = tag;
        editable.style.fontSize = preset.fontSize;
        editable.style.fontWeight = preset.fontWeight;
      } else if (tag === "blockquote") {
        editable.dataset.hakiBlock = "blockquote";
        editable.style.paddingInlineStart = "0.75em";
        editable.style.borderInlineStart = "3px solid currentColor";
      } else if (tag === "pre") {
        editable.dataset.hakiBlock = "pre";
        editable.style.fontFamily = "ui-monospace, SFMono-Regular, Menlo, monospace";
      }
      notifyInput(editable);
    }
    function applyFontSize(editable, size) {
      const range = currentEditableRange(editable);
      if (range && !range.collapsed) {
        const holder = make("div");
        holder.append(range.cloneContents());
        for (const span of Array.from(holder.querySelectorAll("span[style]"))) {
          if (fontSizeOf(span.getAttribute("style"))) span.replaceWith(...Array.from(span.childNodes));
        }
        const html = size ? `<span data-haki-fs style="font-size: ${size}px">${holder.innerHTML}</span>` : holder.innerHTML;
        insertHtmlIn(editable, html);
        const marked = editable.querySelector("[data-haki-fs]");
        if (marked) {
          marked.removeAttribute("data-haki-fs");
          const inner = doc.createRange();
          inner.selectNodeContents(marked);
          selectRange(inner);
        }
        return;
      }
      if (size) editable.style.fontSize = `${size}px`;
      else editable.style.removeProperty("font-size");
      notifyInput(editable);
    }
    function toggleInlineCode(editable) {
      const code = closestIn(editable, "code");
      const range = currentEditableRange(editable);
      if (!range) return;
      if (code) {
        const whole = doc.createRange();
        whole.selectNode(code);
        selectRange(whole);
        insertHtmlIn(editable, escapeHtml(code.textContent ?? ""));
      } else if (!range.collapsed) {
        insertHtmlIn(editable, `<code>${escapeHtml(range.toString())}</code>`);
      }
    }
    function applyList(editable, ordered) {
      if (!isInlineSlot(editable) && exec(ordered ? "insertOrderedList" : "insertUnorderedList")) return;
      const prefix = ordered ? "1. " : "\u2022 ";
      const text = editable.textContent ?? "";
      const lines = text.split("\n");
      const allPrefixed = lines.every((line) => ordered ? /^\d+\.\s/.test(line) : /^•\s/.test(line));
      const next = lines.map(
        (line, index) => allPrefixed ? line.replace(ordered ? /^\d+\.\s/ : /^•\s/, "") : `${ordered ? `${index + 1}. ` : prefix}${line}`
      ).join("\n");
      editable.textContent = next;
      notifyInput(editable);
    }
    function inlineMarksOf(node, boundary) {
      let bold;
      let italic;
      let underline;
      let strike;
      for (let current = elementOf(node); current && boundary.contains(current); current = current.parentElement) {
        if (current instanceof HTMLElement) {
          const { fontWeight, fontStyle, textDecoration, textDecorationLine } = current.style;
          const decoration = textDecorationLine || textDecoration;
          if (bold === void 0) {
            if (fontWeight) bold = fontWeight === "bold" || fontWeight === "bolder" || Number(fontWeight) >= 600;
            else if (current.tagName === "STRONG" || current.tagName === "B") bold = true;
          }
          if (italic === void 0) {
            if (fontStyle) italic = /^(italic|oblique)/.test(fontStyle);
            else if (current.tagName === "EM" || current.tagName === "I") italic = true;
          }
          if (underline === void 0) {
            if (decoration) underline = decoration.includes("underline");
            else if (current.tagName === "U") underline = true;
          }
          if (strike === void 0) {
            if (decoration) strike = decoration.includes("line-through");
            else if (current.tagName === "S" || current.tagName === "STRIKE" || current.tagName === "DEL") strike = true;
          }
        }
        if (current === boundary) break;
      }
      return { bold: !!bold, italic: !!italic, underline: !!underline, strike: !!strike };
    }
    function syncState() {
      const editable = activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null;
      const range = editable ? currentEditableRange(editable) : null;
      const anchor = elementOf(range?.startContainer ?? null);
      const marks = editable && range ? inlineMarksOf(range.startContainer, editable) : { bold: false, italic: false, underline: false, strike: false };
      const textAlign = editable ? editable.style.textAlign || win?.getComputedStyle(editable).textAlign || "" : "";
      const blockMark = editable?.dataset.hakiBlock;
      const state = editable ? {
        bold: hasQueryState ? queryState("bold") : marks.bold,
        italic: hasQueryState ? queryState("italic") : marks.italic,
        underline: hasQueryState ? queryState("underline") : marks.underline,
        strike: hasQueryState ? queryState("strikeThrough") : marks.strike,
        code: !!closestIn(editable, "code"),
        link: !!closestIn(editable, "a"),
        bulletList: !!closestIn(editable, "ul"),
        orderedList: !!closestIn(editable, "ol"),
        quote: blockMark === "blockquote" || !!closestIn(editable, "blockquote"),
        codeBlock: blockMark === "pre" || !!closestIn(editable, "pre"),
        alignCenter: textAlign === "center",
        alignRight: textAlign === "right" || textAlign === "end"
      } : {};
      if (editable) state.alignLeft = !state.alignCenter && !state.alignRight;
      for (const control of controls) {
        const tool = control.dataset.tool;
        if (tool && TOGGLES.has(tool)) control.setAttribute("aria-pressed", String(!!state[tool]));
      }
      if (blockSelect) {
        const activeBlock = blockMark ?? anchor?.closest("h1,h2,h3,p")?.tagName.toLowerCase();
        blockSelect.value = activeBlock === "h1" || activeBlock === "h2" || activeBlock === "h3" ? activeBlock : "p";
      }
      if (sizeSelect) {
        const span = anchor?.closest("span[style]");
        const size = fontSizeOf(span && editable?.contains(span) ? span.getAttribute("style") : null) ?? fontSizeOf(editable?.getAttribute("style") ?? null);
        sizeSelect.value = size ? String(size) : "";
      }
    }
    function printTemplate() {
      const frame = make("iframe");
      frame.setAttribute("aria-hidden", "true");
      frame.tabIndex = -1;
      frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
      doc.body.append(frame);
      const view = frame.contentWindow;
      if (!view) return frame.remove();
      const styles = Array.from(doc.querySelectorAll('style, link[rel="stylesheet"]')).map((node) => node.outerHTML).join("\n");
      const clone = content.cloneNode(true);
      for (const el of Array.from(clone.querySelectorAll("[contenteditable]"))) {
        el.removeAttribute("contenteditable");
      }
      const title = escapeHtml(opts.documentTitle || "Document");
      view.document.open();
      view.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>${styles}<style>@page{margin:12mm}body{margin:0;background:#fff}</style></head><body>${clone.innerHTML}</body></html>`);
      view.document.close();
      const cleanup = () => frame.remove();
      const images = Array.from(view.document.images).map((img) => img.complete ? Promise.resolve() : new Promise((done) => {
        img.onload = img.onerror = () => done();
      }));
      void Promise.all(images).then(() => {
        view.addEventListener("afterprint", cleanup, { once: true });
        view.focus();
        view.print();
        win?.setTimeout(cleanup, 6e4);
      });
    }
    function resolveTarget() {
      const sel = selection();
      if (sel?.rangeCount && !sel.isCollapsed && !closestEditable(sel.getRangeAt(0).commonAncestorContainer)) return null;
      const liveEditable = sel?.rangeCount ? closestEditable(sel.getRangeAt(0).commonAncestorContainer) : null;
      return liveEditable ?? (activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null);
    }
    function focusEditable() {
      const target = (activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null) ?? content.querySelector(editableSelector());
      if (!target) return;
      activeEditable = target;
      target.focus({ preventScroll: true });
      if (savedRange && target.contains(savedRange.commonAncestorContainer)) {
        selectRange(savedRange);
      }
    }
    function openLink(editable) {
      const anchor = closestIn(editable, "a");
      linkInput.value = anchor?.getAttribute("href") ?? "";
      linkRemove.hidden = !anchor;
      const button = controls.find((c) => c.dataset.tool === "link");
      const box = root.getBoundingClientRect();
      const from = button?.getBoundingClientRect();
      popover.style.top = `${toolbar.offsetHeight + 6}px`;
      popover.style.left = from ? `${Math.max(8, Math.min(from.left - box.left, box.width - 340))}px` : "8px";
      popover.hidden = false;
      linkInput.focus();
      linkInput.select();
    }
    function closeLink(refocus = true) {
      if (popover.hidden) return;
      popover.hidden = true;
      if (refocus) focusEditable();
    }
    function applyLink() {
      let href = linkInput.value.trim();
      if (href && !schemeOf(href) && /^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(href)) href = `https://${href}`;
      href = safeDocumentHref(href);
      const target = activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null;
      closeLink();
      if (!href || !target) return;
      const anchor = closestIn(target, "a");
      if (anchor) {
        anchor.setAttribute("href", href);
        notifyInput(target);
      } else {
        const range = currentEditableRange(target);
        if (!range || range.collapsed) insertHtmlIn(target, `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${escapeHtml(href)}</a>`);
        else if (!exec("createLink", href)) insertHtmlIn(target, `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${escapeHtml(range.toString())}</a>`);
      }
      syncState();
    }
    function removeLink() {
      const target = activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null;
      closeLink();
      if (!target) return;
      const anchor = closestIn(target, "a");
      if (!anchor) return;
      const range = doc.createRange();
      range.selectNodeContents(anchor);
      selectRange(range);
      if (!exec("unlink")) {
        anchor.replaceWith(...Array.from(anchor.childNodes));
        notifyInput(target);
      }
      syncState();
    }
    async function insertImage(file) {
      if (!file.type.startsWith("image/")) return;
      const target = activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null;
      if (!target) return;
      let url;
      try {
        url = await (opts.onImageUpload ?? readFileAsDataUrl)(file);
      } catch {
        return;
      }
      const src = safeImageSrc(url);
      if (!src) return;
      target.focus({ preventScroll: true });
      if (savedRange && target.contains(savedRange.commonAncestorContainer)) selectRange(savedRange);
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      insertHtmlIn(target, `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" style="max-width:100%;height:auto">`);
    }
    function run(tool, value) {
      if (tool === "print") return printTemplate();
      if (opts.readOnly) return;
      const target = resolveTarget();
      if (!target) return;
      activeEditable = target;
      if (tool === "image") {
        target.focus({ preventScroll: true });
        fileInput.value = "";
        fileInput.click();
        return;
      }
      target.focus({ preventScroll: true });
      if (savedRange && target.contains(savedRange.commonAncestorContainer)) {
        selectRange(savedRange);
      }
      if (tool === "link") return openLink(target);
      if (tool !== "undo" && tool !== "redo") exec("styleWithCSS", "false");
      switch (tool) {
        case "undo":
          exec("undo");
          break;
        case "redo":
          exec("redo");
          break;
        case "bold":
          exec("bold");
          break;
        case "italic":
          exec("italic");
          break;
        case "underline":
          exec("underline");
          break;
        case "strike":
          exec("strikeThrough");
          break;
        case "code":
          toggleInlineCode(target);
          break;
        case "bulletList":
          applyList(target, false);
          break;
        case "orderedList":
          applyList(target, true);
          break;
        case "quote":
          applyBlock(target, target.dataset.hakiBlock === "blockquote" ? "p" : "blockquote");
          break;
        case "codeBlock":
          applyBlock(target, target.dataset.hakiBlock === "pre" ? "p" : "pre");
          break;
        case "block":
          applyBlock(target, value && /^(p|h[1-3])$/.test(value) ? value : "p");
          break;
        case "fontSize":
          applyFontSize(target, Number(value) || null);
          break;
        case "alignLeft":
          if (!exec("justifyLeft")) {
            target.style.textAlign = "";
            notifyInput(target);
          }
          break;
        case "alignCenter":
          if (!exec("justifyCenter")) {
            target.style.textAlign = "center";
            notifyInput(target);
          }
          break;
        case "alignRight":
          if (!exec("justifyRight")) {
            target.style.textAlign = "right";
            notifyInput(target);
          }
          break;
        case "divider":
          insertHtmlIn(
            target,
            isInlineSlot(target) ? '<span data-haki-divider style="display:block;border-top:1px solid currentColor;margin:6px 0"></span>' : "<hr>"
          );
          break;
        case "clear":
          exec("removeFormat");
          exec("unlink");
          clearBlockStyle(target);
          target.style.removeProperty("text-align");
          notifyInput(target);
          break;
      }
      syncState();
    }
    function buildToolbar() {
      const list = opts.readOnly ? [] : opts.tools ?? DOCUMENT_EDITOR_TOOLS;
      const key = `${opts.readOnly ? "ro:" : ""}${list.join(",")}`;
      if (key !== toolsKey) {
        toolsKey = key;
        toolsHost.replaceChildren();
        controls = [];
        blockSelect = null;
        sizeSelect = null;
        let previous = null;
        for (const tool of list) {
          if (tool === "|") {
            if (previous && previous !== "|") toolsHost.append(make("span", "haki-document-editor__sep"));
            previous = "|";
            continue;
          }
          if (!(tool in TOOL_LABELS)) continue;
          previous = tool;
          const [label, shortcut] = TOOL_LABELS[tool];
          if (tool === "print") {
            if (toolsHost.lastElementChild?.classList.contains("haki-document-editor__sep")) {
              toolsHost.lastElementChild.remove();
            }
            toolsHost.append(make("span", "haki-document-editor__spacer"));
          }
          if (tool === "block") {
            const wrap = make("span", "haki-document-editor__block");
            const field = make("select");
            field.dataset.tool = "block";
            field.setAttribute("aria-label", label);
            for (const [valueOption, text] of BLOCK_OPTIONS) {
              const option = make("option");
              option.value = valueOption;
              option.textContent = text;
              field.append(option);
            }
            field.addEventListener("change", () => run("block", field.value));
            wrap.append(field);
            wrap.insertAdjacentHTML("beforeend", toolIcon("chevron", 14));
            toolsHost.append(wrap);
            controls.push(field);
            blockSelect = field;
            continue;
          }
          if (tool === "fontSize") {
            const wrap = make("span", "haki-document-editor__block haki-document-editor__size");
            const field = make("select");
            field.dataset.tool = "fontSize";
            field.setAttribute("aria-label", label);
            for (const [valueOption, text] of [["", "Default"], ...DOCUMENT_EDITOR_FONT_SIZES.map((n) => [String(n), String(n)])]) {
              const option = make("option");
              option.value = valueOption;
              option.textContent = text;
              field.append(option);
            }
            field.addEventListener("change", () => run("fontSize", field.value));
            wrap.append(field);
            wrap.insertAdjacentHTML("beforeend", toolIcon("chevron", 14));
            toolsHost.append(wrap);
            controls.push(field);
            sizeSelect = field;
            continue;
          }
          const button = make("button", "haki-document-editor__tool");
          button.type = "button";
          button.dataset.tool = tool;
          button.setAttribute("aria-label", label);
          button.title = shortcut ? `${label} (${keyLabel(shortcut)})` : label;
          if (TOGGLES.has(tool)) button.setAttribute("aria-pressed", "false");
          if (tool === "link") button.setAttribute("aria-haspopup", "dialog");
          button.innerHTML = toolIcon(tool);
          toolsHost.append(button);
          controls.push(button);
        }
        if (toolsHost.lastElementChild?.classList.contains("haki-document-editor__sep")) {
          toolsHost.lastElementChild.remove();
        }
        focusIndex = Math.min(focusIndex, Math.max(0, controls.length - 1));
        controls.forEach((c, i) => c.tabIndex = i === focusIndex ? 0 : -1);
        toolsHost.hidden = controls.length === 0;
        if (opts.readOnly) closeLink(false);
        syncState();
      }
      toolbar.setAttribute("aria-label", opts.toolbarLabel ?? (opts.readOnly ? "Document controls" : "Formatting"));
    }
    const onToolbarPointerDown = (event) => {
      if (event.target.closest("button[data-tool]")) event.preventDefault();
    };
    const onToolbarClick = (event) => {
      const button = event.target.closest("button[data-tool]");
      if (!button || !toolsHost.contains(button)) return;
      focusIndex = controls.indexOf(button);
      controls.forEach((c, i) => c.tabIndex = i === focusIndex ? 0 : -1);
      run(button.dataset.tool);
    };
    const onToolbarKeyDown = (event) => {
      const index = controls.indexOf(event.target);
      if (index < 0) return;
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % controls.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + controls.length) % controls.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = controls.length - 1;
      else if (event.key === "Escape") {
        focusEditable();
        return;
      } else return;
      event.preventDefault();
      focusIndex = next;
      controls.forEach((c, i) => c.tabIndex = i === next ? 0 : -1);
      controls[next].focus();
    };
    const onFocusIn = (event) => {
      const editable = closestEditable(event.target);
      if (!editable) return;
      if (activeEditable !== editable) savedRange = null;
      activeEditable = editable;
      syncState();
    };
    const onSelectionChange = () => {
      const sel = selection();
      if (!sel || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      const editable = closestEditable(range.commonAncestorContainer);
      if (!editable) return;
      activeEditable = editable;
      savedRange = range.cloneRange();
      syncState();
    };
    const onKeyDown = (event) => {
      if (opts.readOnly || event.isComposing) return;
      const editable = closestEditable(event.target);
      if (!editable) return;
      const mod = mac ? event.metaKey : event.ctrlKey;
      if (mod) {
        const base = /^Digit\d$/.test(event.code) ? event.code.slice(5) : event.code === "Backslash" ? "\\" : event.key.toLowerCase();
        const combo = `${event.altKey ? "alt+" : ""}${event.shiftKey ? "shift+" : ""}${base}`;
        const action = TEMPLATE_SHORTCUTS[combo];
        const tool = Array.isArray(action) ? action[0] : action;
        const activeTools = (toolsKey ?? "").replace(/^ro:/, "").split(",");
        if (tool && (activeTools.includes(tool) || tool === "bold" || tool === "italic" || tool === "underline")) {
          event.preventDefault();
          if (Array.isArray(action)) run(action[0], action[1]);
          else run(action);
        }
        return;
      }
      if (event.key === "Enter" && !event.altKey && !event.ctrlKey && !event.metaKey && opts.singleParagraphEnter !== false) {
        event.preventDefault();
        if (!exec("insertLineBreak")) {
          const range = currentEditableRange(editable);
          if (range) {
            range.deleteContents();
            const br = doc.createElement("br");
            range.insertNode(br);
            const after = doc.createRange();
            after.setStartAfter(br);
            after.collapse(true);
            selectRange(after);
            notifyInput(editable);
          }
        }
      }
    };
    const onPaste = (event) => {
      if (opts.readOnly || opts.plainTextPaste === false) return;
      const editable = closestEditable(event.target);
      if (!editable) return;
      const text = event.clipboardData?.getData("text/plain");
      if (text === void 0) return;
      event.preventDefault();
      if (!exec("insertText", text)) {
        const range = currentEditableRange(editable);
        if (range) {
          range.deleteContents();
          const node = doc.createTextNode(text);
          range.insertNode(node);
          const after = doc.createRange();
          after.setStartAfter(node);
          after.collapse(true);
          selectRange(after);
          notifyInput(editable);
        }
      }
    };
    const onDrop = (event) => {
      if (opts.plainTextPaste === false) return;
      if (closestEditable(event.target)) event.preventDefault();
    };
    const onFile = () => {
      const file = fileInput.files?.[0];
      if (file) void insertImage(file);
    };
    const onPopoverKey = (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        applyLink();
      } else if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeLink();
      }
    };
    const onDocumentPointer = (event) => {
      if (!popover.hidden && !popover.contains(event.target) && !event.target.closest?.('[data-tool="link"]')) {
        closeLink(false);
      }
    };
    toolbar.addEventListener("pointerdown", onToolbarPointerDown);
    toolbar.addEventListener("mousedown", onToolbarPointerDown);
    toolbar.addEventListener("click", onToolbarClick);
    toolbar.addEventListener("keydown", onToolbarKeyDown);
    content.addEventListener("focusin", onFocusIn);
    content.addEventListener("keydown", onKeyDown);
    content.addEventListener("paste", onPaste);
    content.addEventListener("drop", onDrop);
    fileInput.addEventListener("change", onFile);
    popover.addEventListener("keydown", onPopoverKey);
    linkApply.addEventListener("click", applyLink);
    linkRemove.addEventListener("click", removeLink);
    doc.addEventListener("selectionchange", onSelectionChange);
    doc.addEventListener("mousedown", onDocumentPointer);
    buildToolbar();
    return {
      getHTML: () => content.innerHTML,
      setHTML(html) {
        content.innerHTML = html;
        activeEditable = null;
        savedRange = null;
        syncState();
      },
      getText: () => content.innerText ?? content.textContent ?? "",
      focus: focusEditable,
      run,
      print: printTemplate,
      update(next) {
        Object.assign(opts, next);
        buildToolbar();
      },
      destroy() {
        toolbar.removeEventListener("pointerdown", onToolbarPointerDown);
        toolbar.removeEventListener("mousedown", onToolbarPointerDown);
        toolbar.removeEventListener("click", onToolbarClick);
        toolbar.removeEventListener("keydown", onToolbarKeyDown);
        content.removeEventListener("focusin", onFocusIn);
        content.removeEventListener("keydown", onKeyDown);
        content.removeEventListener("paste", onPaste);
        content.removeEventListener("drop", onDrop);
        fileInput.removeEventListener("change", onFile);
        popover.removeEventListener("keydown", onPopoverKey);
        linkApply.removeEventListener("click", applyLink);
        linkRemove.removeEventListener("click", removeLink);
        doc.removeEventListener("selectionchange", onSelectionChange);
        doc.removeEventListener("mousedown", onDocumentPointer);
        popover.remove();
        fileInput.remove();
        toolsHost.replaceChildren();
      }
    };
  }
  function mountHtmlDocumentEditor(root) {
    const data = root.dataset;
    const tools = data.tools?.split(",").map((tool) => tool.trim()).filter(Boolean);
    if (data.template !== void 0 && data.template !== "false") {
      const doc = root.ownerDocument;
      const make = (tag, className) => {
        const el = doc.createElement(tag);
        if (className) el.className = className;
        return el;
      };
      const initialNodes = doc.createDocumentFragment();
      while (root.firstChild) initialNodes.appendChild(root.firstChild);
      root.classList.add("haki-document-editor");
      root.dataset.variant = data.variant === "plain" ? "plain" : "page";
      root.dataset.mode = "template";
      const readOnly = data.readOnly !== void 0 && data.readOnly !== "false";
      root.toggleAttribute("data-readonly", readOnly);
      const label = root.getAttribute("aria-label") ?? data.label ?? "Document";
      root.setAttribute("role", "region");
      root.setAttribute("aria-label", label);
      const toolbar = make("div", "haki-document-editor__toolbar");
      toolbar.setAttribute("role", "toolbar");
      const toolsHost = make("div", "haki-document-editor__tools");
      toolbar.append(toolsHost);
      const showZoom = data.zoom !== void 0 && data.zoom !== "false";
      const canvas = make("div", "haki-document-editor__canvas");
      canvas.tabIndex = 0;
      const templateWrap = make("div", "haki-document-editor__template");
      templateWrap.append(initialNodes);
      canvas.append(templateWrap);
      if (showZoom) {
        toolbar.append(make("span", "haki-document-editor__spacer"));
        const wrap = make("label", "haki-document-editor__block haki-document-editor__zoom");
        const select = make("select");
        select.setAttribute("aria-label", "Document zoom");
        for (const level of DOCUMENT_EDITOR_ZOOM_LEVELS) {
          const option = make("option");
          option.value = String(level);
          option.textContent = `${level}%`;
          if (level === 100) option.selected = true;
          select.append(option);
        }
        select.addEventListener("change", () => {
          templateWrap.style.zoom = String(Number(select.value) / 100);
        });
        wrap.append(select);
        wrap.insertAdjacentHTML("beforeend", toolIcon("chevron", 14));
        toolbar.append(wrap);
      }
      root.append(toolbar, canvas);
      const controller2 = attachTemplateDocumentEditor(
        { root, toolbar, toolsHost, content: templateWrap },
        {
          tools: tools?.length ? tools : void 0,
          readOnly,
          toolbarLabel: data.toolbarLabel,
          editableSelector: data.editableSelector,
          singleParagraphEnter: data.singleParagraphEnter !== "false",
          plainTextPaste: data.plainTextPaste !== "false",
          documentTitle: data.title
        }
      );
      const onTemplateInput = () => {
        root.dispatchEvent(new CustomEvent("hakiui:change", { detail: { value: templateWrap.innerHTML } }));
      };
      templateWrap.addEventListener("input", onTemplateInput);
      const baseDestroy = controller2.destroy;
      controller2.destroy = () => {
        templateWrap.removeEventListener("input", onTemplateInput);
        baseDestroy();
      };
      if (readOnly && !showZoom) toolbar.hidden = true;
      root.hakiDocumentEditor = controller2;
      return controller2;
    }
    const controller = mountDocumentEditor(root, {
      plainText: data.plainText !== void 0 && data.plainText !== "false",
      placeholder: data.placeholder,
      tools: tools?.length ? tools : void 0,
      variant: data.variant === "plain" ? "plain" : "page",
      readOnly: data.readOnly !== void 0 && data.readOnly !== "false",
      showCount: data.showCount !== "false",
      label: root.getAttribute("aria-label") ?? data.label,
      name: data.name,
      documentTitle: data.title,
      autoFocus: data.autoFocus !== void 0
    });
    root.removeAttribute("aria-label");
    root.hakiDocumentEditor = controller;
    return controller;
  }

  // src/lib/money-input.ts
  var moneyInputPattern = "-?[0-9,]+([.][0-9]+)?";
  function formatMoneyInput(value) {
    const source = typeof value === "number" ? value.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 21 }) : value;
    const text = source.replace(/[^0-9.-]/g, "");
    const sign = text.startsWith("-") ? "-" : "";
    const [integer, ...fraction] = text.replace(/-/g, "").split(".");
    const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    if (!fraction.length) return sign + grouped;
    return sign + (grouped || "0") + "." + fraction.join("");
  }
  function formatMoneyEdit(input, event) {
    const { value, selectionStart } = input;
    const { isComposing, inputType } = event;
    if (isComposing) return value;
    const formatted = formatMoneyInput(value);
    if (formatted === value) return value;
    input.value = formatted;
    if (selectionStart !== null) {
      const prefix = formatMoneyInput(value.slice(0, selectionStart)).replace(/,/g, "");
      let caret = 0;
      for (let count = 0; caret < formatted.length && count < prefix.length; caret++) {
        if (formatted[caret] !== ",") count++;
      }
      if (inputType === "deleteContentForward" && formatted[caret] === ",") caret++;
      input.setSelectionRange(caret, caret);
    }
    return formatted;
  }
  return __toCommonJS(standalone_exports);
})();


  var INIT_FLAG = "__hakiBound";

  /** Bind once per element per behaviour, so init() can run repeatedly. */
  function once(el, key, fn) {
    var store = el[INIT_FLAG] || (el[INIT_FLAG] = {});
    if (store[key]) return false;
    store[key] = true;
    fn();
    return true;
  }

  function each(root, selector, fn) {
    Array.prototype.forEach.call(root.querySelectorAll(selector), fn);
  }

  // ---------------------------------------------------------------- motion
  // Exit recipes key off [data-state="closed"]; the node stays rendered until
  // the longest running animation/transition on it (or its children) ends.
  function cssMs(list) {
    return String(list || "0s").split(",").map(function (v) {
      v = v.trim();
      return v.slice(-2) === "ms" ? parseFloat(v) : parseFloat(v) * 1000;
    });
  }
  function longest(el) {
    var cs = getComputedStyle(el);
    var max = 0;
    [["animationDuration", "animationDelay"], ["transitionDuration", "transitionDelay"]].forEach(function (pair) {
      var d = cssMs(cs[pair[0]]), w = cssMs(cs[pair[1]]);
      d.forEach(function (ms, i) { max = Math.max(max, (ms || 0) + (w[i % w.length] || 0)); });
    });
    return max;
  }
  function motionMs(el) {
    if (!el || typeof getComputedStyle !== "function") return 0;
    var max = longest(el);
    Array.prototype.forEach.call(el.children, function (child) { max = Math.max(max, longest(child)); });
    return max ? max + 40 : 0;
  }
  function reveal(el) {
    if (!el) return;
    clearTimeout(el.__hakiHideTimer);
    el.setAttribute("data-state", "open");
    el.hidden = false;
  }
  function conceal(el, done) {
    if (!el || el.hidden || el.getAttribute("data-state") === "closed") return;
    el.setAttribute("data-state", "closed");
    var ms = motionMs(el);
    function finish() {
      if (el.getAttribute("data-state") !== "closed") return;
      el.hidden = true;
      if (done) done();
    }
    if (ms) el.__hakiHideTimer = setTimeout(finish, ms);
    else finish();
  }
  function isOpen(el) { return !el.hidden && el.getAttribute("data-state") !== "closed"; }

  // Overlay menus (Menu, Model Selector) live inside overflow:auto docs
  // shells. Portaling to body + position:fixed keeps them unclipped, matching
  // the React Dropdown / DatePicker behaviour.
  var THEME_VARS = [
    "--ui-primary", "--ui-primary-rgb", "--ui-gradient", "--ui-primary-bg",
    "--ui-on-primary", "--haki-accent-ink", "--haki-accent-soft",
    "--ui-font", "--ui-radius", "--bg", "--bg-soft", "--surface", "--border",
    "--input", "--text", "--text-muted", "--hover",
  ];
  // UI styles (src/presets.css) set --haki-style-* and --haki-radius-*
  // variables and scope their rules by data-haki-style, so a portaled popup
  // copies both the variables and the theme attributes.
  var STYLE_VARS = [
    "--haki-radius-sm", "--haki-radius-control", "--haki-radius-card", "--haki-radius-panel",
    "--haki-shadow-menu", "--haki-border-hover", "--haki-border-active",
    "--haki-style-surface-bg", "--haki-style-surface-filter", "--haki-style-surface-border",
    "--haki-style-surface-shadow", "--haki-style-overlay-bg", "--haki-style-overlay-filter",
    "--haki-style-control-bg", "--haki-style-control-border", "--haki-style-control-shadow",
    "--haki-style-control-shadow-hover", "--haki-style-control-shadow-active",
    "--haki-style-control-transform-hover", "--haki-style-control-transform-active",
    "--haki-style-primary-bg", "--haki-style-input-bg", "--haki-style-input-shadow",
    "--haki-style-focus-outline", "--haki-style-label-transform", "--haki-style-label-tracking",
    "--haki-style-label-weight", "--haki-style-font-display", "--haki-style-text-shadow",
  ];
  var THEME_ATTRS = ["data-haki-style", "data-haki-palette", "data-haki-accent", "data-haki-refract", "data-haki-contrast"];
  function copyThemeVars(fromEl, toEl) {
    var cs = getComputedStyle(fromEl);
    THEME_VARS.concat(STYLE_VARS).forEach(function (name) {
      var value = cs.getPropertyValue(name).trim();
      if (value) toEl.style.setProperty(name, value);
    });
    THEME_ATTRS.forEach(function (name) {
      var owner = fromEl.closest("[" + name + "]");
      if (owner) toEl.setAttribute(name, owner.getAttribute(name) || "");
      else toEl.removeAttribute(name);
    });
  }
  function disclosurePlacement(container) {
    var cls = container.className || "";
    if (cls.indexOf("--top-end") !== -1) return "top-end";
    if (cls.indexOf("--top-start") !== -1 || cls.indexOf("--top") !== -1) return "top";
    if (cls.indexOf("--bottom-end") !== -1) return "bottom-end";
    return "bottom-start";
  }
  function placeFixedPopup(trigger, popup, prefer) {
    copyThemeVars(trigger, popup);
    if (popup.parentNode !== document.body) {
      popup.__hakiHome = popup.parentNode;
      popup.__hakiNext = popup.nextSibling;
      document.body.appendChild(popup);
    }
    popup.style.position = "fixed";
    popup.style.zIndex = "9999";
    popup.style.right = "auto";
    popup.style.bottom = "auto";
    popup.style.margin = "0";
    var rect = trigger.getBoundingClientRect();
    var w = popup.offsetWidth;
    var h = popup.offsetHeight;
    var gap = 4;
    var pad = 8;
    var end = prefer === "bottom-end" || prefer === "top-end";
    var preferTop = prefer === "top" || prefer === "top-end" || prefer === "top-start";
    var left = end ? rect.right - w : rect.left;
    var top = preferTop ? rect.top - h - gap : rect.bottom + gap;
    if (!preferTop && top + h > window.innerHeight - pad && rect.top - h - gap >= pad) top = rect.top - h - gap;
    if (preferTop && top < pad && rect.bottom + h + gap <= window.innerHeight - pad) top = rect.bottom + gap;
    top = Math.min(Math.max(pad, top), Math.max(pad, window.innerHeight - h - pad));
    left = Math.min(Math.max(pad, left), Math.max(pad, window.innerWidth - w - pad));
    popup.style.top = top + "px";
    popup.style.left = left + "px";
  }
  function restorePopup(popup) {
    if (!popup) return;
    popup.style.position = "";
    popup.style.zIndex = "";
    popup.style.right = "";
    popup.style.bottom = "";
    popup.style.margin = "";
    popup.style.top = "";
    popup.style.left = "";
    THEME_VARS.forEach(function (name) { popup.style.removeProperty(name); });
    var home = popup.__hakiHome;
    if (!home) return;
    if (popup.__hakiNext && popup.__hakiNext.parentNode === home) home.insertBefore(popup, popup.__hakiNext);
    else home.appendChild(popup);
    popup.__hakiHome = null;
    popup.__hakiNext = null;
  }

  // ------------------------------------------------------------------ tabs
  //
  // <div data-haki-tabs>
  //   <div class="haki-tabs__list" role="tablist">
  //     <button class="haki-tabs__tab" data-haki-tab="one" aria-selected="true">One</button>
  //   </div>
  //   <div class="haki-tabs__panel" data-haki-panel="one">…</div>
  // </div>
  //
  // Control it from outside with data-value on the container: set the attribute
  // to switch tabs; a click or key writes it and fires hakiui:tabchange.
  function initTabs(root) {
    each(root, "[data-haki-tabs]", function (container) {
      once(container, "tabs", function () {
        var tabs = container.querySelectorAll("[data-haki-tab]");
        var panels = container.querySelectorAll("[data-haki-panel]");
        var list = container.querySelector(".haki-tabs__list");
        var indicator = null;
        if (list && tabs.length) {
          indicator = document.createElement("span");
          indicator.className = "haki-indicator haki-tabs__indicator";
          indicator.setAttribute("aria-hidden", "true");
          list.appendChild(indicator);
          container.setAttribute("data-haki-indicator", "");
        }
        function place() {
          var current = container.querySelector('[data-haki-tab][aria-selected="true"]');
          if (!indicator || !current) return;
          indicator.style.setProperty("--haki-ind-x", current.offsetLeft + "px");
          indicator.style.setProperty("--haki-ind-w", current.offsetWidth + "px");
        }
        if (indicator && typeof ResizeObserver === "function") new ResizeObserver(place).observe(list);

        function select(id) {
          Array.prototype.forEach.call(tabs, function (tab) {
            var active = tab.getAttribute("data-haki-tab") === id;
            tab.setAttribute("aria-selected", active ? "true" : "false");
            tab.setAttribute("tabindex", active ? "0" : "-1");
          });
          Array.prototype.forEach.call(panels, function (panel) {
            panel.hidden = panel.getAttribute("data-haki-panel") !== id;
          });
          place();
        }
        function announce(id) {
          container.dispatchEvent(
            new CustomEvent("hakiui:tabchange", { detail: { id: id } }),
          );
        }
        function choose(id) {
          var changed = !container.querySelector('[data-haki-tab="' + id + '"][aria-selected="true"]');
          select(id);
          if (container.hasAttribute("data-value")) container.setAttribute("data-value", id);
          if (changed) announce(id);
        }
        if (typeof MutationObserver === "function") {
          new MutationObserver(function () {
            var id = container.getAttribute("data-value");
            if (id !== null) select(id);
          }).observe(container, { attributes: true, attributeFilter: ["data-value"] });
        }

        Array.prototype.forEach.call(tabs, function (tab, index) {
          tab.setAttribute("role", "tab");
          tab.addEventListener("click", function () {
            choose(tab.getAttribute("data-haki-tab"));
          });
          // Arrows, Home and End move between tabs, matching the ARIA pattern.
          tab.addEventListener("keydown", function (event) {
            var to = event.key === "ArrowRight" ? index + 1 : event.key === "ArrowLeft" ? index - 1
              : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
            if (to === null) return;
            event.preventDefault();
            var next = tabs[(to + tabs.length) % tabs.length];
            next.focus();
            choose(next.getAttribute("data-haki-tab"));
          });
        });

        var initial = container.getAttribute("data-value");
        if (initial === null) {
          var first = container.querySelector('[data-haki-tab][aria-selected="true"]') || tabs[0];
          initial = first && first.getAttribute("data-haki-tab");
        }
        select(initial);
        announce(initial);
      });
    });
  }

  // ------------------------------------------------------------- accordion
  //
  // <div class="haki-accordion" data-haki-accordion>            (add
  //   <div class="haki-accordion__item">                         data-haki-accordion="single"
  //     <button class="haki-accordion__trigger">Title</button>   to auto-close siblings)
  //     <div class="haki-accordion__panel" hidden>Body</div>
  function initAccordion(root) {
    each(root, "[data-haki-accordion]", function (container) {
      once(container, "accordion", function () {
        var single = container.getAttribute("data-haki-accordion") === "single";
        var triggers = container.querySelectorAll(".haki-accordion__trigger");

        Array.prototype.forEach.call(triggers, function (trigger) {
          var panel = trigger.nextElementSibling;
          if (!panel) return;
          var open = trigger.getAttribute("aria-expanded") === "true";
          trigger.setAttribute("aria-expanded", open ? "true" : "false");
          panel.hidden = !open;

          trigger.addEventListener("click", function () {
            var nowOpen = trigger.getAttribute("aria-expanded") !== "true";
            if (nowOpen && single) {
              Array.prototype.forEach.call(triggers, function (other) {
                if (other === trigger) return;
                other.setAttribute("aria-expanded", "false");
                if (other.nextElementSibling) other.nextElementSibling.hidden = true;
              });
            }
            trigger.setAttribute("aria-expanded", nowOpen ? "true" : "false");
            panel.hidden = !nowOpen;
          });
        });
      });
    });
  }

  // ----------------------------------------------------------------- modal
  //
  // <button data-haki-modal-open="confirm">Open</button>
  // <div class="haki-modal" id="confirm" hidden> … [data-haki-modal-close] … </div>
  function initModal(root) {
    each(root, "[data-haki-modal-open]", function (trigger) {
      once(trigger, "modalOpen", function () {
        trigger.addEventListener("click", function () {
          var modal = document.getElementById(
            trigger.getAttribute("data-haki-modal-open"),
          );
          if (modal) openModal(modal, trigger);
        });
      });
    });

    each(root, ".haki-modal", function (modal) {
      once(modal, "modal", function () {
        modal.addEventListener("click", function (event) {
          if (
            event.target.closest("[data-haki-modal-close]") ||
            event.target.classList.contains("haki-modal__backdrop")
          ) {
            closeModal(modal);
          }
        });
      });
    });
  }

  var lastModalTrigger = null;

  function openModal(modal, trigger) {
    lastModalTrigger = trigger || null;
    reveal(modal);
    document.body.style.overflow = "hidden";
    var focusable = modal.querySelector(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
    );
    if (focusable) focusable.focus();
  }

  function closeModal(modal) {
    conceal(modal);
    document.body.style.overflow = "";
    if (lastModalTrigger) lastModalTrigger.focus();
    lastModalTrigger = null;
  }

  // -------------------------------------------------------------- dropdown
  //
  // <div class="haki-dropdown" data-haki-dropdown>
  //   <button data-haki-dropdown-trigger>Select…</button>
  //   <div data-haki-dropdown-menu hidden>
  //     <button data-haki-dropdown-item="a">Option A</button>
  // Same rules as src/lib/list-keys.ts.
  function listKeyIndex(key, labels, current, typed) {
    var count = labels.length;
    if (!count) return null;
    if (key === "ArrowDown") return current < 0 ? 0 : (current + 1) % count;
    if (key === "ArrowUp") return current < 0 ? count - 1 : (current - 1 + count) % count;
    if (key === "Home") return 0;
    if (key === "End") return count - 1;
    if (key.length !== 1) return null;
    var now = Date.now();
    if (now - typed.at > 500) typed.text = "";
    if (key === " " && !typed.text) return null;
    typed.text += key.toLowerCase();
    typed.at = now;
    var repeated = typed.text.split("").every(function (c) { return c === typed.text[0]; });
    var query = repeated ? typed.text[0] : typed.text;
    var from = repeated ? current + 1 : Math.max(current, 0);
    for (var step = 0; step < count; step++) {
      var index = (from + step) % count;
      if (labels[index].trim().toLowerCase().indexOf(query) === 0) return index;
    }
    return Math.max(current, 0);
  }

  function initDropdown(root) {
    each(root, "[data-haki-dropdown]", function (container) {
      once(container, "dropdown", function () {
        var trigger = container.querySelector("[data-haki-dropdown-trigger]");
        var menu = container.querySelector("[data-haki-dropdown-menu]");
        if (!trigger || !menu) return;
        var field = container.querySelector("[data-haki-dropdown-input]");
        var label = container.querySelector("[data-haki-dropdown-value]");
        var initialValue = field ? field.value : null;

        function select(value, text) {
          if (label) label.textContent = text;
          container.setAttribute("data-value", value);
          if (field) field.value = value;
          each(menu, "[data-haki-dropdown-item]", function (item) {
            var on = item.getAttribute("data-haki-dropdown-item") === value;
            if (on) item.setAttribute("aria-current", "true");
            else item.removeAttribute("aria-current");
            item.setAttribute("aria-selected", on ? "true" : "false");
          });
        }

        if (field && field.form) {
          field.form.addEventListener("reset", function (event) {
            queueMicrotask(function () {
              if (event.defaultPrevented) return;
              each(menu, "[data-haki-dropdown-item]", function (item) {
                if (item.getAttribute("data-haki-dropdown-item") === initialValue) {
                  select(initialValue, item.textContent.trim());
                }
              });
            });
          });
        }

        function close() {
          conceal(menu);
          trigger.setAttribute("aria-expanded", "false");
        }
        function open() {
          closeAllDropdowns();
          reveal(menu);
          trigger.setAttribute("aria-expanded", "true");
        }

        trigger.setAttribute("aria-haspopup", "listbox");
        trigger.setAttribute("aria-expanded", "false");
        menu.setAttribute("role", "listbox");
        if (!menu.hasAttribute("aria-label") && !menu.hasAttribute("aria-labelledby")) {
          menu.setAttribute("aria-label", trigger.getAttribute("aria-label") || "Options");
        }
        each(menu, "[data-haki-dropdown-item]", function (item) {
          item.setAttribute("role", "option");
          item.setAttribute("aria-selected", item.getAttribute("aria-current") === "true" ? "true" : "false");
        });
        menu.hidden = true;

        trigger.addEventListener("click", function (event) {
          event.stopPropagation();
          if (!isOpen(menu)) {
            open();
            if (event.detail === 0) {
              var first = optionItems()[Math.max(selectedIndex(), 0)];
              if (first) first.focus();
            }
          } else close();
        });

        // Arrows, Home, End and type-to-find, as in the React and Svelte Dropdown.
        var typed = { text: "", at: 0 };
        function optionItems() {
          return Array.prototype.slice.call(menu.querySelectorAll("[data-haki-dropdown-item]:not(:disabled)"));
        }
        function selectedIndex() {
          return optionItems().map(function (item) { return item.getAttribute("aria-current") === "true"; }).indexOf(true);
        }
        container.addEventListener("keydown", function (event) {
          if (trigger.disabled || event.ctrlKey || event.metaKey || event.altKey) return;
          var open_ = isOpen(menu);
          if (event.key === "Tab" || event.key === "Escape") {
            if (!open_) return;
            if (menu.contains(document.activeElement)) trigger.focus();
            close();
            return;
          }
          var items = optionItems();
          var labels = items.map(function (item) { return item.textContent; });
          var focused = items.indexOf(document.activeElement);
          var selected = selectedIndex();
          var next = !open_ && selected >= 0 && (event.key === "ArrowDown" || event.key === "ArrowUp")
            ? selected
            : listKeyIndex(event.key, labels, focused >= 0 ? focused : selected, typed);
          if (next === null) return;
          event.preventDefault();
          if (!open_) open();
          if (items[next]) items[next].focus();
        });

        each(container, "[data-haki-dropdown-item]", function (item) {
          item.addEventListener("click", function () {
            var value = item.getAttribute("data-haki-dropdown-item");
            select(value, item.textContent.trim());
            trigger.focus();
            close();
            container.dispatchEvent(
              new CustomEvent("hakiui:change", { detail: { value: value } }),
            );
          });
        });

        container.__hakiCloseDropdown = close;
      });
    });
  }

  function closeAllDropdowns() {
    each(document, "[data-haki-dropdown]", function (el) {
      if (el.__hakiCloseDropdown) el.__hakiCloseDropdown();
    });
  }

  // ------------------------------------------------- input password reveal
  //
  // <button data-haki-password-toggle="pw">Show</button> next to <input id="pw">
  function initPasswordToggle(root) {
    each(root, "[data-haki-password-toggle]", function (button) {
      once(button, "password", function () {
        button.addEventListener("click", function () {
          var input = document.getElementById(
            button.getAttribute("data-haki-password-toggle"),
          );
          if (!input) return;
          var reveal = input.type === "password";
          input.type = reveal ? "text" : "password";
          button.setAttribute("aria-pressed", reveal ? "true" : "false");
        });
      });
    });
  }

  function initWorkflowStepper(root) {
    if (typeof hakiStandalone === "undefined") return;
    each(root, "[data-haki-workflow-stepper]", function (list) {
      once(list, "workflowStepper", function () {
        var items = Array.from(list.children).filter(function (item) {
          return item.classList.contains("haki-workflow-stepper__item");
        });
        var active = hakiStandalone.clampWorkflowStep(Number(list.getAttribute("data-active-step")), items.length);
        function update() {
          list.setAttribute("data-active-step", String(active));
          items.forEach(function (item, index) {
            var state = hakiStandalone.workflowStepState(index, active);
            item.setAttribute("data-state", state);
            if (state === "current") item.setAttribute("aria-current", "step");
            else item.removeAttribute("aria-current");
            var status = item.querySelector(".haki-workflow-stepper__status");
            if (status) status.textContent = state === "complete" ? "Completed" : state === "current" ? "Current step" : "Upcoming";
          });
        }
        items.forEach(function (item, index) {
          var button = item.querySelector("button.haki-workflow-stepper__step");
          if (!button) return;
          button.addEventListener("click", function () {
            if (button.disabled || index === active) return;
            active = index;
            update();
            list.dispatchEvent(new CustomEvent("hakiui:change", { detail: { activeStep: active }, bubbles: true }));
          });
        });
        update();
      });
    });
  }

  // --------------------------------------------------------------- stepper
  //
  // <div data-haki-stepper data-min="0" data-max="99" data-step="1">
  //   <button data-haki-stepper-dec>−</button>
  //   <input data-haki-stepper-input value="1" />
  //   <button data-haki-stepper-inc>+</button>
  function initStepper(root) {
    each(root, "[data-haki-stepper]", function (container) {
      once(container, "stepper", function () {
        var input = container.querySelector("[data-haki-stepper-input]");
        if (!input) return;
        var min = Number(container.getAttribute("data-min"));
        var max = Number(container.getAttribute("data-max"));
        var step = Number(container.getAttribute("data-step")) || 1;
        if (isNaN(min)) min = -Infinity;
        if (isNaN(max)) max = Infinity;

        function nudge(delta) {
          var next = (Number(input.value) || 0) + delta;
          next = Math.min(max, Math.max(min, next));
          input.value = String(next);
          container.dispatchEvent(
            new CustomEvent("hakiui:change", { detail: { value: next } }),
          );
        }

        var dec = container.querySelector("[data-haki-stepper-dec]");
        var inc = container.querySelector("[data-haki-stepper-inc]");
        if (dec) dec.addEventListener("click", function () { nudge(-step); });
        if (inc) inc.addEventListener("click", function () { nudge(step); });
      });
    });
  }

  // ------------------------------------------------------ AI primitives
  // Shared disclosure behaviour for Menu and Model Selector. The trigger and
  // content remain ordinary, accessible HTML when JS is unavailable.
  function initDisclosure(root, selector, key) {
    each(root, selector, function (container) {
      once(container, key, function () {
        var trigger = container.querySelector("[data-haki-disclosure-trigger]");
        var content = container.querySelector("[data-haki-disclosure-content]");
        if (!trigger || !content) return;
        var prefer = disclosurePlacement(container);
        function reposition() { if (isOpen(content)) placeFixedPopup(trigger, content, prefer); }
        function close() {
          trigger.setAttribute("aria-expanded", "false");
          window.removeEventListener("resize", reposition);
          window.removeEventListener("scroll", reposition, true);
          conceal(content, function () { restorePopup(content); });
          if (content.hidden) restorePopup(content);
        }
        function open() {
          closeAllDisclosures();
          reveal(content);
          placeFixedPopup(trigger, content, prefer);
          window.addEventListener("resize", reposition);
          window.addEventListener("scroll", reposition, true);
          trigger.setAttribute("aria-expanded", "true");
        }
        content.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        trigger.addEventListener("click", function (event) { event.stopPropagation(); isOpen(content) ? close() : open(); });
        content.addEventListener("click", function (event) { event.stopPropagation(); });
        each(content, "[data-haki-menu-item], [data-haki-model-option]", function (item) {
          item.addEventListener("click", function () {
            if (item.disabled || item.getAttribute("aria-disabled") === "true") return;
            var value = item.getAttribute("data-haki-menu-item") || item.getAttribute("data-haki-model-option");
            if (item.hasAttribute("data-haki-model-option")) {
              each(content, "[data-haki-model-option]", function (option) { option.setAttribute("aria-selected", option === item ? "true" : "false"); });
              var label = container.querySelector("[data-haki-model-value]");
              if (label) label.textContent = item.getAttribute("data-haki-label") || item.textContent.trim();
            }
            container.dispatchEvent(new CustomEvent("hakiui:change", { detail: { value: value } }));
            close();
          });
        });
        container.__hakiCloseDisclosure = close;
      });
    });
  }
  function closeAllDisclosures() { each(document, "[data-haki-menu], [data-haki-model-selector]", function (el) { if (el.__hakiCloseDisclosure) el.__hakiCloseDisclosure(); }); }
  function initMenu(root) { initDisclosure(root, "[data-haki-menu]", "menu"); }
  function initModelSelector(root) { initDisclosure(root, "[data-haki-model-selector]", "modelSelector"); }

  // PromptInput: autosize, Enter-to-send, and a framework-neutral event so
  // the host application owns network work.
  function initPromptInput(root) {
    each(root, "[data-haki-prompt-input]", function (container) {
      once(container, "promptInput", function () {
        var input = container.querySelector("textarea");
        var send = container.querySelector("[data-haki-prompt-send]");
        if (!input) return;
        function resize() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 192) + "px"; }
        function submit() { var value = input.value.trim(); if (!value || input.disabled) return; container.dispatchEvent(new CustomEvent("hakiui:submit", { detail: { value: value } })); }
        input.addEventListener("input", resize);
        input.addEventListener("keydown", function (event) { if (event.key === "Enter" && !event.shiftKey && !event.isComposing) { event.preventDefault(); submit(); } });
        if (send) send.addEventListener("click", submit);
        resize();
      });
    });
  }

  function initTogglePanels(root, selector, key) {
    each(root, selector, function (container) {
      once(container, key, function () {
        var toggle = container.querySelector("[data-haki-toggle]");
        var panel = container.querySelector("[data-haki-panel]");
        if (!toggle || !panel) return;
        function set(open) { toggle.setAttribute("aria-expanded", open ? "true" : "false"); panel.hidden = !open; }
        set(toggle.getAttribute("aria-expanded") !== "false");
        toggle.addEventListener("click", function () { set(toggle.getAttribute("aria-expanded") !== "true"); });
      });
    });
  }
  function initThinking(root) { initTogglePanels(root, "[data-haki-thinking]", "thinking"); }
  function initAgentThinking(root) {
    each(root, "[data-haki-agent-thinking]", function (el) {
      once(el, "agentThinking", function () {
        var time = el.querySelector(".haki-agent-thinking__time");
        if (!time) return;
        var start = 0, timer;
        function sync() {
          clearInterval(timer);
          if (el.getAttribute("data-active") !== "true") return;
          start = performance.now();
          time.textContent = "0.0s";
          timer = setInterval(function () {
            if (!el.isConnected) { clearInterval(timer); return; }
            time.textContent = ((performance.now() - start) / 1000).toFixed(1) + "s";
          }, 100);
        }
        new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ["data-active"] });
        sync();
      });
    });
  }
  function initToolCalls(root) { initTogglePanels(root, "[data-haki-tool-calls]", "toolCalls"); }

  function initSidebar(root) {
    each(root, "[data-haki-sidebar]", function (sidebar) {
      once(sidebar, "sidebar", function () {
        var toggle = sidebar.querySelector("[data-haki-sidebar-toggle]");
        if (!toggle) return;
        function sync() { var collapsed = sidebar.classList.contains("haki-sidebar--collapsed"); toggle.setAttribute("aria-expanded", collapsed ? "false" : "true"); toggle.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar"); }
        sync();
        toggle.addEventListener("click", function () { sidebar.classList.toggle("haki-sidebar--collapsed"); sync(); sidebar.dispatchEvent(new CustomEvent("hakiui:collapsechange", { detail: { collapsed: sidebar.classList.contains("haki-sidebar--collapsed") } })); });
      });
    });
  }

  function initOtp(root) {
    each(root, "[data-haki-otp]", function (container) {
      once(container, "otp", function () {
        var inputs = container.querySelectorAll(".haki-otp__input");
        function value() { return Array.prototype.map.call(inputs, function (input) { return input.value; }).join(""); }
        function complete() { if (value().length === inputs.length) container.dispatchEvent(new CustomEvent("hakiui:complete", { detail: { value: value() } })); }
        function mark() { Array.prototype.forEach.call(inputs, function (input) { input.setAttribute("data-filled", input.value ? "true" : "false"); }); }
        mark();
        container.addEventListener("input", mark);
        container.addEventListener("paste", function () { setTimeout(mark, 0); });
        Array.prototype.forEach.call(inputs, function (input, index) {
          input.addEventListener("input", function () { input.value = input.value.replace(/\D/g, "").slice(-1); if (input.value && inputs[index + 1]) inputs[index + 1].focus(); complete(); });
          input.addEventListener("keydown", function (event) { if (event.key === "Backspace" && !input.value && inputs[index - 1]) inputs[index - 1].focus(); if (event.key === "ArrowLeft" && inputs[index - 1]) inputs[index - 1].focus(); if (event.key === "ArrowRight" && inputs[index + 1]) inputs[index + 1].focus(); });
          input.addEventListener("paste", function (event) { var text = (event.clipboardData || window.clipboardData).getData("text").replace(/\D/g, ""); if (!text) return; event.preventDefault(); Array.prototype.forEach.call(text.slice(0, inputs.length - index), function (character, offset) { inputs[index + offset].value = character; }); (inputs[Math.min(inputs.length - 1, index + text.length)] || input).focus(); complete(); });
        });
      });
    });
  }

  function initPromptSuggestions(root) {
    each(root, "[data-haki-prompt-suggestions]", function (container) {
      once(container, "promptSuggestions", function () {
        each(container, "[data-haki-prompt]", function (item) { item.addEventListener("click", function () { container.dispatchEvent(new CustomEvent("hakiui:pick", { detail: { prompt: item.getAttribute("data-haki-prompt") } })); }); });
      });
    });
  }

  // ----------------------------------------------------------------- toast
  //
  // HakiUI.toast("Saved", { variant: "success" })
  var toastHost = null;

  function ensureToastHost() {
    if (toastHost && document.body.contains(toastHost)) return toastHost;
    toastHost = document.createElement("div");
    toastHost.className = "haki-toast-host";
    toastHost.setAttribute("role", "status");
    toastHost.setAttribute("aria-live", "polite");
    toastHost.style.cssText =
      "position:fixed;bottom:1rem;right:1rem;z-index:9999;display:flex;flex-direction:column;gap:.5rem;";
    document.body.appendChild(toastHost);
    return toastHost;
  }

  function toast(message, options) {
    options = options || {};
    var host = ensureToastHost();
    var el = document.createElement("div");
    el.className =
      "haki-alert haki-toast" + (options.variant ? " haki-alert--" + options.variant : "");
    el.style.cssText = "min-width:16rem;box-shadow:0 10px 15px -3px rgb(0 0 0 / .1);";
    el.innerHTML =
      '<div class="haki-alert__body">' +
      (options.title ? '<div class="haki-alert__title"></div>' : "") +
      '<div class="haki-alert__desc"></div></div>';
    if (options.title) el.querySelector(".haki-alert__title").textContent = options.title;
    el.querySelector(".haki-alert__desc").textContent = message;
    host.appendChild(el);

    var duration = options.duration == null ? 3200 : options.duration;
    if (duration > 0) {
      setTimeout(function () {
        conceal(el, function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        });
      }, duration);
    }
    return el;
  }

  // ---------------------------------------------------------------- avatar
  // Pure CSS (.haki-avatar). If an <img class="haki-avatar__img"> fails to load
  // it is removed so the initials underneath show.
  function initAvatar(root) {
    each(root, ".haki-avatar__img", function (img) {
      once(img, "avatar", function () {
        img.addEventListener("error", function () {
          if (img.parentNode) img.parentNode.removeChild(img);
        });
      });
    });
  }

  // ---------------------------------------------------------------- slider
  //
  // <div class="haki-slider" data-haki-slider>
  //   <div class="haki-slider__head"><span>Volume</span>
  //     <span class="haki-slider__value" data-haki-slider-value></span></div>
  //   <input class="haki-slider__input" type="range" min="0" max="100" value="40" />
  // </div>
  function initSlider(root) {
    each(root, "[data-haki-slider]", function (container) {
      once(container, "slider", function () {
        var input = container.querySelector("input[type=range]");
        var out = container.querySelector("[data-haki-slider-value]");
        if (!input) return;
        function sync() {
          var min = parseFloat(input.min || "0");
          var max = parseFloat(input.max || "100");
          var pct = max > min ? ((parseFloat(input.value) - min) / (max - min)) * 100 : 0;
          input.style.setProperty("--haki-slider-pct", pct + "%");
          if (out) out.textContent = input.value;
        }
        input.addEventListener("input", sync);
        sync();
      });
    });
  }

  // ---------------------------------------------------------------- drawer
  //
  // <button data-haki-drawer-open="menu">Open</button>
  // <div class="haki-drawer haki-drawer--right" id="menu" hidden>
  //   <div class="haki-drawer__backdrop" data-haki-drawer-close></div>
  //   <aside class="haki-drawer__panel" role="dialog" aria-modal="true">…</aside>
  // </div>
  function openDrawer(drawer) {
    if (typeof drawer === "string") drawer = document.getElementById(drawer);
    if (drawer) reveal(drawer);
  }
  function closeDrawer(drawer) {
    if (typeof drawer === "string") drawer = document.getElementById(drawer);
    if (drawer) conceal(drawer);
  }
  function initDrawer(root) {
    each(root, "[data-haki-drawer-open]", function (trigger) {
      once(trigger, "drawer-open", function () {
        trigger.addEventListener("click", function () {
          openDrawer(trigger.getAttribute("data-haki-drawer-open"));
        });
      });
    });
    each(root, ".haki-drawer", function (drawer) {
      once(drawer, "drawer", function () {
        drawer.addEventListener("click", function (event) {
          if (event.target.closest("[data-haki-drawer-close]")) closeDrawer(drawer);
        });
      });
    });
  }

  // -------------------------------------------------------------- calendar
  //
  // <div class="haki-calendar" data-haki-calendar data-value="2026-11-10"
  //      data-min="2026-11-01" data-max="2026-12-31"></div>
  // Fires `hakiui:select` with detail { date, value } (value is YYYY-MM-DD).
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var DOW = ["Su","Mo","Tu","We","Th","Fr","Sa"];

  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseISO(s) {
    if (!s) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function sameDay(a, b) { return !!a && !!b && toISO(a) === toISO(b); }

  function buildCalendar(host, opts) {
    var selected = opts.value || null;
    var view = new Date((selected || new Date()).getFullYear(), (selected || new Date()).getMonth(), 1);
    var today = new Date();
    var dir = 0;

    function render() {
      var first = new Date(view.getFullYear(), view.getMonth(), 1);
      var days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      var html =
        '<div class="haki-calendar__header">' +
        '<button type="button" class="haki-calendar__nav" data-nav="-1" aria-label="Previous month">‹</button>' +
        "<span>" + MONTHS[view.getMonth()] + " " + view.getFullYear() + "</span>" +
        '<button type="button" class="haki-calendar__nav" data-nav="1" aria-label="Next month">›</button></div>' +
        (dir ? '<div class="haki-calendar__grid ' + (dir > 0 ? "haki-page-next" : "haki-page-prev") + '">' : '<div class="haki-calendar__grid">');
      DOW.forEach(function (d) { html += '<span class="haki-calendar__dow">' + d + "</span>"; });
      for (var i = 0; i < first.getDay(); i++) html += "<span></span>";
      for (var day = 1; day <= days; day++) {
        var date = new Date(view.getFullYear(), view.getMonth(), day);
        var off = (opts.min && date < opts.min) || (opts.max && date > opts.max);
        html +=
          '<button type="button" class="haki-calendar__day' +
          (sameDay(date, today) ? " haki-calendar__day--today" : "") +
          '" data-date="' + toISO(date) + '" aria-selected="' + (sameDay(date, selected) ? "true" : "false") + '"' +
          (off ? " disabled" : "") + ">" + day + "</button>";
      }
      host.innerHTML = html + "</div>";
    }

    host.addEventListener("click", function (event) {
      var nav = event.target.closest("[data-nav]");
      if (nav) {
        dir = +nav.getAttribute("data-nav");
        view = new Date(view.getFullYear(), view.getMonth() + dir, 1);
        render();
        dir = 0;
        return;
      }
      var btn = event.target.closest("[data-date]");
      if (!btn || btn.disabled) return;
      selected = parseISO(btn.getAttribute("data-date"));
      render();
      host.dispatchEvent(new CustomEvent("hakiui:select", { bubbles: true, detail: { date: selected, value: toISO(selected) } }));
    });
    render();
    return {
      setValue: function (d) {
        selected = d;
        if (d) view = new Date(d.getFullYear(), d.getMonth(), 1);
        render();
      },
    };
  }

  function initCalendar(root) {
    each(root, "[data-haki-calendar]", function (host) {
      once(host, "calendar", function () {
        buildCalendar(host, {
          value: parseISO(host.getAttribute("data-value")),
          min: parseISO(host.getAttribute("data-min")),
          max: parseISO(host.getAttribute("data-max")),
        });
      });
    });
  }

  // ----------------------------------------------------------- date-picker
  //
  // <div class="haki-datepicker" data-haki-datepicker data-value="2026-11-10"
  //      data-clearable data-min="…" data-max="…">
  //   <input class="haki-input" readonly placeholder="Pick a date" />
  // </div>
  // Fires `hakiui:change` with detail { date, value } (null when cleared).
  function initDatePicker(root) {
    each(root, "[data-haki-datepicker]", function (container) {
      once(container, "datepicker", function () {
        var input = container.querySelector("input");
        if (!input) return;
        input.readOnly = true;
        var min = parseISO(container.getAttribute("data-min"));
        var max = parseISO(container.getAttribute("data-max"));
        var current = parseISO(container.getAttribute("data-value"));
        var pop = document.createElement("div");
        pop.className = "haki-datepicker__popover";
        pop.hidden = true;
        var calHost = document.createElement("div");
        calHost.className = "haki-calendar";
        pop.appendChild(calHost);
        container.appendChild(pop);
        var cal = buildCalendar(calHost, { value: current, min: min, max: max });

        function show() { input.value = current ? current.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : ""; }
        function close() { conceal(pop); input.setAttribute("aria-expanded", "false"); }
        function set(d) {
          current = d;
          show();
          cal.setValue(d);
          container.dispatchEvent(new CustomEvent("hakiui:change", { detail: { date: d, value: d ? toISO(d) : null } }));
        }
        input.setAttribute("aria-haspopup", "dialog");
        input.setAttribute("aria-expanded", "false");
        input.addEventListener("click", function (e) {
          e.stopPropagation();
          if (isOpen(pop)) close();
          else { reveal(pop); input.setAttribute("aria-expanded", "true"); }
        });
        input.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") { e.preventDefault(); input.click(); }
        });
        calHost.addEventListener("hakiui:select", function (e) { e.stopPropagation(); set(e.detail.date); close(); });
        pop.addEventListener("click", function (e) { e.stopPropagation(); });
        document.addEventListener("click", close);
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

        if (container.hasAttribute("data-clearable")) {
          var clear = document.createElement("button");
          clear.type = "button";
          clear.className = "haki-datepicker__clear";
          clear.setAttribute("aria-label", "Clear date");
          clear.textContent = "×";
          clear.addEventListener("click", function () { set(null); });
          container.insertBefore(clear, pop);
        }
        show();
      });
    });
  }

  // ---------------------------------------------------------- autocomplete
  //
  // <div class="haki-autocomplete" data-haki-autocomplete
  //      data-options='[{"label":"Jakarta","value":"jkt","description":"ID"}]'>
  //   <input class="haki-input" placeholder="Search…" />
  // </div>
  // Fires `hakiui:input` ({ text }) while typing and `hakiui:change` ({ value, label }).
  var autocompleteCount = 0;
  function initAutocomplete(root) {
    each(root, "[data-haki-autocomplete]", function (container) {
      once(container, "autocomplete", function () {
        var input = container.querySelector("input");
        if (!input) return;
        var options = [];
        try { options = JSON.parse(container.getAttribute("data-options") || "[]"); } catch (e) {}
        var empty = container.getAttribute("data-empty") || "No results";
        var list = document.createElement("ul");
        list.className = "haki-autocomplete__list";
        list.setAttribute("role", "listbox");
        list.id = "haki-autocomplete-" + (++autocompleteCount);
        list.setAttribute("aria-label", input.getAttribute("aria-label") || input.placeholder || "Options");
        list.hidden = true;
        container.appendChild(list);
        input.setAttribute("role", "combobox");
        input.setAttribute("aria-controls", list.id);
        input.setAttribute("aria-autocomplete", "list");
        input.setAttribute("aria-expanded", "false");
        var active = -1;
        var shown = [];
        var chosen = null;

        function esc(t) { var d = document.createElement("div"); d.textContent = t == null ? "" : t; return d.innerHTML; }
        function render() {
          var q = input.value.trim().toLowerCase();
          shown = options.filter(function (o) { return !q || o.label.toLowerCase().indexOf(q) !== -1; });
          list.innerHTML = shown.length
            ? shown.map(function (o, i) {
                return '<li class="haki-autocomplete__option' + (i === active ? " haki-autocomplete__option--active" : "") +
                  '" role="option" id="' + list.id + "-" + i + '" data-i="' + i + '" aria-selected="' + (o.value === chosen ? "true" : "false") + '">' +
                  '<span class="haki-autocomplete__label">' + esc(o.label) + "</span>" +
                  (o.description ? '<span class="haki-autocomplete__desc">' + esc(o.description) + "</span>" : "") + "</li>";
              }).join("")
            : '<li class="haki-autocomplete__empty">' + esc(empty) + "</li>";
          if (active >= 0 && shown[active]) input.setAttribute("aria-activedescendant", list.id + "-" + active);
          else input.removeAttribute("aria-activedescendant");
        }
        function open() { render(); reveal(list); input.setAttribute("aria-expanded", "true"); }
        function close() { conceal(list); active = -1; input.removeAttribute("aria-activedescendant"); input.setAttribute("aria-expanded", "false"); }
        function choose(o) {
          chosen = o.value;
          input.value = o.label;
          close();
          container.dispatchEvent(new CustomEvent("hakiui:change", { detail: { value: o.value, label: o.label } }));
        }
        input.addEventListener("input", function () {
          active = -1;
          open();
          container.dispatchEvent(new CustomEvent("hakiui:input", { detail: { text: input.value } }));
        });
        input.addEventListener("focus", open);
        input.addEventListener("keydown", function (e) {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!isOpen(list)) open();
            if (!shown.length) return;
            active = active < 0 && e.key === "ArrowUp" ? shown.length - 1 : (active + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length;
            render();
            if (list.children[active].scrollIntoView) list.children[active].scrollIntoView({ block: "nearest" });
          } else if (e.key === "Enter" && active >= 0 && shown[active]) {
            e.preventDefault();
            choose(shown[active]);
          } else if (e.key === "Escape") {
            close();
          }
        });
        list.addEventListener("mousedown", function (e) {
          var li = e.target.closest("[data-i]");
          if (!li) return;
          e.preventDefault();
          choose(shown[+li.getAttribute("data-i")]);
        });
        document.addEventListener("click", function (e) { if (!container.contains(e.target)) close(); });
      });
    });
  }

  // ---------------------------------------------------------------- charts
  //
  // <div class="haki-chart" data-haki-bar-chart
  //      data-chart='{"data":[{"m":"Jan","a":4}],"xKey":"m","series":[{"key":"a","label":"A"}]}'></div>
  // Same props as the React BarChart / LineChart. Colours are --chart-1…8.
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(name, attrs) {
    var el = document.createElementNS(SVGNS, name);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  function niceMax(v) {
    if (v <= 0) return 1;
    var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10));
    var n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
  }
  function renderChart(host, type) {
    var cfg;
    try { cfg = JSON.parse(host.getAttribute("data-chart") || "{}"); } catch (e) { return; }
    if (!cfg || typeof cfg !== "object") return;
    var data = cfg.data || [], series = cfg.series || [], xKey = cfg.xKey;
    if (type === "bar" && cfg.variant === "layered" && typeof hakiStandalone !== "undefined") {
      if (!Array.isArray(data) || !Array.isArray(series)) return;
      cfg.data = data.filter(function (row) { return row && typeof row === "object"; });
      cfg.series = series.filter(function (item) { return item && typeof item.key === "string"; });
      cfg.valueFormatter = undefined;
      cfg["aria-label"] = cfg["aria-label"] || host.getAttribute("aria-label");
      hakiStandalone.renderLayeredBarChart(host, cfg);
      return;
    }
    if (!data.length || !series.length) return;
    var W = 600, H = cfg.height || 240, L = 36, B = 22, T = 8, R = 8;
    var iw = W - L - R, ih = H - T - B;
    var stacked = type === "bar" && !!cfg.stacked;
    var max = 0;
    data.forEach(function (row) {
      var sum = 0;
      series.forEach(function (s) { var v = +row[s.key] || 0; sum += v; if (!stacked && v > max) max = v; });
      if (stacked && sum > max) max = sum;
    });
    max = niceMax(max);
    var fmt = cfg.valueFormatter || function (v) { return String(v); };
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": cfg["aria-label"] || (type === "bar" ? "Bar chart" : "Line chart") });
    function y(v) { return T + ih - (v / max) * ih; }
    for (var g = 0; g <= 4; g++) {
      var gv = (max / 4) * g;
      svg.appendChild(svgEl("line", { class: "haki-chart__grid", x1: L, x2: W - R, y1: y(gv), y2: y(gv) }));
      var lab = svgEl("text", { class: "haki-chart__axis", x: L - 6, y: y(gv) + 3, "text-anchor": "end" });
      lab.textContent = fmt(Math.round(gv * 100) / 100);
      svg.appendChild(lab);
    }
    var step = iw / data.length;
    data.forEach(function (row, i) {
      var t = svgEl("text", { class: "haki-chart__axis", x: L + step * i + step / 2, y: H - 6, "text-anchor": "middle" });
      t.textContent = row[xKey];
      svg.appendChild(t);
    });
    function color(i, s) { return s.color || "var(--chart-" + ((i % 8) + 1) + ")"; }
    if (type === "bar") {
      var groupW = step * 0.7;
      var barW = stacked ? groupW : groupW / series.length;
      data.forEach(function (row, i) {
        var x0 = L + step * i + (step - groupW) / 2, acc = 0;
        series.forEach(function (s, si) {
          var v = +row[s.key] || 0;
          var h = (v / max) * ih;
          var x = stacked ? x0 : x0 + barW * si;
          var top = stacked ? y(acc + v) : y(v);
          var rect = svgEl("rect", { class: "haki-chart__bar haki-grow-y", style: "--i:" + i, x: x, y: top, width: Math.max(barW - 2, 1), height: h, rx: 2, fill: color(si, s) });
          var title = svgEl("title", {});
          title.textContent = (s.label || s.key) + ": " + fmt(v);
          rect.appendChild(title);
          svg.appendChild(rect);
          acc += v;
        });
      });
    } else {
      series.forEach(function (s, si) {
        var pts = data.map(function (row, i) { return [L + step * i + step / 2, y(+row[s.key] || 0)]; });
        var d = pts.map(function (p, i) {
          if (i === 0) return "M" + p[0] + " " + p[1];
          if (cfg.curve === "linear") return "L" + p[0] + " " + p[1];
          var q = pts[i - 1], cx = (q[0] + p[0]) / 2;
          return "C" + cx + " " + q[1] + " " + cx + " " + p[1] + " " + p[0] + " " + p[1];
        }).join(" ");
        if (cfg.area) {
          svg.appendChild(svgEl("path", { d: d + " L" + pts[pts.length - 1][0] + " " + (T + ih) + " L" + pts[0][0] + " " + (T + ih) + " Z", fill: color(si, s), opacity: 0.15, class: "haki-fade" }));
        }
        svg.appendChild(svgEl("path", { class: "haki-chart__line haki-stroke-in", pathLength: 1, d: d, stroke: color(si, s) }));
        if (cfg.showDots !== false) {
          pts.forEach(function (p, i) {
            var dot = svgEl("circle", { class: "haki-chart__dot haki-fade", cx: p[0], cy: p[1], r: 3.5, fill: color(si, s) });
            var title = svgEl("title", {});
            title.textContent = (s.label || s.key) + " · " + data[i][xKey] + ": " + fmt(+data[i][s.key] || 0);
            dot.appendChild(title);
            svg.appendChild(dot);
          });
        }
      });
    }
    host.innerHTML = "";
    host.appendChild(svg);
    if (series.length > 1) {
      var legend = document.createElement("div");
      legend.className = "haki-chart__legend";
      series.forEach(function (s, si) {
        var item = document.createElement("span");
        item.className = "haki-chart__legend-item";
        item.innerHTML = '<span class="haki-chart__swatch" style="background:' + color(si, s) + '"></span>';
        item.appendChild(document.createTextNode(s.label || s.key));
        legend.appendChild(item);
      });
      host.appendChild(legend);
    }
  }
  function initCharts(root) {
    each(root, "[data-haki-gauge]", function (el) {
      if (typeof hakiStandalone === "undefined") return;
      once(el, "gauge", function () {
        var config;
        try { config = JSON.parse(el.getAttribute("data-gauge") || "{}"); } catch (error) { return; }
        if (!config || typeof config !== "object") return;
        config.valueFormatter = undefined;
        config["aria-label"] = config["aria-label"] || el.getAttribute("aria-label");
        hakiStandalone.renderGauge(el, config);
      });
    });
    each(root, "[data-haki-bar-chart]", function (el) { once(el, "chart", function () { renderChart(el, "bar"); }); });
    each(root, "[data-haki-line-chart]", function (el) { once(el, "chart", function () { renderChart(el, "line"); }); });
    each(root, "[data-haki-pie-chart], [data-haki-donut-chart]", function (el) {
      if (typeof hakiStandalone === "undefined") return;
      once(el, "radialChart", function () {
        var config;
        try { config = JSON.parse(el.getAttribute("data-chart") || "{}"); } catch (error) { return; }
        if (!config || typeof config !== "object") return;
        var variant = el.hasAttribute("data-haki-donut-chart") ? "donut" : "pie";
        el.classList.add("haki-radial-chart");
        hakiStandalone.renderRadialChart(el, {
          variant: variant,
          data: Array.isArray(config.data) ? config.data : [],
          height: config.height,
          showPercentages: Boolean(config.showPercentages),
          totalLabel: typeof config.totalLabel === "string" ? config.totalLabel : undefined,
          "aria-label": config["aria-label"] || el.getAttribute("aria-label")
        });
      });
    });
    each(root, "[data-haki-combo-chart]", function (el) {
      if (typeof hakiStandalone === "undefined") return;
      once(el, "comboChart", function () {
        var config;
        try { config = JSON.parse(el.getAttribute("data-chart") || "{}"); } catch (error) { return; }
        if (!config || !config.bar || !config.line) return;
        if (typeof config.bar.key !== "string" || typeof config.line.key !== "string") return;
        if (!Array.isArray(config.data)) config.data = [];
        config.ranges = Array.isArray(config.ranges) ? config.ranges.filter(function (range) {
          return range && typeof range.id === "string" && Array.isArray(range.data);
        }) : [];
        config["aria-label"] = config["aria-label"] || el.getAttribute("aria-label");
        el.classList.add("haki-combo-chart");
        hakiStandalone.mountComboChart(el).update(config);
      });
    });
  }

  function closeAllPopovers(except) {
    each(document, "[data-haki-popover-panel]", function (panel) {
      if (panel !== except) conceal(panel);
    });
  }
  function initPopover(root) {
    each(root, "[data-haki-popover]", function (container) {
      once(container, "popover", function () {
        var trigger = container.querySelector("[data-haki-popover-trigger]");
        var panel = container.querySelector("[data-haki-popover-panel]");
        if (!trigger || !panel) return;
        trigger.addEventListener("click", function (event) {
          event.stopPropagation();
          if (isOpen(panel)) conceal(panel);
          else { closeAllPopovers(panel); reveal(panel); }
        });
        panel.addEventListener("click", function (event) { event.stopPropagation(); });
      });
    });
  }
  function initTagGroup(root) {
    each(root, "[data-haki-tag-group]", function (group) {
      once(group, "tag-group", function () {
        var multiple = group.getAttribute("data-selection") !== "single";
        each(group, "[data-haki-tag]", function (tag) {
          tag.addEventListener("click", function () {
            var pressed = tag.getAttribute("aria-pressed") === "true";
            if (!multiple) {
              each(group, "[data-haki-tag]", function (other) {
                other.setAttribute("aria-pressed", other === tag && !pressed ? "true" : "false");
              });
              return;
            }
            tag.setAttribute("aria-pressed", pressed ? "false" : "true");
          });
        });
      });
    });
  }
  function initSearchField(root) {
    each(root, "[data-haki-search]", function (field) {
      once(field, "search", function () {
        var input = field.querySelector("input");
        var clear = field.querySelector("[data-haki-search-clear]");
        if (!input || !clear) return;
        function sync() { clear.hidden = !input.value; }
        input.addEventListener("input", sync);
        clear.addEventListener("click", function () {
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          sync();
          input.focus();
        });
        sync();
      });
    });
  }

  function initMoneyInputs(root) {
    if (typeof hakiStandalone === "undefined") return;
    each(root, "input[data-haki-input-money]", function (input) {
      once(input, "moneyInput", function () {
        input.value = hakiStandalone.formatMoneyInput(input.value);
        input.defaultValue = hakiStandalone.formatMoneyInput(input.defaultValue);
        if (!input.hasAttribute("inputmode")) input.inputMode = "decimal";
        if (!input.hasAttribute("pattern")) input.pattern = hakiStandalone.moneyInputPattern;
        input.addEventListener("input", function (event) {
          hakiStandalone.formatMoneyEdit(input, event);
        });
      });
    });
  }

  // ---------------------------------------------------------------- global
  function initGlobalListeners() {
    once(document, "globals", function () {
      document.addEventListener("click", function () {
        closeAllDropdowns();
        closeAllDisclosures();
        closeAllPopovers();
      });
      document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;
        closeAllDropdowns();
        closeAllDisclosures();
        closeAllPopovers();
        each(document, ".haki-modal", function (modal) {
          if (isOpen(modal)) closeModal(modal);
        });
        each(document, ".haki-drawer", function (drawer) {
          if (isOpen(drawer)) closeDrawer(drawer);
        });
      });
    });
  }

  function init(root) {
    root = root || document;
    initTabs(root);
    initAccordion(root);
    initModal(root);
    initDropdown(root);
    initPopover(root);
    initTagGroup(root);
    initSearchField(root);
    initPasswordToggle(root);
    initMoneyInputs(root);
    initStepper(root);
    initWorkflowStepper(root);
    initMenu(root);
    initModelSelector(root);
    initPromptInput(root);
    initThinking(root);
    initAgentThinking(root);
    initToolCalls(root);
    initSidebar(root);
    initOtp(root);
    initPromptSuggestions(root);
    initAvatar(root);
    initSlider(root);
    initDrawer(root);
    initCalendar(root);
    initDatePicker(root);
    initAutocomplete(root);
    initCharts(root);
    if (typeof hakiStandalone !== "undefined") {
      each(root, "[data-haki-tree]", function (el) {
        once(el, "tree", function () { hakiStandalone.mountHtmlTree(el); });
      });
      each(root, "[data-haki-document-editor]", function (el) {
        once(el, "document-editor", function () { hakiStandalone.mountHtmlDocumentEditor(el); });
      });
    }
    initGlobalListeners();
    return root;
  }

  var HakiUI = {
    init: init,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      init(document);
    });
  } else {
    init(document);
  }

  global.HakiUI = HakiUI;
  if (typeof module === "object" && module.exports) module.exports = HakiUI;
})(typeof globalThis !== "undefined" ? globalThis : window);
