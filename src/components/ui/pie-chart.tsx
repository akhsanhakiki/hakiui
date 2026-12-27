import { useEffect, useRef } from "react";
import { renderRadialChart, type RadialChartOptions } from "../../lib/radial-chart";

export type { RadialChartDatum } from "../../lib/radial-chart";

export interface PieChartProps extends RadialChartOptions {
  className?: string;
}

export function PieChart({ data, height = 220, showPercentages = false, valueFormatter, className = "", "aria-label": ariaLabel }: PieChartProps) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    renderRadialChart(host.current!, { variant: "pie", data, height, showPercentages, valueFormatter, "aria-label": ariaLabel });
  }, [data, height, showPercentages, valueFormatter, ariaLabel]);

  return <div ref={host} className={`haki-radial-chart ${className}`.trim()} />;
}
