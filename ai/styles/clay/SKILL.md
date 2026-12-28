---
name: hakiui-clay
description: Build UI in the Claymorphism style with HakiUI (claymorphism, clay, clay ui, 3d soft, puffy, inflated, playful 3d). Use when a request mentions claymorphism, clay, clay ui, or when a project sets style "clay" / data-haki-style="clay".
---

# HakiUI Claymorphism

Puffy, inflated shapes: large radius, a soft inner highlight on top, an inner shade at the bottom right and a drop shadow tinted with the primary colour.

Style id: `clay`. Works with every palette and accent, in light and dark mode.

## Apply it

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "clay", accent: "violet",
    styleOptions: {"clay":{"depth":10}},
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="clay" accent="violet" styleOptions={{"clay":{"depth":10}}}>
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html data-haki-style="clay" data-haki-accent="violet">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/themes.css" />
  </head>
```

Components restyle themselves: buttons, inputs, menus, popovers, modals, drawers, cards, tables, tabs, chips, tooltips and charts read the style variables. Do not hand-style them with className. Load hakiui.css (or styles.css with Tailwind v4); it includes presets.css, the rules that map the variables onto components.

## When to use
- Playful products: education, kids, games, onboarding, consumer apps.
- Feature cards and illustrations-led landing pages.

## When not to
- Dense enterprise tables and dashboards: the big shadows cost space and attention.
- Serious or regulated contexts (finance, health records) unless the brand is playful.

## Composition rules
- The tinted drop shadow is the signature. It follows --ui-primary; override it with the shadowColor knob.
- Use pastel surfaces with dark text. Never put white text on pastel fills.
- Give cards generous padding (24px or more) so the inner shadows do not crowd content.
- Use the smaller control shadow on rows and list items, never the card shadow.

## Type
Rounded geometric faces: Nunito, Quicksand or Baloo 2, weight 600–800. The style sets --haki-style-font-display to Nunito with fallbacks; load the font yourself.

## Accessibility
- Surfaces have no border. Focus uses a 3px primary outline; keep it.
- Under prefers-contrast: more, a 1.5px --text border is added.
- Reduced motion (OS setting, or theme motion "reduced" or "none") removes hover lifts and press transforms.

## Tune it (`styleOptions.clay`)
| Knob | Type | Default | Effect |
|---|---|---|---|
| `radius` | number (px) | 26 | Card radius. Controls use .7×, panels 1.25×. hype4 roundness default. |
| `depth` | number | 8 | Puffiness. Scales every shadow offset. hype4 depth default. |
| `shadowColor` | CSS colour | primary mixed with white (light) or black (dark) | Colour of the drop shadow and inner shade. |

## Variables
Set on the theme root by HakiProvider or by `[data-haki-style="clay"]` in themes.css. Override any of them in CSS for one-off tuning.

| Variable | Light | Dark |
|---|---|---|
| `--haki-style-icon-family` | `"HakiUI Icons Rounded"` | same |
| `--haki-style-icon-weight` | `600` | same |
| `--haki-style-icon-fill` | `1` | same |
| `--haki-style-motion-duration` | `560ms` | same |
| `--haki-style-motion-distance` | `18px` | same |
| `--haki-style-motion-scale` | `.9` | same |
| `--haki-style-motion-ease` | `cubic-bezier(.34,1.56,.64,1)` | same |
| `--haki-radius-sm` | `14px` | same |
| `--haki-radius-control` | `18px` | same |
| `--haki-radius-card` | `26px` | same |
| `--haki-radius-panel` | `32px` | same |
| `--haki-style-surface-bg` | `var(--surface)` | same |
| `--haki-style-overlay-bg` | `var(--surface)` | same |
| `--haki-style-surface-filter` | `none` | same |
| `--haki-style-overlay-filter` | `none` | same |
| `--haki-style-surface-border` | `1px solid transparent` | same |
| `--haki-style-control-bg` | `var(--surface)` | same |
| `--haki-style-control-border` | `1px solid transparent` | same |
| `--haki-style-control-transform-hover` | `translateY(-2px)` | same |
| `--haki-style-control-transform-active` | `scale(.97)` | same |
| `--haki-style-primary-bg` | `var(--ui-primary)` | same |
| `--haki-style-input-bg` | `var(--bg-soft)` | same |
| `--haki-style-focus-outline` | `3px solid var(--ui-primary)` | same |
| `--haki-style-label-transform` | `none` | same |
| `--haki-style-label-tracking` | `normal` | same |
| `--haki-style-label-weight` | `700` | same |
| `--haki-style-font-display` | `'Nunito', 'Quicksand', var(--ui-font)` | same |
| `--haki-style-text-shadow` | `none` | same |
| `--haki-style-page-backdrop` | `linear-gradient(160deg, color-mix(in oklab, var(--ui-primary) 10%, var(--bg)), var(--bg))` | same |
| `--haki-style-tint` | `color-mix(in oklab, var(--ui-primary) 40%, white)` | `color-mix(in oklab, var(--ui-primary) 30%, black)` |
| `--haki-style-surface-shadow` | `18px 18px 40px color-mix(in oklab, var(--haki-style-tint) 45%, transparent), inset -8px -8px 16px color-mix(in oklab, var(--haki-style-tint) 55%, transparent), inset 0 11px 28px rgb(255 255 255 / .9)` | `14px 14px 32px rgb(0 0 0 / .5), inset -6px -6px 14px color-mix(in oklab, var(--haki-style-tint) 60%, transparent), inset 0 8px 20px rgb(255 255 255 / .10)` |
| `--haki-style-control-shadow` | `6px 6px 14px color-mix(in oklab, var(--haki-style-tint) 50%, transparent), inset -4px -4px 8px color-mix(in oklab, var(--haki-style-tint) 55%, transparent), inset 0 4px 10px rgb(255 255 255 / .75)` | `5px 5px 12px rgb(0 0 0 / .45), inset -3px -3px 8px color-mix(in oklab, var(--haki-style-tint) 60%, transparent), inset 0 3px 8px rgb(255 255 255 / .14)` |
| `--haki-style-control-shadow-hover` | `9px 9px 20px color-mix(in oklab, var(--haki-style-tint) 55%, transparent), inset -4px -4px 8px color-mix(in oklab, var(--haki-style-tint) 55%, transparent), inset 0 4px 10px rgb(255 255 255 / .8)` | `8px 8px 18px rgb(0 0 0 / .5), inset -3px -3px 8px color-mix(in oklab, var(--haki-style-tint) 60%, transparent), inset 0 3px 8px rgb(255 255 255 / .18)` |
| `--haki-style-control-shadow-active` | `inset 4px 4px 10px color-mix(in oklab, var(--haki-style-tint) 65%, transparent), inset -2px -2px 6px rgb(255 255 255 / .6)` | `inset 4px 4px 10px rgb(0 0 0 / .45), inset -2px -2px 6px rgb(255 255 255 / .06)` |
| `--haki-style-input-shadow` | `inset 3px 3px 8px color-mix(in oklab, var(--haki-style-tint) 45%, transparent), inset -3px -3px 8px rgb(255 255 255 / .8)` | `inset 3px 3px 8px rgb(0 0 0 / .4), inset -3px -3px 8px rgb(255 255 255 / .05)` |

Source: hype4.academy claymorphism generator (roundness 26, depth 8, blur 5). Research: docs/themes/RESEARCH.md. Overview of every style, palette and accent: ai/THEMES.md.
