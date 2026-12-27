<script lang="ts">
  import { radialChartAction, type DonutChartOptions } from "../lib/radial-chart";

  export let data: DonutChartOptions["data"];
  export let height: DonutChartOptions["height"] = undefined;
  export let showPercentages: DonutChartOptions["showPercentages"] = undefined;
  export let totalLabel: DonutChartOptions["totalLabel"] = undefined;
  export let valueFormatter: DonutChartOptions["valueFormatter"] = undefined;
  export let className = "";
</script>

<div
  class={`haki-radial-chart ${className}`.trim()}
  use:radialChartAction={{ variant: "donut", data, height, showPercentages, totalLabel, valueFormatter, "aria-label": $$restProps["aria-label"] }}
></div>
