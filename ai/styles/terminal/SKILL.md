---
name: hakiui-terminal
description: Build UI in the Terminal style with HakiUI (terminal, crt, retro terminal, hacker, console). Use when a request mentions terminal, crt, retro terminal, or when a project sets style "terminal" / data-haki-style="terminal".
---

# HakiUI Terminal (experimental)

Experimental. Monospace type, square corners, primary-coloured outlines and, in dark mode, phosphor glow and scanlines.

Style id: `terminal`. Works with every palette and accent, in light and dark mode.

## Apply it

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "terminal"
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="terminal">
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html data-haki-style="terminal">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.13.1/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.13.1/dist/themes.css" />
  </head>
```

Components restyle themselves: buttons, inputs, menus, popovers, modals, drawers, cards, tables, tabs, chips, tooltips and charts read the style variables. Do not hand-style them with className. Load hakiui.css (or styles.css with Tailwind v4); it includes presets.css, the rules that map the variables onto components.

## When to use
- Developer tools, CLIs on the web, retro and game UIs.

## When not to
- Long-form reading.

## Composition rules
- Pair with a green or amber accent, or the Gruvbox palette.

## Type
JetBrains Mono or IBM Plex Mono.

## Accessibility
- Glow and scanlines are decoration. Scanlines turn off under reduced transparency and high contrast; text glow turns off under high contrast.
- Reduced motion (OS setting, or theme motion "reduced" or "none") removes hover lifts and press transforms.

## Tune it (`styleOptions.terminal`)
No knobs. Override the `--haki-style-*` variables directly.

## Variables
Set on the theme root by HakiProvider or by `[data-haki-style="terminal"]` in themes.css. Override any of them in CSS for one-off tuning.

| Variable | Light | Dark |
|---|---|---|
| `--haki-style-icon-family` | `"HakiUI Icons Sharp"` | same |
| `--haki-style-icon-weight` | `400` | same |
| `--haki-style-icon-fill` | `0` | same |
| `--haki-style-motion-duration` | `120ms` | same |
| `--haki-style-motion-distance` | `0px` | same |
| `--haki-style-motion-scale` | `1` | same |
| `--haki-style-motion-ease` | `cubic-bezier(0,0,1,1)` | same |
| `--ui-font` | `'JetBrains Mono', 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace` | same |
| `--haki-radius-sm` | `0px` | same |
| `--haki-radius-control` | `0px` | same |
| `--haki-radius-card` | `0px` | same |
| `--haki-radius-panel` | `0px` | same |
| `--haki-style-surface-bg` | `var(--surface)` | same |
| `--haki-style-overlay-bg` | `var(--surface)` | same |
| `--haki-style-surface-filter` | `none` | same |
| `--haki-style-overlay-filter` | `none` | same |
| `--haki-style-surface-border` | `1px solid color-mix(in oklab, var(--ui-primary) 55%, transparent)` | same |
| `--haki-style-control-bg` | `transparent` | same |
| `--haki-style-control-border` | `1px solid var(--ui-primary)` | same |
| `--haki-style-control-shadow` | `none` | same |
| `--haki-style-control-shadow-active` | `none` | same |
| `--haki-style-control-transform-hover` | `none` | same |
| `--haki-style-control-transform-active` | `none` | same |
| `--haki-style-primary-bg` | `var(--ui-primary)` | same |
| `--haki-style-input-bg` | `transparent` | same |
| `--haki-style-input-shadow` | `inset 0 0 0 1px color-mix(in oklab, var(--ui-primary) 55%, transparent)` | same |
| `--haki-style-focus-outline` | `2px dashed var(--ui-primary)` | same |
| `--haki-style-label-transform` | `uppercase` | same |
| `--haki-style-label-tracking` | `0.05em` | same |
| `--haki-style-label-weight` | `500` | same |
| `--haki-style-font-display` | `var(--ui-font)` | same |
| `--haki-style-surface-shadow` | `none` | `0 0 18px color-mix(in oklab, var(--ui-primary) 12%, transparent)` |
| `--haki-style-control-shadow-hover` | `none` | `0 0 10px color-mix(in oklab, var(--ui-primary) 35%, transparent)` |
| `--haki-style-text-shadow` | `none` | `0 0 4px color-mix(in oklab, var(--ui-primary) 55%, transparent)` |
| `--haki-style-page-backdrop` | `var(--bg)` | `repeating-linear-gradient(0deg, rgb(0 0 0 / .18) 0 1px, transparent 1px 3px), var(--bg)` |

Source: Retro terminal and CRT interfaces. Research: docs/themes/RESEARCH.md. Overview of every style, palette and accent: ai/THEMES.md.
