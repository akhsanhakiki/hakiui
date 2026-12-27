import { useEffect, useRef } from "react";
import { renderRadialChart, type DonutChartOptions } from "../../lib/radial-chart";

export type { RadialChartDatum } from "../../lib/radial-chart";

export interface DonutChartProps extends DonutChartOptions {
  className?: string;
}

export function DonutChart({ data, height = 220, showPercentages = false, totalLabel = "Total", valueFormatter, className = "", "aria-label": ariaLabel }: DonutChartProps) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    renderRadialChart(host.current!, { variant: "donut", data, height, showPercentages, totalLabel, valueFormatter, "aria-label": ariaLabel });
  }, [data, height, showPercentages, totalLabel, valueFormatter, ariaLabel]);

  return <div ref={host} className={`haki-radial-chart ${className}`.trim()} />;
}
