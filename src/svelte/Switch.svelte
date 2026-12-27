<script lang="ts">
  export let checked = false;
  export let size: "sm" | "md" | "lg" = "md";
  export let variant: "default" | "appearance" = "default";
  export let disabled = false;
  export let className = "";
</script>

<label class={`haki-switch haki-switch--${size} ${variant === "appearance" ? "haki-switch--appearance" : ""} ${className}`.trim()}>
  <input type="checkbox" role="switch" bind:checked {disabled} {...$$restProps} />
  <span class="haki-switch__track">
    <span class="haki-switch__thumb">
      {#if variant === "appearance"}
        <svg class="haki-switch__icon haki-switch__sun" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        <svg class="haki-switch__icon haki-switch__moon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      {/if}
    </span>
  </span>
  <slot />
</label>
