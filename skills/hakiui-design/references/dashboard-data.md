# Data on a working screen

## Density

- Match the sitting. All day at a desk: compact rows (32 to 40px), 13 to 14px text. A glance or a wall: few items, large. Phone in the field: 44px targets or bigger.
- Dense is fine when it is aligned. Clutter comes from boxes, not from rows: prefer rules and space to a card around everything.
- Never nest cards in cards.

## Fill the window

On a desk (1024 wide and 640 high, or more) a work screen fills the window exactly. The page stands still; each panel scrolls inside itself. `assets/app-frame.html` has this working: `.page`, `.grid`, `.stack`, `.fill`, `.body`, `edges()`.

- **Every row and column ends on the same line**, one page margin above the window's edge. Chain it: `height: 100dvh` on the root, `minmax(0, 1fr)` for the work row, `min-height: 0` on every box down to the panel. One missing `min-height: 0` breaks it.
- **A panel has three parts:** head (title, count), body (`flex: 1; min-height: 0; overflow: auto`), foot (total, actions). Head and foot never scroll away, nor does a table's head.
- **The decision is never what gets cut.** The lead's heading, reason and buttons show in full at 1440 by 780; lists and histories beside it give way.
- **Spare height goes to what can use it:** a chart, drawing, map, day grid or lane grows; rows may grow to about 88. Never one short list in a tall white box.
- **What is cut must show that it is cut:** a 40px fade at that edge, and the full count in the head ("12 claims").
- **At most two panels scroll** beside the menu. One that shows fewer than four rows does not scroll: it shows them and links to all.
- **One scroller inside another, never.** A long word is shortened with `text-overflow` only where the full text can be opened.
- A redraw keeps each body's scroll position. A body that scrolls takes the keyboard (`tabindex="0"`, `role="region"`, a label) and has `overscroll-behavior: contain`.
- Below that size, zoomed in and on a phone, it is one normal page with natural heights.

Try it at 1440 by 780, 900 and 1200, with 3 rows and with 40.

## Tables

- A table is for comparing items on the same attributes. If people read one item at a time, use a list.
- **A column needs data for its rows.** If the brief gives none, leave the column out: a likely value is an invented fact.
- First column names the item. Order columns by use, and rows by urgency, not alphabet, by default.
- Text left, numbers right with tabular figures, units in the header.
- The action sits in the row. Bulk actions appear when rows are selected.
- Status is a word plus a mark, never colour alone. Highlight only the abnormal; "OK" on every row is noise.
- Truncate only what can be opened. Never truncate the part that tells rows apart.

## Numbers and units

- Show the precision the decision needs: "about 40 min", "$12.4k", "87%". Exact cents only where money is moved.
- Every number carries a unit or a heading that gives it. Times carry a zone if readers span zones.
- Prefer what the person would say: "2 short" beats "96.7% fill rate".
- A change needs a base: "3 more than last Tuesday".
- A missing value shows as "not recorded" or a dash with a reason, never 0.

## Chart choice

| Question | Use |
|---|---|
| Which is biggest? | Horizontal bars, sorted, labelled |
| Are we inside the limit? | One bar or line with the limit drawn on it |
| What changed over time? | Line with a labelled axis and the comparison line |
| What happened when? | A timeline or row by day |
| How many are left? | Countable marks |
| Part of a whole? | One stacked bar with labels |

- If one sentence says it, write the sentence.
- Every chart has a title that says what is measured, a unit on the values, and direct labels in preference to a legend. Bars start at zero.
- A sparkline needs a period and end values, or it goes.
- On HakiUI, pass `valueFormatter` for the unit and `label` for each series.

## States

Design each one; say in the brief which cannot happen.

| State | Show |
|---|---|
| Empty, first use | What will appear and the one step that fills it |
| Empty, all done | That the work is finished, and what comes next |
| Empty, filtered | What filter hid everything, and a clear button |
| Loading | The layout's shape, without fake numbers. Keep old data visible on refresh |
| Error | What failed, what is still trustworthy, and retry. Never an empty screen that reads as "all fine" |
| Partial or stale | Which source is missing and as of when the rest is |
| Too much | 4,000 rows: group, filter or page, and always show the count. 80-character names: wrap |

## Phone

The phone version is for the person away from the desk. Ask what they decide there; it is usually less.

- Lead with the same decision, its action in thumb reach. The second case that needs action starts on the first screen; a large drawing for the first case must not push it off.
- Turn table rows into two-line items: name and status, then the one number that matters.
- A wide canvas (map, day grid) becomes a list in its own order, or zooms to one row. Do not shrink it.
- Filters go behind one button that shows how many are active.
