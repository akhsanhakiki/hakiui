import { useEffect, useRef, useState } from "react";

// Palettes live in ./tokens so the React-free CSS build can read them too.
export { LIGHT_CHART_COLORS, DARK_CHART_COLORS } from "./tokens";
import { LIGHT_CHART_COLORS } from "./tokens";

/**
 * Series color for slot `index`: reads `--chart-N` (set per mode by
 * HakiProvider) and falls back to the light palette.
 */
export const chartColor = (index: number): string => {
  const slot = index % LIGHT_CHART_COLORS.length;
  return `var(--chart-${slot + 1}, ${LIGHT_CHART_COLORS[slot]})`;
};

export type ChartSeries = {
  /** Key into each data row holding this series' numeric value. */
  key: string;
  /** Legend / tooltip label. Defaults to the key. */
  label?: string;
  /** Override the palette slot color. */
  color?: string;
};

export const seriesColor = (series: ChartSeries, index: number): string =>
  series.color ?? chartColor(index);

export { formatChartValue, niceScale, type NiceScale } from "./chart-scale";

/** Observe the rendered width of a container so charts stay responsive. */
export const useContainerWidth = <T extends HTMLElement>(): [
  React.RefObject<T | null>,
  number,
] => {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => setWidth(el.getBoundingClientRect().width);
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
};
