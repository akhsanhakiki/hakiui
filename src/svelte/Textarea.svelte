<script lang="ts">
  export let label = "";
  export let value = "";
  export let placeholder = "";
  export let disabled = false;
  export let rows = 4;
  export let className = "";
</script>

<label class={`haki-field ${className}`.trim()}>
  {#if label}<span class="haki-label">{label}</span>{/if}
  <span class="haki-input-shell haki-textarea">
    <textarea class="haki-input__value" {rows} {placeholder} {disabled} bind:value {...$$restProps}></textarea>
  </span>
</label>
