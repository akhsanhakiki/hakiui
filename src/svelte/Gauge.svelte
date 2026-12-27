<script lang="ts">
  import { renderGauge, type GaugeOptions } from "../lib/gauge";

  export let value: number;
  export let min: number | undefined = undefined;
  export let max: number | undefined = undefined;
  export let segments: number | undefined = undefined;
  export let label: string | undefined = undefined;
  export let color: string | undefined = undefined;
  export let valueFormatter: GaugeOptions["valueFormatter"] = undefined;
  export let className = "";

  function gauge(node: HTMLElement, options: GaugeOptions) {
    renderGauge(node, options);
    return { update: (next: GaugeOptions) => renderGauge(node, next) };
  }
</script>

<div
  {...$$restProps}
  class={`haki-gauge ${className}`.trim()}
  use:gauge={{ value, min, max, segments, label, color, valueFormatter, "aria-label": $$restProps["aria-label"] }}
></div>
