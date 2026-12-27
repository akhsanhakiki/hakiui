---
name: hakiui-liquid
description: Build UI in the Liquid Glass style with HakiUI (liquid glass, apple liquid glass, ios 26, visionos, refraction, specular glass, glass capsule). Use when a request mentions liquid glass, apple liquid glass, ios 26, or when a project sets style "liquid" / data-haki-style="liquid".
---

# HakiUI Liquid Glass

Apple-style Liquid Glass: clearer than frosted glass, pill-shaped controls, a bright specular rim, a soft drop shadow and a springy press. Optional true refraction in Chromium.

Style id: `liquid`. Works with every palette and accent, in light and dark mode. Needs a colourful page backdrop.

## Apply it

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "liquid",
    styleOptions: {"liquid":{"material":"tinted","tint":0.4}},
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="liquid" styleOptions={{"liquid":{"material":"tinted","tint":0.4}}}>
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html data-haki-style="liquid">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.13.1/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.13.1/dist/themes.css" />
  </head>
```

Components restyle themselves: buttons, inputs, menus, popovers, modals, drawers, cards, tables, tabs, chips, tooltips and charts read the style variables. Do not hand-style them with className. Load hakiui.css (or styles.css with Tailwind v4); it includes presets.css, the rules that map the variables onto components.

## When to use
- Floating controls: tab bars, toolbars, segmented controls, FABs, media controls.
- Showcase and marketing surfaces over rich imagery.

## When not to
- Dense data UI and long forms: the low blur makes text over busy backdrops hard to read.
- Many refracting elements at once: the SVG displacement filter is expensive.

## Composition rules
- Controls become capsules (radius 999px). Cards and panels use 24–32px radius.
- Light liquid glass has no edge line; dark liquid glass gets a white hairline rim so edges read on dark pages.
- Put long text on an opaque inner layer (a Card inside the glass panel) rather than straight on the glass.
- True refraction is opt-in: set styleOptions.liquid.refraction (adds data-haki-refract) or put class `haki-liquid-refract` on a floating element, and render LIQUID_GLASS_SVG once in the page. Only Chromium applies it; other browsers keep the frosted look.

## Type
Inter or SF Pro, weight 600 for labels.

## Accessibility
- Same transparency and contrast fallbacks as glass, applied automatically.
- The spring press (scale .96 then 1.02) is removed under reduced motion.
- Reduced motion (OS setting, or theme motion "reduced" or "none") removes hover lifts and press transforms.

## Tune it (`styleOptions.liquid`)
| Knob | Type | Default | Effect |
|---|---|---|---|
| `material` | "clear" | "tinted" | "clear" | Tinted washes surfaces with the primary colour. |
| `tint` | 0–1 | .3 | Surface opacity. onemorethink uses .85 on light and .62 on dark pages for content glass. |
| `blur` | number (px) | 8 (light), 10 (dark) | Backdrop blur. Liquid glass is clearer than frosted glass. |
| `saturation` | number (%) | 180 | Backdrop saturation. |
| `specular` | 0–1 | .75 | Strength of the specular rim and inner glow. |
| `refraction` | boolean | false | SVG displacement refraction on overlays. Chromium only. |

## Variables
Set on the theme root by HakiProvider or by `[data-haki-style="liquid"]` in themes.css. Override any of them in CSS for one-off tuning.

| Variable | Light | Dark |
|---|---|---|
| `--haki-style-icon-family` | `"HakiUI Icons Rounded"` | same |
| `--haki-style-icon-weight` | `300` | same |
| `--haki-style-icon-fill` | `0` | same |
| `--haki-style-motion-duration` | `700ms` | same |
| `--haki-style-motion-distance` | `14px` | same |
| `--haki-style-motion-scale` | `.94` | same |
| `--haki-style-motion-ease` | `cubic-bezier(.34,1.4,.64,1)` | same |
| `--haki-style-label-transform` | `none` | same |
| `--haki-style-label-tracking` | `normal` | same |
| `--haki-style-label-weight` | `600` | same |
| `--haki-style-text-shadow` | `none` | same |
| `--haki-radius-sm` | `14px` | same |
| `--haki-radius-control` | `999px` | same |
| `--haki-radius-card` | `24px` | same |
| `--haki-radius-panel` | `32px` | same |
| `--haki-style-control-transform-hover` | `scale(1.02)` | same |
| `--haki-style-control-transform-active` | `scale(.96)` | same |
| `--haki-style-primary-bg` | `color-mix(in oklab, var(--ui-primary) 88%, transparent)` | same |
| `--haki-style-focus-outline` | `2px solid var(--haki-accent-ink)` | same |
| `--haki-style-font-display` | `var(--ui-font)` | same |
| `--haki-style-page-backdrop` | `radial-gradient(at 12% 18%, color-mix(in oklab, var(--ui-primary) 46%, transparent) 0, transparent 46%), radial-gradient(at 86% 12%, color-mix(in oklab, var(--ui-accent, var(--ui-gradient-to)) 46%, transparent) 0, transparent 44%), radial-gradient(at 62% 92%, color-mix(in oklab, var(--ui-info, var(--ui-primary)) 46%, transparent) 0, transparent 50%), var(--bg)` | same |
| `--haki-style-surface-bg` | `color-mix(in oklab, var(--surface) 30%, transparent)` | `color-mix(in oklab, var(--surface) 34%, transparent)` |
| `--haki-style-overlay-bg` | `color-mix(in oklab, var(--surface) 58%, transparent)` | `color-mix(in oklab, var(--surface) 62%, transparent)` |
| `--haki-style-surface-filter` | `blur(8px) saturate(180%) brightness(1.06)` | `blur(10px) saturate(180%) brightness(.92)` |
| `--haki-style-overlay-filter` | `blur(14px) saturate(180%) brightness(1.06)` | `blur(16px) saturate(180%) brightness(.92)` |
| `--haki-style-surface-shadow` | `inset 1px 1px 0 rgb(255 255 255 / .75), inset 0 0 5px rgb(255 255 255 / .55), inset -1px -1px 0 rgb(255 255 255 / .15), 0 6px 24px rgb(15 23 42 / .16)` | `inset 1px 1px 0 rgb(255 255 255 / .25), inset 0 0 5px rgb(255 255 255 / .12), inset -1px -1px 0 rgb(255 255 255 / .06), 0 6px 24px rgb(0 0 0 / .45)` |
| `--haki-style-control-bg` | `color-mix(in oklab, var(--surface) 28%, transparent)` | `color-mix(in oklab, var(--surface) 30%, transparent)` |
| `--haki-style-control-shadow` | `inset 1px 1px 0 rgb(255 255 255 / .8), inset 0 0 4px rgb(255 255 255 / .5), inset -1px -1px 0 rgb(255 255 255 / .2), 0 3px 12px rgb(15 23 42 / .12)` | `inset 1px 1px 0 rgb(255 255 255 / .28), inset 0 0 4px rgb(255 255 255 / .12), inset -1px -1px 0 rgb(255 255 255 / .06), 0 3px 12px rgb(0 0 0 / .35)` |
| `--haki-style-control-shadow-hover` | `inset 1px 1px 0 rgb(255 255 255 / .9), inset 0 0 6px rgb(255 255 255 / .6), inset -1px -1px 0 rgb(255 255 255 / .25), 0 6px 18px rgb(15 23 42 / .16)` | `inset 1px 1px 0 rgb(255 255 255 / .36), inset 0 0 6px rgb(255 255 255 / .16), inset -1px -1px 0 rgb(255 255 255 / .08), 0 6px 18px rgb(0 0 0 / .42)` |
| `--haki-style-control-shadow-active` | `inset 1px 1px 0 rgb(255 255 255 / .6), inset 0 0 8px rgb(255 255 255 / .4), 0 2px 6px rgb(15 23 42 / .10)` | `inset 1px 1px 0 rgb(255 255 255 / .2), inset 0 0 8px rgb(255 255 255 / .1), 0 2px 6px rgb(0 0 0 / .35)` |
| `--haki-style-input-bg` | `color-mix(in oklab, var(--surface) 26%, transparent)` | `color-mix(in oklab, var(--bg) 34%, transparent)` |
| `--haki-style-input-shadow` | `inset 1px 1px 0 rgb(255 255 255 / .7), inset -1px -1px 0 rgb(255 255 255 / .2)` | `inset 1px 1px 0 rgb(255 255 255 / .2), inset -1px -1px 0 rgb(255 255 255 / .05)` |
| `--haki-style-surface-border` | `1px solid transparent` | `1px solid rgb(255 255 255 / .18)` |
| `--haki-style-control-border` | `1px solid transparent` | `1px solid rgb(255 255 255 / .14)` |

Source: liquidglass.onemorethink.dev (MIT) and the CSS/SVG refraction technique. Research: docs/themes/RESEARCH.md. Overview of every style, palette and accent: ai/THEMES.md.
