/**
 * Accent presets: a primary colour on the HakiUI neutrals.
 *
 * An accent is the light alternative to a full palette. It changes only the
 * brand roles (primary, gradient, charts) and keeps the HakiUI greys. Each
 * accent has a tuned dark value: dark surfaces need a lighter step so the
 * accent stays readable as text and focus rings (WCAG AA 4.5:1 on #121212,
 * checked in tests/themes.test.mjs).
 *
 * React-free. Exported from `@hakistudio/hakiui/themes`.
 */
import type { ThemeMode } from "./tokens";

export type AccentPreset = {
  /** Stable id, used in `data-haki-accent` and `theme.accent`. */
  id: string;
  name: string;
  light: { primary: string; gradient: string };
  dark: { primary: string; gradient: string };
};

export const accents: readonly AccentPreset[] = [
  { id: "orange", name: "Haki orange", light: { primary: "#F05423", gradient: "#FF8C42" }, dark: { primary: "#F26A3D", gradient: "#FF9A57" } },
  { id: "blue", name: "Blue", light: { primary: "#2563EB", gradient: "#60A5FA" }, dark: { primary: "#4B8BF5", gradient: "#7DB8FB" } },
  { id: "violet", name: "Violet", light: { primary: "#7C3AED", gradient: "#A78BFA" }, dark: { primary: "#9B6CF6", gradient: "#BBA3FB" } },
  { id: "pink", name: "Pink", light: { primary: "#DB2777", gradient: "#F472B6" }, dark: { primary: "#EC4899", gradient: "#F9A8D4" } },
  { id: "red", name: "Red", light: { primary: "#DC2626", gradient: "#F87171" }, dark: { primary: "#F05252", gradient: "#FCA5A5" } },
  { id: "amber", name: "Amber", light: { primary: "#D97706", gradient: "#FBBF24" }, dark: { primary: "#F59E0B", gradient: "#FCD34D" } },
  { id: "green", name: "Green", light: { primary: "#16A34A", gradient: "#4ADE80" }, dark: { primary: "#22C55E", gradient: "#86EFAC" } },
  { id: "teal", name: "Teal", light: { primary: "#0D9488", gradient: "#2DD4BF" }, dark: { primary: "#14B8A6", gradient: "#5EEAD4" } },
  { id: "graphite", name: "Graphite", light: { primary: "#27272A", gradient: "#52525B" }, dark: { primary: "#E4E4E7", gradient: "#A1A1AA" } },
];

export const DEFAULT_ACCENT_ID = "orange";

export function getAccent(id: string | undefined | null): AccentPreset | undefined {
  if (!id) return undefined;
  return accents.find((accent) => accent.id === id);
}

/** Theme fields an accent controls in `mode`. Spread onto a `Theme` to apply it. */
export function accentThemeFields(accent: AccentPreset, mode: ThemeMode) {
  const tone = mode === "dark" ? accent.dark : accent.light;
  return { primaryColor: tone.primary, gradientColor: tone.gradient };
}
