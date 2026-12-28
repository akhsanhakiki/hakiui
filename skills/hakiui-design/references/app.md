# app: a product people work in all day

A dashboard answers one question on one screen. An app carries a piece of work from start to finish over many screens, and the same people come back tomorrow. It wins by behaving the same everywhere: someone who has learned one screen can use the next without looking for anything. So design the frame and the repeating parts once, and let each screen be a small variation. One screen in the brief? Use [dashboard.md](dashboard.md) instead.

When to open the others: [frame.md](frame.md) first, for menu, logo, colour, light and dark. [dashboard.md](dashboard.md), sections 1 and 3, for the screen with the hardest decision. [dashboard-data.md](dashboard-data.md) when you build tables, charts and states. [visual.md](visual.md) for the one signature drawing. [feel.md](feel.md) and [finish.md](finish.md) after the screens work.

## 1. Map the work before any screen

Write this in `BRIEF.md`:

- **The record.** The one noun the work hangs on: a claim, a loan, a booking, a patient. Most apps have one. Two is a warning; three is two apps.
- **The stages** a record goes through, in the order people work, each with "done when".
- **The roles**, what each may do, and who must sign what.
- **The screens**, as a table: name, URL, purpose in one line, the one main action, what it leads with. Five to nine inside a record is plenty.
- **Shared numbers.** Every count that appears in more than one place, and the one list it is computed from.

Build what the brief needs. A screen that does not exist is not in the navigation, and "coming soon" is not a screen.

## 2. The frame

This is the default: sidebar and sheet, for many records and stages. Compare it with the other frames in section 3 of [looks.md](looks.md) first, and name in `BRIEF.md` why yours fits this work. A person with six places or fewer rarely needs a sidebar; someone who reads cases one by one needs three panes. An app that is only this frame with tables in it is judged monotonous.

```
+------------+---------------------------------------------+
| mark       | home / record switcher        tools  person |  top bar 56 to 64
|            +---------------------------------------------+
| Overview   |  Page title                      page tools |
| -- work -- |  one line: what this page is for            |
| Stage 1  ok|  [ steps, or filters ]        [main action] |
| Stage 2  7 |  +---------------------------+ +----------+ |
| Stage 3    |  | the work                  | | detail   | |
| ---------- |  |                           | |          | |
| Activity   |  +---------------------------+ +----------+ |
| Settings   |        fills the window; panels scroll      |
| Fold       |                                             |
+------------+---------------------------------------------+
 220 to 270
```

- The **sidebar and top bar share one neutral ground**; the page is a sheet set into it. The eye then reads one frame and one work area, without lines everywhere.
- **Two levels, never mixed.** Outside a record the sidebar lists records and administration. Inside one it lists that record's overview, its stages in working order, then activity and settings. The way out is always top left. Logo, menu order and the rail: [frame.md](frame.md).
- The **record switcher** in the top bar names the record and what tells it from its twin (the year, the site). It opens a search.
- A **count beside a sidebar item** means "this many need you", nothing else, and equals the rows behind it. A stage that is finished shows a check. Large backlogs count in the unit people finish: "3 groups", not "201".
- The top bar holds what is global: search, notifications, the person's menu with theme and sign out. What belongs to one page sits in that page's header.
- Hide what a role may never use. Show it locked, with the reason, only when they could ask for it.

### Start from the working frame

For the sidebar frame only; with another frame take its variables, parts and measures.

`assets/app-frame.html` is this frame, already working: the measures of section 6 as variables, the folding sidebar, logo, theme choice, dropdown, drawer, bottom bar, page head, panels that scroll inside, table, status words, buttons, light and dark. With no project yet, copy it (`cp`) and build inside it. In a framework or an existing project, carry over its variables and `fold()`. Change the hue, brand, font, icons and words to suit the subject; keep the measures.

| Window | Sidebar | Also |
|---|---|---|
| 1200 and wider | Open, 240 | The person can fold it |
| 760 to 1199 | A rail of icons, 64 | The person can open it; two columns become one below 1024 |
| Under 760 | Gone; a drawer behind the menu button | The floating bar of [frame.md](frame.md) |

What must survive your changes: one button and `Ctrl` or `⌘ B` fold it, each width remembers its own choice, and icons stay where they are. Nothing animates `width`, `margin` or `grid-template-columns`; the page is laid out once and then slides. Only the region that changed is drawn again, or it loses its hover, focus and motion.

## 3. Every page starts the same way

1. **Title** (18 to 22px) at the same point on every screen, with one line under it saying what is done here. The title is not repeated in the first panel.
2. **At most one row of context**: who prepared it, the date it covers, the limit that applies. Plain words and figures, not a row of boxes.
3. **One control row**: search and filters left, the action of the page right ("New loan", "Export"). In a stage with steps, the steps are left and "Save" or "Next" ends the same row, always there and never at the bottom of the page. An action on one item belongs to that item's panel instead (section 6).
4. **The work**, starting within about 200px of the sheet's top edge on a desk screen.

