# HakiUI styles and their limits

The checker reads `data/styles.json`, which lists every treatment id and what each style allows. This is the short version for people. Numeric ceilings apply when a style is declared, even to allowed treatments.

| Style | Permits | Limits | Needs, and where it fails |
|---|---|---|---|
| default | none of the signature treatments; Inter | shadow blur 40px, card radius 24px | Product UI. One primary action per view. |
| glass | backdrop blur | blur 24px, shadow 40px, radius 24px | A colourful backdrop, at most two layers. Bad for long tables and feeds. |
| liquid | backdrop blur | blur 16px, shadow 40px, radius 32px | Floating controls over imagery. Long text goes on an opaque inner layer. |
| clay | soft inflated depth | shadow 48px, radius 32px | Pastel fills with dark text. Heavy for dense data. |
| soft | paired light and shade | shadow 60px, radius 28px | Weak edges; keep a border and a coloured primary button. Few controls. |
| brutal | hard offset shadow; Space Grotesk | offset 8px, radius 8px | One loud accent. Thin the outlines in dense tables. |
| noir | tracked uppercase labels; serif display | tracking .16em, shadow 24px, radius 6px | Hairlines, no shadows. Keep status colours and add icons. |
| terminal | tracked uppercase, glow | tracking .1em, radius 0 | Monospace. Not for long reading. |
| aurora | backdrop blur, glow | blur 20px, shadow 48px, radius 24px | Check button text at the lightest gradient stop. Not for dense data. |
| skeuo | tactile gradients | shadow 40px, radius 12px | Keep gradients subtle. |

In every style: no gradient text, no purple gradient by habit, no coloured side stripe on rounded cards, no `transition: all`.

Glass, liquid and aurora become opaque under reduced transparency or high contrast. Do not remove that fallback.

## A design with its own fixed look

A template, a campaign page or a screen with its own design does not follow the site's style. Declare what it uses, with a reason, so the checker judges it by that and ignores `--style` and `hakiui.json`:

```css
/* slop-look: backdrop-blur, hard-offset-shadow, font:Fraunces -- the label floats over a photo of the press */
```

or for a whole folder, `slop-look.json`:

```json
{ "treatments": ["tracked-labels"], "fonts": ["Fraunces"], "reason": "set like the printed seed packet" }
```

The treatment ids are the keys of `treatments` in `data/styles.json`, plus `tracked-labels`. `none` declares an own look with no special treatments; use it for every new design with its own look, or a `hakiui.json` above it will judge it by the site's style. Without a reason the declaration is ignored. A HakiUI template folder (its `index.ts` has `look: { mode`) counts as an own look by itself. Allowed still has a ceiling: blur 24px, offset 8px, shadow 60px.

On the root of such a design, fix its variables, font and the style and palette of any HakiUI component inside it, so nothing on the site changes it.
