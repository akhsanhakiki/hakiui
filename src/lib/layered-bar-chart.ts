import { formatChartValue, niceScale } from "./chart-scale";
import type { ChartSeries } from "./chart";

export interface LayeredBarChartOptions {
  data: readonly Record<string, string | number>[];
  xKey: string;
  series: readonly ChartSeries[];
  height?: number;
  valueFormatter?: (value: number) => string;
  /** Category to highlight when the pointer and keyboard are outside the chart. */
  defaultActiveIndex?: number;
  /** Key for a longer category label in the tooltip. */
  tooltipLabelKey?: string;
  "aria-label"?: string;
}

/** Draw series back to front on a shared axis. */
export function renderLayeredBarChart(host: HTMLElement, options: LayeredBarChartOptions) {
  const {
    data, series, xKey, tooltipLabelKey, height = 260, defaultActiveIndex = -1,
    valueFormatter = formatChartValue,
  } = options;
  const document = host.ownerDocument;
  function make<K extends keyof HTMLElementTagNameMap>(tag: K, name: string, content = "") {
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
  const scale = niceScale(min, max);
  const position = (value: number) => (scale.max - value) / (scale.max - scale.min) * 100;
  const baseline = position(0);
  const plot = make("div", "plot");
  plot.style.setProperty("--haki-layered-plot-height", `${Number.isFinite(height) ? Math.max(100, height - 28) : 232}px`);
  const axis = make("div", "axis");
  const grid = make("div", "grid");
  axis.setAttribute("aria-hidden", "true");
  grid.setAttribute("aria-hidden", "true");

  for (const tick of scale.ticks) {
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
    column.setAttribute("aria-label", [detail, ...series.map((item, i) => (
      `${item.label ?? item.key}: ${valueFormatter(row[i])}`
    ))].join(", "));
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

    column.addEventListener("pointerenter", () => { hovered = index; refresh(); });
    column.addEventListener("focus", () => { focused = index; refresh(); });
    column.addEventListener("blur", () => { focused = -1; refresh(); });
    column.addEventListener("click", () => column.focus());
    column.addEventListener("keydown", (event) => {
      const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: values.length - 1 };
      if (event.key === "Escape") {
        hovered = focused = -1;
        show(-1);
      } else if (Object.prototype.hasOwnProperty.call(next, event.key)) {
        event.preventDefault();
        hovered = -1;
        buttons[Math.max(0, Math.min(values.length - 1, next[event.key as keyof typeof next]))].focus();
        refresh();
      }
    });
    return column;
  });

  function show(index: number) {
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
  columns.addEventListener("pointerleave", () => { hovered = -1; refresh(); });
  grid.append(columns, tooltip);
  plot.append(axis, grid);
  host.replaceChildren(plot);
  refresh();
}
