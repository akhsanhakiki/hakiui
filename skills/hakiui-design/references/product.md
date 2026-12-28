# product: a page that shows a thing

For something people would pick up, wear, eat, open or live in, where the picture does half the selling: packaging, devices, tools, furniture, food, shoes, skincare. Work through sections 1 to 4, then build with [new.md](new.md), and come back for section 6.

The product here is never a CSS or SVG drawing. "Draw the subject" in [visual.md](visual.md) is for state and data. A flat drawing where a product should stand reads as a placeholder, however tidy it is. Line drawings keep one job: a dimension, a gap or an assembly step beside the real picture.

## 1. What may be shown as true

- **It exists and is on sale.** Its own photographs carry the page. An image tool may make the setting, extend a background or remove dust. It may not redraw the product, its label, its colour or what is in the box. No photographs? Ask for them.
- **It is not made yet, or it is invented for a sample.** Generated pictures and 3D are fine. Say so in the report, and on the page when people can order: "Shown as a render."
- A generated person is a model in a picture, never a customer, an expert or a "before and after".

## 2. Choose how to show it

Ask what the buyer has to see before paying, and take the cheapest way that shows it.

| They have to | Use |
|---|---|
| Feel a surface: cream, crust, cloth, wood, skin, a hand holding it, a room | A photograph, or an image model |
| Recognise the same object in every picture, with a sharp label, in several colours or sizes | One 3D model rendered to still pictures |
| Turn it, open it, look inside, set it up | The same model live on the page, in three.js |
| Watch one gesture, such as a lid lifting | 16 to 24 rendered frames moved by the scroll or a drag |
| Read a size, a gap or an order of assembly | A line drawing next to one of the above |
| Judge software | Real pieces of its interface, cut close. No object |

Mixing is normal: packs from one 3D model, textures and a face from an image model, all under the same light. Real-time 3D has to earn its weight. If dragging or scrolling shows nothing a still could not, use the still.

**See what you can reach,** in this order, before planning pictures you cannot make:

1. Pictures the person gave or the project has.
2. An image tool of your own.
3. A signed-in command-line tool that makes images, for example Codex: `codex exec -s workspace-write --skip-git-repo-check -C <empty folder> "Use your built-in image generation tool, no API key. Save these pictures here as PNG: …" < /dev/null`. Without `workspace-write` it cannot save. Or Gemini through Antigravity: `agy --mode accept-edits --sandbox --output-format json -p "…"`; pictures land in `~/.gemini/antigravity-cli/brain/<conversation_id>/`. Three input images at most; about ten pictures per limit.
4. Blender (`blender --version`, or `/Applications/Blender.app/Contents/MacOS/Blender` on a Mac) for stills, and three.js for live 3D. Both need only code.

Using someone's subscription is fine when they asked for pictures. Anything billed per picture or needing a key: ask first. If the limit runs out, stop and say so. If only code is left, build the object in 3D. If a photograph is the only honest answer and none can be made, leave a plain area of the right size and ground colour, put the finished prompt in `image-prompts.md`, and list it as missing. Never fill it with an icon or a gradient.

## 3. One sheet before any picture

Write `PRODUCT.md`. Every prompt, the 3D model and the page read from it, and that is what keeps pictures made hours apart from looking like four different products.

- **Size:** height, width and depth in millimetres.
- **Outline:** front, side and top, each in one line. Which edges are sharp, which are soft and by how much.
- **Parts, top to bottom:** shape, material, finish, colour in hex. How two parts meet: a gap, a lip, a thread.
- **The trait:** the one part nobody else in this category has. Someone should recognise the product from it in a thumbnail.
- **Label:** exact words, face, size and place.
- **Light:** one source, its side and height, soft unless the brief says otherwise. The shadow falls the same way in every picture.
- **Place:** for a photograph, the surface and what is behind it. For 3D and cut-outs, one ground hex shared with the page.
- **Camera:** lens, height, and what is in focus. 85 mm for a range, 50 mm from slightly above for one object.
- **For a photograph:** the seven decisions in [photo.md](photo.md).

## 4. Let the product do the page's work

A good picture on a stock layout is still a stock layout. Look for the one thing this product does, or is, that the page can do too:

- **Its action becomes the scroll.** For a hand grinder: scrolling turns the crank and coffee piles up along the edge of the window.
- **Its form becomes the layout or the name.** Five packs shaped like letters stand in a row and spell the brand, and the bag fills in the word.
- **It is the control.** The visitor turns the real dial and sees what changes.
- **Its inside is the argument.** It comes apart where the price is explained, one part and one fact at a time.

Swap in a competitor's product. If the page still works, look again. Do not reuse these four; they show the size of idea to look for.

**The idea must also carry the page below the first window**, above all the part where people choose. A fine opening picture followed by three equal cards with a button is the shop everyone has. Let the choosing itself use the idea: people move along the thing that differs (heat, size, hours), and the picture, words and price change with it.

Then plan the scenes in a table before building: scene, what the object does, the one fact it proves, how large it stands. Four to six is enough. Each scene needs a reason to exist: two scenes that prove the same fact become one. A scene that is only understood whole, such as an opened product with its labels, fits in one window at 1440 by 800 with its words beside it.

**Size and air.** The object fills about half to two thirds of the first window's height, whole and not cropped by accident, with room on every side. One sentence, the price and one button stand beside it. Giant type, a disc of colour and four callouts around the product is the version people reject; calm wins. Keep at least 64 px of side padding at 1440 and 20 px at 390, and 96 px or more between sections on a wide screen.

**On a phone** the object comes first at about 40% of the window's height and the sentence, price and button fit under it. This replaces the 280 px limit in [visual.md](visual.md); its other limits stay. Do not let a tall pinned scene trap the thumb.

## 5. Pictures from an image model

**Read [photo.md](photo.md) before writing a single prompt.** Asked plainly, a model returns an advert: hard sun, flat colour behind, everything sharp, sealed packs in a pyramid. That is the look people call AI. The guide turns `PRODUCT.md` into a photograph with a place, one window, a lens and traces of use.

The pictures decide the page, so make the main one before the layout is final. Save as WebP under 300 KB at twice the shown size, with `width`, `height` and `alt`. Load the first at once and the rest lazily. Keep every prompt with its file name in `image-prompts.md`, so the series can grow later.

For a model you build, live or rendered, read [product-3d.md](product-3d.md).

## 6. It passes when

- In a thumbnail of the first window, a stranger can name the kind of product, and the trait is visible.
- Every picture shows the same object: outline, colour, label, side the shadow falls on. Put them all on one sheet and look.
- No picture sits in a rectangle of a slightly different ground.
- Every generated photograph passes section 6 of [photo.md](photo.md), at full size.
- The colour or version someone picked is the one they see in every later picture and in the order.
- Each scene proves its own fact, and the facts are in text as well.
- Look at the picture of the part where people choose, alone. If it is a row of equal cards, or would suit any other shop, it fails: rebuild that part around the thing that differs before you finish.
- The price and the button are in the first window at 1440 and 390.
- With scripts, 3D or motion switched off, every scene still has a picture and every choice still works.
- The report says which pictures are photographs, generated or rendered, and what must be replaced before selling.
