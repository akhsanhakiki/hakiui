# review: score and ranked fixes

Change nothing. Judge the rendered page, not the code alone.

## 1. Look

Run `node <this-skill>/scripts/look.mjs <file or address>` and open its pictures; add `--click` for an empty or error state you can reach, and look at dark mode if it exists. Before reading what it measured, write one line each: what the page is for, what you would press first, what you remember. A mismatch with the brief is a finding. Only then read the measurements and run the checker, so they do not steer your eye.

If you built this page yourself and can start another agent, let it do this step and the score from the pictures and the brief alone.

If you cannot render it, say so at the top, score from code, and mark the visual parts unverified.

## 2. Score out of 100

| Part | Points | Full marks when |
|---|---|---|
| Purpose | 25 | The reader, the job and the next action are clear from the first screen |
| Hierarchy and layout | 20 | One thing leads; order and space match importance; phone is composed, not stacked |
| Specificity | 15 | Structure, copy and visuals could only belong to this subject |
| Readability and data | 15 | Type sizes, contrast, numbers, units and charts read without effort |
| Use and states | 15 | Keyboard, focus, touch targets, empty, loading and error all work |
| Craft | 10 | Alignment, spacing, consistency, and how it answers a press ([feel.md](feel.md)) |

State each part's score and one reason. Anchors: 90+ ship it; 75 to 89 sound with named gaps; 50 to 74 works but generic or confusing; under 50 the structure is wrong. A tidy generic page lands in the 50s however clean the checker is. A blocked task, invented claims or unreadable text caps the total at 50.

## 3. At most seven problems, worst first

Rank by harm to the reader's job, not by ease of fixing. For each:

- **Problem**, in a few words.
- **Evidence:** what you saw, with the width or state and `file:line`.
- **Effect:** what the reader fails to do or wrongly believes.
- **Fix:** the exact change, with values or wording. "Improve hierarchy" is not a fix.

Group checker findings with one cause. Leave out a finding you judge wrong, and say why in one line. Fewer than seven real problems means fewer than seven items.

End with what works and should survive the fixes (two or three lines), and which fix to do first. In a project, offer to keep the review as `.design/reviews/<page>.md` with its date. If one is there already, say what each part scored last time, which problems are gone and which came back.
