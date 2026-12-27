<script lang="ts">
  export let label = "";
  export let className = "";
  export let selectionMode: "single" | "multiple" = "multiple";
</script>

<div class={`haki-tag-group ${className}`.trim()} data-haki-tag-group data-selection={selectionMode} role={selectionMode === "single" ? "radiogroup" : "group"} aria-label={label || undefined} {...$$restProps}>
  {#if label}<span class="haki-label">{label}</span>{/if}
  <div class="haki-tag-group__list"><slot /></div>
</div>
