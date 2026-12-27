import { hexToRgb } from "./hex-to-rgb";

/**
 * Raw design tokens — the single source of truth for both delivery paths.
 *
 * This module must stay free of React (and any other runtime import) so the
 * CSS build script can import the compiled output directly from Node to
 * generate `dist/theme.css`. `theme-provider.tsx` and `lib/chart.ts` re-export
 * from here, so the React path and the plain-CSS path can never drift.
 */

export type ThemeMode = "light" | "dark";
/** "high" is opt-in: text on the primary fill reaches 4.5:1 and control outlines 3:1. */
export type ContrastMode = "standard" | "high";

export type NeutralTokens = {
  bg: string;
  bgSoft: string;
  surface: string;
  border: string;
  input: string;
  text: string;
  textMuted: string;
  hover: string;
};

/** Neutral surfaces shared by every renderer. */
export const lightNeutrals: NeutralTokens = {
  bg: "#FFFFFF", bgSoft: "#F7F7F7", surface: "#FFFFFF",
  border: "#EBEBEB", input: "#F7F7F7", text: "#0A0A0A",
  textMuted: "#656565", hover: "#EBEBEB",
};

export const darkNeutrals: NeutralTokens = {
  bg: "#121212", bgSoft: "#171717", surface: "#262626",
  border: "#404040", input: "#262626", text: "#FAFAFA",
  textMuted: "#A3A3A3", hover: "#333333",
};

/**
 * Status colours — success / warning / danger — as theme tokens, so alerts,
 * badges, progress bars and toasts can be retuned per brand (and per mode)
 * instead of carrying their own hex. Components read them with a fallback
 * to these defaults, so a provider that predates them still renders.
 */
export const defaultStatusColors = {
  successColor: "#3F6212",
  warningColor: "#854D0E",
  dangerColor: "#DC2626",
};

/** Dark-mode defaults: lighter so text/borders keep AA contrast on near-black. */
export const darkStatusColors = {
  successColor: "#A3E635",
  warningColor: "#FACC15",
  dangerColor: "#F87171",
};

/**
 * Resolve a status colour for a mode. Untouched defaults swap to the dark
 * variants in dark mode; anything the project customised is used as-is.
 */
export function statusColor(
  key: keyof typeof defaultStatusColors,
  value: string | undefined,
  mode: ThemeMode,
): string {
  if (value === undefined || value === defaultStatusColors[key]) {
    return mode === "dark" ? darkStatusColors[key] : defaultStatusColors[key];
  }
  return value;
}

const channel = (c: number) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

/** WCAG relative luminance of a #RRGGBB colour. */
export function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.replace(/(.)/g, "$1$1") : h;
  const n = parseInt(full.slice(0, 6), 16);
  return (
    0.2126 * channel((n >> 16) & 255) +
    0.7152 * channel((n >> 8) & 255) +
    0.0722 * channel(n & 255)
  );
}

/**
 * Text colour (near-black or white) with the higher contrast on `hex`.
 * Used for `--ui-on-primary` when a project picks its own brand colour.
 */
export function readableOn(hex: string): "#121614" | "#ffffff" {
  const l = luminance(hex);
  const withWhite = 1.05 / (l + 0.05);
  const withDark = (l + 0.05) / (luminance("#121614") + 0.05);
  return withWhite >= withDark ? "#ffffff" : "#121614";
}

/**
 * Label colour for buttons and chips filled with a brand colour. White
 * whenever it reaches 3:1 on the primary (the WCAG large-text and UI
 * threshold that button labels sit at), so saturated and dark brands keep
 * white labels; light brands (pale yellow, mint, light accents in dark mode)
 * get dark text. Judged on the primary itself, not the lighter gradient end.
 */
export function onPrimary(hex: string): "#121614" | "#ffffff" {
  return 1.05 / (luminance(hex) + 0.05) >= 3 ? "#ffffff" : readableOn(hex);
}



/**
 * `--ui-on-primary` in high contrast: always 4.5:1 or better on `hex`. White,
 * else the readable near-black, else black for the few mid tones between them.
 * presets.css computes the same choice for the attribute and media query.
 */
