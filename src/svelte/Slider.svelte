<script lang="ts">
  export let value = 0;
  export let min = 0;
  export let max = 100;
  export let step = 1;
  export let label = "";
  export let showValue = true;
  export let className = "";
  $: pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
</script>

<div class={`haki-slider ${className}`.trim()}>
  {#if label}
    <div class="haki-slider__head"><span>{label}</span>{#if showValue}<span class="haki-slider__value">{value}</span>{/if}</div>
  {/if}
  <input class="haki-slider__input" type="range" bind:value {min} {max} {step} aria-label={label || undefined} style={`--haki-slider-pct:${pct}%`} {...$$restProps} />
</div>
