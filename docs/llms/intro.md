# @hakistudio/hakiui — reference for AI coding agents

> Read this whole file before writing any code that uses HakiUI. Every prop
> listed here is the complete public API — if a prop is not listed, it does
> not exist. Do not guess props from other libraries (shadcn, MUI, Chakra).

HakiUI provides themed React, Svelte, and HTML components that
share one set of design tokens. Find copyable framework examples at
https://hakiui.akhsanhakiki.com/install.

## 1. Setup

### 1a. Install
Install the package from npm. No login is required.

```bash
npm install {{HAKIUI_PACKAGE}}
```

pnpm, yarn, and bun accept the same package specifier. React requires React and React DOM 18
or 19. In Next.js App Router, import components directly from the package.
Svelte 4.2+ and 5 use `@hakistudio/hakiui/svelte` and the prebuilt CSS.
For plain HTML, use the standalone CSS and script from the install guide.

### 1b. Global stylesheet
Import `@hakistudio/hakiui/hakiui.css` once in React or Svelte. In a
React project with Tailwind CSS v4, use these global imports instead:
```css
@import "tailwindcss";
@import "@hakistudio/hakiui/styles.css";
```
`styles.css` contains an `@source` directive that makes your Tailwind build
scan the package's compiled components. Without it your build generates none
of the utility classes the components use, and you will see exactly these
symptoms: inputs show the browser's default black/blue focus outline, buttons
have no height or padding, focus rings are missing. If you see those, the
stylesheet import is missing or `@import "tailwindcss"` is absent.

Import `hakiui.css` after the app's own global CSS. Starters such as Vite
define `--text`, `--bg` and `--border` too, and the last file wins. Put your own
token overrides in a file that loads after it. If the page turns dark with
the system, also import `@hakistudio/hakiui/system.css`, without
`HakiProvider`, palettes or styles. Put a global `* { margin: 0; padding: 0 }` inside
`@layer base`, or it removes component padding. `npx @hakistudio/hakiui setup`
does all of this.

### 1c. Load the font
The default theme uses Inter but the package does not load fonts. Add
to `index.html` `<head>` (or Next.js layout):
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700" rel="stylesheet" />
```
Or pass a font you already load: `initialTheme={{ ...defaultTheme, fontFamily: "'Inter', sans-serif" }}`.

### 1d. Use components directly and paint the page background
```tsx
import { Button } from "@hakistudio/hakiui";

export default function App() {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Button variant="primary">Continue</Button>
    </div>
  );
}
```
The stylesheet sets the default tokens on `:root`; no provider is required.
Paint the root with `var(--bg)` if you want the full page to use the neutral light
background (#FFFFFF).

For runtime theme switching, `HakiProvider` and `useTheme` remain available.
In Next.js App Router, put that optional provider in a `"use client"` component.

## 2. Theme tokens

The stylesheet sets these CSS custom properties on `:root`; the optional
`HakiProvider` can override them on its wrapper. Use them —
never hard-code hex colours or Tailwind palette colours (`bg-orange-500`,
`text-gray-500`, `border-gray-300`) in app code that sits next to HakiUI
components, or the app will not retheme and will not match the components.

| Variable | Meaning | Light | Dark |
|---|---|---|---|
| `--ui-primary` | brand colour | `#F05423` | same |
| `--ui-primary-rgb` | `240 84 35` for `rgb(var(--ui-primary-rgb) / 0.12)` | | |
| `--ui-primary-bg` | primary fill (solid or gradient) | | |
| `--ui-on-primary` | text colour on the brand fill | `#ffffff` on the default orange | same |
| `--haki-accent-ink` | brand foreground for text and focus outlines on neutral surfaces | darkened accent | lightened accent |
| `--ui-font` | font stack | `'Inter', ui-sans-serif, system-ui, sans-serif` | |
| `--ui-radius` | base radius | `10px` | |
| `--bg` | page background | `#FFFFFF` | `#121212` |
| `--bg-soft` | subtle fill (code blocks, inset panels) | `#F7F7F7` | `#171717` |
| `--surface` | cards, modals, popovers | `#FFFFFF` | `#262626` |
| `--border` | 1px borders | `#EBEBEB` | `#404040` |
| `--input` | alt input fill | `#F7F7F7` | `#262626` |
| `--text` | primary text | `#0A0A0A` | `#FAFAFA` |
| `--text-muted` | secondary text | `#656565` | `#A3A3A3` |
| `--hover` | hover fill for rows/ghost buttons | `#EBEBEB` | `#333333` |
| `--ui-success` / `--ui-warning` / `--ui-danger` | status colours used by Alert, Badge, Progress, Toast, ToolCalls | `#3F6212` / `#854D0E` / `#DC2626` | `#A3E635` / `#FACC15` / `#F87171` |
| `--chart-1`…`--chart-8` | categorical chart palette | | |
| `--haki-duration-instant/fast/base/slow` | motion durations (80/150/220/360ms x speed) | | |
| `--haki-ease-standard/emphasized/spring` | motion easings | | |
| `--haki-motion-distance` | travel of slide/fade presets (8px; 0 when reduced) | | |
| `--haki-motion-speed` | duration multiplier (1 normal, 0 none) | | |

