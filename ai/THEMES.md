---
name: hakiui-themes
description: Theme HakiUI apps with palettes (Catppuccin, Nord, Gruvbox, Dracula and more), accents and UI styles (glassmorphism, liquid glass, claymorphism, neo-brutalism, noir). Use when a request asks for a theme, colour scheme, dark/light palette, accent colour, or a visual style for HakiUI components.
---

# HakiUI themes

A theme has three independent axes. Combine any of them.

| Axis | Theme field | Attribute (plain CSS) | Options |
|---|---|---|---|
| Palette: full colour roles, light and dark variants | `palette` | `data-haki-palette` | HakiUI, Catppuccin, Solarized, Gruvbox, Nord, Tokyo Night, Rosé Pine, Everforest, Flexoki, Ayu, Dracula, One |
| Accent: primary colour on HakiUI neutrals, tuned per mode | `accent` | `data-haki-accent` | orange, blue, violet, pink, red, amber, green, teal, graphite |
| UI style: shape, material, depth, label type, press motion | `style` | `data-haki-style` | default, glass, liquid, clay, brutal, noir (experimental: soft, terminal, aurora, skeuo) |
| Mode | `mode` | class `dark` | light, dark |

Precedence: `palette` wins over `accent`, which wins over `primaryColor`. A palette also sets the mode; switch to its counterpart with `paletteCounterpart(id, mode)` when the user toggles dark mode.

## Apply a theme

React:

```tsx
import { HakiProvider, defaultTheme } from "@hakistudio/hakiui";
import "@hakistudio/hakiui/hakiui.css";

<HakiProvider persist initialTheme={{
    ...defaultTheme, style: "glass", palette: "catppuccin-mocha"
  }}>
  <App />
</HakiProvider>
```

Svelte:

```svelte
<HakiProvider style="glass" palette="catppuccin-mocha">
  <slot />
</HakiProvider>
```

HTML (knobs are React/Svelte only; set the variables yourself in CSS):

```html
<html class="dark" data-haki-style="glass" data-haki-palette="catppuccin-mocha">
  <head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/hakiui.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/themes.css" />
  </head>
```

Persist the user's choice: `<HakiProvider persist>` saves palette, accent, style and mode to localStorage ("hakiui-theme"). Put `themeInitScript()` from `@hakistudio/hakiui/themes` in an inline <head> script to restore it before first paint (it sets the attributes and the mode class on <html>).

Pickers: `stableStyles`, `accents` and `paletteFamilies()` from `@hakistudio/hakiui/themes` hold the names, descriptions and swatch colours. Change the theme at runtime with `useTheme().setTheme(t => ({ ...t, style: "clay" }))`.

CLI: `npx --yes --package=@hakistudio/hakiui@2.14.0 hakiui theme list`, `npx --yes --package=@hakistudio/hakiui@2.14.0 hakiui theme set --style glass --palette nord`, `npx --yes --package=@hakistudio/hakiui@2.14.0 hakiui init --style brutal --accent amber`. MCP: `get_theme({ style })`.

## UI styles
| Style | Status | What it looks like | Skill |
|---|---|---|---|
| `default` | stable | HakiUI's base look: flat surfaces, hairline borders, small soft shadows, Inter. Every other style falls back to it under reduced transparency or high contrast. | ai/styles/default/SKILL.md |
| `glass` | stable | Frosted, translucent panels that blur a colourful backdrop. White hairline edges and a top highlight make each panel read as a sheet of glass. | ai/styles/glass/SKILL.md |
| `liquid` | stable | Apple-style Liquid Glass: clearer than frosted glass, pill-shaped controls, a bright specular rim, a soft drop shadow and a springy press. Optional true refraction in Chromium. | ai/styles/liquid/SKILL.md |
| `clay` | stable | Puffy, inflated shapes: large radius, a soft inner highlight on top, an inner shade at the bottom right and a drop shadow tinted with the primary colour. | ai/styles/clay/SKILL.md |
| `soft` | experimental | Experimental. Soft UI: surfaces extrude from the background with a paired light and dark shadow. A faint border is kept for WCAG 1.4.11. | ai/styles/soft/SKILL.md |
| `brutal` | stable | Neo-brutalism: thick ink outlines, hard offset shadows with no blur, flat saturated colour and buttons that physically press into their shadow. | ai/styles/brutal/SKILL.md |
| `noir` | stable | Editorial monochrome: ink on paper, hairline rules, no shadows, square corners, serif display type and small uppercase tracked labels. The primary colour becomes ink. | ai/styles/noir/SKILL.md |
| `terminal` | experimental | Experimental. Monospace type, square corners, primary-coloured outlines and, in dark mode, phosphor glow and scanlines. | ai/styles/terminal/SKILL.md |
| `aurora` | experimental | Experimental. Gradient borders and gradient primary buttons over a colour mesh, with light glass surfaces. | ai/styles/aurora/SKILL.md |
| `skeuo` | experimental | Experimental. Tactile gradients, top highlights, embossed labels and pressable controls. | ai/styles/skeuo/SKILL.md |