export function highContrastInk(hex: string): "#ffffff" | "#121614" | "#000000" {
  const l = luminance(hex);
  if (1.05 / (l + 0.05) >= 4.5) return "#ffffff";
  return (l + 0.05) / (luminance("#121614") + 0.05) >= 4.5 ? "#121614" : "#000000";
}

/**
 * Motion tokens. Durations are base values in ms; at runtime they are scaled
 * by `--haki-motion-speed` (1 = normal, 0 = no animation). Easings and the
 * travel distance of enter/exit presets are plain values.
 *
 * - "full":    animate normally (still honours the OS reduced-motion setting)
 * - "reduced": opacity-only transitions, no travel or scale
 * - "none":    no transitions or animations at all
 */
export type MotionMode = "full" | "reduced" | "none";

export const motionDurations = {
  instant: 80,
  fast: 150,
  base: 220,
  slow: 360,
  /** Exits run faster than enters so dismissed UI gets out of the way. */
  exit: 120,
  /** Delay between siblings in a staggered list (`--i` index). */
  stagger: 40,
} as const;

export const motionEasings = {
  standard: "cubic-bezier(0.2, 0, 0, 1)",
  emphasized: "cubic-bezier(0.22, 1, 0.36, 1)",
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  /** Decelerate: things arriving on screen. */
  out: "cubic-bezier(0.16, 1, 0.3, 1)",
  /** Accelerate: things leaving the screen. */
  in: "cubic-bezier(0.7, 0, 0.84, 0)",
  /** Overshoot-and-settle, approximated with linear() stops. */
  bounce:
    "linear(0, 0.22 7%, 0.6 15%, 0.92 24%, 1.08 32%, 1.12 38%, 1.08 46%, 1.01 57%, 0.98 68%, 1 100%)",
} as const;

/** Shape of enter/exit recipes: how much a surface scales and blurs in from. */
export const motionShape = {
  scale: "0.96",
  blur: "4px",
} as const;

export const motionDistance = "8px";

/** Default brand/shape tokens. Shape of `Theme` in `theme-provider`. */
export const defaultThemeTokens = {
  primaryColor: "#F05423",
  gradientColor: "#FF8C42",
  useGradient: true,
  fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
  borderRadius: 10,
  mode: "light" as ThemeMode,
  motion: "full" as MotionMode,
  motionSpeed: 1,
  ...defaultStatusColors,
};

// Each slot stores its default hex, hue shift, and lightness shift.
const chartPalette = [
  [defaultThemeTokens.primaryColor, 0, 0],
  ["#EFBA15", 31, -3],
  ["#D60F21", -20, -9],
  ["#F59C6B", 7, 15],
  ["#F57066", -10, 14],
  ["#EF8E15", 19, -3],
  ["#A2160B", -10, -20],
  ["#F5DC6B", 35, 15],
] as const;

/** Default-theme chart colors as hex values. Chart components read the live CSS tokens. */
export const LIGHT_CHART_COLORS: readonly string[] = chartPalette.map(([hex]) => hex);
export const DARK_CHART_COLORS = LIGHT_CHART_COLORS;

export type ShadowPlacement = "outer" | "inner";
export type ShadowSize = "sm" | "md" | "lg";
export type ShadowDirection =
  | "center"
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type ShadowConfig = {
  /** Cast direction for directional shadows. Defaults to "bottom". */
  direction?: ShadowDirection;
  /** Base shadow colour (hex, rgb, hsl, etc.). Defaults to "#000000". */
  color?: string;
  /** Opacity/intensity multiplier (0 = off, 1 = light default, 2 = dark default). */
  strength?: number;
  /** Offset distance multiplier. Defaults to 1. */
  distanceScale?: number;
  /** Blur radius multiplier. Defaults to 1. */
  blurScale?: number;
  /** Additional spread radius in px. Defaults to 0. */
  spread?: number;
};

export const SHADOW_DIRECTION_VECTORS: Record<ShadowDirection, readonly [number, number]> = {
  center: [0, 0],
  top: [0, -1],
  bottom: [0, 1],
  left: [-1, 0],
  right: [1, 0],
  "top-left": [-1, -1],
  "top-right": [1, -1],
  "bottom-left": [-1, 1],
  "bottom-right": [1, 1],
};

