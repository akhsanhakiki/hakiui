<script lang="ts">
  export let label = "";
  export let labelPlacement: "top" | "left" | "inside" = "top";
  export let value = "";
  export let placeholder = "Search";
  export let disabled = false;
  export let className = "";
</script>

<label class={`haki-field haki-search-field ${labelPlacement === "left" ? "haki-field--left" : ""} ${className}`.trim()} data-haki-search>
  {#if label && labelPlacement !== "inside"}<span class="haki-label">{label}</span>{/if}
  <span class="haki-input-shell">
    <span class="haki-input__adornment" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
    </span>
    {#if label && labelPlacement === "inside"}<span class="haki-label haki-label--inside">{label}</span>{/if}
    <input class="haki-input__value" type="search" {placeholder} {disabled} bind:value {...$$restProps} />
    <button type="button" class="haki-input__toggle" data-haki-search-clear aria-label="Clear search" hidden>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
    </button>
  </span>
</label>
