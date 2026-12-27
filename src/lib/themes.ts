/**
 * Theme presets: colour (palette or accent) × style (material) × mode.
 *
 * `resolvePresetTheme` is the one place that turns a theme with a `palette`,
 * an `accent` and a `style` into CSS variables. HakiProvider, the Svelte
 * provider, the website and scripts/generate-theme-css.mjs all call it, so
 * every path agrees.
 *
 * React-free. Exported as `@hakistudio/hakiui/themes`.
 */
import {
  resolveThemeVariables,
  type ContrastMode,
  type ThemeMode,
  type ThemeTokenValues,
} from "./tokens";
import {
  getPalette,
  paletteExtraVariables,
  paletteNeutrals,
  paletteThemeFields,
  type PaletteVariant,
} from "./palettes";
import { accentThemeFields, getAccent, type AccentPreset } from "./accents";
import {
  getUiStyle,
  uiStyleKnobs,
  uiStyleVariables,
  type StyleOptions,
  type UiStyle,
  type UiStyleId,
} from "./styles";

export type { ContrastMode };
export * from "./accents";
export * from "./palettes";
export * from "./styles";

export type PresetThemeValues = ThemeTokenValues & {
  /** Palette id, for example "catppuccin-mocha". Sets colours and mode. Wins over `accent`. */
  palette?: string;
  /** Accent id, for example "blue". Sets the primary on HakiUI neutrals. Wins over `primaryColor`. */
  accent?: string;
  /** UI style id, for example "glass". Sets shape and material. */
  style?: UiStyleId | string;
  /** Knobs for the active style, for example `{ glass: { blur: 12 } }`. */
  styleOptions?: StyleOptions;
};

export type ResolvedPresetTheme = {
  mode: ThemeMode;
  palette?: PaletteVariant;
  accent?: AccentPreset;
  style?: UiStyle;
  /** CSS custom properties to put on the theme root. */
  variables: Record<string, string>;
  /** Attributes to put on the theme root (`data-haki-palette`, `-accent`, `-style`, `-contrast`). */
  attributes: Record<string, string>;
};

export function resolvePresetTheme(theme: PresetThemeValues): ResolvedPresetTheme {
  const palette = getPalette(theme.palette);
  const accent = palette ? undefined : getAccent(theme.accent);
  const style = getUiStyle(theme.style);
  let effective: ThemeTokenValues = theme;
  if (palette) effective = { ...theme, ...paletteThemeFields(palette), useGradient: false };
  else if (accent) effective = { ...theme, ...accentThemeFields(accent, theme.mode ?? "light") };
  const mode: ThemeMode = effective.mode ?? "light";
  const variables = {
    ...resolveThemeVariables(effective, palette ? paletteNeutrals(palette) : undefined),
    ...(palette ? paletteExtraVariables(palette) : {}),
    ...(style ? uiStyleVariables(style, mode) : {}),
    ...(style ? uiStyleKnobs(style, theme.styleOptions, mode) : {}),
  };
  const high = theme.contrast === "high";
  // A style's own gradient or translucent primary would undo the flat fill.
  if (high && style && style.id !== "default") {
    variables["--ui-gradient"] = "linear-gradient(180deg, var(--ui-primary), var(--ui-primary))";
    variables["--ui-gradient-to"] = "var(--ui-primary)";
    variables["--haki-style-primary-bg"] = "var(--ui-primary)";
  }
  const attributes: Record<string, string> = {};
  if (palette) attributes["data-haki-palette"] = palette.id;
  if (accent) attributes["data-haki-accent"] = accent.id;
  if (style) attributes["data-haki-style"] = style.id;
  if (high) attributes["data-haki-contrast"] = "high";
  if (style?.id === "liquid" && theme.styleOptions?.liquid?.refraction) attributes["data-haki-refract"] = "";
  return { mode, palette, accent, style, variables, attributes };
}

/** localStorage key used by `themeInitScript`, `HakiProvider persist` and the site pickers. */
export const THEME_STORAGE_KEY = "hakiui-theme";

export type StoredThemePreference = {
  palette?: string;
  accent?: string;
  style?: string;
  mode?: ThemeMode;
  contrast?: ContrastMode;
};

/** Reads the saved preference. Safe on the server and when storage is blocked. */
export function readThemePreference(storageKey: string = THEME_STORAGE_KEY): StoredThemePreference {
  try {
    if (typeof localStorage === "undefined") return {};
    const value = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

/** Saves the preference. Unset fields are removed. */
export function writeThemePreference(pref: StoredThemePreference, storageKey: string = THEME_STORAGE_KEY): void {
  try {
    if (typeof localStorage === "undefined") return;
    const clean = Object.fromEntries(Object.entries(pref).filter(([, v]) => v !== undefined && v !== ""));
    localStorage.setItem(storageKey, JSON.stringify(clean));
  } catch {
    /* storage blocked */
  }
}

/**
 * A tiny inline script for `<head>`. It reads the saved preference before
 * first paint and sets `data-haki-palette`, `data-haki-accent`,
 * `data-haki-style`, `data-haki-contrast` and the mode class on `<html>` (or on `selector` when
 * given), so a reload never flashes the wrong theme. Pair it with themes.css.
 */
export function themeInitScript(storageKey: string = THEME_STORAGE_KEY): string {
  const key = JSON.stringify(storageKey);
  return `(function(){try{var s=JSON.parse(localStorage.getItem(${key})||"{}");var d=document.documentElement;["palette","accent","style","contrast"].forEach(function(k){if(s[k])d.setAttribute("data-haki-"+k,s[k]);});if(s.mode){d.classList.remove("light","dark");d.classList.add(s.mode);}}catch(e){}})();`;
}

/**
 * Turns CSS transitions off for the frame in which a theme changes, so
 * switching palette, accent, style or mode repaints once instead of
 * animating every control's fill and shadow together. Call it right before
 * the change; it restores transitions after the next two frames.
 * HakiProvider does this for you.
 */
export function pauseTransitions(root?: Element | null): void {
  if (typeof document === "undefined") return;
  const el = root ?? document.documentElement;
  el.setAttribute("data-haki-switching", "");
  const done = () => el.removeAttribute("data-haki-switching");
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => requestAnimationFrame(done));
  else setTimeout(done, 32);
}
