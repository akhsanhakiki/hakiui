---
name: hakiui-brutal
description: Build UI in the Neo-brutalism style with HakiUI (neo-brutalism, neobrutalism, brutalism, brutalist, neubrutalism, bold borders, hard shadow). Use when a request mentions neo-brutalism, neobrutalism, brutalism, or when a project sets style "brutal" / data-haki-style="brutal".
---

# HakiUI Neo-brutalism

Neo-brutalism: thick ink outlines, hard offset shadows with no blur, flat saturated colour and buttons that physically press into their shadow.

Style id: `brutal`. Works with every palette and accent, in light and dark mode.

## Apply it

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "brutal", accent: "amber",
    styleOptions: {"brutal":{"radius":0,"shadowX":6,"shadowY":6}},
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="brutal" accent="amber" styleOptions={{"brutal":{"radius":0,"shadowX":6,"shadowY":6}}}>
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html data-haki-style="brutal" data-haki-accent="amber">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/themes.css" />
  </head>
```

Components restyle themselves: buttons, inputs, menus, popovers, modals, drawers, cards, tables, tabs, chips, tooltips and charts read the style variables. Do not hand-style them with className. Load hakiui.css (or styles.css with Tailwind v4); it includes presets.css, the rules that map the variables onto components.

## When to use
- Indie products, portfolios, creative tools, developer tools with personality.
- Landing pages that need to stand out; pricing and feature grids.

## When not to
- Products that need to feel quiet or premium.
- Very dense UIs: 2px outlines on every row get noisy; use borderWidth 1.5 or keep tables in default style.

## Composition rules
- Use one loud accent per view. Pair it with plenty of --surface white (or near-black in dark mode).
- Buttons sink into their shadow on press (translate by the shadow offset, shadow to zero). press: "lift" reverses it.
- Ink is --text, so dark mode flips outlines and shadows to near-white automatically.
- Badges get an ink border; chart bars get a 2px ink stroke.

## Type
Space Grotesk, Archivo Black, Lexend Mega or Public Sans, with heavy headings (700). The style sets --haki-style-font-display to Space Grotesk with fallbacks.

## Accessibility
- High contrast by nature. Keep saturated fills light enough (HSL lightness 60% or more) for black text at 4.5:1.
- Focus is a 3px accent outline, because everything else is already ink.
- Under reduced motion the press translate is removed; the shadow change stays.
- Reduced motion (OS setting, or theme motion "reduced" or "none") removes hover lifts and press transforms.

## Tune it (`styleOptions.brutal`)
| Knob | Type | Default | Effect |
|---|---|---|---|
| `borderWidth` | number (px) | 2 | Outline width on surfaces, controls and inputs. |
| `shadowX` | number (px) | 4 | Hard shadow x offset on surfaces. Controls use .75×. |
| `shadowY` | number (px) | 4 | Hard shadow y offset on surfaces. Controls use .75×. |
| `radius` | number (px) | 5 | Radius for every role; panels use 1.6×. 0 for pure brutalism. |
| `press` | "sink" | "lift" | "none" | "sink" | How controls react to hover and press. |

## Variables
Set on the theme root by HakiProvider or by `[data-haki-style="brutal"]` in themes.css. Override any of them in CSS for one-off tuning.

| Variable | Light | Dark |
|---|---|---|
| `--haki-style-icon-family` | `"HakiUI Icons Sharp"` | same |
| `--haki-style-icon-weight` | `700` | same |
| `--haki-style-icon-fill` | `0` | same |
| `--haki-style-motion-duration` | `180ms` | same |
| `--haki-style-motion-distance` | `8px` | same |
| `--haki-style-motion-scale` | `1` | same |
| `--haki-style-motion-ease` | `cubic-bezier(.2,0,0,1)` | same |
| `--haki-radius-sm` | `5px` | same |
| `--haki-radius-control` | `5px` | same |
| `--haki-radius-card` | `5px` | same |
| `--haki-radius-panel` | `8px` | same |
| `--haki-style-surface-bg` | `var(--surface)` | same |
| `--haki-style-overlay-bg` | `var(--surface)` | same |
| `--haki-style-surface-filter` | `none` | same |
| `--haki-style-overlay-filter` | `none` | same |
| `--haki-style-surface-border` | `2px solid var(--text)` | same |
| `--haki-style-surface-shadow` | `4px 4px 0 0 var(--text)` | same |
| `--haki-style-control-bg` | `var(--surface)` | same |
| `--haki-style-control-border` | `2px solid var(--text)` | same |
| `--haki-style-control-shadow` | `3px 3px 0 0 var(--text)` | same |
| `--haki-style-control-shadow-hover` | `4px 4px 0 0 var(--text)` | same |
| `--haki-style-control-shadow-active` | `0 0 0 0 var(--text)` | same |
| `--haki-style-control-transform-hover` | `translate(-1px, -1px)` | same |
| `--haki-style-control-transform-active` | `translate(3px, 3px)` | same |
| `--haki-style-primary-bg` | `var(--ui-primary)` | same |
| `--haki-style-input-bg` | `var(--surface)` | same |
| `--haki-style-input-shadow` | `inset 0 0 0 2px var(--text)` | same |
| `--haki-style-focus-outline` | `3px solid var(--ui-primary)` | same |
| `--haki-style-label-transform` | `none` | same |
| `--haki-style-label-tracking` | `normal` | same |
| `--haki-style-label-weight` | `700` | same |
| `--haki-style-font-display` | `'Space Grotesk', 'DM Sans', var(--ui-font)` | same |
| `--haki-style-text-shadow` | `none` | same |
| `--haki-style-page-backdrop` | `radial-gradient(color-mix(in oklab, var(--text) 16%, transparent) 1px, transparent 1px) 0 0 / 18px 18px, var(--bg)` | same |

Source: neobrutalism.dev (ekmas/neobrutalism-components). Research: docs/themes/RESEARCH.md. Overview of every style, palette and accent: ai/THEMES.md.
