<script lang="ts">
  import { radialChartAction, type RadialChartOptions } from "../lib/radial-chart";

  export let data: RadialChartOptions["data"];
  export let height: RadialChartOptions["height"] = undefined;
  export let showPercentages: RadialChartOptions["showPercentages"] = undefined;
  export let valueFormatter: RadialChartOptions["valueFormatter"] = undefined;
  export let className = "";
</script>

<div
  class={`haki-radial-chart ${className}`.trim()}
  use:radialChartAction={{ variant: "pie", data, height, showPercentages, valueFormatter, "aria-label": $$restProps["aria-label"] }}
></div>
