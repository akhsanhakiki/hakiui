# finish: before it ships

Start with `node <this-skill>/scripts/look.mjs <file or address>`. Fix every FAIL, plus and minus buttons first, and judge every LOOK in the picture. Run it again for each state you can press your way to (`--click "Add stop"`), and for the odd widths (`--size 320x700`, `--size 900x800`). Fix what fails; keep the design as it is. Where a state cannot happen, such as loading on a static page, say so and move on.

**States**
- Every control has hover, active and disabled where they apply.
- A choice can be undone where it was made, and the page shows how. What can be dragged can also be tapped and typed, and the hint names that way too.
- Data areas have empty, loading, error and partial states. Forms keep input after a failed send and say what to fix, beside the field.
- Put in the data of section 8 in [feel.md](feel.md): long, tiny, missing, 0, 1 and very many.

**Phone, 390px**
- The reader's questions are answered in time. Add `--find` with a word from each answer and the first form label (`--find "$40" --find "Your name"`): it says how many screens down each one is. Anything past 2.0 on the phone moves up.

**Contrast**
- White labels on dark and strong fills, in every state. Deepen the fill rather than darken the words.
- Control edges and icons that carry meaning 3:1, and all of it again in every theme offered.
- Meaning never rests on colour alone.

**Keyboard and focus**
- Tab order follows reading order. Focus is never hidden behind a sticky bar.
- Dialogs trap focus, close on Escape and return it.

**Copy**
- A choice says exactly what is chosen: a day with its date, a size with its measure, a price with what it covers.
- Buttons say what happens: "Send to dispatch", not "Submit".
- Errors say what happened and what to do. No placeholder text. Every claim came from the brief.
- Curly apostrophes; no heading ending on one stranded word.

**Motion**
- Run section 9 of [feel.md](feel.md): press twice fast, watch it slowly, count the jumps.
- Each movement explains a change. Transform and opacity only, mostly under 300ms for feedback. Nothing started from the keyboard or used all day moves.
- With reduced motion on, the final state shows at once and everything still works.

**Across screens, in an app**
- Section 10 of [app.md](app.md) passes, and [scripts/audit-page.js](../scripts/audit-page.js) says `ok` on every line of every screen.

**Performance**
- Pictures have width, height and a modern format; below the fold they load lazily.
- Fonts: only the weights used, with a fallback that does not jump.
- No long list without paging or virtualising, no blur on repeated items.

**Fresh eyes**

You know what you meant, so you will not see what is missing. If you can start another agent, give it the pictures, the brief and nothing else, not how it was built. Ask it:

1. What is this page for, and what would you press first?
2. Which request in the brief is missing or hard to find?
3. Which words or numbers here are not in the brief?
4. What are the three weakest things you can see, and where?

Fix what it proves with the picture. If you cannot start one, answer the four yourself from the pictures only, and say in the report that nobody else looked.

**Leave behind**

If this is a project and the look is new, offer a `DESIGN.md` of at most 60 lines: what the look is and why, colours with their one job, type sizes, spacing and corners, the signature, what to avoid. Take the values from the finished code.
