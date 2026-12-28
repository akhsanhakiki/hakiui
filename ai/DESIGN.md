# HakiUI: DESIGN.md

Use this file as the source of truth for any UI built with @hakistudio/hakiui v2.14.0. Everything below is generated from the package tokens.

## Principles
1. Tokens over magic: colors, radius, fonts and motion come from CSS variables. Never hard-code hex.
2. Components over raw elements: use Button, Input, Table... before writing markup.
3. Neutral surfaces: filled fields, crisp 1px borders, and subtle card and menu shadows.
4. Density with air: compact controls (32-40px) inside generous gutters (16/24px rhythm).
5. Accessible by default: visible focus, AA contrast, keyboard operable, respects reduced motion.
6. Motion is functional: transform and opacity only, token durations, never longer than 360ms.

## Brand
- Primary `#F05423` (`--ui-primary`); text on it is `--ui-on-primary` (`#ffffff`).
- Font: `'Inter', ui-sans-serif, system-ui, sans-serif`. Base radius 10px (`--ui-radius`).

## Neutrals
| Light token | Value |
|---|---|
| `bg` | `#FFFFFF` |
| `bgSoft` | `#F7F7F7` |
| `surface` | `#FFFFFF` |
| `border` | `#EBEBEB` |
| `input` | `#F7F7F7` |
| `text` | `#0A0A0A` |
| `textMuted` | `#656565` |
| `hover` | `#EBEBEB` |

| Dark token | Value |
|---|---|
| `bg` | `#121212` |
| `bgSoft` | `#171717` |
| `surface` | `#262626` |
| `border` | `#404040` |
| `input` | `#262626` |
| `text` | `#FAFAFA` |
| `textMuted` | `#A3A3A3` |
| `hover` | `#333333` |

## Status (light / dark)
- success `#3F6212` / `#A3E635`
- warning `#854D0E` / `#FACC15`
- danger `#DC2626` / `#F87171`

## Motion
| Token | Value |
|---|---|
| `--haki-duration-instant` | 80ms |
| `--haki-duration-fast` | 150ms |
| `--haki-duration-base` | 220ms |
| `--haki-duration-slow` | 360ms |
| `--haki-duration-exit` | 120ms |
| `--haki-duration-stagger` | 40ms |
| `--haki-motion-distance` | 8px |

| Easing | Value |
|---|---|
| `--haki-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--haki-ease-emphasized` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `--haki-ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `--haki-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--haki-ease-in` | `cubic-bezier(0.7, 0, 0.84, 0)` |
| `--haki-ease-bounce` | `linear(0, 0.22 7%, 0.6 15%, 0.92 24%, 1.08 32%, 1.12 38%, 1.08 46%, 1.01 57%, 0.98 68%, 1 100%)` |

Modes: `motion: "full" | "reduced" | "none"` in the theme, or `data-haki-motion` on any wrapper. Shape tokens: `--haki-scale-enter` (0.96), `--haki-blur-enter` (4px), `--haki-press-scale` (0.98). Reduced and none zero distance, scale and blur; none also sets speed to 0.

Recipe classes (CSS, all frameworks). Surfaces use `data-state="open|closed"`; enter runs on mount, exit runs on `closed`, unmount after it ends (`usePresence` in React, `motionFallbackMs(el)` for timers):

| Class | Use |
| --- | --- |
| `haki-pop` / `haki-pop-t` | Menus, popovers, tooltips: scale + blur from the trigger side (`data-side`). `-t` is the transition form for always-mounted nodes. |
| `haki-panel` + `haki-scrim` | Modal panel and backdrop. |
| `haki-slide-panel` | Drawer panel from its edge. |
| `haki-rise` | Toasts, alerts, list items (`data-from="top"` flips direction). |
| `haki-collapse` / `haki-collapse-x` | Height / width disclosure via grid tracks (`data-state="open"`). |
| `haki-swap` | Icon or label swap in place; children carry `data-active`. |
| `haki-draw` / `haki-stroke-in` | SVG path drawing (`pathLength=1`). |
| `haki-stagger` | Children enter in sequence (`--haki-duration-stagger`). |
| `haki-press` / `haki-lift` / `haki-lift-group` | Press feedback and hover lift. |
| `haki-indicator` | Sliding active marker (`--haki-ind-x`, `--haki-ind-w`). |
| `haki-page-next` / `haki-page-prev` | Directional content change (calendar months). |
| `haki-num-in`, `haki-grow-y`, `haki-fade`, `haki-dot`, `haki-thumb`, `haki-tip`, `haki-keycap`, `haki-cell`, `haki-indeterminate`, `haki-spin`, `haki-caret` | Component-specific recipes. |

Rules: no `transition-all`, no literal durations, no new @keyframes outside the recipe layer (`npm run check:motion` enforces this). Legacy presets `haki-anim-*` still work.

## Do
- Paint pages with `var(--bg)`, cards with `bg-(--surface) border border-(--border)`.
- Use the `radius` prop or `var(--ui-radius)` for corners.
- Use `useTheme`/`HakiProvider` (or token overrides on a wrapper) to retheme.
- Use PromptInput, ChatMessage, Sidebar, ThinkingSteps, ToolCalls for AI chat UIs.

## Don't
- Don't use Tailwind palette colors (`bg-green-500`, `text-gray-500`) or raw hex next to HakiUI components.
- Don't restyle component internals through `className`, or add focus rings around components.
- Don't use `dark:` classes; set `mode: "dark"`.
- Don't invent props or variants (no `destructive` Button, no `asChild`, no `isLoading`).
- Don't import another UI kit's Select/Modal/Toast into the same screen.
- Don't animate layout properties or hard-code durations; use `--haki-duration-*`.

## Components
- **Disclosure**: Accordion
- **AI**: AgentThinking, ChatMessage, ModelSelector, PromptInput, PromptSuggestions, ThinkingSteps, ToolCalls
- **Feedback**: Alert, Progress, Skeleton, Spinner, ToastProvider
- **Inputs**: Autocomplete, Calendar, Checkbox, DatePicker, Document Editor, Dropdown, Input, OtpInput, Radio, SearchField, Slider, Stepper, Switch, TagGroup, Textarea
- **Data display**: Avatar, Badge, Chip, CodeBlock, Divider, Kbd, Table
- **Charts**: BarChart, ComboChart, DonutChart, Gauge, LineChart, PieChart
- **Navigation**: Breadcrumbs, Pagination, Sidebar, Tabs, Tree, WorkflowStepper
- **Actions**: Button, ButtonGroup
- **Overlays**: Drawer, Menu, Modal, Popover, Tooltip

Full API: `llms-full.txt`.
