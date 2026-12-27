---
name: hakiui-aurora
description: Build UI in the Aurora style with HakiUI (aurora, gradient mesh, mesh gradient, gradient borders). Use when a request mentions aurora, gradient mesh, mesh gradient, or when a project sets style "aurora" / data-haki-style="aurora".
---

# HakiUI Aurora (experimental)

Experimental. Gradient borders and gradient primary buttons over a colour mesh, with light glass surfaces.

Style id: `aurora`. Works with every palette and accent, in light and dark mode. Needs a colourful page backdrop.

## Apply it

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "aurora"
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="aurora">
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html data-haki-style="aurora">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.13.1/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.13.1/dist/themes.css" />
  </head>
```

Components restyle themselves: buttons, inputs, menus, popovers, modals, drawers, cards, tables, tabs, chips, tooltips and charts read the style variables. Do not hand-style them with className. Load hakiui.css (or styles.css with Tailwind v4); it includes presets.css, the rules that map the variables onto components.

## When to use
- AI products, launches, hero sections.

## When not to
- Data-dense screens.

## Composition rules
- Check button text contrast at the lightest gradient stop.

## Type
Inter, weight 600 labels.

## Accessibility
- Same transparency fallbacks as glass.
- Reduced motion (OS setting, or theme motion "reduced" or "none") removes hover lifts and press transforms.

## Tune it (`styleOptions.aurora`)
No knobs. Override the `--haki-style-*` variables directly.

## Variables
Set on the theme root by HakiProvider or by `[data-haki-style="aurora"]` in themes.css. Override any of them in CSS for one-off tuning.

| Variable | Light | Dark |
|---|---|---|
| `--haki-style-icon-family` | `"HakiUI Icons Outlined"` | same |
| `--haki-style-icon-weight` | `300` | same |
| `--haki-style-icon-fill` | `0` | same |
| `--haki-style-motion-duration` | `800ms` | same |
| `--haki-style-motion-distance` | `16px` | same |
| `--haki-style-motion-scale` | `.98` | same |
| `--haki-style-motion-ease` | `cubic-bezier(.16,1,.3,1)` | same |
| `--haki-style-label-transform` | `none` | same |
| `--haki-style-label-tracking` | `normal` | same |
| `--haki-style-label-weight` | `600` | same |
| `--haki-style-text-shadow` | `none` | same |
| `--haki-radius-sm` | `10px` | same |
| `--haki-radius-control` | `12px` | same |
| `--haki-radius-card` | `16px` | same |
| `--haki-radius-panel` | `24px` | same |
| `--haki-style-surface-border` | `1px solid transparent` | same |
| `--haki-style-surface-filter` | `blur(16px) saturate(150%)` | same |
| `--haki-style-overlay-filter` | `blur(20px) saturate(150%)` | same |
| `--haki-style-control-border` | `1px solid transparent` | same |
| `--haki-style-control-transform-hover` | `translateY(-1px)` | same |
| `--haki-style-control-transform-active` | `scale(.98)` | same |
| `--haki-style-primary-bg` | `linear-gradient(135deg, var(--ui-primary), var(--ui-accent, var(--ui-gradient-to)))` | same |
| `--haki-style-focus-outline` | `2px solid var(--haki-accent-ink)` | same |
| `--haki-style-font-display` | `var(--ui-font)` | same |
| `--haki-style-page-backdrop` | `radial-gradient(at 12% 18%, color-mix(in oklab, var(--ui-primary) 55%, transparent) 0, transparent 46%), radial-gradient(at 86% 12%, color-mix(in oklab, var(--ui-accent, var(--ui-gradient-to)) 55%, transparent) 0, transparent 44%), radial-gradient(at 62% 92%, color-mix(in oklab, var(--ui-info, var(--ui-primary)) 55%, transparent) 0, transparent 50%), var(--bg)` | same |
| `--haki-style-surface-bg` | `linear-gradient(color-mix(in oklab, var(--surface) 78%, transparent), color-mix(in oklab, var(--surface) 78%, transparent)) padding-box, linear-gradient(135deg, color-mix(in oklab, var(--ui-primary) 60%, transparent), color-mix(in oklab, var(--ui-accent, var(--ui-gradient-to)) 60%, transparent)) border-box` | `linear-gradient(color-mix(in oklab, var(--surface) 72%, transparent), color-mix(in oklab, var(--surface) 72%, transparent)) padding-box, linear-gradient(135deg, color-mix(in oklab, var(--ui-primary) 55%, transparent), color-mix(in oklab, var(--ui-accent, var(--ui-gradient-to)) 55%, transparent)) border-box` |
| `--haki-style-overlay-bg` | `linear-gradient(color-mix(in oklab, var(--surface) 90%, transparent), color-mix(in oklab, var(--surface) 90%, transparent)) padding-box, linear-gradient(135deg, color-mix(in oklab, var(--ui-primary) 60%, transparent), color-mix(in oklab, var(--ui-accent, var(--ui-gradient-to)) 60%, transparent)) border-box` | `linear-gradient(color-mix(in oklab, var(--surface) 88%, transparent), color-mix(in oklab, var(--surface) 88%, transparent)) padding-box, linear-gradient(135deg, color-mix(in oklab, var(--ui-primary) 55%, transparent), color-mix(in oklab, var(--ui-accent, var(--ui-gradient-to)) 55%, transparent)) border-box` |
| `--haki-style-surface-shadow` | `0 10px 40px color-mix(in oklab, var(--ui-primary) 16%, transparent)` | `0 10px 40px color-mix(in oklab, var(--ui-primary) 20%, transparent)` |
| `--haki-style-control-bg` | `linear-gradient(color-mix(in oklab, var(--surface) 85%, transparent), color-mix(in oklab, var(--surface) 85%, transparent)) padding-box, linear-gradient(135deg, var(--ui-primary), var(--ui-accent, var(--ui-gradient-to))) border-box` | `linear-gradient(color-mix(in oklab, var(--surface) 80%, transparent), color-mix(in oklab, var(--surface) 80%, transparent)) padding-box, linear-gradient(135deg, var(--ui-primary), var(--ui-accent, var(--ui-gradient-to))) border-box` |
| `--haki-style-control-shadow` | `0 2px 10px color-mix(in oklab, var(--ui-primary) 14%, transparent)` | `0 2px 10px color-mix(in oklab, var(--ui-primary) 20%, transparent)` |
| `--haki-style-control-shadow-hover` | `0 6px 20px color-mix(in oklab, var(--ui-primary) 24%, transparent)` | `0 6px 22px color-mix(in oklab, var(--ui-primary) 32%, transparent)` |
| `--haki-style-control-shadow-active` | `0 1px 4px color-mix(in oklab, var(--ui-primary) 18%, transparent)` | `0 1px 4px color-mix(in oklab, var(--ui-primary) 24%, transparent)` |
| `--haki-style-input-bg` | `color-mix(in oklab, var(--surface) 70%, transparent)` | `color-mix(in oklab, var(--bg) 60%, transparent)` |
| `--haki-style-input-shadow` | `inset 0 0 0 1px color-mix(in oklab, var(--ui-primary) 30%, transparent)` | `inset 0 0 0 1px color-mix(in oklab, var(--ui-primary) 36%, transparent)` |

Source: Mesh-gradient interfaces. Research: docs/themes/RESEARCH.md. Overview of every style, palette and accent: ai/THEMES.md.
