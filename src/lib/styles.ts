/**
 * UI styles: the material axis of a HakiUI theme.
 *
 * A style sets shape, material, depth, type personality and press behaviour.
 * It does not set colour. Every recipe mixes the active palette roles
 * (--surface, --text, --ui-primary, …) so each style works with each palette.
 *
 * Components read the `--haki-style-*` variables in src/presets.css. Each
 * read has a fallback that equals the current default look, so the `default`
 * style sets no variables and changes nothing.
 *
 * Research and sources: docs/themes/RESEARCH.md.
 * React-free. Node imports dist/themes.js to generate theme.css.
 */
import type { ThemeMode } from "./tokens";

export type UiStyleId =
  | "default"
  | "glass"
  | "liquid"
  | "clay"
  | "soft"
  | "brutal"
  | "noir"
  | "terminal"
  | "aurora"
  | "skeuo";

export type UiStyle = {
  id: UiStyleId;
  name: string;
  /** One line for pickers and docs. */
  description: string;
  /** Glass-like styles need a colourful page backdrop behind them. */
  needsBackdrop: boolean;
  /** Where the recipe comes from. */
  source: string;
  /**
   * `stable` styles are tested across every component and shown in pickers.
   * `experimental` styles work but have not had full visual QA.
   */
  status: "stable" | "experimental";
  /** Variables for both modes, then the mode overrides. */
  vars: {
    base: Record<string, string>;
    light: Record<string, string>;
    dark: Record<string, string>;
  };
};

/**
 * The full style contract. Every style except `default` sets each key in
 * both modes (base + mode). tests/themes.test.mjs enforces this.
 */
export const STYLE_VARIABLES = [
  "--haki-style-surface-bg",
  "--haki-style-surface-filter",
  "--haki-style-surface-border",
  "--haki-style-surface-shadow",
  "--haki-style-overlay-bg",
  "--haki-style-overlay-filter",
  "--haki-style-control-bg",
  "--haki-style-control-border",
  "--haki-style-control-shadow",
  "--haki-style-control-shadow-hover",
  "--haki-style-control-shadow-active",
  "--haki-style-control-transform-hover",
  "--haki-style-control-transform-active",
  "--haki-style-primary-bg",
  "--haki-style-input-bg",
  "--haki-style-input-shadow",
  "--haki-style-focus-outline",
  "--haki-style-label-transform",
  "--haki-style-label-tracking",
  "--haki-style-label-weight",
  "--haki-style-font-display",
  "--haki-style-text-shadow",
  "--haki-style-page-backdrop",
  "--haki-radius-sm",
  "--haki-radius-control",
  "--haki-radius-card",
  "--haki-radius-panel",
  "--haki-style-icon-family",
  "--haki-style-icon-weight",
  "--haki-style-icon-fill",
  "--haki-style-motion-duration",
  "--haki-style-motion-distance",
  "--haki-style-motion-scale",
  "--haki-style-motion-ease",
] as const;

const mix = (color: string, pct: number, other = "transparent") =>
  `color-mix(in oklab, ${color} ${pct}%, ${other})`;

const ACCENT = "var(--ui-accent, var(--ui-gradient-to))";

/** Which HakiUI Icons cut a style draws (icons.css) and how templates move. */
const iconsAndMotion = (
  family: "Rounded" | "Sharp" | "Outlined",
  weight: number,
  fill: 0 | 1,
  duration: number,
  distance: number,
  scale: string,
  ease: string,
) => ({
  "--haki-style-icon-family": `"HakiUI Icons ${family}"`,
  "--haki-style-icon-weight": `${weight}`,
  "--haki-style-icon-fill": `${fill}`,
  "--haki-style-motion-duration": `${duration}ms`,
  "--haki-style-motion-distance": `${distance}px`,
  "--haki-style-motion-scale": scale,
  "--haki-style-motion-ease": `cubic-bezier(${ease})`,
});

/** Three soft radial blobs from the palette. Glass, liquid and aurora blur this. */
const mesh = (strength: number) =>
  [
    `radial-gradient(at 12% 18%, ${mix("var(--ui-primary)", strength)} 0, transparent 46%)`,
    `radial-gradient(at 86% 12%, ${mix(ACCENT, strength)} 0, transparent 44%)`,
    `radial-gradient(at 62% 92%, ${mix("var(--ui-info, var(--ui-primary))", strength)} 0, transparent 50%)`,
    "var(--bg)",
  ].join(", ");

const flatText = {
  "--haki-style-label-transform": "none",
  "--haki-style-label-tracking": "normal",
  "--haki-style-label-weight": "500",
  "--haki-style-text-shadow": "none",
};

