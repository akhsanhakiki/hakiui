# dashboard: a screen people work in

A dashboard is read to decide something. Design from the decision back to the pixels. Read [dashboard-data.md](dashboard-data.md) for tables, numbers, charts, states and phone before building, and [frame.md](frame.md) before choosing a look. If the work needs several screens with navigation between them, start from [app.md](app.md) and use this file for its hardest screen.

## 1. Answer five questions first

Write them in `BRIEF.md`. Take answers from the brief and code; where you must assume, mark it "assumed" and tell the person.

1. **Who** opens it? One role, not "the team".
2. **When**, and in what state? First thing, mid-phone-call, end of shift, on a wall.
3. **What do they decide next?** A verb and an object: pull this box, approve this claim, call this customer.
4. **What makes one case more urgent than another?** Time left, money at risk, people affected.
5. **What evidence would they ask for before acting?**

Then see how this trade shows it today ([frame.md](frame.md)).

If question 3 has no answer, the screen is a report. Say so, and design it as a document with one finding per section.

## 2. One leading element, then evidence

- The **leading element** answers question 3 at a glance and holds the action. It is the largest thing and comes first in reading and tab order.
- **Supporting evidence** sits beside the decision it supports, not in its own band.
- Everything else is one click away or gone. For each block, finish the sentence "they need this in order to...". No ending, no block.

## 3. Choose a structure

| Structure | The screen is | Fits when | Does not fit when |
|---|---|---|---|
| **Exceptions first** | What is wrong, ordered by urgency, each with its fix. Healthy items collapse to one line. | Many items, few need action: deliveries, payments, sites. | Everything needs attention equally. |
| **The object as canvas** | A map, floor plan, vehicle, document or schedule drawn large, with status on its parts. | Position or shape decides the action. | The object is a list in disguise. |
| **Row by day** | One row per person, room or machine; time across. | The job is fitting things into time and spotting gaps or clashes. | Fewer than a few rows, or no durations. |
| **Countable units** | Each case is one mark you can count, pick up and move. | Tens to hundreds of cases; the question is "how many are left". | Thousands, or values that are truly continuous. |
| **Work shown as a place** | Stations, stages or bays, with work sitting in them. | A process where the bottleneck is the decision. | Work does not queue or move between stages. |
| **Assistant beside the record** | The record in full, with proposed action, its sources and approve / edit / reject next to it. | Software drafts, a person decides one case at a time. | Bulk triage; use exceptions first. |

Two can combine: exceptions first as the lead, a row-by-day underneath as evidence. Pick one as the skeleton. In doubt, exceptions first: rows of words. Three is a sign the screen serves several people; split it.

## Before building: choose the look

The structure is not the design, and a work screen is a tool, not a poster: no headline across half the screen, no scene drawn flat, no coloured bands. Pick a frame and compose lead, support and contrast from section 3 of [looks.md](looks.md). Then follow [visual.md](visual.md): three directions that differ in look as well as layout, one chosen with a reason, written in `BRIEF.md`. Do not write markup until this exists. An existing product's look fixes palette and type; the three then differ in the drawing and the layout.

## 4. Why not four cards and a line chart

The default is a row of four numbers, each with a percentage change, over a line chart and a table. It fails the reader:

- Four equal boxes say four things matter equally. The person must work out which one is wrong.
- "1,284, up 12%" has no expectation beside it, so it is neither good nor bad.
- The numbers are totals. Nobody can act on a total; they act on a case inside it.
- The chart shows a trend the person cannot change this morning, and it takes the best space.
- It looks the same for a clinic and a warehouse, so it was designed for neither.

**When someone truly needs summary numbers** (they report them, or the total is the target):

- Say them in one sentence or one ruled strip, not boxes: "31 of 40 orders packed; 2 will miss the 07:40 truck."
- Give every number its comparison: target, capacity, same day last week. No comparison, no delta.
- Show at most the few that change what they do. Put the rest on the column or group they total.
- Make each number filter to the cases behind it.
- If they asked for cards, give them cards, keep them honest, and keep the lead above them.

## 5. Build

- Build the chosen direction in the lead first. Declare what it uses with `slop-look` ([styles.md](styles.md)).
- Start with the leading element using realistic data, including the worst case: longest name, biggest number, everything late.
- The main action must be possible with the facts on the screen. When an option rests on something nobody has confirmed, offer the question or the check as the action ("Ask if the bay is free"), and put the option second with its condition in words.
- The action works where the decision is made. After it, the screen shows what changed and offers undo or a way back. This holds in a prototype too: a button that does nothing is unfinished. Show other states with something simple such as `?state=empty`.
- Sample data adds up: rows sum to totals, times are possible, statuses agree with timestamps. Label it as sample. Before finishing, reread every sentence on the screen against the rows: a lead that says "nothing else can start" above a row marked ready is the usual slip.
- Say when the data was last updated if acting on old data would hurt.
- Fill the window: head and foot of a panel stay, its body scrolls. Then states, density and phone from [dashboard-data.md](dashboard-data.md).

## 6. Test

- Cover the screen for five seconds, look, and name the next action. If you cannot, the lead is not leading.
- Put another industry's words in. If it still works, the structure ignored the job.
- Squint: the strongest colour is the next thing to press.
- At 1440 by 780 and by 1200 the screen ends at the window's edge, the page does not scroll and nothing is cut without a fade.
- Run `scripts/look.mjs` with `--work`: it also checks menu, folding, sizes, colours and the phone bar. A FAIL there is never left with a reason. Then the two comparison rounds in [visual.md](visual.md), run the checker, then [finish.md](finish.md).
