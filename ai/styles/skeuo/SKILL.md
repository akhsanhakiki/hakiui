---
name: hakiui-skeuo
description: Build UI in the Skeuomorphic style with HakiUI (skeuomorphism, skeuomorphic, tactile, embossed). Use when a request mentions skeuomorphism, skeuomorphic, tactile, or when a project sets style "skeuo" / data-haki-style="skeuo".
---

# HakiUI Skeuomorphic (experimental)

Experimental. Tactile gradients, top highlights, embossed labels and pressable controls.

Style id: `skeuo`. Works with every palette and accent, in light and dark mode.

## Apply it

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "skeuo"
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="skeuo">
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html data-haki-style="skeuo">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.13.1/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.13.1/dist/themes.css" />
  </head>
```

Components restyle themselves: buttons, inputs, menus, popovers, modals, drawers, cards, tables, tabs, chips, tooltips and charts read the style variables. Do not hand-style them with className. Load hakiui.css (or styles.css with Tailwind v4); it includes presets.css, the rules that map the variables onto components.

## When to use
- Audio tools, hardware-like controls, nostalgic products.

## When not to
- Minimal or editorial brands.

## Composition rules
- Keep gradients subtle; let shadows, not colour, carry depth.

## Type
Inter or SF Pro.

## Accessibility
- Embossed text shadows turn off under prefers-contrast: more.
- Reduced motion (OS setting, or theme motion "reduced" or "none") removes hover lifts and press transforms.

## Tune it (`styleOptions.skeuo`)
No knobs. Override the `--haki-style-*` variables directly.

## Variables
Set on the theme root by HakiProvider or by `[data-haki-style="skeuo"]` in themes.css. Override any of them in CSS for one-off tuning.

| Variable | Light | Dark |
|---|---|---|
| `--haki-style-icon-family` | `"HakiUI Icons Rounded"` | same |
| `--haki-style-icon-weight` | `600` | same |
| `--haki-style-icon-fill` | `1` | same |
| `--haki-style-motion-duration` | `320ms` | same |
| `--haki-style-motion-distance` | `6px` | same |
| `--haki-style-motion-scale` | `.97` | same |
| `--haki-style-motion-ease` | `cubic-bezier(.3,1.2,.5,1)` | same |
| `--haki-radius-sm` | `6px` | same |
| `--haki-radius-control` | `8px` | same |
| `--haki-radius-card` | `10px` | same |
| `--haki-radius-panel` | `12px` | same |
| `--haki-style-surface-filter` | `none` | same |
| `--haki-style-overlay-filter` | `none` | same |
| `--haki-style-surface-border` | `1px solid color-mix(in oklab, var(--text) 18%, transparent)` | same |
| `--haki-style-control-border` | `1px solid color-mix(in oklab, var(--text) 22%, transparent)` | same |
| `--haki-style-control-transform-hover` | `none` | same |
| `--haki-style-control-transform-active` | `translateY(1px)` | same |
| `--haki-style-primary-bg` | `linear-gradient(180deg, color-mix(in srgb, var(--ui-primary) 82%, white), var(--ui-primary) 55%, color-mix(in srgb, var(--ui-primary) 88%, black))` | same |
| `--haki-style-input-bg` | `var(--bg-soft)` | same |
| `--haki-style-focus-outline` | `2px solid var(--haki-accent-ink)` | same |
| `--haki-style-label-transform` | `none` | same |
| `--haki-style-label-tracking` | `normal` | same |
| `--haki-style-label-weight` | `600` | same |
| `--haki-style-font-display` | `var(--ui-font)` | same |
| `--haki-style-page-backdrop` | `linear-gradient(180deg, var(--bg-soft), var(--bg))` | same |
| `--haki-style-surface-bg` | `linear-gradient(180deg, color-mix(in srgb, var(--surface) 92%, white), var(--surface))` | same |
| `--haki-style-overlay-bg` | `linear-gradient(180deg, color-mix(in srgb, var(--surface) 92%, white), var(--surface))` | same |
| `--haki-style-surface-shadow` | `inset 0 1px 0 rgb(255 255 255 / .6), 0 1px 0 rgb(0 0 0 / .05), 0 2px 4px rgb(0 0 0 / .12)` | `inset 0 1px 0 rgb(255 255 255 / .08), 0 2px 6px rgb(0 0 0 / .45)` |
| `--haki-style-control-bg` | `linear-gradient(180deg, color-mix(in srgb, var(--surface) 88%, white), color-mix(in srgb, var(--surface) 94%, black))` | `linear-gradient(180deg, color-mix(in srgb, var(--surface) 88%, white), color-mix(in srgb, var(--surface) 92%, black))` |
| `--haki-style-control-shadow` | `inset 0 1px 0 rgb(255 255 255 / .7), 0 1px 2px rgb(0 0 0 / .14)` | `inset 0 1px 0 rgb(255 255 255 / .10), 0 1px 2px rgb(0 0 0 / .5)` |
| `--haki-style-control-shadow-hover` | `inset 0 1px 0 rgb(255 255 255 / .8), 0 2px 4px rgb(0 0 0 / .16)` | `inset 0 1px 0 rgb(255 255 255 / .14), 0 2px 4px rgb(0 0 0 / .55)` |
| `--haki-style-control-shadow-active` | `inset 0 2px 4px rgb(0 0 0 / .2)` | `inset 0 2px 4px rgb(0 0 0 / .5)` |
| `--haki-style-input-shadow` | `inset 0 1px 2px rgb(0 0 0 / .14), 0 1px 0 rgb(255 255 255 / .7)` | `inset 0 1px 2px rgb(0 0 0 / .5), 0 1px 0 rgb(255 255 255 / .06)` |
| `--haki-style-text-shadow` | `0 1px 0 rgb(255 255 255 / .6)` | `0 -1px 0 rgb(0 0 0 / .6)` |

Source: Soft skeuomorphic interfaces. Research: docs/themes/RESEARCH.md. Overview of every style, palette and accent: ai/THEMES.md.
