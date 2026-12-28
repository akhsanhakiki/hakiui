---
name: hakiui
description: Build or edit UI with HakiUI's HakiUI (React, Svelte, HTML). Use when creating screens, forms, dashboards, AI chat UIs, themes or animations in a project that depends on @hakistudio/hakiui.
---

# HakiUI

Build UI with @hakistudio/hakiui. Read https://hakiui.akhsanhakiki.com/llms-full.txt and https://hakiui.akhsanhakiki.com/ai/DESIGN.md first. These references also ship inside the installed package.

- Use HakiUI components (Button, Input, Table, Modal, ...) instead of raw elements; only documented props exist.
- Colors, radius, font and motion come from CSS variables (var(--surface), bg-(--ui-primary), var(--ui-radius), var(--haki-duration-base)). No raw hex, no Tailwind palette colors.
- Load hakiui.css for React or Svelte, or use styles.css after Tailwind CSS v4 in React. For plain HTML, use the assets at https://hakiui.akhsanhakiki.com/install#html.
- Dark mode is theme mode "dark", not dark: classes. Motion is theme motion "full|reduced|none".
- Visual styles (glassmorphism, liquid glass, claymorphism, neo-brutalism, noir) and colour palettes are theme fields: `style`, `palette`, `accent`. Read ai/THEMES.md and ai/styles/<style>/SKILL.md; never hand-roll blur, clay shadows or brutal borders.
- Never restyle component internals through className; do not add focus rings around components.
- If the HakiUI MCP server is available, call get_component before using a component and validate_usage on the result.

## Workflow
1. Read llms-full.txt (API) and ai/DESIGN.md (rules).
2. Pick components from the manifest; check props with get_component or docs/components/<name>.json.
3. Compose the screen with tokens; use docs patterns (forms, empty states, AI chat, data tables).
4. Validate: no raw hex, no invented props, keyboard focus visible, motion tokens only.

## Using HakiUI in an app (install or copy)

Two ways in. Pick one per project.

1. Package (updates when you install a newer version):
   - Fastest: `npx -y @hakistudio/hakiui setup` in the app folder installs the package and loads the styles. Then skip to the import.
   - Install: `npm install @hakistudio/hakiui@2.14.0` (pnpm, yarn, and bun accept the same package specifier).
   - React: import `@hakistudio/hakiui/hakiui.css` once. With Tailwind CSS v4, import `@hakistudio/hakiui/styles.css` after Tailwind in your global CSS instead. The React entry is `"use client"`, so Next.js App Router can import it directly.
   - Svelte: `import { Button } from "@hakistudio/hakiui/svelte";` and import `@hakistudio/hakiui/hakiui.css` once.
   - HTML: link [hakiui.css](https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/hakiui.css) and [hakiui.js](https://cdn.jsdelivr.net/npm/@hakistudio/hakiui@2.14.0/dist/hakiui.js), and use the HTML examples on component pages.
2. Copy source (you own the files, no runtime dependency):
   - With Node.js 20 or newer, run `npx --yes --package=@hakistudio/hakiui@2.14.0 hakiui init --framework react` (or choose `svelte` or `html`). This writes theme and styles (react: src/hakiui, svelte: src/lib/hakiui, html: hakiui).
   - `npx --yes --package=@hakistudio/hakiui@2.14.0 hakiui add button modal tabs` copies components and their internal deps; never overwrites without `--force`.
   - `npx --yes --package=@hakistudio/hakiui@2.14.0 hakiui list` shows component names. Full-page templates are .zip downloads at https://hakiui.akhsanhakiki.com/templates.

Coding agents:
- MCP server (stdio): run `npx --yes --package=@hakistudio/hakiui@2.14.0 hakiui mcp serve` or follow the [client setup guide](https://hakiui.akhsanhakiki.com/docs/mcp). tools include list_components, get_component, get_component_source({ name, framework }), get_tokens, validate_usage.
- Rules: `npx --yes --package=@hakistudio/hakiui@2.14.0 hakiui rules cursor|claude|codex|agents` installs this guidance into the project. Add `--styles` for the per-style theme skills.
- Themes: `npx --yes --package=@hakistudio/hakiui@2.14.0 hakiui theme list` and `npx --yes --package=@hakistudio/hakiui@2.14.0 hakiui theme set --style glass --palette nord`; MCP `get_theme`.
- With MCP, prefer get_component_source and write the returned files instead of retyping code. Without MCP, run the CLI commands above.
- Keep haki-* classes and --haki-* tokens unchanged in copied code; replace sample data only.
