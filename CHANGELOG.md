# Changelog

Dates are the npm release dates. Older versions are listed on [npm](https://www.npmjs.com/package/@hakistudio/hakiui?activeTab=versions).

## 2.14.0 (2026-12-28)

- Input: a page's own `input:focus-visible` rule no longer adds a second ring inside the field. Field focus rings reach 3:1 in every palette.
- Autocomplete (React): arrow keys, Enter and Escape work, and screen readers hear the active option.
- Dropdown: options announce which one is selected. The arrow is 16px and sits 12px from the edge.
- Sidebar: new `logo` keeps your symbol when the menu folds, and `variant="plain"` removes the frame. Icons no longer move when it folds.
- Table: new `density="compact"` with 36px rows, and `numeric` for right-aligned figures.
- Badge: white labels on solid status badges are readable in dark mode.
- Alert and toast: the close button is 24px, and 44px on touch screens.

## 2.13.1 (2026-12-27)

- `setup` loads HakiUI after the app's own CSS, so the starter variables in new Vite apps no longer change HakiUI's colours.
- New `@hakistudio/hakiui/system.css` for pages that turn dark with the system. `setup` adds it when the app needs it.
- `setup` moves a global `* { margin: 0; padding: 0 }` into `@layer base`, so inputs and menus keep their padding in new Next.js apps.

## 2.13.0 (2026-12-26)

- New `setup` command: `npx @hakistudio/hakiui setup` installs HakiUI in a React, Next.js, Svelte or SvelteKit app and adds the one import it needs.
- No runtime dependencies. In an empty project, the install went from 95 MB to about 14 MB.

## 2.12.0 (2026-12-25)

- Icon font with 2,000 icons that follow the UI style, based on Material Symbols by Google.
- High contrast mode.
- Better keyboard support in Dropdown, Tabs and Button links. Larger targets in Drawer and Pagination.
- **Breaking:** templates are no longer in the package. `hakiui add template` and the MCP tools `get_template` and `get_template_source` are gone. Download templates from the [website](https://hakiui.akhsanhakiki.com/templates).

## 2.11.2 (2026-12-17)

- White button labels stay white on strong brand colours.
- Glass menus blur the page behind them again.

## 2.11.1 (2026-12-17)

- Theme changes and glass backgrounds repaint less.

## 2.11.0 (2026-12-17)

- Themes: 12 palette families, 9 accents and UI styles including glass, liquid, clay, brutal and noir.
- New `@hakistudio/hakiui/themes` entry and `themes.css`.

## 2.10.2 (2026-12-17)

- Chart colours use a warm palette.

## 2.10.1 (2026-12-17)

- Chart colours come from the primary colour.

## 2.10.0 (2026-12-17)

- Layered bar chart and Gauge.

## 2.9.0 (2026-12-09)

- DocumentEditor templates use the full toolbar.

## 2.8.0 (2026-12-09)

- DocumentEditor templates gain a formatting toolbar, print and zoom.

## 2.7.0 (2026-12-09)

- DocumentEditor can edit fixed-layout templates.

## 2.6.0 (2026-12-09)

- DocumentEditor for React, Svelte and HTML.
- Button: the primary style is now a solid colour. Use `variant="gradient"` for the gradient.

## 2.5.0 (2026-11-28)

- New design for all components.
