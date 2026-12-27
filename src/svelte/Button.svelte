<script lang="ts">
  /** `primary` is the solid brand color; `gradient` blends the brand colors. */
  export let variant: "primary" | "gradient" | "secondary" | "outline" | "ghost" = "primary";
  export let size: "sm" | "md" | "lg" = "md";
  export let className = "";
  export let type: "button" | "submit" | "reset" = "button";
  export let radius: "none" | "sm" | "md" | "lg" | "full" | undefined = undefined;
  $: radiusStyle = radius === undefined ? undefined : `border-radius:${radius === "none" ? "0" : radius === "full" ? "9999px" : radius === "sm" ? "calc(var(--ui-radius) * .5)" : radius === "lg" ? "calc(var(--ui-radius) * 1.5)" : "var(--ui-radius)"}`;
  /** Renders a link with the same look. With `disabled` it keeps the look and drops the address. */
  export let href: string | undefined = undefined;
  export let disabled: boolean | undefined = undefined;
  export let target: string | undefined = undefined;
  export let rel: string | undefined = undefined;
  export let status: "idle" | "loading" | "success" = "idle";
  /** Gradient variant: start color. Defaults to the theme primary color. */
  export let gradientFrom: string | undefined = undefined;
  /** Gradient variant: end color. Defaults to the theme gradient color. */
  export let gradientTo: string | undefined = undefined;
  /** Gradient variant: angle in degrees (135) or any CSS direction ("to right"). Defaults to 180. */
  export let gradientDirection: number | string | undefined = undefined;
  $: gradientVars = variant !== "gradient" ? "" : [
    gradientFrom ? `--haki-btn-gradient-from:${gradientFrom}` : "",
    gradientTo ? `--haki-btn-gradient-to:${gradientTo}` : "",
    gradientDirection !== undefined && gradientDirection !== "" ? `--haki-btn-gradient-angle:${typeof gradientDirection === "number" ? `${gradientDirection}deg` : gradientDirection}` : "",
  ].filter(Boolean).join(";");
  $: buttonStyle = [radiusStyle, gradientVars].filter(Boolean).join(";") || undefined;
</script>

<svelte:element
  this={href === undefined ? "button" : "a"}
  type={href === undefined ? type : undefined}
  disabled={href === undefined ? disabled : undefined}
  href={disabled ? undefined : href}
  target={href === undefined ? undefined : target}
  rel={href === undefined ? undefined : rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
  role={href !== undefined && disabled ? "link" : undefined}
  aria-disabled={href !== undefined && disabled ? "true" : undefined}
  style={buttonStyle}
  class={`haki-btn ${variant === "primary" ? "" : `haki-btn--${variant}`} ${size === "md" ? "" : `haki-btn--${size}`} ${className}`.trim().replace(/\s+/g, " ")}
  aria-busy={status === "loading" || undefined}
  {...$$restProps}
>
  {#if $$props.status !== undefined}
    <span class="haki-collapse-x haki-btn__status" data-state={status === "idle" ? "closed" : "open"} aria-hidden="true">
      <span class="haki-swap">
        <svg data-active={status === "loading"} class="haki-btn__spin" width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.3" stroke-width="3" /><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg>
        <svg data-active={status === "success"} class="haki-draw" data-state={status === "success" ? "on" : "off"} width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </span>
    </span>
  {/if}
  <slot />
</svelte:element>