In Tailwind v4 use them as `bg-(--surface)`, `text-(--text-muted)`,
`border-(--border)`, `text-(--ui-primary)`. In inline styles use
`var(--surface)`. For a card:
`<div className="bg-(--surface) border border-(--border) rounded-[var(--ui-radius)] p-4">`.

### Theme type
```ts
type Theme = {
  primaryColor: string;   // hex
  gradientColor: string;  // hex, used only when useGradient
  useGradient: boolean;
  fontFamily: string;     // CSS font-family value
  borderRadius: number;   // px
  mode?: "light" | "dark";
  motion?: "full" | "reduced" | "none"; // default "full"; "reduced" = fades only
  motionSpeed?: number;   // duration multiplier, default 1
  successColor?: string;  // optional status overrides
  warningColor?: string;
  dangerColor?: string;
};
```
`defaultTheme` = `{ primaryColor: "#F05423", gradientColor: "#FF8C42",
useGradient: true, fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif", borderRadius: 10,
mode: "light", motion: "full", motionSpeed: 1 }`.

### Runtime theming
```tsx
const { theme, setTheme } = useTheme(); // must be inside HakiProvider
setTheme({ ...theme, mode: theme.mode === "dark" ? "light" : "dark" });
setTheme({ ...theme, primaryColor: "#2A78D6", borderRadius: 8 });
```

### Palettes, accents and UI styles
`Theme` also takes `palette` (for example `"nord"`, `"catppuccin-mocha"`),
`accent` (for example `"blue"`) and `style` (`"glass"`, `"liquid"`, `"clay"`,
`"brutal"`, `"noir"`), plus `styleOptions` to tune the style:
```tsx
setTheme({ ...theme, style: "glass", palette: "nord", styleOptions: { glass: { blur: 16 } } });
```
See the "Themes" section below and ai/THEMES.md for every option and
ai/styles/<style>/SKILL.md for each style's rules.

### Radius prop (shared by most components)
`type Radius = "none" | "sm" | "md" | "lg" | "full"` — relative to
`--ui-radius` (`sm` = ×0.5, `md` = ×1, `lg` = ×1.5, `full` = 9999px).
Default is `"md"` unless stated.

## 3. Imports

Barrel: `import { Button, Input, … } from "@hakistudio/hakiui"`.
Per-component (smaller bundles): `import { Button } from "@hakistudio/hakiui/button"`.
Subpaths: `theme-provider`, `button`, `input`, `pagination`, `switch`,
`tooltip`, `table`, `tabs`, `accordion`, `checkbox`, `radio`, `calendar`,
`modal`, `drawer`, `dropdown`, `autocomplete`, `bar-chart`, `line-chart`,
`pie-chart`, `donut-chart`,
`date-picker`, `toast`, `alert`, `badge`, `avatar`, `progress`, `skeleton`,
`spinner`, `slider`, `stepper`, `breadcrumbs`, `chip`, `kbd`, `menu`, `otp-input`,
`sidebar`, `model-selector`, `prompt-input`, `chat-message`, `thinking-steps`,
`tool-calls`, `prompt-suggestions`, `radius`, `hex-to-rgb`, `tokens`.

Icons: the library uses `lucide-react`; use it for icons in app code too.

### 2b. Motion
All built-in animation reads the motion tokens. Retune or disable it with the
theme (`motion: "reduced" | "none"`, `motionSpeed`) or, without React, by
setting `data-haki-motion="reduced|none"` on `<html>` or any wrapper. The OS
`prefers-reduced-motion` setting is honored automatically. For your own
animation use `transition: transform var(--haki-duration-base) var(--haki-ease-emphasized)`
and animate `transform`/`opacity` only. Preset classes: `haki-anim-fade-in`,
`-scale-in`, `-slide-up|down|left|right`, `-collapse`, `-shimmer`.

### 2c. React, Svelte, or plain HTML
Every component exists in all three. React: this file. Svelte:
`import { Button } from "@hakistudio/hakiui/svelte"` plus
`@import "@hakistudio/hakiui/hakiui.css"`. HTML: link `hakiui.css` and
`hakiui.js`, use the `.haki-*` classes and `data-haki-*` attributes (see the docs
site HTML tab per component).
