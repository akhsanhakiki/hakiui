import { useEffect, useRef } from "react";
import { mountComboChart, type ComboChartOptions } from "../../lib/combo-chart";

export type { ComboChartDatum, ComboChartRange, ComboChartSeries } from "../../lib/combo-chart";

export interface ComboChartProps extends ComboChartOptions {
  className?: string;
}

/** Rounded bars and a line with independent value axes. */
export function ComboChart({ className = "", ...options }: ComboChartProps) {
  const host = useRef<HTMLDivElement>(null);
  const chart = useRef<ReturnType<typeof mountComboChart> | null>(null);

  useEffect(() => {
    const view = mountComboChart(host.current!);
    chart.current = view;
    return () => {
      view.destroy();
      chart.current = null;
    };
  }, []);

  useEffect(() => {
    chart.current?.update(options);
  });

  return <div ref={host} className={`haki-combo-chart ${className}`.trim()} />;
}
