# Brief: Holm Museum, outgoing loans (fictional, made for this sample)

An app of seven screens and three roles, built with `app`, then corrected after a person's review.

- **Record:** a loan. **Stages:** Request, Condition, Insurance, Transport, Return, computed from the data and never typed.
- **Roles:** Ines prepares and withdraws, Tom alone passes checks, Marta alone signs.
- **Signature drawing:** the open crate on the overview. An object fills its place when it has passed; an empty place is still in the way.

## What the review changed, and why

| First version | Now | Reason given |
|---|---|---|
| Green frame, dark foam, brown, coral and red at once | Neutral frame, one navy, birch and brass only inside the drawing | "The colour combination is very bad" |
| Gaps of 4, 6, 8, 10, 12, 16, 20, 24, 28 and 40; seven text sizes on one screen | 4, 8, 12, 16, 24; four text sizes | Consistent padding and gap |
| Boxes padded 14, 18, 20 or 22; headings inside some, above others | One panel: 48px head, 16px sides, actions last | Standard components |
| Buttons between paragraphs, each as wide as its words | One action row per panel, primary at the far right, one height; one width in tables | Placement and size of primary and secondary |
| Sidebar that changed the grid and redrew everything | Open, rail or drawer by window width; icons stay put; the page slides once laid out | A menu that adapts, smooth motion |
| Confirmation strip that pushed the page down | It takes the place of the line under the title | Nothing jumps |
| "Not checked" in red for everyone | Red only for the person who can check it | An alarm for nobody is noise |

## Where to look in `index.html`

The `<style>` block is the whole system: variables first, then buttons, frame, page parts. `panel()` makes every box, `fold()` moves the sidebar, `render()` redraws only the regions that changed.
