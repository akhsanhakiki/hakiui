---
name: hakiui-default
description: Build UI in the Default style with HakiUI (default, flat, minimal, clean, neutral). Use when a request mentions default, flat, minimal, or when a project sets style "default" / data-haki-style="default".
---

# HakiUI Default

HakiUI's base look: flat surfaces, hairline borders, small soft shadows, Inter. Every other style falls back to it under reduced transparency or high contrast.

Style id: `default`. Works with every palette and accent, in light and dark mode.

## Apply it

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "default"
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="default">
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html data-haki-style="default">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/themes.css" />
  </head>
```

Components restyle themselves: buttons, inputs, menus, popovers, modals, drawers, cards, tables, tabs, chips, tooltips and charts read the style variables. Do not hand-style them with className. Load hakiui.css (or styles.css with Tailwind v4); it includes presets.css, the rules that map the variables onto components.

## When to use
- Product UI, admin tools and dashboards that should feel calm and dense.
- Any screen where content, not chrome, is the focus.

## When not to
- Marketing pages that need a strong visual signature: pick a style instead.

## Composition rules
- Elevation comes from --haki-shadow-card and --haki-shadow-menu; do not add extra shadows.
- Use one primary action per view; secondary and ghost buttons for the rest.

## Type
Inter (the --ui-font default).

## Accessibility
- Default neutrals keep --text-muted at AA on --surface in both modes.
- Reduced motion (OS setting, or theme motion "reduced" or "none") removes hover lifts and press transforms.

## Tune it (`styleOptions.default`)
No knobs. Override the `--haki-style-*` variables directly.

## Variables
Set on the theme root by HakiProvider or by `[data-haki-style="default"]` in themes.css. Override any of them in CSS for one-off tuning.

| Variable | Light | Dark |
|---|---|---|

Source: HakiUI tokens. Research: docs/themes/RESEARCH.md. Overview of every style, palette and accent: ai/THEMES.md.
