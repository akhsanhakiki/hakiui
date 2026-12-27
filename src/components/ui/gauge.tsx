import { useEffect, useRef } from "react";
import { renderGauge, type GaugeOptions } from "../../lib/gauge";

export interface GaugeProps extends GaugeOptions {
  className?: string;
}

/** A segmented semicircular meter with a value and caption. */
export function Gauge({ className = "", ...options }: GaugeProps) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    renderGauge(host.current!, options);
  });
  return <div ref={host} className={`haki-gauge ${className}`.trim()} />;
}
