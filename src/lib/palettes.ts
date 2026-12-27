/**
 * Colour palettes: the colour axis of a HakiUI theme.
 *
 * A palette sets colour roles only. It does not set radius, shadow or type.
 * Those come from a UI style (see `styles.ts`). Each palette variant has one
 * mode. Families with a light and a dark variant pair through
 * `paletteCounterpart`.
 *
 * The hex values come from each palette's official source. The sources are
 * listed in docs/themes/RESEARCH.md. Text roles are contrast-checked in
 * tests/themes.test.mjs. Where an official role fails WCAG AA, the variant
 * uses the closest official step that passes, and a comment names the change.
 *
 * React-free. Node imports dist/palettes.js to generate theme.css.
 */
import {
  darkNeutrals,
  defaultThemeTokens,
  lightNeutrals,
  luminance,
  onPrimary,
  type NeutralTokens,
  type ThemeMode,
} from "./tokens";
import { hexToRgb } from "./hex-to-rgb";

export type PaletteRoles = {
  /** Page background. */
  bg: string;
  /** Recessed background (sidebars, inputs, segmented tracks). */
  bgSoft: string;
  /** Raised surface (cards, menus). */
  surface: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  /** Secondary brand colour (gradients, aurora meshes, highlights). */
  accent: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
};

export type PaletteVariant = {
  /** Stable id, used in `data-haki-palette` and `theme.palette`. */
  id: string;
  /** Display name, for example "Catppuccin Mocha". */
  name: string;
  /** Family id. Variants in one family pair across modes. */
  family: string;
  mode: ThemeMode;
  roles: PaletteRoles;
  /** Official source of the hex values. */
  source: string;
};

const SOURCES = {
  default: "HakiUI tokens (src/lib/tokens.ts)",
  catppuccin: "https://github.com/catppuccin/palette (palette.json)",
  solarized: "https://ethanschoonover.com/solarized/",
  gruvbox: "https://github.com/morhetz/gruvbox",
  nord: "https://www.nordtheme.com/docs/colors-and-palettes",
  tokyonight: "https://github.com/folke/tokyonight.nvim",
  rosepine: "https://github.com/rose-pine/palette (palette.json)",
  everforest: "https://github.com/sainnhe/everforest",
  flexoki: "https://github.com/kepano/flexoki",
  ayu: "https://github.com/ayu-theme/ayu-colors",
  dracula: "https://draculatheme.com/spec",
  one: "https://github.com/atom/atom/tree/master/packages (one-dark-syntax, one-light-syntax)",
} as const;

const p = (
  id: string,
  name: string,
  family: keyof typeof SOURCES,
  mode: ThemeMode,
  roles: PaletteRoles,
): PaletteVariant => ({ id, name, family, mode, roles, source: SOURCES[family] });

