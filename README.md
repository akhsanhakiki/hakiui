<p align="center">
  <img src="assets/hakistd.svg" alt="HakiUI" width="120" />
</p>

<h1 align="center">HakiUI</h1>

<p align="center">
  54 components for React, Svelte and plain HTML. Change the style and every part follows.
</p>

<p align="center">
  <a href="https://hakiui.akhsanhakiki.com">Website</a> ·
  <a href="https://hakiui.akhsanhakiki.com/components">Components</a> ·
  <a href="https://hakiui.akhsanhakiki.com/themes">Themes</a> ·
  <a href="https://hakiui.akhsanhakiki.com/templates">Templates</a> ·
  <a href="https://hakiui.akhsanhakiki.com/icons">Icons</a>
</p>

![Chart, checklist, calendar and switches built with HakiUI, beside the style and colour picker](.github/preview.jpg)

## Free templates and icons

Everything in this repository is free, for personal and commercial work. The website also has:

- [41 templates](https://hakiui.akhsanhakiki.com/templates) with source in React, Svelte and HTML
- [2,000 original icons](https://hakiui.akhsanhakiki.com/icons) as SVG

Both are free to use in your own work and for clients. Please don't resell them as a set.

[![Nine of the templates: an inbox, an AI assistant, a desk lamp, a skincare shop, a sprint board, a budgeting app, a record player, a fashion shop and a calendar](.github/templates.webp)](https://hakiui.akhsanhakiki.com/templates)

If HakiUI helps you, a star helps other people find it.

## Design skill

For Claude Code, Codex and Cursor. It helps your agent design landing pages, product pages, dashboards and apps, then look at the result in a browser and fix it.

```bash
npx skills add akhsanhakiki/hakiui --skill hakiui-design
```

Then ask as usual: "Make a landing page for our kitchen timer." It works with HakiUI, shadcn or plain CSS. [See what it made](https://hakiui.akhsanhakiki.com/skill) or [read the skill](skills/hakiui-design/SKILL.md).

## Install

Run this inside a React, Next.js, Svelte or SvelteKit app:

```bash
npx @hakistudio/hakiui setup
```

It installs the package and loads the styles. Add `--dry-run` to see the change first. Tailwind CSS is optional, and HakiUI has no runtime dependencies.

```tsx
import { Button } from "@hakistudio/hakiui";

export default function App() {
  return <Button variant="primary">Continue</Button>;
}
```

No provider is needed.

<details>
<summary>Install by hand</summary>

```bash
npm install @hakistudio/hakiui
```

Without Tailwind, import the finished stylesheet once in your entry file, after your own global CSS:

```ts
import "@hakistudio/hakiui/hakiui.css";
```

With Tailwind CSS v4, use this in your global CSS instead:

```css
@import "tailwindcss";
@import "@hakistudio/hakiui/styles.css";
```

If your page turns dark with the system, also import `@hakistudio/hakiui/system.css`.

The default font is Inter. HakiUI does not load it for you, so add it to your page or set your own font in the theme.

</details>

## Frameworks

| Framework | Import from | Notes |
|---|---|---|
| React 18, 19 | `@hakistudio/hakiui` | Or one part at a time: `@hakistudio/hakiui/button` |
| Next.js | `@hakistudio/hakiui` | Components are already marked `"use client"` |
| Svelte 4.2+, 5 | `@hakistudio/hakiui/svelte` | Works with `bind:value` and `bind:checked` |
| HTML | `hakiui.css` and `hakiui.js` | See the [install guide](https://hakiui.akhsanhakiki.com/install) |

```svelte
<script>
  import { Button, Input } from "@hakistudio/hakiui/svelte";
  let email = "";
</script>

<Input label="Email" bind:value={email} />
<Button on:click={() => console.log(email)}>Continue</Button>
```

## Themes

Style, colour and light or dark mode are separate, so you can mix them.

- **Styles:** default, glass, liquid, clay, brutal and noir
- **Colours:** 9 accents, or 12 palettes such as Nord, Catppuccin and Gruvbox
- **Your own:** change the CSS variables, for example `--bg`, `--text` and `--border`, in a file that loads after HakiUI

```tsx
import { Button, HakiProvider, defaultTheme } from "@hakistudio/hakiui";

export default function App() {
  return (
    <HakiProvider initialTheme={{ ...defaultTheme, style: "clay", accent: "blue", mode: "dark" }}>
      <Button>Continue</Button>
    </HakiProvider>
  );
}
```

Try the options on the [Themes page](https://hakiui.akhsanhakiki.com/themes) and copy the result.

## Copy the source

To own the code, copy components into your app instead of importing them:

```bash
npx @hakistudio/hakiui init --framework react
npx @hakistudio/hakiui add button calendar
```

Files you already have are never overwritten unless you add `--force`.

## AI coding agents

HakiUI includes a component reference, agent rules and an MCP server (Node.js 20 or newer).

```bash
npx @hakistudio/hakiui rules claude   # or cursor, codex, agents
npx @hakistudio/hakiui mcp claude     # or cursor, vscode, codex
```

The full reference is [llms-full.txt](llms-full.txt). See the [MCP guide](https://hakiui.akhsanhakiki.com/docs/mcp) for each client.

## Icon font

The icon font inside this package is based on Material Symbols by Google. It is not the same set as the icons on the website.

## Help and contributing

If something is broken, [open an issue](https://github.com/akhsanhakiki/hakiui/issues). To change the code, start with [CONTRIBUTING.md](CONTRIBUTING.md). Changes in each version are in [CHANGELOG.md](CHANGELOG.md).

If HakiUI is useful to you, a star helps other people find it.

## Licence

[MIT](LICENSE). The icon font is [Apache 2.0](LICENSE-ICONS). Other included work is listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