One primary button per page. Everything else is quieter, and rare actions go in a menu named for what it holds.

## 4. Screens, and what each leads with

| Screen | Leads with | Goes wrong when |
|---|---|---|
| **All records** | The records this person must act on, each with its stage, next deadline and what blocks it | Every card is the same size and says only "In progress" |
| **Overview of a record** | The next action, naming the job ("Match 7 invoices"), then the stages with last change, person and status, then what is wrong in sentences with amounts | Four boxes of totals; tall panels holding two lines |
| **Work table** | Rows that need a decision, most urgent first; the rest under a filter that shows its count | It opens on "All", 400 rows, and the seven that matter are on page 3 |
| **One item beside the list** | The facts that disagree, side by side, then the evidence, then the decision | It opens a new page, so people lose their place each time |
| **Stage with steps** | The current step; finished steps stay open to look back at; "Next" says what is missing while it is off | A disabled button with no reason |
| **Documents** | What is still missing, then what is there | A grid of identical folders |
| **Settings, roles** | Grouped list left, one group right, saved per group | One long form with one button at the end |
| **Activity** | Who changed what, from which value to which, filtered by person or item | "Record updated" forty times |

**Where a thing opens:** a short task with one to five fields opens in a dialog. An item compared with its neighbours opens beside the list. Work that takes minutes or needs a link gets its own page. Only one side panel is open at a time, 360 to 400 wide, and the list keeps at least its name, amount and status columns readable beside it: drop columns, never squeeze them.

## 5. Parts to build once

- **One table** for the whole app: same row height, header, sort, empty row, footer count. The first column names the item with a second quiet line under it. Name and status stay visible when it scrolls sideways.
- **One status list.** Write every state in one map: word, tone, icon. Four tones do for any app: needs you, waiting on someone, done, off. Only the first gets the alarm colour, and it depends on who is looking: an unchecked item is an alarm for the checker and a quiet "waiting for Lena" for everyone else. The same state has the same word on every screen.
- **One gate.** When something blocks the next step, one strip above the work says what is missing and links to the exact place that fixes it: "4 invoices have no order. Match them".
- **Sign-off** shows who, when and what version, and falls away, with a note, when the work under it changes.
- **Software's suggestions** are marked as drafts, show the source line, and count only once a person accepts them.
- **Feedback** appears next to what changed, without pushing the work down, and offers undo and the next open case. A toast is for things that finished elsewhere; it never covers a row, a total or a button, and an unsolved problem is never a toast.
- **Dates, money and names** have one format function each.

On HakiUI these are `Sidebar`, `Breadcrumbs`, `Tabs`, `WorkflowStepper`, `Table`, `Pagination`, `Badge`, `Menu`, `Modal`, `Drawer`, `Skeleton` and `ToastProvider`. `scripts/kit.mjs api Sidebar Table` prints how to use them.

## 6. One system, with numbers

Consistency is what makes a work app look professional. These are the variables of the frame file; use nothing else:

| What | Value |
|---|---|
| Space | 4, 8, 12, 16, 24. Icon to word 8. Between buttons 8. Cells 12 by 16. Inside every panel 16. Between panels 16. Sheet edge 24, on a phone 16 |
| Height of everything pressed or typed in | One: 32, on touch 36 drawn and 44 to press. In rows 28. See [frame.md](frame.md) |
| Panel head | 48, title left, one figure or link right |
| Text | Four sizes: 12 for heads and second lines, 14 for the rest, 16 for the job in hand, 20 for the title. One figure size more, 32 to 44, for the overview's lead and contrast cards only. Two weights, 400 and 600. One text face with tabular numbers |
| Corners | Three: controls 8, panels one value from 12 to 20, sheet 4 more |

One `panel(title, figure, body, actions)` makes every box in the app, so its words always start 16px from its edge. The panels fill the window and scroll inside themselves: "Fill the window" in [dashboard-data.md](dashboard-data.md).

**Buttons.** Three kinds and no more: primary (filled), secondary (hairline), quiet (no edge, for tools and links).

- One primary on a screen, on the action that moves the work forward. None when it is someone else's turn.
- Actions are the last row of the panel they belong to, on the right, primary at the far right, secondary to its left. Dialogs the same. On a phone they share one line.
- What a choice leads to is written above the row, not between the buttons.
- In a table the action has its own column of one width, so the buttons line up.
- A label is a verb with its object, two to four words, and does not wrap.

**Colour.** The person sees it eight hours a day, so the ground is neutral: canvas, sheet and panel are three steps of one grey with a breath of one hue. A saturated or pastel frame round the work is the usual mistake; it fights every status and every picture on the sheet.