export const uiStyles: readonly UiStyle[] = [
  {
    id: "default",
    status: "stable",
    name: "Default",
    description: "Flat and quiet. Hairline borders, small shadows, Inter.",
    needsBackdrop: false,
    source: "HakiUI tokens",
    vars: { base: {}, light: {}, dark: {} },
  },
  {
    id: "glass",
    status: "stable",
    name: "Glassmorphism",
    description: "Frosted translucent panels over a colour mesh.",
    needsBackdrop: true,
    source: "hype4.academy glassmorphism generator (blur 20, refraction .15, depth 10)",
    vars: {
      base: {
        ...iconsAndMotion("Rounded", 300, 0, 600, 10, ".97", ".16,1,.3,1"),
        ...flatText,
        "--haki-radius-sm": "10px",
        "--haki-radius-control": "12px",
        "--haki-radius-card": "16px",
        "--haki-radius-panel": "20px",
        "--haki-style-surface-filter": "blur(20px) saturate(160%)",
        "--haki-style-overlay-filter": "blur(24px) saturate(170%)",
        "--haki-style-control-transform-hover": "none",
        "--haki-style-control-transform-active": "scale(.98)",
        "--haki-style-primary-bg": mix("var(--ui-primary)", 92),
        "--haki-style-focus-outline": "2px solid var(--haki-accent-ink)",
        "--haki-style-font-display": "var(--ui-font)",
        "--haki-style-page-backdrop": mesh(38),
      },
      light: {
        "--haki-style-surface-bg": mix("var(--surface)", 52),
        "--haki-style-overlay-bg": mix("var(--surface)", 74),
        "--haki-style-surface-border": "1px solid rgb(255 255 255 / .5)",
        "--haki-style-surface-shadow": "0 8px 32px rgb(15 23 42 / .10), inset 0 1px 0 rgb(255 255 255 / .6), inset 0 -1px 0 rgb(255 255 255 / .12)",
        "--haki-style-control-bg": mix("var(--surface)", 45),
        "--haki-style-control-border": "1px solid rgb(255 255 255 / .55)",
        "--haki-style-control-shadow": "0 2px 8px rgb(15 23 42 / .06), inset 0 1px 0 rgb(255 255 255 / .55)",
        "--haki-style-control-shadow-hover": "0 4px 14px rgb(15 23 42 / .10), inset 0 1px 0 rgb(255 255 255 / .7)",
        "--haki-style-control-shadow-active": "0 1px 4px rgb(15 23 42 / .08), inset 0 1px 0 rgb(255 255 255 / .4)",
        "--haki-style-input-bg": mix("var(--surface)", 40),
        "--haki-style-input-shadow": "inset 0 0 0 1px rgb(255 255 255 / .55)",
      },
      dark: {
        "--haki-style-surface-bg": mix("var(--surface)", 46),
        "--haki-style-overlay-bg": mix("var(--surface)", 72),
        "--haki-style-surface-border": "1px solid rgb(255 255 255 / .10)",
        "--haki-style-surface-shadow": "0 8px 32px rgb(0 0 0 / .35), inset 0 1px 0 rgb(255 255 255 / .12), inset 0 -1px 0 rgb(255 255 255 / .04)",
        "--haki-style-control-bg": mix("var(--surface)", 40),
        "--haki-style-control-border": "1px solid rgb(255 255 255 / .12)",
        "--haki-style-control-shadow": "0 2px 8px rgb(0 0 0 / .25), inset 0 1px 0 rgb(255 255 255 / .10)",
        "--haki-style-control-shadow-hover": "0 4px 14px rgb(0 0 0 / .32), inset 0 1px 0 rgb(255 255 255 / .16)",
        "--haki-style-control-shadow-active": "0 1px 4px rgb(0 0 0 / .3), inset 0 1px 0 rgb(255 255 255 / .06)",
        "--haki-style-input-bg": mix("var(--bg)", 40),
        "--haki-style-input-shadow": "inset 0 0 0 1px rgb(255 255 255 / .10)",
      },
    },
  },
  {
    id: "liquid",
    status: "stable",
    name: "Liquid Glass",
    description: "Clear capsules with a specular rim, after Apple's Liquid Glass.",
    needsBackdrop: true,
    source: "liquidglass.onemorethink.dev (MIT) and the CSS/SVG refraction technique",
    vars: {
      base: {
        ...iconsAndMotion("Rounded", 300, 0, 700, 14, ".94", ".34,1.4,.64,1"),
        ...flatText,
        "--haki-radius-sm": "14px",
        "--haki-radius-control": "999px",
        "--haki-radius-card": "24px",
        "--haki-radius-panel": "32px",
        "--haki-style-control-transform-hover": "scale(1.02)",
        "--haki-style-control-transform-active": "scale(.96)",
        // Opaque enough that white labels keep contrast over a bright backdrop.
        "--haki-style-primary-bg": mix("var(--ui-primary)", 88),
        "--haki-style-focus-outline": "2px solid var(--haki-accent-ink)",
        "--haki-style-font-display": "var(--ui-font)",
        "--haki-style-label-weight": "600",
        "--haki-style-page-backdrop": mesh(46),
      },
      light: {
        "--haki-style-surface-bg": mix("var(--surface)", 30),
        "--haki-style-overlay-bg": mix("var(--surface)", 58),
        "--haki-style-surface-filter": "blur(8px) saturate(180%) brightness(1.06)",
        "--haki-style-overlay-filter": "blur(14px) saturate(180%) brightness(1.06)",
        "--haki-style-surface-shadow": "inset 1px 1px 0 rgb(255 255 255 / .75), inset 0 0 5px rgb(255 255 255 / .55), inset -1px -1px 0 rgb(255 255 255 / .15), 0 6px 24px rgb(15 23 42 / .16)",
        "--haki-style-control-bg": mix("var(--surface)", 28),
        "--haki-style-control-shadow": "inset 1px 1px 0 rgb(255 255 255 / .8), inset 0 0 4px rgb(255 255 255 / .5), inset -1px -1px 0 rgb(255 255 255 / .2), 0 3px 12px rgb(15 23 42 / .12)",
        "--haki-style-control-shadow-hover": "inset 1px 1px 0 rgb(255 255 255 / .9), inset 0 0 6px rgb(255 255 255 / .6), inset -1px -1px 0 rgb(255 255 255 / .25), 0 6px 18px rgb(15 23 42 / .16)",
        "--haki-style-control-shadow-active": "inset 1px 1px 0 rgb(255 255 255 / .6), inset 0 0 8px rgb(255 255 255 / .4), 0 2px 6px rgb(15 23 42 / .10)",
        "--haki-style-input-bg": mix("var(--surface)", 26),
        "--haki-style-input-shadow": "inset 1px 1px 0 rgb(255 255 255 / .7), inset -1px -1px 0 rgb(255 255 255 / .2)",
        // Light liquid glass has no edge line.
        "--haki-style-surface-border": "1px solid transparent",
        "--haki-style-control-border": "1px solid transparent",
      },
      dark: {
        "--haki-style-surface-bg": mix("var(--surface)", 34),
        "--haki-style-overlay-bg": mix("var(--surface)", 62),
        "--haki-style-surface-filter": "blur(10px) saturate(180%) brightness(.92)",
        "--haki-style-overlay-filter": "blur(16px) saturate(180%) brightness(.92)",
        "--haki-style-surface-shadow": "inset 1px 1px 0 rgb(255 255 255 / .25), inset 0 0 5px rgb(255 255 255 / .12), inset -1px -1px 0 rgb(255 255 255 / .06), 0 6px 24px rgb(0 0 0 / .45)",
        "--haki-style-control-bg": mix("var(--surface)", 30),
        "--haki-style-control-shadow": "inset 1px 1px 0 rgb(255 255 255 / .28), inset 0 0 4px rgb(255 255 255 / .12), inset -1px -1px 0 rgb(255 255 255 / .06), 0 3px 12px rgb(0 0 0 / .35)",
        "--haki-style-control-shadow-hover": "inset 1px 1px 0 rgb(255 255 255 / .36), inset 0 0 6px rgb(255 255 255 / .16), inset -1px -1px 0 rgb(255 255 255 / .08), 0 6px 18px rgb(0 0 0 / .42)",
        "--haki-style-control-shadow-active": "inset 1px 1px 0 rgb(255 255 255 / .2), inset 0 0 8px rgb(255 255 255 / .1), 0 2px 6px rgb(0 0 0 / .35)",
        "--haki-style-input-bg": mix("var(--bg)", 34),
        "--haki-style-input-shadow": "inset 1px 1px 0 rgb(255 255 255 / .2), inset -1px -1px 0 rgb(255 255 255 / .05)",
        // Dark liquid glass gets a white hairline rim so edges read on dark pages.
        "--haki-style-surface-border": "1px solid rgb(255 255 255 / .18)",
        "--haki-style-control-border": "1px solid rgb(255 255 255 / .14)",
      },
    },
  },
  {
    id: "clay",
    status: "stable",
    name: "Claymorphism",
    description: "Puffy, rounded shapes with soft inner light and a tinted drop shadow.",
    needsBackdrop: false,
    source: "hype4.academy claymorphism generator (roundness 26, depth 8, blur 5)",
    vars: {
      base: {
        ...iconsAndMotion("Rounded", 600, 1, 560, 18, ".9", ".34,1.56,.64,1"),
        "--haki-radius-sm": "14px",
        "--haki-radius-control": "18px",
        "--haki-radius-card": "26px",
        "--haki-radius-panel": "32px",
        "--haki-style-surface-bg": "var(--surface)",
        "--haki-style-overlay-bg": "var(--surface)",
        "--haki-style-surface-filter": "none",
        "--haki-style-overlay-filter": "none",
        "--haki-style-surface-border": "1px solid transparent",
        "--haki-style-control-bg": "var(--surface)",
        "--haki-style-control-border": "1px solid transparent",
        "--haki-style-control-transform-hover": "translateY(-2px)",
        "--haki-style-control-transform-active": "scale(.97)",
        "--haki-style-primary-bg": "var(--ui-primary)",
        "--haki-style-input-bg": "var(--bg-soft)",
        "--haki-style-focus-outline": "3px solid var(--ui-primary)",
        "--haki-style-label-transform": "none",
        "--haki-style-label-tracking": "normal",
        "--haki-style-label-weight": "700",
        "--haki-style-font-display": "'Nunito', 'Quicksand', var(--ui-font)",
        "--haki-style-text-shadow": "none",
        "--haki-style-page-backdrop": `linear-gradient(160deg, ${mix("var(--ui-primary)", 10, "var(--bg)")}, var(--bg))`,
      },
      light: {
        "--haki-style-tint": mix("var(--ui-primary)", 40, "white"),
        "--haki-style-surface-shadow": `18px 18px 40px ${mix("var(--haki-style-tint)", 45)}, inset -8px -8px 16px ${mix("var(--haki-style-tint)", 55)}, inset 0 11px 28px rgb(255 255 255 / .9)`,
        "--haki-style-control-shadow": `6px 6px 14px ${mix("var(--haki-style-tint)", 50)}, inset -4px -4px 8px ${mix("var(--haki-style-tint)", 55)}, inset 0 4px 10px rgb(255 255 255 / .75)`,
        "--haki-style-control-shadow-hover": `9px 9px 20px ${mix("var(--haki-style-tint)", 55)}, inset -4px -4px 8px ${mix("var(--haki-style-tint)", 55)}, inset 0 4px 10px rgb(255 255 255 / .8)`,
        "--haki-style-control-shadow-active": `inset 4px 4px 10px ${mix("var(--haki-style-tint)", 65)}, inset -2px -2px 6px rgb(255 255 255 / .6)`,
        "--haki-style-input-shadow": `inset 3px 3px 8px ${mix("var(--haki-style-tint)", 45)}, inset -3px -3px 8px rgb(255 255 255 / .8)`,
      },
      dark: {
        "--haki-style-tint": mix("var(--ui-primary)", 30, "black"),
        "--haki-style-surface-shadow": `14px 14px 32px rgb(0 0 0 / .5), inset -6px -6px 14px ${mix("var(--haki-style-tint)", 60)}, inset 0 8px 20px rgb(255 255 255 / .10)`,
        "--haki-style-control-shadow": `5px 5px 12px rgb(0 0 0 / .45), inset -3px -3px 8px ${mix("var(--haki-style-tint)", 60)}, inset 0 3px 8px rgb(255 255 255 / .14)`,
        "--haki-style-control-shadow-hover": `8px 8px 18px rgb(0 0 0 / .5), inset -3px -3px 8px ${mix("var(--haki-style-tint)", 60)}, inset 0 3px 8px rgb(255 255 255 / .18)`,
        "--haki-style-control-shadow-active": `inset 4px 4px 10px rgb(0 0 0 / .45), inset -2px -2px 6px rgb(255 255 255 / .06)`,
        "--haki-style-input-shadow": "inset 3px 3px 8px rgb(0 0 0 / .4), inset -3px -3px 8px rgb(255 255 255 / .05)",
      },
    },
  },
  {
    id: "soft",
    status: "experimental",
    name: "Neumorphism",
    description: "Soft UI. Surfaces extrude from the background with paired light and shade.",
    needsBackdrop: false,
    source: "neumorphism.io (adamgiebl/neumorphism: distance 20, blur 60, intensity .15, 145°)",
    vars: {
      base: {
        ...iconsAndMotion("Rounded", 400, 0, 520, 12, ".98", ".22,1,.36,1"),
        ...flatText,
        "--haki-radius-sm": "12px",
        "--haki-radius-control": "14px",
        "--haki-radius-card": "20px",
        "--haki-radius-panel": "28px",
        "--haki-style-surface-bg": "var(--bg)",
        "--haki-style-overlay-bg": "var(--bg)",
        "--haki-style-surface-filter": "none",
        "--haki-style-overlay-filter": "none",
        // A faint border keeps edges visible (WCAG 1.4.11). Pure neumorphism has none.
        "--haki-style-surface-border": `1px solid ${mix("var(--border)", 70)}`,
        "--haki-style-control-bg": "var(--bg)",
        "--haki-style-control-border": `1px solid ${mix("var(--border)", 70)}`,
        "--haki-style-surface-shadow": "10px 10px 24px var(--haki-style-neu-dark), -10px -10px 24px var(--haki-style-neu-light)",
        "--haki-style-control-shadow": "5px 5px 10px var(--haki-style-neu-dark), -5px -5px 10px var(--haki-style-neu-light)",
        "--haki-style-control-shadow-hover": "7px 7px 14px var(--haki-style-neu-dark), -7px -7px 14px var(--haki-style-neu-light)",
        "--haki-style-control-shadow-active": "inset 4px 4px 8px var(--haki-style-neu-dark), inset -4px -4px 8px var(--haki-style-neu-light)",
        "--haki-style-control-transform-hover": "none",
        "--haki-style-control-transform-active": "none",
        "--haki-style-primary-bg": "var(--ui-primary)",
        "--haki-style-input-bg": "var(--bg)",
        "--haki-style-input-shadow": "inset 3px 3px 6px var(--haki-style-neu-dark), inset -3px -3px 6px var(--haki-style-neu-light)",
        "--haki-style-focus-outline": "2px solid var(--ui-primary)",
        "--haki-style-font-display": "'Poppins', var(--ui-font)",
        "--haki-style-page-backdrop": "var(--bg)",
      },
      light: {
        "--haki-style-neu-dark": "color-mix(in srgb, var(--bg) 84%, black)",
        "--haki-style-neu-light": "color-mix(in srgb, var(--bg) 40%, white)",
      },
      dark: {
        "--haki-style-neu-dark": "color-mix(in srgb, var(--bg) 50%, black)",
        "--haki-style-neu-light": "color-mix(in srgb, var(--bg) 92%, white)",
      },
    },
  },
  {
    id: "brutal",
    status: "stable",
    name: "Neo-brutalism",
    description: "Thick ink outlines, hard offset shadows and loud, flat colour.",
    needsBackdrop: false,
    source: "neobrutalism.dev (ekmas/neobrutalism-components)",
    vars: {
      base: {
        ...iconsAndMotion("Sharp", 700, 0, 180, 8, "1", ".2,0,0,1"),
        "--haki-radius-sm": "5px",
        "--haki-radius-control": "5px",
        "--haki-radius-card": "5px",
        "--haki-radius-panel": "8px",
        "--haki-style-surface-bg": "var(--surface)",
        "--haki-style-overlay-bg": "var(--surface)",
        "--haki-style-surface-filter": "none",
        "--haki-style-overlay-filter": "none",
        "--haki-style-surface-border": "2px solid var(--text)",
        "--haki-style-surface-shadow": "4px 4px 0 0 var(--text)",
        "--haki-style-control-bg": "var(--surface)",
        "--haki-style-control-border": "2px solid var(--text)",
        "--haki-style-control-shadow": "3px 3px 0 0 var(--text)",
        "--haki-style-control-shadow-hover": "4px 4px 0 0 var(--text)",
        "--haki-style-control-shadow-active": "0 0 0 0 var(--text)",
        "--haki-style-control-transform-hover": "translate(-1px, -1px)",
        "--haki-style-control-transform-active": "translate(3px, 3px)",
        "--haki-style-primary-bg": "var(--ui-primary)",
        "--haki-style-input-bg": "var(--surface)",
        "--haki-style-input-shadow": "inset 0 0 0 2px var(--text)",
        // Everything is already ink, so focus uses the accent.
        "--haki-style-focus-outline": "3px solid var(--ui-primary)",
        "--haki-style-label-transform": "none",
        "--haki-style-label-tracking": "normal",
        "--haki-style-label-weight": "700",
        "--haki-style-font-display": "'Space Grotesk', 'DM Sans', var(--ui-font)",
        "--haki-style-text-shadow": "none",
        "--haki-style-page-backdrop": `radial-gradient(${mix("var(--text)", 16)} 1px, transparent 1px) 0 0 / 18px 18px, var(--bg)`,
      },
      light: {},
      dark: {},
    },
  },
  {
    id: "noir",
    status: "stable",
    name: "Noir",
    description: "Editorial monochrome. Ink on paper, hairlines, serif display type.",
    needsBackdrop: false,
    source: "Editorial monochrome systems",
    vars: {
      base: {
        ...iconsAndMotion("Sharp", 200, 0, 420, 4, "1", ".4,0,.2,1"),
        "--haki-radius-sm": "0px",
        "--haki-radius-control": "2px",
        "--haki-radius-card": "4px",
        "--haki-radius-panel": "6px",
        // Noir overrides the palette accent with ink.
        "--ui-primary": "var(--text)",
        "--ui-on-primary": "var(--bg)",
        "--ui-primary-bg": "var(--text)",
        // Gradient buttons fade ink into grey instead of keeping the brand hue.
        "--ui-gradient-to": "color-mix(in srgb, var(--text) 62%, var(--bg))",
        "--haki-accent-ink": "var(--text)",
        "--haki-accent-soft": "color-mix(in srgb, var(--text) 8%, var(--bg))",
        "--haki-style-surface-bg": "var(--surface)",
        "--haki-style-overlay-bg": "var(--surface)",
        "--haki-style-surface-filter": "none",
        "--haki-style-overlay-filter": "none",
        "--haki-style-surface-border": `1px solid ${mix("var(--text)", 18)}`,
        "--haki-style-surface-shadow": "none",
        "--haki-style-control-bg": "transparent",
        "--haki-style-control-border": `1px solid ${mix("var(--text)", 40)}`,
        "--haki-style-control-shadow": "none",
        "--haki-style-control-shadow-hover": "none",
        "--haki-style-control-shadow-active": "none",
        "--haki-style-control-transform-hover": "none",
        "--haki-style-control-transform-active": "none",
        "--haki-style-primary-bg": "var(--text)",
        "--haki-style-input-bg": "transparent",
        "--haki-style-input-shadow": `inset 0 -1px 0 ${mix("var(--text)", 45)}`,
        "--haki-style-focus-outline": "2px solid var(--text)",
        "--haki-style-label-transform": "uppercase",
        "--haki-style-label-tracking": "0.12em",
        "--haki-style-label-weight": "500",
        "--haki-style-font-display": "'Playfair Display', 'Iowan Old Style', Georgia, serif",
        "--haki-style-text-shadow": "none",
        "--haki-style-page-backdrop": "var(--bg)",
      },
      light: {},
      dark: {},
    },
  },
  {
    id: "terminal",
    status: "experimental",
    name: "Terminal",
    description: "Monospace, square corners and phosphor-green focus, like a CRT console.",
    needsBackdrop: false,
    source: "Retro terminal and CRT interfaces",
    vars: {
      base: {
        ...iconsAndMotion("Sharp", 400, 0, 120, 0, "1", "0,0,1,1"),
        "--ui-font": "'JetBrains Mono', 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
        "--haki-radius-sm": "0px",
        "--haki-radius-control": "0px",
        "--haki-radius-card": "0px",
        "--haki-radius-panel": "0px",
        "--haki-style-surface-bg": "var(--surface)",
        "--haki-style-overlay-bg": "var(--surface)",
        "--haki-style-surface-filter": "none",
        "--haki-style-overlay-filter": "none",
        "--haki-style-surface-border": `1px solid ${mix("var(--ui-primary)", 55)}`,
        "--haki-style-control-bg": "transparent",
        "--haki-style-control-border": "1px solid var(--ui-primary)",
        "--haki-style-control-shadow": "none",
        "--haki-style-control-shadow-active": "none",
        "--haki-style-control-transform-hover": "none",
        "--haki-style-control-transform-active": "none",
        "--haki-style-primary-bg": "var(--ui-primary)",
        "--haki-style-input-bg": "transparent",
        "--haki-style-input-shadow": `inset 0 0 0 1px ${mix("var(--ui-primary)", 55)}`,
        "--haki-style-focus-outline": "2px dashed var(--ui-primary)",
        "--haki-style-label-transform": "uppercase",
        "--haki-style-label-tracking": "0.05em",
        "--haki-style-label-weight": "500",
        "--haki-style-font-display": "var(--ui-font)",
      },
      light: {
        "--haki-style-surface-shadow": "none",
        "--haki-style-control-shadow-hover": "none",
        "--haki-style-text-shadow": "none",
        "--haki-style-page-backdrop": "var(--bg)",
      },
      dark: {
        "--haki-style-surface-shadow": `0 0 18px ${mix("var(--ui-primary)", 12)}`,
        "--haki-style-control-shadow-hover": `0 0 10px ${mix("var(--ui-primary)", 35)}`,
        "--haki-style-text-shadow": `0 0 4px ${mix("var(--ui-primary)", 55)}`,
        "--haki-style-page-backdrop": "repeating-linear-gradient(0deg, rgb(0 0 0 / .18) 0 1px, transparent 1px 3px), var(--bg)",
      },
    },
  },
  {
    id: "aurora",
    status: "experimental",
    name: "Aurora",
    description: "Gradient borders, gradient actions and a slow-moving colour mesh.",
    needsBackdrop: true,
    source: "Mesh-gradient interfaces",
    vars: {
      base: {
        ...iconsAndMotion("Outlined", 300, 0, 800, 16, ".98", ".16,1,.3,1"),
        ...flatText,
        "--haki-radius-sm": "10px",
        "--haki-radius-control": "12px",
        "--haki-radius-card": "16px",
        "--haki-radius-panel": "24px",
        "--haki-style-surface-border": "1px solid transparent",
        "--haki-style-surface-filter": "blur(16px) saturate(150%)",
        "--haki-style-overlay-filter": "blur(20px) saturate(150%)",
        "--haki-style-control-border": "1px solid transparent",
        "--haki-style-control-transform-hover": "translateY(-1px)",
        "--haki-style-control-transform-active": "scale(.98)",
        "--haki-style-primary-bg": `linear-gradient(135deg, var(--ui-primary), ${ACCENT})`,
        "--haki-style-focus-outline": "2px solid var(--haki-accent-ink)",
        "--haki-style-font-display": "var(--ui-font)",
        "--haki-style-label-weight": "600",
        "--haki-style-page-backdrop": mesh(55),
      },
      light: {
        "--haki-style-surface-bg": `linear-gradient(${mix("var(--surface)", 78)}, ${mix("var(--surface)", 78)}) padding-box, linear-gradient(135deg, ${mix("var(--ui-primary)", 60)}, ${mix(ACCENT, 60)}) border-box`,
        "--haki-style-overlay-bg": `linear-gradient(${mix("var(--surface)", 90)}, ${mix("var(--surface)", 90)}) padding-box, linear-gradient(135deg, ${mix("var(--ui-primary)", 60)}, ${mix(ACCENT, 60)}) border-box`,
        "--haki-style-surface-shadow": `0 10px 40px ${mix("var(--ui-primary)", 16)}`,
        "--haki-style-control-bg": `linear-gradient(${mix("var(--surface)", 85)}, ${mix("var(--surface)", 85)}) padding-box, linear-gradient(135deg, var(--ui-primary), ${ACCENT}) border-box`,
        "--haki-style-control-shadow": `0 2px 10px ${mix("var(--ui-primary)", 14)}`,
        "--haki-style-control-shadow-hover": `0 6px 20px ${mix("var(--ui-primary)", 24)}`,
        "--haki-style-control-shadow-active": `0 1px 4px ${mix("var(--ui-primary)", 18)}`,
        "--haki-style-input-bg": mix("var(--surface)", 70),
        "--haki-style-input-shadow": `inset 0 0 0 1px ${mix("var(--ui-primary)", 30)}`,
      },
      dark: {
        "--haki-style-surface-bg": `linear-gradient(${mix("var(--surface)", 72)}, ${mix("var(--surface)", 72)}) padding-box, linear-gradient(135deg, ${mix("var(--ui-primary)", 55)}, ${mix(ACCENT, 55)}) border-box`,
        "--haki-style-overlay-bg": `linear-gradient(${mix("var(--surface)", 88)}, ${mix("var(--surface)", 88)}) padding-box, linear-gradient(135deg, ${mix("var(--ui-primary)", 55)}, ${mix(ACCENT, 55)}) border-box`,
        "--haki-style-surface-shadow": `0 10px 40px ${mix("var(--ui-primary)", 20)}`,
        "--haki-style-control-bg": `linear-gradient(${mix("var(--surface)", 80)}, ${mix("var(--surface)", 80)}) padding-box, linear-gradient(135deg, var(--ui-primary), ${ACCENT}) border-box`,
        "--haki-style-control-shadow": `0 2px 10px ${mix("var(--ui-primary)", 20)}`,
        "--haki-style-control-shadow-hover": `0 6px 22px ${mix("var(--ui-primary)", 32)}`,
        "--haki-style-control-shadow-active": `0 1px 4px ${mix("var(--ui-primary)", 24)}`,
        "--haki-style-input-bg": mix("var(--bg)", 60),
        "--haki-style-input-shadow": `inset 0 0 0 1px ${mix("var(--ui-primary)", 36)}`,
      },
    },
  },
  {
    id: "skeuo",
    status: "experimental",
    name: "Skeuomorphic",
    description: "Tactile gradients, top highlights and embossed labels.",
    needsBackdrop: false,
    source: "Soft skeuomorphic interfaces",
    vars: {
      base: {
        ...iconsAndMotion("Rounded", 600, 1, 320, 6, ".97", ".3,1.2,.5,1"),
        "--haki-radius-sm": "6px",
        "--haki-radius-control": "8px",
        "--haki-radius-card": "10px",
        "--haki-radius-panel": "12px",
        "--haki-style-surface-filter": "none",
        "--haki-style-overlay-filter": "none",
        "--haki-style-surface-border": `1px solid ${mix("var(--text)", 18)}`,
        "--haki-style-control-border": `1px solid ${mix("var(--text)", 22)}`,
        "--haki-style-control-transform-hover": "none",
        "--haki-style-control-transform-active": "translateY(1px)",
        "--haki-style-primary-bg": "linear-gradient(180deg, color-mix(in srgb, var(--ui-primary) 82%, white), var(--ui-primary) 55%, color-mix(in srgb, var(--ui-primary) 88%, black))",
        "--haki-style-input-bg": "var(--bg-soft)",
        "--haki-style-focus-outline": "2px solid var(--haki-accent-ink)",
        "--haki-style-label-transform": "none",
        "--haki-style-label-tracking": "normal",
        "--haki-style-label-weight": "600",
        "--haki-style-font-display": "var(--ui-font)",
        "--haki-style-page-backdrop": "linear-gradient(180deg, var(--bg-soft), var(--bg))",
      },
      light: {
        "--haki-style-surface-bg": "linear-gradient(180deg, color-mix(in srgb, var(--surface) 92%, white), var(--surface))",
        "--haki-style-overlay-bg": "linear-gradient(180deg, color-mix(in srgb, var(--surface) 92%, white), var(--surface))",
        "--haki-style-surface-shadow": "inset 0 1px 0 rgb(255 255 255 / .6), 0 1px 0 rgb(0 0 0 / .05), 0 2px 4px rgb(0 0 0 / .12)",
        "--haki-style-control-bg": "linear-gradient(180deg, color-mix(in srgb, var(--surface) 88%, white), color-mix(in srgb, var(--surface) 94%, black))",
        "--haki-style-control-shadow": "inset 0 1px 0 rgb(255 255 255 / .7), 0 1px 2px rgb(0 0 0 / .14)",
        "--haki-style-control-shadow-hover": "inset 0 1px 0 rgb(255 255 255 / .8), 0 2px 4px rgb(0 0 0 / .16)",
        "--haki-style-control-shadow-active": "inset 0 2px 4px rgb(0 0 0 / .2)",
        "--haki-style-input-shadow": "inset 0 1px 2px rgb(0 0 0 / .14), 0 1px 0 rgb(255 255 255 / .7)",
        "--haki-style-text-shadow": "0 1px 0 rgb(255 255 255 / .6)",
      },
      dark: {
        "--haki-style-surface-bg": "linear-gradient(180deg, color-mix(in srgb, var(--surface) 92%, white), var(--surface))",
        "--haki-style-overlay-bg": "linear-gradient(180deg, color-mix(in srgb, var(--surface) 92%, white), var(--surface))",
        "--haki-style-surface-shadow": "inset 0 1px 0 rgb(255 255 255 / .08), 0 2px 6px rgb(0 0 0 / .45)",
        "--haki-style-control-bg": "linear-gradient(180deg, color-mix(in srgb, var(--surface) 88%, white), color-mix(in srgb, var(--surface) 92%, black))",
        "--haki-style-control-shadow": "inset 0 1px 0 rgb(255 255 255 / .10), 0 1px 2px rgb(0 0 0 / .5)",
        "--haki-style-control-shadow-hover": "inset 0 1px 0 rgb(255 255 255 / .14), 0 2px 4px rgb(0 0 0 / .55)",
        "--haki-style-control-shadow-active": "inset 0 2px 4px rgb(0 0 0 / .5)",
        "--haki-style-input-shadow": "inset 0 1px 2px rgb(0 0 0 / .5), 0 1px 0 rgb(255 255 255 / .06)",
        "--haki-style-text-shadow": "0 -1px 0 rgb(0 0 0 / .6)",
      },
    },
  },
];

