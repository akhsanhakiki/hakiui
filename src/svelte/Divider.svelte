<script lang="ts">
  export let orientation: "horizontal" | "vertical" = "horizontal";
  export let className = "";
</script>

<div
  role="separator"
  aria-orientation={orientation}
  class={`haki-divider ${orientation === "vertical" ? "haki-divider--vertical" : ""} ${className}`.trim()}
  {...$$restProps}
>
  <slot />
</div>
