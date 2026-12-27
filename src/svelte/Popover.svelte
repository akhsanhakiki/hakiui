<script lang="ts">
  export let className = "";
</script>

<div class={`haki-popover ${className}`.trim()} data-haki-popover {...$$restProps}>
  <slot />
</div>