/** Every built-in palette, in picker order. Light variants come first. */
export const palettes: readonly PaletteVariant[] = [
  // ------------------------------------------------------------ light
  p("default-light", "Default Light", "default", "light", {
    bg: lightNeutrals.bg, bgSoft: lightNeutrals.bgSoft, surface: lightNeutrals.surface,
    border: lightNeutrals.border, text: lightNeutrals.text, textMuted: lightNeutrals.textMuted,
    primary: defaultThemeTokens.primaryColor, accent: defaultThemeTokens.gradientColor,
    success: "#3F6212", warning: "#854D0E", danger: "#DC2626", info: "#0369A1",
  }),
  p("catppuccin-latte", "Catppuccin Latte", "catppuccin", "light", {
    bg: "#eff1f5", bgSoft: "#e6e9ef", surface: "#eff1f5", border: "#ccd0da",
    text: "#4c4f69", textMuted: "#5c5f77", // subtext1: subtext0 is 4.3:1 on base
    primary: "#8839ef", accent: "#1e66f5",
    success: "#40a02b", warning: "#df8e1d", danger: "#d20f39", info: "#04a5e5",
  }),
  p("solarized-light", "Solarized Light", "solarized", "light", {
    bg: "#fdf6e3", bgSoft: "#eee8d5", surface: "#fdf6e3", border: "#e4ddc8",
    text: "#073642", textMuted: "#586e75", // base02/base01: base00 is 4.1:1 on base3
    primary: "#268bd2", accent: "#6c71c4",
    success: "#859900", warning: "#b58900", danger: "#dc322f", info: "#2aa198",
  }),
  p("gruvbox-light", "Gruvbox Light", "gruvbox", "light", {
    bg: "#fbf1c7", bgSoft: "#f2e5bc", surface: "#f9f5d7", border: "#d5c4a1",
    text: "#3c3836", textMuted: "#665c54",
    primary: "#af3a03", accent: "#8f3f71",
    success: "#79740e", warning: "#b57614", danger: "#9d0006", info: "#076678",
  }),
  p("nord-light", "Nord Light", "nord", "light", {
    bg: "#eceff4", bgSoft: "#e5e9f0", surface: "#f8f9fb", border: "#d8dee9",
    text: "#2e3440", textMuted: "#4c566a",
    primary: "#5e81ac", accent: "#81a1c1",
    success: "#a3be8c", warning: "#d08770", danger: "#bf616a", info: "#88c0d0",
  }),
  p("tokyonight-day", "Tokyo Night Day", "tokyonight", "light", {
    bg: "#e1e2e7", bgSoft: "#d0d5e3", surface: "#e9e9ed", border: "#c4c8da",
    text: "#3760bf", textMuted: "#4c5a91", // darkened fg_dark: 6172b0 is 4.0:1 on bg
    primary: "#2e7de9", accent: "#9854f1",
    success: "#587539", warning: "#8c6c3e", danger: "#f52a65", info: "#007197",
  }),
  p("rosepine-dawn", "Rosé Pine Dawn", "rosepine", "light", {
    bg: "#faf4ed", bgSoft: "#f2e9e1", surface: "#fffaf3", border: "#dfdad9",
    text: "#464261", textMuted: "#6e6a86", // darkened subtle: 797593 is 4.2:1 on base
    primary: "#907aa9", accent: "#d7827e",
    success: "#286983", warning: "#ea9d34", danger: "#b4637a", info: "#56949f",
  }),
  p("everforest-light", "Everforest Light", "everforest", "light", {
    bg: "#fdf6e3", bgSoft: "#f4f0d9", surface: "#fffbef", border: "#e6e2cc",
    text: "#5c6a72", textMuted: "#646f68", // darkened grey1: 939f91 is 2.6:1 on bg0
    primary: "#8da101", accent: "#35a77c",
    success: "#8da101", warning: "#dfa000", danger: "#f85552", info: "#3a94c5",
  }),
  p("flexoki-light", "Flexoki Light", "flexoki", "light", {
    bg: "#fffcf0", bgSoft: "#f2f0e5", surface: "#fffcf0", border: "#dad8ce",
    text: "#100f0f", textMuted: "#6f6e69",
    primary: "#205ea6", accent: "#5e409d",
    success: "#66800b", warning: "#ad8301", danger: "#af3029", info: "#24837b",
  }),
  p("ayu-light", "Ayu Light", "ayu", "light", {
    bg: "#f8f9fa", bgSoft: "#f0f2f4", surface: "#fcfcfc", border: "#e7eaed",
    text: "#5c6166", textMuted: "#66707d", // darkened: 828e9f is 3.3:1 on bg
    primary: "#f29718", accent: "#a37acc",
    success: "#86b300", warning: "#eba400", danger: "#e65050", info: "#22a4e6",
  }),
  p("alucard", "Alucard", "dracula", "light", {
    bg: "#fffbeb", bgSoft: "#f5f0dc", surface: "#fffdf5", border: "#cfcfde",
    text: "#1f1f1f", textMuted: "#635d97",
    primary: "#644ac9", accent: "#a3144d",
    success: "#14710a", warning: "#846e15", danger: "#cb3a2a", info: "#036a96",
  }),
  p("one-light", "One Light", "one", "light", {
    bg: "#fafafa", bgSoft: "#f0f0f1", surface: "#ffffff", border: "#e5e5e6",
    text: "#383a42", textMuted: "#696c77", // official muted a0a1a7 is 2.5:1
    primary: "#4078f2", accent: "#a626a4",
    success: "#50a14f", warning: "#c18401", danger: "#e45649", info: "#0184bc",
  }),

  // ------------------------------------------------------------- dark
  p("default-dark", "Default Dark", "default", "dark", {
    bg: darkNeutrals.bg, bgSoft: darkNeutrals.bgSoft, surface: darkNeutrals.surface,
    border: darkNeutrals.border, text: darkNeutrals.text, textMuted: darkNeutrals.textMuted,
    primary: defaultThemeTokens.primaryColor, accent: defaultThemeTokens.gradientColor,
    success: "#A3E635", warning: "#FACC15", danger: "#F87171", info: "#38BDF8",
  }),
  p("catppuccin-frappe", "Catppuccin Frappé", "catppuccin", "dark", {
    bg: "#303446", bgSoft: "#292c3c", surface: "#414559", border: "#51576d",
    text: "#c6d0f5", textMuted: "#b5bfe2", // subtext1
    primary: "#ca9ee6", accent: "#8caaee",
    success: "#a6d189", warning: "#e5c890", danger: "#e78284", info: "#99d1db",
  }),
  p("catppuccin-macchiato", "Catppuccin Macchiato", "catppuccin", "dark", {
    bg: "#24273a", bgSoft: "#1e2030", surface: "#363a4f", border: "#494d64",
    text: "#cad3f5", textMuted: "#b8c0e0", // subtext1
    primary: "#c6a0f6", accent: "#8aadf4",
    success: "#a6da95", warning: "#eed49f", danger: "#ed8796", info: "#91d7e3",
  }),
  p("catppuccin-mocha", "Catppuccin Mocha", "catppuccin", "dark", {
    bg: "#1e1e2e", bgSoft: "#181825", surface: "#313244", border: "#45475a",
    text: "#cdd6f4", textMuted: "#bac2de", // subtext1
    primary: "#cba6f7", accent: "#89b4fa",
    success: "#a6e3a1", warning: "#f9e2af", danger: "#f38ba8", info: "#89dceb",
  }),
  p("solarized-dark", "Solarized Dark", "solarized", "dark", {
    bg: "#002b36", bgSoft: "#00212b", surface: "#073642", border: "#0d4a58",
    text: "#93a1a1", textMuted: "#8f9fa1", // lightened base0: 839496 is 4.1:1 on base02
    primary: "#268bd2", accent: "#6c71c4",
    success: "#859900", warning: "#b58900", danger: "#dc322f", info: "#2aa198",
  }),
  p("gruvbox-dark", "Gruvbox Dark", "gruvbox", "dark", {
    bg: "#282828", bgSoft: "#1d2021", surface: "#3c3836", border: "#504945",
    text: "#ebdbb2", textMuted: "#bdae93",
    primary: "#fe8019", accent: "#d3869b",
    success: "#b8bb26", warning: "#fabd2f", danger: "#fb4934", info: "#83a598",
  }),
  p("nord", "Nord", "nord", "dark", {
    bg: "#2e3440", bgSoft: "#292e39", surface: "#3b4252", border: "#4c566a",
    text: "#eceff4", textMuted: "#b4bccc", // nord3 is too dark for text on nord0
    primary: "#88c0d0", accent: "#81a1c1",
    success: "#a3be8c", warning: "#ebcb8b", danger: "#bf616a", info: "#5e81ac",
  }),
  p("tokyonight", "Tokyo Night", "tokyonight", "dark", {
    bg: "#1a1b26", bgSoft: "#16161e", surface: "#292e42", border: "#3b4261",
    text: "#c0caf5", textMuted: "#a9b1d6",
    primary: "#7aa2f7", accent: "#bb9af7",
    success: "#9ece6a", warning: "#e0af68", danger: "#f7768e", info: "#7dcfff",
  }),
  p("tokyonight-storm", "Tokyo Night Storm", "tokyonight", "dark", {
    bg: "#24283b", bgSoft: "#1f2335", surface: "#292e42", border: "#3b4261",
    text: "#c0caf5", textMuted: "#a9b1d6",
    primary: "#7aa2f7", accent: "#bb9af7",
    success: "#9ece6a", warning: "#e0af68", danger: "#f7768e", info: "#7dcfff",
  }),
  p("rosepine", "Rosé Pine", "rosepine", "dark", {
    bg: "#191724", bgSoft: "#1f1d2e", surface: "#26233a", border: "#403d52",
    text: "#e0def4", textMuted: "#908caa",
    primary: "#c4a7e7", accent: "#ebbcba",
    success: "#9ccfd8", warning: "#f6c177", danger: "#eb6f92", info: "#31748f",
  }),
  p("rosepine-moon", "Rosé Pine Moon", "rosepine", "dark", {
    bg: "#232136", bgSoft: "#2a273f", surface: "#393552", border: "#44415a",
    text: "#e0def4", textMuted: "#a7a3c2", // lightened subtle: 908caa is 4.4:1 on surface
    primary: "#c4a7e7", accent: "#ea9a97",
    success: "#9ccfd8", warning: "#f6c177", danger: "#eb6f92", info: "#3e8fb0",
  }),
  p("everforest-dark", "Everforest Dark", "everforest", "dark", {
    bg: "#2d353b", bgSoft: "#272e33", surface: "#343f44", border: "#475258",
    text: "#d3c6aa", textMuted: "#a6b0a0", // grey2: grey1 is 3.6:1 on bg0
    primary: "#a7c080", accent: "#83c092",
    success: "#a7c080", warning: "#dbbc7f", danger: "#e67e80", info: "#7fbbb3",
  }),
  p("flexoki-dark", "Flexoki Dark", "flexoki", "dark", {
    bg: "#100f0f", bgSoft: "#1c1b1a", surface: "#1c1b1a", border: "#343331",
    text: "#cecdc3", textMuted: "#9f9d96", // lightened tx-2: 878580 is 4.4:1 on ui
    primary: "#4385be", accent: "#8b7ec8",
    success: "#879a39", warning: "#d0a215", danger: "#d14d41", info: "#3aa99f",
  }),
  p("ayu-dark", "Ayu Dark", "ayu", "dark", {
    bg: "#0d1017", bgSoft: "#0b0e14", surface: "#141821", border: "#232834",
    text: "#bfbdb6", textMuted: "#8a9199", // lightened: 5a6378 is 3.2:1 on bg
    primary: "#e6b450", accent: "#d2a6ff",
    success: "#aad94c", warning: "#ffb454", danger: "#f07178", info: "#59c2ff",
  }),
  p("dracula", "Dracula", "dracula", "dark", {
    bg: "#282a36", bgSoft: "#21222c", surface: "#343746", border: "#44475a",
    text: "#f8f8f2", textMuted: "#a9b1d6", // comment 6272a4 is 3.0:1 on bg
    primary: "#bd93f9", accent: "#ff79c6",
    success: "#50fa7b", warning: "#ffb86c", danger: "#ff5555", info: "#8be9fd",
  }),
  p("one-dark", "One Dark", "one", "dark", {
    bg: "#282c34", bgSoft: "#21252b", surface: "#2c313a", border: "#3e4451",
    text: "#abb2bf", textMuted: "#9da5b4", // comment 5c6370 is 2.4:1 on bg
    primary: "#61afef", accent: "#c678dd",
    success: "#98c379", warning: "#e5c07b", danger: "#e06c75", info: "#56b6c2",
  }),
];

