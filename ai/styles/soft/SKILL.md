---
name: hakiui-soft
description: Build UI in the Neumorphism style with HakiUI (neumorphism, soft ui, neumorphic). Use when a request mentions neumorphism, soft ui, neumorphic, or when a project sets style "soft" / data-haki-style="soft".
---

# HakiUI Neumorphism (experimental)

Experimental. Soft UI: surfaces extrude from the background with a paired light and dark shadow. A faint border is kept for WCAG 1.4.11.

Style id: `soft`. Works with every palette and accent, in light and dark mode.

## Apply it

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "soft"
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="soft">
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html data-haki-style="soft">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.13.1/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.13.1/dist/themes.css" />
  </head>
```

Components restyle themselves: buttons, inputs, menus, popovers, modals, drawers, cards, tables, tabs, chips, tooltips and charts read the style variables. Do not hand-style them with className. Load hakiui.css (or styles.css with Tailwind v4); it includes presets.css, the rules that map the variables onto components.

## When to use
- Small decorative widgets, music players, smart-home controls.

## When not to
- Anything with many controls: boundaries are low contrast by design.

## Composition rules
- Keep the primary button coloured, not soft.
- Never make the only state cue a pressed (inset) shadow.

## Type
Poppins or Inter.

## Accessibility
- Component boundaries fail 3:1 without the border this recipe keeps. Do not remove it.
- Reduced motion (OS setting, or theme motion "reduced" or "none") removes hover lifts and press transforms.

## Tune it (`styleOptions.soft`)
No knobs. Override the `--haki-style-*` variables directly.

## Variables
Set on the theme root by HakiProvider or by `[data-haki-style="soft"]` in themes.css. Override any of them in CSS for one-off tuning.

| Variable | Light | Dark |
|---|---|---|
| `--haki-style-icon-family` | `"HakiUI Icons Rounded"` | same |
| `--haki-style-icon-weight` | `400` | same |
| `--haki-style-icon-fill` | `0` | same |
| `--haki-style-motion-duration` | `520ms` | same |
| `--haki-style-motion-distance` | `12px` | same |
| `--haki-style-motion-scale` | `.98` | same |
| `--haki-style-motion-ease` | `cubic-bezier(.22,1,.36,1)` | same |
| `--haki-style-label-transform` | `none` | same |
| `--haki-style-label-tracking` | `normal` | same |
| `--haki-style-label-weight` | `500` | same |
| `--haki-style-text-shadow` | `none` | same |
| `--haki-radius-sm` | `12px` | same |
| `--haki-radius-control` | `14px` | same |
| `--haki-radius-card` | `20px` | same |
| `--haki-radius-panel` | `28px` | same |
| `--haki-style-surface-bg` | `var(--bg)` | same |
| `--haki-style-overlay-bg` | `var(--bg)` | same |
| `--haki-style-surface-filter` | `none` | same |
| `--haki-style-overlay-filter` | `none` | same |
| `--haki-style-surface-border` | `1px solid color-mix(in oklab, var(--border) 70%, transparent)` | same |
| `--haki-style-control-bg` | `var(--bg)` | same |
| `--haki-style-control-border` | `1px solid color-mix(in oklab, var(--border) 70%, transparent)` | same |
| `--haki-style-surface-shadow` | `10px 10px 24px var(--haki-style-neu-dark), -10px -10px 24px var(--haki-style-neu-light)` | same |
| `--haki-style-control-shadow` | `5px 5px 10px var(--haki-style-neu-dark), -5px -5px 10px var(--haki-style-neu-light)` | same |
| `--haki-style-control-shadow-hover` | `7px 7px 14px var(--haki-style-neu-dark), -7px -7px 14px var(--haki-style-neu-light)` | same |
| `--haki-style-control-shadow-active` | `inset 4px 4px 8px var(--haki-style-neu-dark), inset -4px -4px 8px var(--haki-style-neu-light)` | same |
| `--haki-style-control-transform-hover` | `none` | same |
| `--haki-style-control-transform-active` | `none` | same |
| `--haki-style-primary-bg` | `var(--ui-primary)` | same |
| `--haki-style-input-bg` | `var(--bg)` | same |
| `--haki-style-input-shadow` | `inset 3px 3px 6px var(--haki-style-neu-dark), inset -3px -3px 6px var(--haki-style-neu-light)` | same |
| `--haki-style-focus-outline` | `2px solid var(--ui-primary)` | same |
| `--haki-style-font-display` | `'Poppins', var(--ui-font)` | same |
| `--haki-style-page-backdrop` | `var(--bg)` | same |
| `--haki-style-neu-dark` | `color-mix(in srgb, var(--bg) 84%, black)` | `color-mix(in srgb, var(--bg) 50%, black)` |
| `--haki-style-neu-light` | `color-mix(in srgb, var(--bg) 40%, white)` | `color-mix(in srgb, var(--bg) 92%, white)` |

Source: neumorphism.io (adamgiebl/neumorphism: distance 20, blur 60, intensity .15, 145°). Research: docs/themes/RESEARCH.md. Overview of every style, palette and accent: ai/THEMES.md.
