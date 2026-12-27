export type ComboChartDatum = Record<string, string | number | null | undefined>;

export interface ComboChartSeries {
  key: string;
  label?: string;
  color?: string;
  /** Built-in unit used in all readouts. Percent values use 3.7 for 3.7%. */
  unit?: "number" | "percent";
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
}

export interface ComboChartRange {
  id: string;
  label: string;
  data: readonly ComboChartDatum[];
  /** Relative change, e.g. 0.094 displays as +9.4%. */
  delta?: number;
}

export interface ComboChartOptions {
  title?: string;
  /** Rows displayed when there are no selectable periods. */
  data?: readonly ComboChartDatum[];
  /** Key holding the category label. Defaults to "label". */
  xKey?: string;
  bar: ComboChartSeries;
  line: ComboChartSeries;
  /** Relative change for the base dataset. */
  delta?: number;
  /** Static period label when there are no selectable periods. */
  range?: string;
  ranges?: readonly ComboChartRange[];
  defaultRange?: string;
  onRangeChange?: (id: string) => void;
  /** Plot height in pixels, excluding header and summary. */
  height?: number;
  /** Show the bar total and line average. Defaults to true. */
  tiles?: boolean;
  "aria-label"?: string;
}

type Point = { x: number; y: number };
const svgNamespace = "http://www.w3.org/2000/svg";
const emptyRows: readonly ComboChartDatum[] = [];
const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });
const deltaFormat = new Intl.NumberFormat(undefined, {
  style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 1,
});
const missing = "—";

const finite = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

function readout(value: number | null, series: ComboChartSeries, axis = false) {
  if (value === null) return missing;
  const format = axis ? series.axisFormat ?? series.format : series.format;
  if (format) return format(value);
  if (series.unit === "percent") return percent.format(value / 100);
  if (axis && Math.abs(value) >= 1000) return compact.format(value);
  return number.format(value);
}

function summarize(values: (number | null)[], average = false) {
  // Normalize before summing so even large finite observations can be averaged.
  let magnitude = 0;
  let count = 0;
  for (const value of values) {
    if (value === null) continue;
    magnitude = Math.max(magnitude, Math.abs(value));
    count++;
  }
  if (!count) return null;
  if (!magnitude) return 0;
  const sum = values.reduce<number>((total, value) => total + (value ?? 0) / magnitude, 0);
  return finite((average ? sum / count : sum) * magnitude);
}

function scale(values: (number | null)[]) {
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
  // Snap in the original units when that scale is representable.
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
    position: (value: number) => (value / magnitude - start) / (end - start),
    ticks: Array.from({ length: divisions + 1 }, (_, index) => ({
      position: index / divisions,
      value: (start * (1 - index / divisions) + end * (index / divisions)) * magnitude,
    })),
  };
}

/** Cubic interpolation with bounded handles. Missing points break the line. */
function smoothLine(points: (Point | null)[]) {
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
    const tangent = (a: number, b: number) =>
      Math.sign(a) === Math.sign(b) ? (2 * a * b) / (a + b || 1) : 0;
    const startSlope = before ? tangent(previous.y - before.y, rise) : rise;
    const endSlope = after ? tangent(rise, after.y - point.y) : rise;
    path += `C${previous.x + run} ${previous.y + startSlope / 3} ${point.x - run} ${point.y - endSlope / 3} ${point.x} ${point.y}`;
  }
  return path;
}

