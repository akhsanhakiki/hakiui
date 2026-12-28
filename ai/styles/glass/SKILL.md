---
name: hakiui-glass
description: Build UI in the Glassmorphism style with HakiUI (glassmorphism, glass, frosted glass, frosted, translucent, blur panels, acrylic). Use when a request mentions glassmorphism, glass, frosted glass, or when a project sets style "glass" / data-haki-style="glass".
---

# HakiUI Glassmorphism

Frosted, translucent panels that blur a colourful backdrop. White hairline edges and a top highlight make each panel read as a sheet of glass.

Style id: `glass`. Works with every palette and accent, in light and dark mode. Needs a colourful page backdrop.

## Apply it

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "glass",
    styleOptions: {"glass":{"blur":16,"opacity":0.6}},
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="glass" styleOptions={{"glass":{"blur":16,"opacity":0.6}}}>
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html data-haki-style="glass">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/themes.css" />
  </head>
```

Components restyle themselves: buttons, inputs, menus, popovers, modals, drawers, cards, tables, tabs, chips, tooltips and charts read the style variables. Do not hand-style them with className. Load hakiui.css (or styles.css with Tailwind v4); it includes presets.css, the rules that map the variables onto components.

## When to use
- Marketing pages, hero sections, dashboards over imagery or gradients.
- Floating chrome: nav bars, command menus, popovers, modals.

## When not to
- Flat white or flat black pages: glass needs colour behind it or it looks like a grey box.
- Long tables, feeds and lists of cards: backdrop-filter repaints what is behind each element and gets slow.

## Composition rules
- Give the page a backdrop: set the style on <html> (the body gets --haki-style-page-backdrop), or add class `haki-page-backdrop` to your app shell. Photos and gradient meshes work too.
- Stack at most two glass layers (for example a card and the menu that opens from it). Nested cards inside a glass card turn their blur off automatically.
- Keep text on surfaces at opacity .5 or more. The opacity knob is clamped to .45.
- Primary buttons stay solid colour so the main action reads at a glance.

## Type
Inter or SF Pro, weight 500–600.

## Accessibility
- Contrast depends on what is behind the glass. Check text against the busiest part of the backdrop, not the average.
- presets.css makes surfaces opaque under prefers-reduced-transparency, prefers-contrast: more and in browsers without backdrop-filter. Do not remove those rules.
- Edges are white hairlines; under high contrast they become 1.5px solid --text.
- Reduced motion (OS setting, or theme motion "reduced" or "none") removes hover lifts and press transforms.

## Tune it (`styleOptions.glass`)
| Knob | Type | Default | Effect |
|---|---|---|---|
| `blur` | number (px) | 20 | Backdrop blur. hype4 generator default. |
| `opacity` | 0–1 | .52 | Surface fill. Clamped to at least .45 so text stays readable. |
| `saturation` | number (%) | 160 | Backdrop saturation. Higher makes colours behind the glass glow. |
| `borderOpacity` | 0–1 | .5 | White edge opacity. Dark mode uses a fifth of it. |
| `depth` | number | 1 | Drop shadow scale. 0 removes the drop shadow. |

## Variables
Set on the theme root by HakiProvider or by `[data-haki-style="glass"]` in themes.css. Override any of them in CSS for one-off tuning.

| Variable | Light | Dark |
|---|---|---|
| `--haki-style-icon-family` | `"HakiUI Icons Rounded"` | same |
| `--haki-style-icon-weight` | `300` | same |
| `--haki-style-icon-fill` | `0` | same |
| `--haki-style-motion-duration` | `600ms` | same |
| `--haki-style-motion-distance` | `10px` | same |
| `--haki-style-motion-scale` | `.97` | same |
| `--haki-style-motion-ease` | `cubic-bezier(.16,1,.3,1)` | same |
| `--haki-style-label-transform` | `none` | same |
| `--haki-style-label-tracking` | `normal` | same |
| `--haki-style-label-weight` | `500` | same |
| `--haki-style-text-shadow` | `none` | same |
| `--haki-radius-sm` | `10px` | same |
| `--haki-radius-control` | `12px` | same |
| `--haki-radius-card` | `16px` | same |
| `--haki-radius-panel` | `20px` | same |
| `--haki-style-surface-filter` | `blur(20px) saturate(160%)` | same |
| `--haki-style-overlay-filter` | `blur(24px) saturate(170%)` | same |
| `--haki-style-control-transform-hover` | `none` | same |
| `--haki-style-control-transform-active` | `scale(.98)` | same |
| `--haki-style-primary-bg` | `color-mix(in oklab, var(--ui-primary) 92%, transparent)` | same |
| `--haki-style-focus-outline` | `2px solid var(--haki-accent-ink)` | same |
| `--haki-style-font-display` | `var(--ui-font)` | same |
| `--haki-style-page-backdrop` | `radial-gradient(at 12% 18%, color-mix(in oklab, var(--ui-primary) 38%, transparent) 0, transparent 46%), radial-gradient(at 86% 12%, color-mix(in oklab, var(--ui-accent, var(--ui-gradient-to)) 38%, transparent) 0, transparent 44%), radial-gradient(at 62% 92%, color-mix(in oklab, var(--ui-info, var(--ui-primary)) 38%, transparent) 0, transparent 50%), var(--bg)` | same |
| `--haki-style-surface-bg` | `color-mix(in oklab, var(--surface) 52%, transparent)` | `color-mix(in oklab, var(--surface) 46%, transparent)` |
| `--haki-style-overlay-bg` | `color-mix(in oklab, var(--surface) 74%, transparent)` | `color-mix(in oklab, var(--surface) 72%, transparent)` |
| `--haki-style-surface-border` | `1px solid rgb(255 255 255 / .5)` | `1px solid rgb(255 255 255 / .10)` |
| `--haki-style-surface-shadow` | `0 8px 32px rgb(15 23 42 / .10), inset 0 1px 0 rgb(255 255 255 / .6), inset 0 -1px 0 rgb(255 255 255 / .12)` | `0 8px 32px rgb(0 0 0 / .35), inset 0 1px 0 rgb(255 255 255 / .12), inset 0 -1px 0 rgb(255 255 255 / .04)` |
| `--haki-style-control-bg` | `color-mix(in oklab, var(--surface) 45%, transparent)` | `color-mix(in oklab, var(--surface) 40%, transparent)` |
| `--haki-style-control-border` | `1px solid rgb(255 255 255 / .55)` | `1px solid rgb(255 255 255 / .12)` |
| `--haki-style-control-shadow` | `0 2px 8px rgb(15 23 42 / .06), inset 0 1px 0 rgb(255 255 255 / .55)` | `0 2px 8px rgb(0 0 0 / .25), inset 0 1px 0 rgb(255 255 255 / .10)` |
| `--haki-style-control-shadow-hover` | `0 4px 14px rgb(15 23 42 / .10), inset 0 1px 0 rgb(255 255 255 / .7)` | `0 4px 14px rgb(0 0 0 / .32), inset 0 1px 0 rgb(255 255 255 / .16)` |
| `--haki-style-control-shadow-active` | `0 1px 4px rgb(15 23 42 / .08), inset 0 1px 0 rgb(255 255 255 / .4)` | `0 1px 4px rgb(0 0 0 / .3), inset 0 1px 0 rgb(255 255 255 / .06)` |
| `--haki-style-input-bg` | `color-mix(in oklab, var(--surface) 40%, transparent)` | `color-mix(in oklab, var(--bg) 40%, transparent)` |
| `--haki-style-input-shadow` | `inset 0 0 0 1px rgb(255 255 255 / .55)` | `inset 0 0 0 1px rgb(255 255 255 / .10)` |

Source: hype4.academy glassmorphism generator (blur 20, refraction .15, depth 10). Research: docs/themes/RESEARCH.md. Overview of every style, palette and accent: ai/THEMES.md.