/** Resolve shadow rule CSS variables for outer/inner sm/md/lg, direction, and tuning config. */
export function resolveShadowVariables(
  mode: ThemeMode,
  config?: ShadowConfig,
): Record<string, string> {
  const dark = mode === "dark";
  const [dx, dy] = SHADOW_DIRECTION_VECTORS[config?.direction ?? "bottom"];
  const color = config?.color ?? "#000000";
  const strength = config?.strength ?? (dark ? 2 : 1);
  const distanceScale = config?.distanceScale ?? 1;
  const blurScale = config?.blurScale ?? 1;
  const spread = config?.spread ?? 0;

  const mix = (pct: number) =>
    `color-mix(in srgb, var(--haki-shadow-color) calc(${pct}% * var(--haki-shadow-strength)), transparent)`;
  const ox = (px: number) =>
    `calc(var(--haki-shadow-dir-x) * ${px}px * var(--haki-shadow-distance-scale))`;
  const oy = (px: number) =>
    `calc(var(--haki-shadow-dir-y) * ${px}px * var(--haki-shadow-distance-scale))`;
  const blur = (px: number) => `calc(${px}px * var(--haki-shadow-blur-scale))`;
  const sp = (base: number) =>
    base === 0 ? "var(--haki-shadow-spread)" : `calc(${base}px + var(--haki-shadow-spread))`;

  return {
    "--haki-shadow-color": color,
    "--haki-shadow-strength": String(strength),
    "--haki-shadow-dir-x": String(dx),
    "--haki-shadow-dir-y": String(dy),
    "--haki-shadow-distance-scale": String(distanceScale),
    "--haki-shadow-blur-scale": String(blurScale),
    "--haki-shadow-spread": `${spread}px`,
    "--haki-shadow-outer-sm": `${ox(2)} ${oy(2)} ${blur(4)} ${sp(0)} ${mix(6)}`,
    "--haki-shadow-outer-md": `${ox(4)} ${oy(4)} ${blur(12)} ${sp(-2)} ${mix(10)}`,
    "--haki-shadow-outer-lg": `${ox(10)} ${oy(10)} ${blur(28)} ${sp(-4)} ${mix(14)}`,
    "--haki-shadow-inner-sm": `inset ${ox(1)} ${oy(1)} ${blur(3)} ${sp(0)} ${mix(7)}`,
    "--haki-shadow-inner-md": `inset ${ox(3)} ${oy(3)} ${blur(8)} ${sp(0)} ${mix(11)}`,
    "--haki-shadow-inner-lg": `inset ${ox(6)} ${oy(6)} ${blur(18)} ${sp(0)} ${mix(16)}`,
  };
}

/** Additional semantic roles. Re-declare these on a theme scope so variable
 * references resolve against that scope rather than a distant root. */