export const DEFAULT_STYLE_ID: UiStyleId = "default";

export function getUiStyle(id: string | undefined | null): UiStyle | undefined {
  if (!id) return undefined;
  return uiStyles.find((style) => style.id === id);
}

/** The variables a style sets in `mode`. Empty for `default`. */
export function uiStyleVariables(style: UiStyle, mode: ThemeMode): Record<string, string> {
  return { ...style.vars.base, ...(mode === "dark" ? style.vars.dark : style.vars.light) };
}

/**
 * SVG filter for true Liquid Glass refraction. Chromium only: it is the one
 * engine that accepts `url()` inside `backdrop-filter`. Put the markup once
 * in the page, then add the `haki-liquid-refract` class to a floating element.
 * Other engines keep the frosted `liquid` style.
 */
export const LIQUID_GLASS_SVG =
  '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' +
  '<filter id="haki-liquid" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
  '<feTurbulence type="fractalNoise" baseFrequency="0.008 0.008" numOctaves="2" seed="92" result="noise"/>' +
  '<feGaussianBlur in="noise" stdDeviation="2" result="map"/>' +
  '<feDisplacementMap in="SourceGraphic" in2="map" scale="60" xChannelSelector="R" yChannelSelector="G"/>' +
  "</filter></svg>";

/** Styles shown in pickers and covered by visual QA, in picker order. */
export const stableStyles: readonly UiStyle[] = (
  ["default", "glass", "liquid", "clay", "brutal", "noir"] as const
).map((id) => uiStyles.find((style) => style.id === id)!);

