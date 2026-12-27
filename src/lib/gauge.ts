export interface GaugeOptions {
  value: number;
  /** Defaults to 0. */
  min?: number;
  /** Defaults to 100. */
  max?: number;
  /** Number of wedges in the arc, between 3 and 40. Defaults to 14. */
  segments?: number;
  label?: string;
  color?: string;
  valueFormatter?: (value: number) => string;
  "aria-label"?: string;
}

const centerX = 140;
const centerY = 139;
const outerRadius = 134;
const innerRadius = 84;

function wedge(start: number, end: number) {
  const point = (radius: number, angle: number) =>
    `${centerX - radius * Math.cos(angle)} ${centerY - radius * Math.sin(angle)}`;
  return `M ${point(outerRadius, start)} A ${outerRadius} ${outerRadius} 0 0 1 ${point(outerRadius, end)}`
    + ` L ${point(innerRadius, end)} A ${innerRadius} ${innerRadius} 0 0 0 ${point(innerRadius, start)} Z`;
}

export function renderGauge(host: HTMLElement, options: GaugeOptions) {
  const { label, color, valueFormatter } = options;
  const min = Number.isFinite(options.min) ? options.min! : 0;
  const max = Number.isFinite(options.max) && options.max! > min
    ? options.max!
    : Math.max(100, min + 100);
  const value = Number.isFinite(options.value) ? Math.max(min, Math.min(max, options.value)) : min;
  const count = Number.isFinite(options.segments) ? Math.min(40, Math.max(3, Math.round(options.segments!))) : 14;
  const progress = (value - min) / (max - min) * count;
  const displayValue = valueFormatter?.(value)
    ?? (min === 0 && max === 100 ? `${value}%` : value.toLocaleString());
  const document = host.ownerDocument;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 280 142");
  svg.setAttribute("aria-hidden", "true");
  const step = Math.PI / count;
  const gap = Math.min(0.055, step / 4);

  for (let i = 0; i < count; i++) {
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", wedge(i * step + gap / 2, (i + 1) * step - gap / 2));
    path.setAttribute("class", "haki-gauge__segment");
    path.setAttribute("stroke-width", String(Math.min(3, innerRadius * gap * 0.55)));
    const fill = Math.max(0, Math.min(1, progress - i));
    if (fill > 0) {
      const edge = Math.max(0, Math.min(1, i + 2 - progress, count - progress));
      path.setAttribute("opacity", String(fill * (1 - 0.4 * edge)));
      path.setAttribute("data-filled", "");
    }
    svg.append(path);
  }

  const readout = document.createElement("div");
  readout.className = "haki-gauge__readout";
  readout.setAttribute("aria-hidden", "true");
  const number = document.createElement("span");
  number.className = "haki-gauge__value";
  number.textContent = displayValue;
  readout.append(number);
  if (label) {
    const caption = document.createElement("span");
    caption.className = "haki-gauge__label";
    caption.textContent = label;
    readout.append(caption);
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
  host.replaceChildren(svg, readout);
}