function svg<K extends keyof SVGElementTagNameMap>(
  document: Document, name: K, attributes: Record<string, string | number>,
) {
  const element = document.createElementNS(svgNamespace, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

const clipPrefix = `haki-combo-line-${Math.random().toString(36).slice(2)}`;
let nextClip = 0;

/** Shared renderer for React, Svelte and hakiui.js. Owns only the host's children. */
export function mountComboChart(host: HTMLElement) {
  const document = host.ownerDocument;
  const window = document.defaultView;
  const make = <K extends keyof HTMLElementTagNameMap>(
    name: K, className: string, text?: string,
  ) => {
    const element = document.createElement(name);
    element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const block = (name: string) => make("div", `haki-combo-chart__${name}`);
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
  const icon = (d: string) => {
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

  let options: ComboChartOptions | undefined;
  let rangeId: string | undefined;
  let rows = emptyRows;
  let barValues: (number | null)[] = [];
  let lineValues: (number | null)[] = [];
  let labels: string[] = [];
  let total: number | null = null;
  let average: number | null = null;
  let change: number | null = null;
  let selected = -1;
  let input: "pointer" | "keyboard" | "touch" | undefined;
  let width = 0;
  let graph: SVGSVGElement | undefined;
  let bars: (SVGRectElement | null)[] = [];
  let points: (Point | null)[] = [];
  let marker: SVGGElement | undefined;
  let guide: SVGLineElement | undefined;
  let plotLeft = 0;
  let band = 0;
  let barColor = "";
  let lineColor = "";
  const barLabel = () => options!.bar.label ?? options!.bar.key;
  const lineLabel = () => options!.line.label ?? options!.line.key;

  const paintHeadline = () => {
    if (!options) return;
    const active = selected >= 0;
    caption.textContent = active
      ? `${labels[selected]} · ${lineLabel()} ${readout(lineValues[selected], options.line)}`
      : `${options.title ?? barLabel()} · ${lineLabel()} ${readout(average, options.line)}`;
    value.textContent = readout(active ? barValues[selected] : total, options.bar);
    delta.hidden = active || change === null;
    delta.dataset.tone = change === null || change === 0 ? "neutral" : change > 0 ? "positive" : "negative";
    delta.textContent = change === null ? "" : deltaFormat.format(change);
  };

  const highlight = (index: number, source?: typeof input) => {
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
      guide.setAttribute("transform", `translate(${plotLeft + band * (index + .5)} 0)`);
    }
    paintHeadline();
    if (source === "keyboard" && options) {
      status.textContent = `${labels[index]}. ${barLabel()} ${readout(barValues[index], options.bar)}. ${lineLabel()} ${readout(lineValues[index], options.line)}.`;
    } else {
      status.textContent = "";
    }
  };

  const draw = (animate: boolean) => {
    if (!options) return;
    graph = undefined;
    guide = undefined;
    marker = undefined;
    bars = [];
    points = [];
    const height = Math.max(64, Math.round(finite(options.height) ?? 220));
    plot.style.minHeight = `${height}px`;
    plot.tabIndex = rows.length ? 0 : -1;
    if (!rows.length || !width) {
      plot.replaceChildren(...(rows.length ? [] : [empty]));
      return;
    }
    const left = scale(barValues);
    const right = scale(lineValues);
    const leftTicks = left.ticks.map((tick) => readout(finite(tick.value), options!.bar, true));
    const rightTicks = right.ticks.map((tick) => readout(finite(tick.value), options!.line, true));
    const axisWidth = (ticks: string[]) => Math.min(width * .26, Math.max(26, ...ticks.map((text) => text.length * 6.5 + 8)));
    plotLeft = axisWidth(leftTicks);
    const plotRight = width - axisWidth(rightTicks);
    const top = 12;
    const bottom = height - 27;
    const y = (position: number) => bottom - position * (bottom - top);
    band = (plotRight - plotLeft) / rows.length;
    const center = (index: number) => plotLeft + band * (index + .5);
    const baseline = y(left.position(0));
    const barWidth = Math.min(band * .56, 36);
    const labelEvery = Math.max(1, Math.ceil(34 / band));
    graph = svg(document, "svg", { viewBox: `0 0 ${width} ${height}`, width, height, "aria-hidden": "true" });

    const axis = (text: string, x: number, y: number, anchor: string, maxChars = 32) => {
      const node = svg(document, "text", {
        class: "haki-combo-chart__axis", x, y, "text-anchor": anchor, "dominant-baseline": "middle",
      });
      node.textContent = text.length > maxChars ? text.slice(0, maxChars - 1) + "…" : text;
      graph!.append(node);
    };
    left.ticks.forEach((tick, index) => {
      const row = y(tick.position);
      graph!.append(svg(document, "line", {
        class: "haki-combo-chart__grid", x1: plotLeft, x2: plotRight, y1: row, y2: row,
      }));
      axis(leftTicks[index], plotLeft - 7, row, "end", Math.max(2, Math.floor((plotLeft - 7) / 6)));
    });
    right.ticks.forEach((tick, index) =>
      axis(rightTicks[index], plotRight + 7, y(tick.position), "start", Math.max(2, Math.floor((width - plotRight - 7) / 6))),
    );
    labels.forEach((label, index) => {
      if (index % labelEvery !== 0) return;
      axis(label, center(index), height - 8, "middle", Math.max(3, Math.floor(band * labelEvery / 7)));
    });
    guide = svg(document, "line", { class: "haki-combo-chart__guide", x1: 0, x2: 0, y1: top, y2: bottom });
    graph.append(guide);
    bars = barValues.map((value, index) => {
      if (value === null || value === 0) return null;
      const end = y(left.position(value));
      const rect = svg(document, "rect", {
        class: `haki-combo-chart__bar${animate ? " haki-grow-y" : ""}`,
        x: center(index) - barWidth / 2, y: Math.min(baseline, end),
        width: barWidth, height: Math.abs(end - baseline),
        rx: Math.min(barWidth / 2, Math.abs(end - baseline) / 2, 9),
        fill: barColor,
      });
      rect.style.setProperty("--i", String(Math.min(index, 6)));
      if (value < 0) rect.dataset.negative = "";
      graph!.append(rect);
      return rect;
    });
    points = lineValues.map((value, index) =>
      value === null ? null : { x: center(index), y: y(right.position(value)) },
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
      svg(document, "path", { class: "haki-combo-chart__line", d, stroke: lineColor }),
    );
    const showAllDots = band >= 11;
    points.forEach((point, index) => {
      if (point && (showAllDots || (!points[index - 1] && !points[index + 1]))) {
        lineGroup.append(svg(document, "circle", {
          class: "haki-combo-chart__dot", cx: point.x, cy: point.y, r: 2.8, fill: lineColor,
        }));
      }
    });
    marker = svg(document, "g", { class: "haki-combo-chart__marker" });
    marker.append(
      svg(document, "circle", { class: "haki-combo-chart__halo", r: 8, fill: lineColor }),
      svg(document, "circle", { class: "haki-combo-chart__dot", r: 4, fill: lineColor }),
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
  }) : undefined;
  if (resize) resize.observe(plot);
  else window?.addEventListener("resize", readWidth);

  const paintData = () => {
    if (!options) return;
    const current = options.ranges?.find((range) => range.id === rangeId);
    rows = current?.data ?? options.data ?? emptyRows;
    barValues = rows.map((row) => finite(row?.[options!.bar.key]));
    lineValues = rows.map((row) => finite(row?.[options!.line.key]));
    labels = rows.map((row, index) => String(row?.[options!.xKey ?? "label"] ?? index + 1));
    total = summarize(barValues);
    average = summarize(lineValues, true);
    change = finite(current ? current.delta : options.delta);
    selected = -1;
    input = undefined;
    status.textContent = "";
    paintHeadline();

    summary.hidden = options.tiles === false;
    summary.replaceChildren();
    if (!summary.hidden) {
      for (const [label, metric, color] of [
        [`${barLabel()} · total`, readout(total, options.bar), barColor],
        [`${lineLabel()} · average`, readout(average, options.line), lineColor],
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
      const heading = make("th", "", label);
      heading.scope = "row";
      row.append(heading);
      row.insertCell().textContent = readout(barValues[index], options!.bar);
      row.insertCell().textContent = readout(lineValues[index], options!.line);
    });

    width = Math.round(plot.getBoundingClientRect().width);
    draw(true);
  };

  select.onchange = () => {
    rangeId = select.value;
    paintData();
    options?.onRangeChange?.(rangeId);
  };
  const hit = (event: PointerEvent) => {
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
  plot.onpointerleave = () => { if (input === "pointer") highlight(-1); };
  plot.onpointerup = (event) => {
    if (event.pointerType === "touch") {
      const index = hit(event);
      highlight(index === selected ? -1 : index, "touch");
    }
  };
  plot.onblur = () => { if (input === "keyboard") highlight(-1); };
  plot.onkeydown = (event) => {
    if (!rows.length || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    let index: number;
    switch (event.key) {
      case "ArrowRight": index = Math.min(rows.length - 1, selected + 1); break;
      case "ArrowLeft": index = selected < 0 ? rows.length - 1 : Math.max(0, selected - 1); break;
      case "Home": index = 0; break;
      case "End": index = rows.length - 1; break;
      case "Escape":
        if (selected < 0) return;
        event.stopPropagation();
        highlight(-1);
        return;
      default: return;
    }
    event.preventDefault();
    highlight(index, "keyboard");
  };

  return {
    update(next: ComboChartOptions) {
      const previous = options;
      options = next;
      const sameSeries = (a: ComboChartSeries, b: ComboChartSeries) =>
        a.key === b.key && a.label === b.label && a.color === b.color && a.unit === b.unit &&
        a.format === b.format && a.axisFormat === b.axisFormat;
      if (previous && sameSeries(previous.bar, next.bar) && sameSeries(previous.line, next.line) &&
          previous.data === next.data && previous.ranges === next.ranges && previous.defaultRange === next.defaultRange &&
          previous.title === next.title && previous.xKey === next.xKey && previous.delta === next.delta &&
          previous.range === next.range && previous.height === next.height && previous.tiles === next.tiles &&
          previous["aria-label"] === next["aria-label"]) return;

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
    },
  };
}