export const DEFAULT_PALETTE_ID = "default-light";

export function getPalette(id: string | undefined | null): PaletteVariant | undefined {
  if (!id) return undefined;
  return palettes.find((palette) => palette.id === id);
}

/** The variant of the same family in `mode`. Returns the input when the family has none. */
export function paletteCounterpart(id: string, mode: ThemeMode): PaletteVariant {
  const current = getPalette(id) ?? palettes[0];
  if (current.mode === mode) return current;
  return mainVariant(current.family, mode) ?? current;
}

export type PaletteFamily = {
  id: string;
  /** Family display name, for example "Catppuccin". */
  name: string;
  /** The family's main light variant. */
  light?: PaletteVariant;
  /** The family's main dark variant. */
  dark?: PaletteVariant;
  /** Every variant, including alternates such as Catppuccin Frappé. */
  variants: PaletteVariant[];
};

const FAMILY_NAMES: Record<string, string> = {
  default: "HakiUI", catppuccin: "Catppuccin", solarized: "Solarized", gruvbox: "Gruvbox",
  nord: "Nord", tokyonight: "Tokyo Night", rosepine: "Rosé Pine", everforest: "Everforest",
  flexoki: "Flexoki", ayu: "Ayu", dracula: "Dracula", one: "One",
};

/** The variant a family switches to when the mode flips. Other variants stay selectable by id. */
const MAIN_VARIANT: Record<string, Partial<Record<ThemeMode, string>>> = {
  catppuccin: { dark: "catppuccin-mocha" },
  tokyonight: { dark: "tokyonight" },
  rosepine: { dark: "rosepine" },
};

