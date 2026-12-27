<script lang="ts">
  import Base from "./_Base.svelte";
  import { renderLayeredBarChart, type LayeredBarChartOptions } from "../lib/layered-bar-chart";

  export let className = "";
  export let as = "div";
  export let variant: "default" | "layered" = "default";
  export let data: LayeredBarChartOptions["data"] = [];
  export let series: LayeredBarChartOptions["series"] = [];
  export let xKey = "";
  export let height: number | undefined = undefined;
  export let valueFormatter: LayeredBarChartOptions["valueFormatter"] = undefined;
  export let defaultActiveIndex: number | undefined = undefined;
  export let tooltipLabelKey: string | undefined = undefined;

  function chart(node: HTMLElement, options: LayeredBarChartOptions) {
    renderLayeredBarChart(node, options);
    return { update: (next: LayeredBarChartOptions) => renderLayeredBarChart(node, next) };
  }
</script>

{#if variant === "layered"}
  <div
    {...$$restProps}
    class={`haki-layered-bar-chart ${className}`.trim()}
    use:chart={{ data, series, xKey, height, valueFormatter, defaultActiveIndex, tooltipLabelKey, "aria-label": $$restProps["aria-label"] }}
  ></div>
{:else}
  <Base component="bar-chart" {as} {className} {...$$restProps}><slot /></Base>
{/if}