- One brand colour, dark enough for white text. Where it may stand, and what never shares it: [frame.md](frame.md).
- Red only for what *this* person must act on. Waiting is grey with a clock. Done is a green check beside ordinary text. No coloured chips for normal states.
- Pictures and drawings use the same few hues as the brand colour and the neutrals. If a drawing brings a fifth hue, change the drawing.
- Colours are named by job, so dark is only a second set of values.

**Character** comes from the composition: a lead, two or three different kinds of support and one contrast card on the overview (section 3 of [looks.md](looks.md)), a different lead on each screen, faces, pictures of the items and textured data. Add one signature view of the record in its own shape (the crate with its objects, the site plan, the week), shaded, not flat. It passes "What a drawing may cost" of [visual.md](visual.md) on wide screens too: the next action stays in view beside it.

**Measure it.** `node <this-skill>/scripts/look.mjs <file or address> --work` on every screen checks menu, folding, sizes, gaps, primary buttons, colours and the phone bar. Fix every FAIL; fix the other lines or say why not. With only a browser tool, load [scripts/audit-page.js](../scripts/audit-page.js) and call `auditPage()`.

## 7. Behaviour

- **Every screen, open item and filter has a URL.** Back does what people expect, and a link opens the same view for a colleague.
- **One set of data.** Settling a case changes the row, the sidebar count, the overview and the activity log together. This holds in a prototype too: keep one object, draw every screen from it, and let every navigation item open a real screen.
- Editing one field saves by itself and says so. A form with a button warns before unsaved work is lost.
- Undo for what is reversible. Ask first, naming the thing and the effect, for what is not.
- Each screen has: loading in its own shape, empty with the step that fills it, nothing found with a clear button, failed with retry, no access with who can grant it, and not found with the way back.
- Changing screen moves focus to the title (`tabindex="-1"`, and no outline there: nobody pressed Tab to reach it) and updates the document title. There is a skip link. Panels and dialogs close on Escape and give focus back.

## 8. Phone

Decide what people do away from the desk: usually approve, answer, photograph, look up. Those work fully; the rest stays readable.

- The top bar keeps three things: menu, record name, one tool. Everything else moves into the menu. Nothing wraps to a second line over the page.
- The phone bar is one row with five spots at most and shows where you are. The page ends above it.
- Table rows become two-line items: name and status, then the figure that decides. Do not ship a desk table that scrolls sideways.
- An item opens full screen with back, and its decision stays in thumb reach.
- Steps show "Step 2 of 3: Limits" and open into a list.

## 9. Build in this order

1. The data object and its functions (counts, status, formats).
2. The frame file with your hue, font and words, then the parts it lacks: gate, side panel, dialog, sign-off.
3. The overview and the hardest work screen, with real behaviour. Look at both at 1440 and 390 and fix the frame now; it is multiplied by every later screen.
4. The remaining screens from the same parts. If one needs a new part, ask first whether an old one does it.
5. How it answers: [feel.md](feel.md). An app is used all day: changing screen, tab or row does not move; the sidebar, menus, drawers and dialogs do, for 180 to 260ms.
6. States, keyboard, dark, phone. Then [finish.md](finish.md).

## 10. Test

- **Walk one job from end to end** as the named person: open the app, find what needs them, settle one case, see every count change, sign it. Write down each time you had to search.
- **Flip quickly between all screens.** Only the content may move. Run this with your routes at 1440 and again at 390; the title must have the same place and size on every line, and `wide` must be 0:

```js
(async (routes) => { const out = []; for (const r of routes) { location.hash = r; await new Promise((f) => setTimeout(f, 500)); const h = [...document.querySelectorAll("main h1, h1")].find((e) => e.offsetParent), b = h && h.getBoundingClientRect(); out.push(`${r}: ${h ? `title at ${Math.round(b.left)},${Math.round(b.top)} size ${getComputedStyle(h).fontSize}` : "no title"}, wide ${document.documentElement.scrollWidth - innerWidth}`); } return out.join("\n"); })(["#/overview", "#/items"])
```

- **Compare every number and status that appears twice**, before and after settling a case. Open every screen that names the item: the usual miss is a page further away that still shows the old state.
- **Read each cell against the brief.** What you cannot point to there goes.
- Every navigation item opens a real screen and Back works. Open a deep link in a fresh window. Sign in as the role with the fewest rights.
- Run the audit on every screen at 1440 by 780, 1440 by 1200 and 390, then fold the sidebar and change the window through 1199, 1023 and 759.
- Compare with an app that passes all of this: look at `samples/loans/overview.webp`, `objects.webp` and `phone.webp`. Take the order and the calm, not the colours or the crate.
