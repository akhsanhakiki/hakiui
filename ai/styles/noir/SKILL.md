---
name: hakiui-noir
description: Build UI in the Noir style with HakiUI (noir, monochrome, black and white, editorial, minimal luxury, magazine, ink). Use when a request mentions noir, monochrome, black and white, or when a project sets style "noir" / data-haki-style="noir".
---

# HakiUI Noir

Editorial monochrome: ink on paper, hairline rules, no shadows, square corners, serif display type and small uppercase tracked labels. The primary colour becomes ink.

Style id: `noir`. Works with every palette and accent, in light and dark mode.

## Apply it

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "noir",
    styleOptions: {"noir":{"accent":"#E11D2E"}},
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="noir" styleOptions={{"noir":{"accent":"#E11D2E"}}}>
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html data-haki-style="noir">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/themes.css" />
  </head>
```

Components restyle themselves: buttons, inputs, menus, popovers, modals, drawers, cards, tables, tabs, chips, tooltips and charts read the style variables. Do not hand-style them with className. Load hakiui.css (or styles.css with Tailwind v4); it includes presets.css, the rules that map the variables onto components.

## When to use
- Editorial and content sites, portfolios, luxury and fashion brands, writing tools.
- Reports and documents that should feel printed.

## When not to
- Status-heavy UIs where colour carries meaning (alerts, monitoring): noir greys out the brand colour, so keep status colours and add icons.

## Composition rules
- Elevation comes from hairlines and inverted fills, never shadows.
- Primary buttons are solid ink with paper text. Ghost buttons become underlined text links.
- Charts switch to a greyscale ramp; distinguish series with dashes, markers or direct labels too.
- One optional accent (accent knob) is allowed, for focus rings only.

## Type
Display: Playfair Display, Fraunces or Instrument Serif. Body: Inter or Inter Tight. Mono: JetBrains Mono. Add class `haki-display` to your own headings to use the display face.

## Accessibility
- Strong contrast by default. Do not go lighter than #737373 for body text on white.
- Never rely on grey shade alone for state; pair with icons or text.
- Reduced motion (OS setting, or theme motion "reduced" or "none") removes hover lifts and press transforms.

## Tune it (`styleOptions.noir`)
| Knob | Type | Default | Effect |
|---|---|---|---|
| `serifDisplay` | boolean | true | Serif display type for headings. false uses --ui-font. |
| `radius` | number (px) | 0–6 by role | One radius for every role. |
| `uppercaseLabels` | boolean | true | Uppercase tracked labels on buttons, tabs and table headers. |
| `accent` | CSS colour | "none" | "none" | One accent for focus rings, for example #E11D2E. |

## Variables
Set on the theme root by HakiProvider or by `[data-haki-style="noir"]` in themes.css. Override any of them in CSS for one-off tuning.

| Variable | Light | Dark |
|---|---|---|
| `--haki-style-icon-family` | `"HakiUI Icons Sharp"` | same |
| `--haki-style-icon-weight` | `200` | same |
| `--haki-style-icon-fill` | `0` | same |
| `--haki-style-motion-duration` | `420ms` | same |
| `--haki-style-motion-distance` | `4px` | same |
| `--haki-style-motion-scale` | `1` | same |
| `--haki-style-motion-ease` | `cubic-bezier(.4,0,.2,1)` | same |
| `--haki-radius-sm` | `0px` | same |
| `--haki-radius-control` | `2px` | same |
| `--haki-radius-card` | `4px` | same |
| `--haki-radius-panel` | `6px` | same |
| `--ui-primary` | `var(--text)` | same |
| `--ui-on-primary` | `var(--bg)` | same |
| `--ui-primary-bg` | `var(--text)` | same |
| `--ui-gradient-to` | `color-mix(in srgb, var(--text) 62%, var(--bg))` | same |
| `--haki-accent-ink` | `var(--text)` | same |
| `--haki-accent-soft` | `color-mix(in srgb, var(--text) 8%, var(--bg))` | same |
| `--haki-style-surface-bg` | `var(--surface)` | same |
| `--haki-style-overlay-bg` | `var(--surface)` | same |
| `--haki-style-surface-filter` | `none` | same |
| `--haki-style-overlay-filter` | `none` | same |
| `--haki-style-surface-border` | `1px solid color-mix(in oklab, var(--text) 18%, transparent)` | same |
| `--haki-style-surface-shadow` | `none` | same |
| `--haki-style-control-bg` | `transparent` | same |
| `--haki-style-control-border` | `1px solid color-mix(in oklab, var(--text) 40%, transparent)` | same |
| `--haki-style-control-shadow` | `none` | same |
| `--haki-style-control-shadow-hover` | `none` | same |
| `--haki-style-control-shadow-active` | `none` | same |
| `--haki-style-control-transform-hover` | `none` | same |
| `--haki-style-control-transform-active` | `none` | same |
| `--haki-style-primary-bg` | `var(--text)` | same |
| `--haki-style-input-bg` | `transparent` | same |
| `--haki-style-input-shadow` | `inset 0 -1px 0 color-mix(in oklab, var(--text) 45%, transparent)` | same |
| `--haki-style-focus-outline` | `2px solid var(--text)` | same |
| `--haki-style-label-transform` | `uppercase` | same |
| `--haki-style-label-tracking` | `0.12em` | same |
| `--haki-style-label-weight` | `500` | same |
| `--haki-style-font-display` | `'Playfair Display', 'Iowan Old Style', Georgia, serif` | same |
| `--haki-style-text-shadow` | `none` | same |
| `--haki-style-page-backdrop` | `var(--bg)` | same |

Source: Editorial monochrome systems. Research: docs/themes/RESEARCH.md. Overview of every style, palette and accent: ai/THEMES.md.
