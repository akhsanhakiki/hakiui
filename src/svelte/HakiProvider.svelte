<script lang="ts">
  import { appearanceVariables, defaultThemeTokens, highContrastInk, onPrimary } from "../lib/tokens";
  import { hexToRgb } from "../lib/hex-to-rgb";
  import { pauseTransitions, resolvePresetTheme, uiStyleKnobs, uiStyleVariables, type StyleOptions } from "../lib/themes";
  /** Scoped token overrides; import @hakistudio/hakiui/hakiui.css once globally. */
  export let primary = "";
  export let radius: string | number = "";
  export let mode: "light" | "dark" = "light";
  /** "full" | "reduced" | "none" — see data-haki-motion in the docs. */
  export let motion: "full" | "reduced" | "none" = "full";
  /** Animation speed multiplier (1 = normal, 2 = twice as slow). */
  export let motionSpeed = 1;
  /** Palette id, for example "nord". Sets colours and mode. See `palettes`. */
  export let palette = "";
  /** Accent id, for example "blue". Ignored when `palette` is set. See `accents`. */
  export let accent = "";
  /** UI style id: "default", "glass", "liquid", "clay", "brutal", "noir", … See `uiStyles`. */
  export let style = "";
  /** "high" raises text on the primary fill to 4.5:1 and outlines the controls. */
  export let contrast: "standard" | "high" = "standard";
  /** Knobs for the active style, for example `{ glass: { blur: 12 } }`. */
  export let styleOptions: StyleOptions | undefined = undefined;
  export let className = "";

  // Same resolver as the React HakiProvider. Without palette, accent or
  // style, only the scoped overrides below are written, as before.
  $: preset = resolvePresetTheme({
    ...defaultThemeTokens,
    ...(primary ? { primaryColor: primary, gradientColor: primary, useGradient: false } : {}),
    mode,
    palette: palette || undefined,
    accent: accent || undefined,
    style: style || undefined,
    contrast,
    styleOptions,
  });
  $: themed = Boolean(preset.palette || preset.accent);
  // Repaint a theme change once instead of animating every control. Reactive
  // statements run before the DOM update, so transitions are off in time.
  let root: HTMLDivElement | undefined;
  let lastKey = "";
  $: themeKey = `${preset.palette?.id}|${preset.accent?.id}|${preset.style?.id}|${preset.mode}|${contrast}`;
  $: {
    if (root && lastKey && themeKey !== lastKey) pauseTransitions(root);
    lastKey = themeKey;
  }
  $: presetVars = themed
    ? preset.variables
    : preset.style
      ? { ...uiStyleVariables(preset.style, preset.mode), ...uiStyleKnobs(preset.style, styleOptions, preset.mode) }
      : {};
  $: appearance = Object.entries(appearanceVariables(preset.mode)).map(([k, v]) => `${k}:${v}`).join(";");
  $: overrides = `--haki-motion-speed:${motion === "none" ? 0 : motionSpeed};${!themed && primary ? `--ui-primary:${primary};--ui-primary-rgb:${hexToRgb(primary)};--ui-on-primary:${(contrast === "high" ? highContrastInk : onPrimary)(primary)};--ui-primary-bg:${primary};` : ""}${radius !== "" ? `--ui-radius:${typeof radius === "number" ? `${radius}px` : radius};` : ""}`;
  $: cssText = `${appearance};${Object.entries(presetVars).map(([k, v]) => `${k}:${v}`).join(";")};${overrides}`;
</script>

<div bind:this={root} class={`haki-provider ${className}`.trim()} class:dark={preset.mode === "dark"} data-haki-motion={motion} style={cssText} {...preset.attributes} {...$$restProps}><slot /></div>
