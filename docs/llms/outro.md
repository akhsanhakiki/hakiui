## 5. Building screens that match the design system

- Page: `bg-(--bg)`. Cards/panels: `bg-(--surface) border border-(--border)`
  with `rounded-[var(--ui-radius)]`. Sidebars/toolbars: `bg-(--bg-soft)`.
- Headings: `text-(--text) font-semibold`. Supporting text: `text-(--text-muted) text-sm`.
- Spacing: 16/24px rhythm (`p-4`, `p-6`, `gap-4`). Density like a real app,
  not a marketing page.
- Focus: components already draw a brand focus ring. Don't add
  `focus:ring-*` / `focus:outline-*` around them.
- Never restyle a component's internals via `className`. If you need a
  different look, change the theme (`setTheme`) or the token variables on a
  wrapper element.
- Dark mode = `mode: "dark"` in the theme (or `setTheme`), not Tailwind
  `dark:` classes — the tokens flip automatically.
- Components that do not exist here (Textarea, Select-multiple, Popover,
  Command palette, Sheet, Card, Separator, Form): build them from plain
  elements + tokens as shown for Textarea above. Do not import them from
  another UI library into the same screen. For chat UIs use PromptInput,
  ChatMessage, Sidebar, ModelSelector, ThinkingSteps, ToolCalls,
  PromptSuggestions — do not hand-roll a composer.

## 6. Checklist before you say "done"

1. `@import "tailwindcss"` then `@import "@hakistudio/hakiui/styles.css"` in the global CSS.
2. Components render without a provider; paint the root with `var(--bg)` if you want the page background.
3. Inter (or the chosen `fontFamily`) is actually loaded.
4. No raw `<button>`/`<input>` where `Button`/`Input` exist; no
   `border-gray-*`, `bg-green-*`, `focus:ring-black` etc. in app code.
5. Focus an input: the ring is translucent brand orange, not black/blue. If it's
   black/blue, step 1 is wrong.
