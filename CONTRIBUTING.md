# Contributing

Thanks for helping. For anything larger than a small fix, open an issue first so we can agree on the change.

## Set up

You need Node.js 22 or newer.

```bash
npm ci
npm run build
npm test
```

The tests read `dist/`, so build before you test.

## Where things are

| Folder | Contents |
|---|---|
| `src/components/ui` | React components |
| `src/svelte` | Svelte components |
| `src/components.css`, `src/hakiui.js` | Plain HTML version |
| `src/lib` | Colours, styles and helpers shared by all three |
| `cli`, `mcp` | The `hakiui` command and the MCP server |
| `docs` | Component notes, used to write the reference files |
| `tests` | Tests |

## Rules

- A component works in React, Svelte and HTML. `npm run parity` lists what is missing.
- Use the theme variables, not fixed colours, so every style and palette works.
- Keyboard use and visible focus are part of the component.
- Don't add runtime dependencies.

## Generated files

Don't edit these by hand. Change the source and run the command.

| Files | Command |
|---|---|
| `docs/manifest.json` | `npm run manifest` |
| `llms.txt`, `llms-full.txt`, `ai/` | `npm run llms` |
| `registry/` | `npm run registry` |
| Icon font | `npm run icons` |

## Before a pull request

```bash
npm run build
npm run check
npm test
```

GitHub runs the same checks on every pull request.

## Releases (maintainers)

1. Update the version in `package.json` and add the changes to `CHANGELOG.md`.
2. Run `npm install --package-lock-only`, then `npm run manifest`, `npm run llms` and `npm run registry`.
3. Run the checks above and commit.
4. Push a tag such as `v2.13.0`. The publish workflow sends that version to npm.
