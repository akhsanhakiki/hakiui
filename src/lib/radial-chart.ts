export interface RadialChartDatum {
  label: string;
  value: number;
  /** Override the chart palette color for this slice. */
  color?: string;
}

export interface RadialChartOptions {
  /** One entry per category. Values must be finite and non-negative. */
  data: readonly RadialChartDatum[];
  /** Maximum plot diameter in pixels. */
  height?: number;
  /** Draw each slice's percentage share on the plot. */
  showPercentages?: boolean;
  /** Format legend values and the donut total. */
  valueFormatter?: (value: number) => string;
  /** Accessible name for the chart group. */
  "aria-label"?: string;
}

export interface DonutChartOptions extends RadialChartOptions {
  /** Caption under the sum in the center of the donut. */
  totalLabel?: string;
}

type Options = DonutChartOptions & { variant: "pie" | "donut" };
type Vec2 = readonly [number, number];

const radialSvgNamespace = "http://www.w3.org/2000/svg";
const turn = 2 * Math.PI;
const outerRadius = 46;
const donutInnerRadius = 29;
const donutCornerRadius = 3.2;
const pieCornerRadius = 2.6;
const donutPad = 1.4;
const piePad = 1.1;
const hoverPopDistance = 2.6;
const minSliceLabelShare = 0.06;
const defaultPlotSize = 220;
const sweepPrefix = `haki-radial-sweep-${Math.random().toString(36).slice(2)}`;
let nextSweepId = 0;
const palette = [
  "var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)",
  "var(--chart-5)", "var(--chart-6)", "var(--chart-7)", "var(--chart-8)",
];
const numberFormat = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 12 });
const percentFormat = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });

const fmt = (n: number) => Number(n.toFixed(3));
const pt = ([x, y]: Vec2) => `${fmt(x)} ${fmt(y)}`;
const radialVec = (angle: number): Vec2 => [Math.sin(angle), -Math.cos(angle)];
const scaleVec = ([x, y]: Vec2, s: number): Vec2 => [x * s, y * s];
const radialPoint = (angle: number, radius: number) => pt(scaleVec(radialVec(angle), radius));

function fullCircleArc(radius: number, sweep: 0 | 1) {
  return `A ${radius} ${radius} 0 0 ${sweep} ${radialPoint(Math.PI, radius)} A ${radius} ${radius} 0 0 ${sweep} ${radialPoint(0, radius)}`;
}

/**
 * Generates an SVG path for a modern rounded pie or donut slice with
 * parallel uniform inter-slice padding and true circular tangent fillets.
 */