Read the style's skill before building in it: it has the composition, type and accessibility rules and the tuning knobs.

## High contrast

Opt in with `contrast: "high"` on the theme (`<HakiProvider contrast="high">` in Svelte) or `data-haki-contrast="high"` on <html> or a wrapper. It also applies on its own under `prefers-contrast: more`. `persist` and `themeInitScript()` save and restore it. Load `presets.css`.

It keeps the palette and style and moves colours only as far as needed for 4.5:1:

- Labels on the primary and on solid status badges pick white, near-black or black. Primary fills are flat.
- Gradient buttons pick one ink for both stops, and shift a stop only when that ink would miss on it.
- Status text (badges, tool calls, menu, code diff, invalid fields) uses `--haki-{success,warning,danger,info}-ink`. Use these for your own status text: `color: var(--haki-danger-ink, var(--ui-danger))`.
- Muted text and placeholders are darker (lighter in dark themes).
- Glass, liquid and aurora keep a tinted backdrop close to the page in luminance, and glass and liquid overlays are nearly solid.

It needs relative colour syntax (Chrome 119, Safari 18, Firefox 128).

## Accents
| Accent | Light | Dark |
|---|---|---|
| `orange` | `#F05423` | `#F26A3D` |
| `blue` | `#2563EB` | `#4B8BF5` |
| `violet` | `#7C3AED` | `#9B6CF6` |
| `pink` | `#DB2777` | `#EC4899` |
| `red` | `#DC2626` | `#F05252` |
| `amber` | `#D97706` | `#F59E0B` |
| `green` | `#16A34A` | `#22C55E` |
| `teal` | `#0D9488` | `#14B8A6` |
| `graphite` | `#27272A` | `#E4E4E7` |

## Palettes
| Family | Light | Dark | Other variants |
|---|---|---|---|
| HakiUI | `default-light` | `default-dark` |  |
| Catppuccin | `catppuccin-latte` | `catppuccin-mocha` | `catppuccin-frappe`, `catppuccin-macchiato` |
| Solarized | `solarized-light` | `solarized-dark` |  |
| Gruvbox | `gruvbox-light` | `gruvbox-dark` |  |
| Nord | `nord-light` | `nord` |  |
| Tokyo Night | `tokyonight-day` | `tokyonight` | `tokyonight-storm` |
| Rosé Pine | `rosepine-dawn` | `rosepine` | `rosepine-moon` |
| Everforest | `everforest-light` | `everforest-dark` |  |
| Flexoki | `flexoki-light` | `flexoki-dark` |  |
| Ayu | `ayu-light` | `ayu-dark` |  |
| Dracula | `alucard` | `dracula` |  |
| One | `one-light` | `one-dark` |  |

## Rules
- Never hard-code colours, shadows, radii or blur to imitate a style; set `style` and let components read `--haki-style-*`.
- Glass, liquid (and aurora) need colour behind them: set the style on <html> so the body gets `--haki-style-page-backdrop`, or add class `haki-page-backdrop` to the app shell.
- Use class `haki-display` on your own headings to pick up the style's display face.
- Keep the accessibility fallbacks in presets.css (reduced transparency, high contrast, reduced motion). Do not override them.
- Portaled menus and popovers copy the theme attributes and variables from their trigger, so they match automatically.

## Performance
- HakiProvider turns transitions off for the frame in which the theme changes, so a switch repaints once. If you switch themes another way (attributes on <html>), call `pauseTransitions()` from `@hakistudio/hakiui/themes` right before the change.
- The page backdrop is a fixed layer that is painted once. Do not reimplement it with `background-attachment: fixed`; that repaints the page on every scroll frame.
- `backdrop-filter` re-blurs whatever moves behind an element on every frame. Keep real blur for floating chrome (menus, dialogs, nav, a few hero cards). For your own large in-flow cards over the smooth backdrop, use the translucent fill, edge and shadow variables without a blur; it looks the same and costs nothing.
- Pause canvas or WebGL animations that run behind glass when they are off screen.
- Never put `backdrop-filter` on an element that contains menus or popovers (a blurred sticky header, a glass toolbar). It becomes a backdrop root: the menu inside can then only blur the header's own pixels, and the page shows through it unblurred. Put the header's blur on a `::before` layer instead. `isolation: isolate` on a page shell or header has the same effect, so avoid it there too.
- Cap continuous animations at 60 fps (for GSAP, `gsap.ticker.fps(60)`). On 120 Hz displays every frame of an animation behind glass re-blurs everything above it.
