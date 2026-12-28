# Visual direction

Structure decides what the person sees first. Direction decides whether it looks finished and belongs to this product. `new`, `dashboard` and `app` stop here before markup. Two failures, equally common: white boxes with thin rules and one blue button, and a poster, with flat colour bands, a huge heavy headline and a cartoon of the subject. The way between them is [looks.md](looks.md). Read it now and open its sheet.

## 1. Three directions that differ in look

Start each from a different row of [looks.md](looks.md) (composition for a page, frame for a screen), then bend it to the subject. Six lines each:

- **Row and sources:** the row, plus what you take from the references you opened, at least one from another trade.
- **Ground and palette:** the neutral, the one vivid colour and its job, the data colours.
- **Type:** the face, weights, largest and smallest size.
- **Depth and material:** what floats, what has light on it, which corners.
- **Substance:** the product, picture, render or drawing that carries the view, and how you will make it well (section 4 of looks.md).
- **Own idea and risk:** the one thing only this subject would have, and what could fail.

They must differ in composition, substance and ground. Three tints of one card grid are one direction.

Choose the one that shows the product best and that you can finish to the level of the sheet. An idea you can only draw flat loses to a plainer one with real substance. Record all three in `BRIEF.md`; show them to the person if they are there to answer.

## 2. Judgement

**Palette.** The subject gives the hue, the references give the amounts: a neutral ground, one vivid colour, colour in light and pictures. Check the pairs you invent: no large saturated field against another, no pastel ground under a heavy dark headline, no bright red, yellow or green area bigger than a card. Red is for what is wrong now. Keep one signal colour for "act now" and spend it nowhere else.

**Words on colour are white.** Labels and icons on a dark or strong fill (orange, red, blue, green) are white, never black. Under 4.5:1, deepen the fill: orange `#ff6a2b` becomes `#d4440a`. Dark words only on light fills: yellow, lime, pastel.

**Type.** Quiet and well set beats characterful. Pick the face for how it reads at 14px and 64px; weight 400 to 600. A face with a trade in it belongs in the mark or one word. The largest size is at least four times the body size on a page and about twice on a work screen. Two sizes that look alike become one.

**The subject's own shape.** One idea from the reader's world decides how something works: chairs picked on the salon's floor plan, a tray that fills as you order. Keep it to one element, inside a finished layout. It is not a theme for the page, a pun for each heading or a costume for the interface. Show state on it: how full, what gap, which door is open. A part that carries no fact and anchors nothing is decoration; remove it. A product someone is asked to buy is shown as [product.md](product.md) explains; drawn scenery never replaces a photograph.

**One data drawing.** Choose the single comparison the decision rests on and make it the memorable thing. Absence is the hard part: what is missing must have a shape of its own, not be a smaller number.

**Shape and material.** One corner logic and one edge logic. Depth marks what can be acted on or what holds something; a page with none reads as a wireframe in colour.

**Density and rhythm.** Alternate: something huge, something dense, some space. Equal bands with equal padding read as a form. Align drawings to a shared baseline so they compare.

**Eight hours.** On a work screen colour is spent on state and one lead card. Body text stays at 7:1 where you can, never under 4.5:1. Nothing moves unless something is really happening, and it moves slowly. Positions stay put as data changes. Signal colour on a normal day should be nearly absent.

### Where drawings go wrong

- **It hides data.** Draw the largest value first. A stack clipped by a roof or a frame reports a smaller number with full confidence.
- **It reads as something else.** Small rounded shapes become pills, eggs or buttons. Cover the labels and ask what else this could be; add the one trait that settles it, such as a fold, a stripe, a handle, a hinge.
- **It knocks the row out of line.** Captions above drawings that must compare stay to one line, so the drawings share a top and a floor.
- **It does not fit a phone.** Do not shrink the whole and do not stand it on end so it fills the screen. Crop to the part that carries the fact, or lay it flat as a strip. Fixed-size cells overflow first at 320 and around 900, so look there too.
- **It squeezes words.** Text inside a drawing needs room for about 14 characters a line. With less, the words go beside or under it.
- **It competes with the lead.** One oversized number per region. A clock or a total set as large as the decision splits the eye.

## 3. What a drawing may cost

A drawing earns its height when it answers sooner than words would. Before markup, write in `BRIEF.md` the reader's questions in the order they ask them, four at most, and where each is answered. Then hold these limits on the phone, measured on the 390 by 844 render:

- The first screen answers the first question, shows the main action, and shows that a second item exists.
- Every question is answered within two screens. If the action is a booking or a form, a button in the first screen jumps straight to it.
- The drawing takes at most a third of a screen, about 280px. It may be taller only when it is the control itself and is no taller than a plain list or grid of the same choices.
- A drawing that repeats on each row adds at most a third to the height of the plain row, action included.

Over the limit, in this order: crop it, flatten it to a strip, move it below the answer, drop it on the phone. Crop at a natural edge: a cut through a word or a number reads as a fault, and a strip that scrolls shows it does. Keep one piece large enough to be named without its label, so the phone version still belongs to this product.

**These limits are for the phone only.** On a wide screen the drawing gets its full moment: at least half the window's width, or a third of its height, near the action it serves. A page whose drawing is a row of small pictures at both sizes has lost its signature. On a landing page the drawing also returns in a second section, doing another job there.

**Say it as well.** The drawing shows the situation and a sentence gives the instruction. "Load berth 4 last" is written out even when the picture makes it plain.

## 4. Worked contrasts

| Screen | Anonymous | Poster | Finished |
|---|---|---|---|
| Bakery ovens | A table of batches | Four orange doors drawn flat under a 90px headline | Pale warm ground; a lead card with the four decks lit from inside, minutes on the glass, "Take out deck 2" in it; beside it the next loads as a time strip with loaf photographs, and one dark card with the van's leaving time |
| Harbour berths | Cards with badges | A blue map with cartoon boats | The basin from above filling the canvas, water with depth, shaded hulls at true length, panels floating over it: arrivals left, the chosen boat right |

The finished one has the poster's idea and the table's facts. Do not reuse these.

## 5. Compare, then go again

Take pictures with `scripts/look.mjs`. Put them beside the sheet from [looks.md](looks.md), the project's own best screen or a reference the person named. Write what is weaker, concretely: scale, depth, detail, alignment, the drawing, the phone. Fix the worst two and repeat, at least two rounds. In one of those rounds compare with the plainest version you can imagine, a heading, a list and a button: if a hurried reader on a phone would get the answer sooner from that, the drawing is costing too much. Then shrink the screenshot to a thumbnail: if it could be any admin page, go back to step 1.