function roundedSlicePath(start: number, end: number, donut: boolean) {
  const span = end - start;
  const r1 = outerRadius;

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

  // Keep parallel half-gap bounded so slices never overlap or invert on narrow slivers.
  const maxPadForRadius = donut ? sBound * donutInnerRadius * 0.45 : sBound * 1.4;
  const d = Math.min(desiredPad / 2, maxPadForRadius);

  const u0: Vec2 = [Math.sin(start), -Math.cos(start)];
  const n0: Vec2 = [Math.cos(start), Math.sin(start)];
  const u1: Vec2 = [Math.sin(end), -Math.cos(end)];
  const n1: Vec2 = [-Math.cos(end), -Math.sin(end)];

  const combine = (u: Vec2, n: Vec2, cu: number, cn: number): Vec2 => [
    cu * u[0] + cn * n[0],
    cu * u[1] + cn * n[1],
  ];

  if (donut) {
    const r0 = donutInnerRadius;
    const hasInnerArc = span >= Math.PI || s * r0 > d * 1.05;

    if (hasInnerArc) {
      const maxRc1Angle = (s * r1 - d) / (1 + s);
      const maxRcRadial = (r1 - r0) * 0.48;
      const rc1 = Math.max(0, Math.min(cornerRadius, maxRc1Angle, maxRcRadial));

      const maxRc0Angle = span < Math.PI ? (s * r0 - d) / (1 - s) : cornerRadius;
      const rc0 = Math.max(0, Math.min(cornerRadius, maxRc0Angle, maxRcRadial));

      const cn1 = d + rc1;
      const cu1 = Math.sqrt(Math.max(0, (r1 - rc1) ** 2 - cn1 ** 2));
      const pStartOutEdge = combine(u0, n0, cu1, d);
      const pStartOutArc = scaleVec(combine(u0, n0, cu1, cn1), r1 / (r1 - rc1));
      const pEndOutEdge = combine(u1, n1, cu1, d);
      const pEndOutArc = scaleVec(combine(u1, n1, cu1, cn1), r1 / (r1 - rc1));

      const cn0 = d + rc0;
      const cu0 = Math.sqrt(Math.max(0, (r0 + rc0) ** 2 - cn0 ** 2));
      const pStartInEdge = combine(u0, n0, cu0, d);
      const pStartInArc = scaleVec(combine(u0, n0, cu0, cn0), r0 / (r0 + rc0));
      const pEndInEdge = combine(u1, n1, cu0, d);
      const pEndInArc = scaleVec(combine(u1, n1, cu0, cn0), r0 / (r0 + rc0));

      const daOut = span - 2 * Math.asin(Math.min(1, cn1 / (r1 - rc1)));
      const daIn = span - 2 * Math.asin(Math.min(1, cn0 / (r0 + rc0)));
      const largeOut = daOut > Math.PI ? 1 : 0;
      const largeIn = daIn > Math.PI ? 1 : 0;

      const parts = [`M ${pt(pStartOutEdge)}`];
      if (rc1 > 0.05) parts.push(`A ${fmt(rc1)} ${fmt(rc1)} 0 0 1 ${pt(pStartOutArc)}`);
      parts.push(`A ${r1} ${r1} 0 ${largeOut} 1 ${pt(pEndOutArc)}`);
      if (rc1 > 0.05) parts.push(`A ${fmt(rc1)} ${fmt(rc1)} 0 0 1 ${pt(pEndOutEdge)}`);
      parts.push(`L ${pt(pEndInEdge)}`);
      if (rc0 > 0.05) parts.push(`A ${fmt(rc0)} ${fmt(rc0)} 0 0 1 ${pt(pEndInArc)}`);
      parts.push(`A ${r0} ${r0} 0 ${largeIn} 0 ${pt(pStartInArc)}`);
      if (rc0 > 0.05) parts.push(`A ${fmt(rc0)} ${fmt(rc0)} 0 0 1 ${pt(pStartInEdge)}`);
      parts.push("Z");
      return parts.join(" ");
    }
  }

  // Pie slices (and ultra-thin donut slivers) converge cleanly toward the center.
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

function radialSvg<K extends keyof SVGElementTagNameMap>(
  document: Document, tag: K, attributes: Record<string, string | number>,
) {
  const el = document.createElementNS(radialSvgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, String(value));
  return el;
}

function revealSlices(svg: SVGSVGElement, slices: SVGGElement) {
  const document = svg.ownerDocument;
  const id = `${sweepPrefix}-${++nextSweepId}`;
  const defs = radialSvg(document, "defs", {});
  const mask = radialSvg(document, "mask", {
    id, maskUnits: "userSpaceOnUse", x: -56, y: -56, width: 112, height: 112,
  });
  // A full-width stroke covers the plot from its center past the outer edge.
  const sweep = radialSvg(document, "circle", {
    class: "haki-stroke-in haki-radial-chart__sweep", r: 28, pathLength: 1,
    transform: "rotate(-90)", fill: "none", stroke: "white", "stroke-width": 56,
  });
  mask.append(sweep);
  defs.append(mask);
  svg.prepend(defs);
  slices.classList.add("haki-radial-chart__slices--enter");
  slices.setAttribute("mask", `url(#${id})`);
  sweep.addEventListener("animationend", () => {
    slices.removeAttribute("mask");
    slices.classList.remove("haki-radial-chart__slices--enter");
    defs.remove();
  }, { once: true });
}

interface SliceMeta {
  label: string;
  formatted: string;
  share: string;
  color: string;
  cx: number;
  cy: number;
}

interface RadialViewState {
  dataKey: string;
  plot: HTMLDivElement;
  totalCaption: HTMLSpanElement | undefined;
  defaultTotalLabel: string;
  valueFormatter: RadialChartOptions["valueFormatter"];
}

const radialViews = new WeakMap<HTMLElement, RadialViewState>();

function applyRadialStyles(el: HTMLElement, styles: Partial<CSSStyleDeclaration>) {
  Object.assign(el.style, styles);
}

/** Shared markup and slice geometry for React, Svelte, and hakiui.js. */
export function renderRadialChart(host: HTMLElement, options: Options) {
  const { data, variant, height, showPercentages = false, totalLabel = "Total", valueFormatter = numberFormat.format } = options;
  const donut = variant === "donut";
  const document = host.ownerDocument;
  const plotDiameter = height !== undefined && Number.isFinite(height) && height > 0 ? height : defaultPlotSize;
  const plotWidth = `${plotDiameter}px`;
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, content?: string) => {
    const el = document.createElement(tag);
    el.className = className;
    if (content !== undefined) el.textContent = content;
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
    fontVariantNumeric: "tabular-nums",
  });

  const slices = data.flatMap((datum, index) => {
    if (typeof datum?.label !== "string" || !Number.isFinite(datum.value) || datum.value < 0) return [];
    const color = (typeof datum.color === "string" && datum.color) || palette[index % palette.length];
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
  // Compute proportions on a bounded scale even when the raw sum overflows.
  const scale = largest || 1;
  const scaledTotal = slices.reduce((sum, { value }) => sum + value / scale, 0);

  const plot = make("div", "haki-radial-chart__plot");
  applyRadialStyles(plot, {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: plotWidth,
    maxWidth: "100%",
    aspectRatio: "1",
    containerType: "inline-size",
  });

  const svg = radialSvg(document, "svg", { viewBox: "-56 -56 112 112", "aria-hidden": "true" });
  svg.style.display = "block";
  svg.style.width = "100%";
  svg.style.height = "auto";
  svg.style.overflow = "visible";

  const paths = radialSvg(document, "g", { class: "haki-radial-chart__slices" });
  const sliceLabels = showPercentages && plotDiameter > 110
    ? radialSvg(document, "g", { class: "haki-radial-chart__labels", "aria-hidden": "true" })
    : null;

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
    transform: "translate(-50%, calc(-100% - 6px)) scale(var(--haki-scale-enter, .96))",
  });
  const tooltipSwatch = make("span", "haki-radial-chart__tooltip-swatch");
  applyRadialStyles(tooltipSwatch, {
    display: "inline-block",
    width: "0.5rem",
    height: "0.5rem",
    borderRadius: "999px",
    flexShrink: "0",
  });
  const tooltipLabel = make("span", "haki-radial-chart__tooltip-label");
  applyRadialStyles(tooltipLabel, {
    fontWeight: "500",
    color: "var(--text-muted)",
  });
  const tooltipValue = make("span", "haki-radial-chart__tooltip-value");
  applyRadialStyles(tooltipValue, {
    fontWeight: "600",
    fontVariantNumeric: "tabular-nums",
  });
  const tooltipShare = make("span", "haki-radial-chart__tooltip-share");
  applyRadialStyles(tooltipShare, {
    display: "inline-block",
    padding: "0.0625rem 0.3125rem",
    borderRadius: "999px",
    background: "var(--bg-soft)",
    color: "var(--text-muted)",
    fontSize: "0.6875rem",
    fontVariantNumeric: "tabular-nums",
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
    background: "transparent",
  });

  const sliceEls = new Map<number, SVGPathElement>();
  const labelEls = new Map<number, SVGTextElement>();
  const rowEls = new Map<number, HTMLLIElement>();
  const sliceMeta = new Map<number, SliceMeta>();

  let totalValueEl: HTMLSpanElement | undefined;
  let totalCaption: HTMLSpanElement | undefined;
  const formattedTotal = valueFormatter(total);

  const viewState: RadialViewState = {
    dataKey,
    valueFormatter,
    plot,
    totalCaption,
    defaultTotalLabel: totalLabel,
  };

  const positionTooltip = (index: number, event?: PointerEvent) => {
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
    tooltip.style.left = `${fmt(50 + (meta.cx / 56) * 50)}%`;
    tooltip.style.top = `${fmt(50 + (meta.cy / 56) * 50)}%`;
  };

  let activeIndex: number | null = null;
  const setActive = (index: number | null, event?: PointerEvent) => {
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
    const weight = value / scale;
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
      const centroidRadius = donut
        ? (outerRadius + donutInnerRadius) / 2
        : isFull ? 0 : outerRadius * 0.54;
      const [cx, cy] = scaleVec(radialVec(isFull && donut ? 0 : mid), centroidRadius);

      const slice = radialSvg(document, "path", {
        class: "haki-radial-chart__slice",
        fill: color,
        d: roundedSlicePath(start, end, donut),
        "data-slice-index": index,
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
        const labelRadius = donut
          ? (outerRadius + donutInnerRadius) / 2
          : isFull ? 0 : (pct < 0.14 ? outerRadius * 0.68 : outerRadius * 0.58);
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
          "data-slice-index": index,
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
      background: "transparent",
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
      backgroundColor: color,
    });
    swatch.setAttribute("aria-hidden", "true");

    const rowLabel = make("span", "haki-radial-chart__label", label);
    applyRadialStyles(rowLabel, {
      fontWeight: "500",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    });

    const readout = make("span", "haki-radial-chart__readout");
    applyRadialStyles(readout, {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "flex-end",
      gap: "0.375rem",
      textAlign: "end",
      fontVariantNumeric: "tabular-nums",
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
      textAlign: "center",
    });

    readout.append(rowValue, rowShare);
    row.append(swatch, rowLabel, readout);
    legend.append(row);
  });

  if (scaledTotal) {
    if (sliceLabels && sliceLabels.childNodes.length) paths.append(sliceLabels);
    svg.append(paths);
    if (previous?.dataKey !== dataKey) revealSlices(svg, paths);
    plot.append(svg);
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
        padding: "0 18%",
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
        color: "var(--text)",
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
        color: "var(--text-muted)",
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

  host.replaceChildren(...(slices.length ? [plot, legend] : [plot]));
  radialViews.set(host, viewState);
}

export function radialChartAction(host: HTMLElement, options: Options) {
  renderRadialChart(host, options);
  return { update: (next: Options) => renderRadialChart(host, next) };
}
