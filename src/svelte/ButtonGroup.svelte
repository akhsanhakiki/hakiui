<script lang="ts">
  export let className = "";
</script>

<div role="group" class={`haki-button-group ${className}`.trim()} {...$$restProps}>
  <slot />
</div>