function mainVariant(family: string, mode: ThemeMode): PaletteVariant | undefined {
  const preferred = MAIN_VARIANT[family]?.[mode];
  return (preferred && getPalette(preferred))
    || palettes.find((palette) => palette.family === family && palette.mode === mode);
}

/** One entry per family with its main light and dark variants, in picker order. */
export function paletteFamilies(): PaletteFamily[] {
  const ids = [...new Set(palettes.map((palette) => palette.family))];
  return ids.map((id) => ({
    id,
    name: FAMILY_NAMES[id] ?? id,
    light: mainVariant(id, "light"),
    dark: mainVariant(id, "dark"),
    variants: palettes.filter((palette) => palette.family === id),
  }));
}

// ---------------------------------------------------------- colour math

const toRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.replace(/(.)/g, "$1$1") : h.slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const toHex = ([r, g, b]: number[]): string =>
  `#${[r, g, b].map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, "0")).join("")}`;

/** Mix two hex colours in sRGB. `amount` is the share of `b`. */
export function mixHex(a: string, b: string, amount: number): string {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex(x.map((c, i) => c + (y[i] - c) * amount));
}

/** WCAG contrast ratio of two hex colours. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Move `color` toward black (on a light background) or white (on a dark one)
 * until it reaches `ratio` against `bg`. Palette warning yellows need this
 * before they can be used as text.
 */
