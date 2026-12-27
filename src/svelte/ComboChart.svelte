<script lang="ts">
  import { mountComboChart, type ComboChartOptions } from "../lib/combo-chart";

  export let title: ComboChartOptions["title"] = undefined;
  export let data: ComboChartOptions["data"] = undefined;
  export let xKey: ComboChartOptions["xKey"] = undefined;
  export let bar: ComboChartOptions["bar"];
  export let line: ComboChartOptions["line"];
  export let delta: ComboChartOptions["delta"] = undefined;
  export let range: ComboChartOptions["range"] = undefined;
  export let ranges: ComboChartOptions["ranges"] = undefined;
  export let defaultRange: ComboChartOptions["defaultRange"] = undefined;
  export let onRangeChange: ComboChartOptions["onRangeChange"] = undefined;
  export let height: ComboChartOptions["height"] = undefined;
  export let tiles: ComboChartOptions["tiles"] = undefined;
  export let className = "";

  function chart(node: HTMLElement, options: ComboChartOptions) {
    const view = mountComboChart(node);
    view.update(options);
    return view;
  }
</script>

<div
  class={`haki-combo-chart ${className}`.trim()}
  use:chart={{ title, data, xKey, bar, line, delta, range, ranges, defaultRange, onRangeChange, height, tiles, "aria-label": $$restProps["aria-label"] }}
></div>
