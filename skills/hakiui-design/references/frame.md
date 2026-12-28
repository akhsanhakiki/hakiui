# The working frame: menu, logo, phone bar, buttons, colour, light and dark

For every screen people work in, one or many. The numbers come from the code of six products and from live dashboards (December 2026).

## See how the trade does it first

Before a layout, look at two or three real products of this trade, or its paper form if there is none. Write in `BRIEF.md` how they show the main thing, which words they use and in what order. If you cannot browse, say so and mark what you assume.

**The plainest form that answers wins:** a sentence, then a list or table, then a chart. Draw the real thing (racks, rooms, a vehicle) only when *where* it stands changes what the person does. A cellar with 300 cheeses needs "Rack D: 3 to check", not 300 drawn cheeses. No 3D scene and no rendering on a work screen.

## Logo and sidebar

| State | Logo | Menu |
|---|---|---|
| Open, 240 | Symbol 24 and the name, one line, 14 to 16px, 600 | Icon and word |
| Rail, 64 | The symbol alone, at the same point; the name fades | Icons that do not move, name on hover and focus |
| Phone | The symbol or the page's name, not both | Drawer, with symbol and name |

- No symbol yet? The first letter in a 24px tile of the brand colour. Never a wordmark cut short or shrunk into the rail.
- The logo leads to the overview; its label is the product's name.
- With several workspaces the workspace's tile and name take this place, with an up-down arrow, in every state.
- The fold button is the last item at the foot of the sidebar: the same pixel open and folded. It does not open on hover. Hide the sidebar fully only over a map or editor.

**Order:** logo or workspace, search, Overview, the three to seven jobs of the day, then named groups. At the foot settings, help, fold. Two levels at most; a third is tabs in the page. **Every working screen has its menu**, at the side, or in the top bar for six places or fewer. "It is only one screen" is no reason to leave it out. If the brief names no pages, take three to five from its own nouns (Today, Patients, Payments); each opens a plain, true list of the data you have. A sidebar always folds, so the work can have the width.

## Phone bar

**One row, five spots at most:** five places, or four and the one action. More places: the last spot is "More". Never a second strip above it. Every spot is 44 or more to press, icons come from one family. The place you are in has a filled icon, its name and a mark that slides. Choose the shape by the app:

| Shape | For | How |
|---|---|---|
| **Stretch**, in `assets/app-frame.html` | Three or four places with familiar icons, and an action | Floats, 50 high. The current place opens to icon and word, the others show icons. The action is a round button beside it |
| **Rise** | One thing people do all day: scan, order, record | Floats. The bar swells around a round button in the middle; two places with words on each side, a dot under the current one |
| **Line** | Five places used about the same | Sits on the bottom edge. Icon over word for all, a short line slides along the top |

- **The action opens the bar itself** into three to six choices, and the plus turns into a cross.
- **Inside a record it turns into the record's bar**: back, then its one or two actions.

## Buttons: small and few

In the code of GitHub, Shopify, Fluent, Ant, Grafana, Supabase and shadcn the everyday button is 26 to 36 high.

| | Desk | Phone |
|---|---|---|
| Button, field, menu item | 32 | drawn 36, pressed 44 |
| In a row or toolbar | 28 | the same 36 |
| The one lead action | 32, at most 36 | 44 |

- Words 13 to 14px at 500, 12 at the sides (10 in rows), icon 16, corner 8. As wide as its words: never stretched across a desk card.
- The 44 to press comes from an invisible `::after` with `inset: -4px 0`, so neighbours stand 8 apart.
- **A row shows one button at most.** The rest sit behind "...", or appear on hover and focus. The same word on every row becomes quiet text or an icon.
- On a phone two choices share a line. Never two full-width buttons on top of each other.
- Over 36 on a desk it looks like a landing page.

## Overview

1. What needs me now, in words, with its button.
2. At most four figures in one strip, each with what it compares to, and only if it changes what someone does.
3. One wide list or chart.
4. The rest, smaller, or a link.

## Colour: one means "press here"

- **Neutral ground, one brand colour.** The brand is on the main button, the selected item, counts and focus, and nowhere else as a large area.
- **Status never dresses as a button.** The main button is never the alarm's colour, not even for the alarm's own fix. Red only on what is wrong now and on "Delete". If the brand is red or orange, the alarm needs an icon and words, and another tone.
- **Kinds are not colours.** Song, call and report differ by icon and word. "Now" is a stronger edge or weight.
- At most three hues in view: brand, alarm, done. A chart uses tones of one hue, and grey for comparison.
- **Test:** squint. The strongest patch of colour is the next thing to press. If it is something else, that one goes grey.

## Light and dark

- One icon button, sun or moon, top right. It follows the system until pressed; System, Light, Dark in words belongs in Settings only. Set the theme in the head, before the first paint, with `color-scheme`, or it flashes.
- Dark is not inverted: the canvas is darkest and each nearer layer is lighter, because shadows do not show. Menus and dialogs are the lightest, with a hairline.
- The brand gets its own dark value, less saturated. So do charts and status words. Pictures and logos need a version that survives both.
- Look at both: words 4.5:1, edges of controls 3:1.

## Dropdowns

The browser's own arrow sticks to the edge. Set `appearance: none` and draw a 16px chevron, 12 from the edge and 8 from the words: right padding 36. The same for every button that opens a menu. A long value is shortened before it reaches the arrow. `.pick` in the frame file has it; on HakiUI use `Select`.