/* ------------------------------------------------------------------------ */
/* Tunable knobs                                                             */
/* ------------------------------------------------------------------------ */

/**
 * Knobs per style. They mirror the sliders on the generator sites each
 * recipe comes from (see docs/themes/RESEARCH.md). Every knob is optional.
 * An omitted knob keeps the recipe value.
 */
export type StyleOptions = {
  glass?: {
    /** Backdrop blur in px. Default 20 (hype4 glassmorphism generator). */
    blur?: number;
    /** Surface opacity 0–1. Default .52. Clamped to at least .45 so text stays readable. */
    opacity?: number;
    /** Backdrop saturation in %. Default 160. */
    saturation?: number;
    /** White edge opacity 0–1. Default .5 (light), dark uses a fifth of it. */
    borderOpacity?: number;
    /** Drop shadow scale. Default 1. 0 removes the drop shadow. */
    depth?: number;
  };
  liquid?: {
    /** `clear` shows the backdrop. `tinted` washes surfaces with the primary. Default `clear`. */
    material?: "clear" | "tinted";
    /** Surface opacity 0–1. Default .3. */
    tint?: number;
    /** Backdrop blur in px. Default 8. */
    blur?: number;
    /** Backdrop saturation in %. Default 180. */
    saturation?: number;
    /** Specular rim strength 0–1. Default .75. */
    specular?: number;
    /** True SVG refraction on overlays. Chromium only, others keep the frost. Default false. */
    refraction?: boolean;
  };
  clay?: {
    /** Card radius in px. Controls use .7×, panels 1.25×. Default 26. */
    radius?: number;
    /** Puffiness. Scales every shadow offset. Default 8. */
    depth?: number;
    /** Shadow colour. Default: the primary mixed with white (light) or black (dark). */
    shadowColor?: string;
  };
  brutal?: {
    /** Outline width in px. Default 2. */
    borderWidth?: number;
    /** Hard shadow x offset in px. Default 4 on surfaces, 3 on controls. */
    shadowX?: number;
    /** Hard shadow y offset in px. Default 4 on surfaces, 3 on controls. */
    shadowY?: number;
    /** Radius in px for every role. Default 5. */
    radius?: number;
    /** `sink` presses into the shadow, `lift` rises out of it, `none` stays put. Default `sink`. */
    press?: "sink" | "lift" | "none";
  };
  noir?: {
    /** Serif display type for headings. Default true. */
    serifDisplay?: boolean;
    /** Radius in px for every role. Default 0–6 by role. */
    radius?: number;
    /** Uppercase, tracked labels. Default true. */
    uppercaseLabels?: boolean;
    /** One accent for focus rings. `none` keeps ink. Default `none`. */
    accent?: string;
  };
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const px = (value: number) => `${Math.round(value * 100) / 100}px`;
const pct = (value: number) => Math.round(value * 100);

/**
 * Variables for the knobs a theme sets on its active style. Returns `{}` when
 * the style has no knobs set, so an untuned style equals its recipe.
 */
export function uiStyleKnobs(
  style: UiStyle,
  options: StyleOptions | undefined,
  mode: ThemeMode,
): Record<string, string> {
  const dark = mode === "dark";
  const out: Record<string, string> = {};

  if (style.id === "glass" && options?.glass) {
    const o = options.glass;
    const blur = o.blur ?? 20;
    const saturation = o.saturation ?? 160;
    if (o.blur !== undefined || o.saturation !== undefined) {
      out["--haki-style-surface-filter"] = `blur(${px(blur)}) saturate(${saturation}%)`;
      out["--haki-style-overlay-filter"] = `blur(${px(blur + 4)}) saturate(${saturation + 10}%)`;
    }
    if (o.opacity !== undefined) {
      const opacity = clamp(o.opacity, 0.45, 1);
      out["--haki-style-surface-bg"] = mix("var(--surface)", pct(opacity));
      out["--haki-style-overlay-bg"] = mix("var(--surface)", pct(clamp(opacity + 0.22, 0, 1)));
      out["--haki-style-control-bg"] = mix("var(--surface)", pct(clamp(opacity - 0.07, 0.38, 1)));
    }
    if (o.borderOpacity !== undefined) {
      const edge = clamp(o.borderOpacity, 0, 1) * (dark ? 0.2 : 1);
      out["--haki-style-surface-border"] = `1px solid rgb(255 255 255 / ${edge.toFixed(2)})`;
      out["--haki-style-control-border"] = `1px solid rgb(255 255 255 / ${clamp(edge * 1.1, 0, 1).toFixed(2)})`;
    }
    if (o.depth !== undefined) {
      const d = Math.max(0, o.depth);
      const ink = dark ? "rgb(0 0 0 / .35)" : "rgb(15 23 42 / .10)";
      const hi = dark ? ".12" : ".6";
      const lo = dark ? ".04" : ".12";
      out["--haki-style-surface-shadow"] = `0 ${px(8 * d)} ${px(32 * d)} ${ink}, inset 0 1px 0 rgb(255 255 255 / ${hi}), inset 0 -1px 0 rgb(255 255 255 / ${lo})`;
    }
  }

  if (style.id === "liquid" && options?.liquid) {
    const o = options.liquid;
    const tint = clamp(o.tint ?? 0.3, 0.1, 1);
    const base =
      o.material === "tinted" ? "color-mix(in oklab, var(--ui-primary) 22%, var(--surface))" : "var(--surface)";
    if (o.tint !== undefined || o.material !== undefined) {
      out["--haki-style-surface-bg"] = mix(base, pct(tint + (dark ? 0.04 : 0)));
      out["--haki-style-overlay-bg"] = mix(base, pct(clamp(tint + 0.28, 0, 1)));
      out["--haki-style-control-bg"] = mix(base, pct(clamp(tint - 0.02, 0.1, 1)));
    }
    if (o.blur !== undefined || o.saturation !== undefined) {
      const blur = o.blur ?? (dark ? 10 : 8);
      const saturation = o.saturation ?? 180;
      const brightness = dark ? ".92" : "1.06";
      out["--haki-style-surface-filter"] = `blur(${px(blur)}) saturate(${saturation}%) brightness(${brightness})`;
      out["--haki-style-overlay-filter"] = `blur(${px(blur + 6)}) saturate(${saturation}%) brightness(${brightness})`;
    }
    if (o.specular !== undefined) {
      const s = clamp(o.specular, 0, 1) * (dark ? 0.34 : 1);
      const drop = dark ? "0 6px 24px rgb(0 0 0 / .45)" : "0 6px 24px rgb(15 23 42 / .16)";
      out["--haki-style-surface-shadow"] = `inset 1px 1px 0 rgb(255 255 255 / ${s.toFixed(2)}), inset 0 0 5px rgb(255 255 255 / ${(s * 0.73).toFixed(2)}), inset -1px -1px 0 rgb(255 255 255 / ${(s * 0.2).toFixed(2)}), ${drop}`;
    }
  }

  if (style.id === "clay" && options?.clay) {
    const o = options.clay;
    if (o.radius !== undefined) {
      const r = Math.max(0, o.radius);
      out["--haki-radius-sm"] = px(r * 0.55);
      out["--haki-radius-control"] = px(r * 0.7);
      out["--haki-radius-card"] = px(r);
      out["--haki-radius-panel"] = px(r * 1.25);
    }
    if (o.shadowColor) out["--haki-style-tint"] = o.shadowColor;
    if (o.depth !== undefined) {
      const k = Math.max(0, o.depth) / 8;
      const t = "var(--haki-style-tint)";
      if (dark) {
        out["--haki-style-surface-shadow"] = `${px(14 * k)} ${px(14 * k)} ${px(32 * k)} rgb(0 0 0 / .5), inset ${px(-6 * k)} ${px(-6 * k)} ${px(14 * k)} ${mix(t, 60)}, inset 0 ${px(8 * k)} ${px(20 * k)} rgb(255 255 255 / .10)`;
        out["--haki-style-control-shadow"] = `${px(5 * k)} ${px(5 * k)} ${px(12 * k)} rgb(0 0 0 / .45), inset ${px(-3 * k)} ${px(-3 * k)} ${px(8 * k)} ${mix(t, 60)}, inset 0 ${px(3 * k)} ${px(8 * k)} rgb(255 255 255 / .14)`;
      } else {
        out["--haki-style-surface-shadow"] = `${px(18 * k)} ${px(18 * k)} ${px(40 * k)} ${mix(t, 45)}, inset ${px(-8 * k)} ${px(-8 * k)} ${px(16 * k)} ${mix(t, 55)}, inset 0 ${px(11 * k)} ${px(28 * k)} rgb(255 255 255 / .9)`;
        out["--haki-style-control-shadow"] = `${px(6 * k)} ${px(6 * k)} ${px(14 * k)} ${mix(t, 50)}, inset ${px(-4 * k)} ${px(-4 * k)} ${px(8 * k)} ${mix(t, 55)}, inset 0 ${px(4 * k)} ${px(10 * k)} rgb(255 255 255 / .75)`;
      }
    }
  }

  if (style.id === "brutal" && options?.brutal) {
    const o = options.brutal;
    if (o.borderWidth !== undefined) {
      const w = px(Math.max(1, o.borderWidth));
      out["--haki-style-surface-border"] = `${w} solid var(--text)`;
      out["--haki-style-control-border"] = `${w} solid var(--text)`;
      out["--haki-style-input-shadow"] = `inset 0 0 0 ${w} var(--text)`;
    }
    if (o.radius !== undefined) {
      const r = px(Math.max(0, o.radius));
      for (const role of ["sm", "control", "card"]) out[`--haki-radius-${role}`] = r;
      out["--haki-radius-panel"] = px(Math.max(0, o.radius) * 1.6);
    }
    if (o.shadowX !== undefined || o.shadowY !== undefined || o.press !== undefined) {
      const x = o.shadowX ?? 4;
      const y = o.shadowY ?? 4;
      const cx = Math.round(x * 0.75);
      const cy = Math.round(y * 0.75);
      const press = o.press ?? "sink";
      out["--haki-style-surface-shadow"] = `${px(x)} ${px(y)} 0 0 var(--text)`;
      out["--haki-style-control-shadow"] = `${px(cx)} ${px(cy)} 0 0 var(--text)`;
      if (press === "sink") {
        out["--haki-style-control-shadow-hover"] = `${px(cx + 1)} ${px(cy + 1)} 0 0 var(--text)`;
        out["--haki-style-control-transform-hover"] = "translate(-1px, -1px)";
        out["--haki-style-control-shadow-active"] = "0 0 0 0 var(--text)";
        out["--haki-style-control-transform-active"] = `translate(${px(cx)}, ${px(cy)})`;
      } else if (press === "lift") {
        out["--haki-style-control-shadow-hover"] = `${px(cx * 2)} ${px(cy * 2)} 0 0 var(--text)`;
        out["--haki-style-control-transform-hover"] = `translate(${px(-cx)}, ${px(-cy)})`;
        out["--haki-style-control-shadow-active"] = `${px(cx)} ${px(cy)} 0 0 var(--text)`;
        out["--haki-style-control-transform-active"] = "none";
      } else {
        out["--haki-style-control-shadow-hover"] = out["--haki-style-control-shadow"];
        out["--haki-style-control-shadow-active"] = out["--haki-style-control-shadow"];
        out["--haki-style-control-transform-hover"] = "none";
        out["--haki-style-control-transform-active"] = "none";
      }
    }
  }

  if (style.id === "noir" && options?.noir) {
    const o = options.noir;
    if (o.serifDisplay === false) out["--haki-style-font-display"] = "var(--ui-font)";
    if (o.radius !== undefined) {
      const r = px(Math.max(0, o.radius));
      for (const role of ["sm", "control", "card", "panel"]) out[`--haki-radius-${role}`] = r;
    }
    if (o.uppercaseLabels === false) {
      out["--haki-style-label-transform"] = "none";
      out["--haki-style-label-tracking"] = "normal";
    }
    if (o.accent && o.accent !== "none") {
      out["--haki-style-focus-outline"] = `2px solid ${o.accent}`;
      out["--haki-style-noir-accent"] = o.accent;
    }
  }

  return out;
}