export function appearanceVariables(mode: ThemeMode, shadow?: ShadowConfig): Record<string, string> {
  const dark = mode === "dark";
  return {
    "--haki-placeholder": dark ? "#A3A3A3" : "#737373",
    "--haki-icon": dark ? "#A3A3A3" : "#A3A3A3",
    "--haki-border-hover": dark ? "#737373" : "#D4D4D4",
    "--haki-border-active": dark ? "#A3A3A3" : "#A3A3A3",
    "--haki-disabled-bg": "color-mix(in srgb, var(--input) 40%, var(--bg))",
    "--haki-disabled-text": dark ? "#737373" : "#A3A3A3",
    // The unfilled track of a switch, slider or progress bar. Dark neutrals put
    // --input on the card colour, so dark lifts it towards the text colour. Only
    // the strength differs by mode: theme.css re-declares the var() values of
    // the light set on elements with inline --ui-* styles, in either mode.
    "--haki-track-lift": dark ? "16%" : "0%",
    "--haki-track": "color-mix(in srgb, var(--text) var(--haki-track-lift), var(--input))",
    "--haki-error-bg": "color-mix(in srgb, var(--ui-danger) 12%, var(--bg))",
    "--haki-accent-soft-strength": dark ? "22%" : "12%",
    "--haki-accent-soft": "color-mix(in srgb, var(--ui-primary) var(--haki-accent-soft-strength), var(--bg))",
    "--haki-accent-base": dark ? "white" : "black",
    "--haki-accent-strength": dark ? "45%" : "56%",
    "--haki-accent-ink": "color-mix(in srgb, var(--ui-primary) var(--haki-accent-strength), var(--haki-accent-base))",
    "--haki-radius-sm": "calc(var(--ui-radius) * .8)",
    "--haki-radius-control": "var(--ui-radius)",
    "--haki-radius-card": "calc(var(--ui-radius) * 1.6)",
    "--haki-radius-panel": "calc(var(--ui-radius) * 2.4)",
    "--haki-shadow-xs": `0 1px 2px rgb(0 0 0 / ${dark ? ".18" : ".05"})`,
    "--haki-shadow-card": `0 1px 1px rgb(0 0 0 / ${dark ? ".14" : ".05"})`,
    "--haki-shadow-menu": `0 1px 1px rgb(0 0 0 / ${dark ? ".14" : ".04"}), 0 4px 4px rgb(0 0 0 / ${dark ? ".10" : ".02"})`,
    "--haki-shadow-sidebar": `0 1px 0 rgb(0 0 0 / .02), 0 1px 12px rgb(0 0 0 / ${dark ? ".16" : ".06"}), 0 0 1px rgb(0 0 0 / .32)`,
    "--haki-selected-shadow": "inset 0 2px 0 rgb(255 255 255 / .25), inset 0 0 0 1px var(--ui-primary)",
    ...resolveShadowVariables(mode, shadow),
  };
}

export type ThemeTokenValues = {
  primaryColor: string; gradientColor: string; useGradient: boolean;
  fontFamily: string; borderRadius: number; mode?: ThemeMode;
  motion?: MotionMode; motionSpeed?: number;
  contrast?: ContrastMode;
  successColor?: string; warningColor?: string; dangerColor?: string;
  shadow?: ShadowConfig;
};

/** Shared by React, the website, Svelte and the generated plain CSS. */
export function resolveThemeVariables(theme: ThemeTokenValues, neutrals?: NeutralTokens): Record<string, string> {
  const mode = theme.mode ?? "light";
  const n = neutrals ?? (mode === "dark" ? darkNeutrals : lightNeutrals);
  // High contrast fills flat: one ink cannot be sure of 4.5:1 across a gradient.
  const high = theme.contrast === "high";
  const gradientTo = high ? theme.primaryColor : theme.gradientColor;
  const gradient = `linear-gradient(180deg, ${theme.primaryColor}, ${gradientTo})`;
  return {
    "--ui-primary": theme.primaryColor,
    "--ui-primary-rgb": hexToRgb(theme.primaryColor),
    "--ui-gradient": gradient,
    "--ui-gradient-to": gradientTo,
    "--ui-primary-bg": theme.useGradient && !high ? "var(--ui-gradient)" : "var(--ui-primary)",
    "--ui-on-primary": (high ? highContrastInk : onPrimary)(theme.primaryColor),
    "--ui-font": theme.fontFamily, "--ui-radius": `${theme.borderRadius}px`,
    "--ui-success": statusColor("successColor", theme.successColor, mode),
    "--ui-warning": statusColor("warningColor", theme.warningColor, mode),
    "--ui-danger": statusColor("dangerColor", theme.dangerColor, mode),
    "--bg": n.bg, "--bg-soft": n.bgSoft, "--surface": n.surface,
    "--border": n.border, "--input": n.input, "--text": n.text,
    "--text-muted": n.textMuted, "--hover": n.hover,
    "--haki-motion-speed": String(theme.motion === "none" ? 0 : (theme.motionSpeed ?? 1)),
    ...Object.fromEntries(chartPalette.map(([, hue, lightness], i) => [
      `--chart-${i + 1}`,
      i === 0 ? "var(--ui-primary)" : `hsl(from var(--ui-primary) calc(h + (${hue})) s calc(l + (${lightness})))`,
    ])),
    ...appearanceVariables(mode, theme.shadow),
  };
}