export function ensureContrast(color: string, bg: string, ratio = 4.5): string {
  if (contrastRatio(color, bg) >= ratio) return color;
  const target = luminance(bg) > 0.4 ? "#000000" : "#ffffff";
  for (let step = 0.05; step <= 1; step += 0.05) {
    const candidate = mixHex(color, target, step);
    if (contrastRatio(candidate, bg) >= ratio) return candidate;
  }
  return target;
}

/** Neutral tokens for a palette, in the shape `resolveThemeVariables` takes. */
export function paletteNeutrals(palette: PaletteVariant): NeutralTokens {
  const r = palette.roles;
  const dark = palette.mode === "dark";
  return {
    bg: r.bg,
    bgSoft: r.bgSoft,
    surface: r.surface,
    border: r.border,
    input: dark ? mixHex(r.surface, r.bg, 0.35) : r.bgSoft,
    text: r.text,
    textMuted: r.textMuted,
    hover: dark ? mixHex(r.surface, r.border, 0.5) : mixHex(r.bgSoft, r.border, 0.5),
  };
}

/** Status colours made readable as text on the palette background. */
export function paletteStatus(palette: PaletteVariant) {
  const r = palette.roles;
  return {
    successColor: ensureContrast(r.success, r.bg),
    warningColor: ensureContrast(r.warning, r.bg),
    dangerColor: ensureContrast(r.danger, r.bg),
    infoColor: ensureContrast(r.info, r.bg),
  };
}

/**
 * Extra variables a palette sets on top of `resolveThemeVariables`. These are
 * the roles whose default values are fixed greys in `appearanceVariables`, so
 * they must follow the palette to keep borders and icons in its hue.
 */
export function paletteExtraVariables(palette: PaletteVariant): Record<string, string> {
  const r = palette.roles;
  const n = paletteNeutrals(palette);
  return {
    "--ui-info": paletteStatus(palette).infoColor,
    "--ui-accent": r.accent,
    "--ui-accent-rgb": hexToRgb(r.accent),
    "--haki-placeholder": r.textMuted,
    "--haki-icon": r.textMuted,
    "--haki-border-hover": mixHex(r.border, r.text, 0.22),
    "--haki-border-active": mixHex(r.border, r.text, 0.45),
    "--haki-disabled-text": mixHex(r.textMuted, r.bg, 0.35),
    "--haki-palette-bg-rgb": hexToRgb(n.bg),
  };
}

/** Theme fields a palette controls. Spread onto a `Theme` to apply it. */
export function paletteThemeFields(palette: PaletteVariant) {
  const status = paletteStatus(palette);
  return {
    mode: palette.mode,
    primaryColor: palette.roles.primary,
    gradientColor: palette.roles.accent,
    successColor: status.successColor,
    warningColor: status.warningColor,
    dangerColor: status.dangerColor,
  };
}

/** Text colour for labels on the palette primary. */
export function paletteOnPrimary(palette: PaletteVariant): string {
  return onPrimary(palette.roles.primary);
}
