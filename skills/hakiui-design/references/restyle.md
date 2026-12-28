# restyle: new look, same page

This is for HakiUI components and for the person's own project. A design with its own fixed look, such as a HakiUI template, does not follow a site style: change it only if asked to change that design itself.

Content, structure, order and behaviour stay. If the request needs those to change, say so and switch to `new` or `dashboard`.

## 1. Before

- Take pictures with `scripts/look.mjs`. These are the comparison.
- Find how the look is set: HakiUI style and palette, CSS variables, a Tailwind theme, or literal values. Run the checker to see what is hard-coded or already off.
- Name the target: a style, a colour, a reference, or adjectives. For adjectives, offer two concrete readings and pick one.

## 2. Change at the source

- Change tokens first, then component variants, and individual elements last.
- On HakiUI: set `style` (or `data-haki-style`) and the palette or accent; remove overrides that fight the style. Read [styles.md](styles.md) for what the style needs, such as a backdrop for glass or a display font for noir.
- On shadcn: edit `--primary`, `--radius`, fonts and shadows in the theme. On plain CSS: introduce variables, then change them.
- Replace literal colours you touch with a role, so the next restyle is one change.

## 3. Protect meaning and layout

- Status colours keep their meaning. A red brand needs errors distinguished by word and icon.
- A brand colour used as text often fails contrast. Use a darker or lighter ink of it for text, and keep the brand colour for fills.
- Labels on a dark or strong fill stay white. Deepen the fill until white reads, rather than turning the words black.
- Check text on every fill, in light and dark, hover and disabled included: 4.5:1, or 3:1 for large text and control edges.
- Thicker borders, bigger radii, new fonts and capsule controls change sizes. Look for wrapping, clipped focus rings, sideways scroll and broken alignment.
- Dense tables stay quiet in loud styles: apply the style to the frame and controls, not to every row.

## 4. After

Screenshot the same widths and states and compare side by side. Every difference should be one you meant. Run the checker with `--style <id>`. Report what changed, where, and anything the style made worse.
