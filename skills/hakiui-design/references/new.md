# new: from brief to page

## 1. Write down what is true

Read the project and the brief. Save a short `BRIEF.md`:

- What it is, in one plain sentence.
- Who reads the page, where they are, what they did just before arriving.
- The one action the page asks for.
- The questions they need answered before taking it, in their order, four at most. Price, place and time usually come before the story.
- The facts the page may state, and what is missing.

If the page sells a thing people could hold, work through sections 1 to 4 of [product.md](product.md) now: they decide which pictures or 3D exist before the directions are drawn up.

If a missing fact makes the page impossible, ask. Otherwise leave it out and say so at the end.

If people come to read rather than act (docs, a guide, a long article), the text is the product: lines of 60 to 75 characters, headings that tell the story when read alone, a way to see where you are and what comes next, and links and code that are easy to spot. Drawings explain a point. The signature lives in the type and the opening, and never between two paragraphs.

## 2. Three directions from the subject, in layout and in look

Read [looks.md](looks.md) first, then [directions.md](directions.md). Each direction joins a composition that is known to work with one idea from the reader's world, and changes the **layout**, not only colour and type.

Give each its look as well, using the six lines in [visual.md](visual.md), and read its judgement notes. Required before markup.

Test each:

- **Swap test.** Put a competitor's name on it. If it still makes sense, the idea is too general.
- **Squint test.** Describe the page with no colours or fonts. If the description is "headline, three cards, button", there is no idea yet.

Show all three in a few lines each and recommend one, with the reason. If you were asked to just build, or nobody can answer, build the recommended one and name the other two at the end.

## 3. Fix the decisions before markup

Write them in a comment at the top of the stylesheet or page file:

- **Structure:** the one grid or sequence that carries the page.
- **Signature:** the one thing people remember. Best when it is the product working.
- **Colour:** the neutral ground, one vivid colour and its job, colours for data. Amounts as in [looks.md](looks.md).
- **Sections:** the list in order, each with its composition, what it proves and what can be pressed. If you cannot say why one follows the other, reorder.
- **Type:** one or two families chosen for this subject, with the sizes.
- **Motion:** what moves and what that tells the reader. "Nothing" is a fine answer. Values and limits are in [feel.md](feel.md).

The page gets one fixed look of its own, chosen for the subject. A style named in the brief, or the look of the product this page belongs to, is fixed and the direction works inside it. Declare what your look uses with `slop-look` ([styles.md](styles.md)).

## 4. Build

- Write real copy as you go. Every heading says something only this product could say.
- Controls are real buttons, links and inputs, and links go somewhere or are reported as placeholders.
- Compose the phone layout on its own, inside the limits under "What a drawing may cost" in [visual.md](visual.md). Decide what comes first and how the signature works with a thumb. Stacking the desktop columns is not a composition, and neither is a signature that takes the whole screen.
- What was chosen stays in view of the button that sends it. On a phone, do not put a long list between them.
- Content is in the markup and readable without scripts.

## 5. Look, check, finish

Run `scripts/look.mjs` and the two comparison rounds in [visual.md](visual.md). Run the checker. Then go through [finish.md](finish.md).

The page passes when a stranger can say what the product is and what to press from the first screen alone, and has every question from `BRIEF.md` answered by the second.
