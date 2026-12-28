# Looks: what finished work has in common

From more than 600 current designs in some 25 trades and 18 live product sites (December 2026) and from a blind test in which pages made of flat colour, slab headlines and cartoon drawings lost, however clever the idea. Read this before inventing a look.

**Look first.** Open `assets/finish-pages.webp` for a page or `assets/finish-screens.webp` for a screen or app. They are HakiUI's own templates: the level of finish to reach, never a layout to repeat. For a page or app, if you can browse, also open three live products, two of them from unrelated trades. Write one line on what you take from each: a proportion, a frame, a light. Never copy.

## 1. The shared base

- **Ground:** near white, a cool or warm grey, or near black, about 80% of the view. The hue is a breath (`#f6f6f4`, `#eef1f4`, `#101214`), not a field. One vivid colour, on the main action and one highlight. A second only for data. Large colour comes from a picture, render, soft gradient or one card, not a flat band.
- **Type:** one well-drawn grotesque, 400 to 600, headlines 48 to 84 with tracking of -0.02 to -0.045em and line height near 1. For warmth, an elegant serif at 400 in the headline, or one italic word in it. Heavy slabs, wide blacks, stencils and condensed capitals look like posters; use them only when the brief asks. The second half of a headline may be dimmed.
- **Depth:** three levels: ground, card, and one floating thing. Radii 16 to 28 on cards, 8 to 12 or full on controls. Shadows wide and faint (`0 24px 60px -20px rgb(20 25 35 / .18)`), edges a hairline of 6 to 10% ink. No thick outlines, no hard offsets.
- **Substance:** the thing that carries the view has light on it: the working product, a photograph, a 3D render, or a drawing with shading, material and shadow. Flat clip art of the subject (a van, a shed, a cat) is the first thing people call cheap.
- **Data with texture:** capsule bars, hatching for what is planned, one highlighted column with its label floating, segmented gauges, dots that can be counted.
- **Detail:** round icon buttons, avatars or initials, small icons beside facts, the unit of a number dimmed, a state on every control.

**Do not trade one habit for another.** This guide's own rut is a grey-green ground, bottle green, a pill bar on top, one dark card and a geometric grotesque. Before markup name your ground (warm, cool, white, dark), hue, frame, contrast and face. If three match the rut, or the last design in this project, change them. Dark, warm white with coral, ice with cobalt, sand with plum and white with a serif are all as good.

## 2. Pages: pick a composition

| Composition | How it stands | Fits |
|---|---|---|
| **Product in a scene** | Centred headline, action, then the real interface in a rounded window, set on a landscape, sky or soft gradient and cropped by the fold | Software, services with a tool |
| **Split with a floating sheet** | Words left; right a picture or gradient panel with one or two real product cards over its edge | Money, documents, booking |
| **Full picture, quiet words** | A photograph or 3D scene fills the first view; type sits in its calm part, a booking bar on its lower edge | Places, wellness, travel, food |
| **Object on seamless ground** | One object at half the view with true shadow, words small, a long word passing behind it | Devices, packaging, furniture |
| **Framed canvas** | The page is one rounded sheet on a tinted ground, with a pill bar floating over it | Studios, small brands |
| **Bento** | 5 to 7 cards of clearly different size: one dark, one picture, one live control, the rest quiet | Second section of nearly anything |
| **Editorial** | Large serif, wide margins, one picture per screen, hairlines | Craft, care, culture |
| **Working hero** | The calculator, calendar or editor itself is the hero, drawn as well as the finished product | Anything people can try at once |

**Sections must earn their order.** After the first view: how it works, shown with the product itself, not with numbers in circles; what they get in detail; the price with what it includes; the question that stops people; the action again. Change the composition each time: full width, split, bento, a dark band, a list. Two neighbours never share one. Each ends in something to press or look at. The main action has the same words everywhere and stays in reach.

## 3. Screens and apps: pick a frame and a lead

Frames, so not every product is a grey sidebar with a table:

| Frame | Fits |
|---|---|
| **Pill bar on top**, round tools right, no sidebar | Up to 6 places; a screen for one role |
| **Icon rail**, 64 wide, floating or dark | Tools used all day, wide content |
| **Sidebar and sheet** | Many records and stages |
| **List, record, facts**: three panes | Cases read one at a time: applications, claims, messages |
| **Canvas with floating panels** | A map, a plan, a vehicle, a model |
| **Board or timeline edge to edge** | Work that moves through stages or hours |

Then compose the view, 12 columns, gap 12 to 16:

- **One lead card** of 5 to 8 columns, holding the decision, its evidence and its button. A headline there is 24 to 32, never the 60 of a poster.
- **Two or three different kinds of support** beside it: a list with faces, a time strip, a gauge, a day calendar, a picture of the item. Never three of one kind.
- **One contrast**, for the figure or the next step: a picture, a map, near black, or a tint of the brand colour. Never a second strong hue.
- **Rows** 52 to 64 high with an icon, photograph or initials first, then name and second line, state in words, the figure right, the action last.
- Large figures 36 to 64, weight 400 to 500, always with what they compare to.

The view fills the window: the lead and one flexible part take the spare height, lists scroll inside their panel.

Every screen of an app keeps the frame, yet each has its own lead: a list, a board, a calendar, a reading view, a comparison. If two look alike without words, one has the wrong lead.

## 4. Ways to get substance

Best first; take the first you can really do well:

1. The product's own interface, complete and live.
2. A photograph the person has, or one from an image model ([photo.md](photo.md)).
3. A small three.js scene with soft light and shadow (`assets/three-stage.js`), live, or rendered once to pictures for rows and phones.
4. Rendered CSS or SVG: at least two tones per surface, one light direction, contact shadow, real proportions.
5. Type and space alone, set beautifully. Better than a flat cartoon.

## 5. Before you show it

Put your picture beside the sheet you opened. Answer in writing: which is flatter, emptier, uglier in colour, more poster than product? If the answer is "mine", fix that next.
