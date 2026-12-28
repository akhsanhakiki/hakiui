# feel: how it answers the hand

A picture shows how a screen looks. People judge it by how it answers: the press, the menu that opens, the row that leaves. Read this while building anything that can be clicked, dragged or typed in. Most of it goes unnoticed when it is right, which is the aim.

Much of the thinking here comes from [Emil Kowalski's work](https://emilkowal.ski/) and his open [skills](https://github.com/emilkowalski/skills). If those are installed in the project, use them for deeper motion work: `animate`, `review-animations`, `break-ui`.

## 1. Should it move at all?

Ask how often the same person will see it.

| Seen | Motion |
|---|---|
| Started from the keyboard, or a hundred times a day: shortcuts, tabs, sidebar, rows, screen changes in an app | None |
| Tens of times a day: hover, small toggles | Colour or opacity, 150ms at most |
| Now and then: dialog, drawer, menu, a row leaving | Short, with a reason |
| Once: first run, a job finished, the opening of a landing page | This is where delight goes |

The reason must be one of these: it confirms a press, shows where something came from or went, shows a state changing, explains how the product works, or softens a jump. "It looks good" is not on the list. Data people read does not animate in; a number moves only when its value really changed.

## 2. Values

| What | Time | Curve |
|---|---|---|
| Press | 100 to 160ms | out |
| Tooltip, small popover | 125 to 200ms | out |
| Menu, select | 150 to 250ms | out |
| Dialog, drawer | 200 to 400ms | out |
| Something moving from place to place | 200 to 300ms | in-out |
| Leaving | about a fifth shorter than arriving | out |
| Landing page opening | up to 600ms a step, once | out |

The browser's own curves are weak. Use `cubic-bezier(.23, 1, .32, 1)` for out and `cubic-bezier(.77, 0, .175, 1)` for in-out, or on HakiUI `--haki-ease-out`, `--haki-ease-emphasized` and the `--haki-duration-*` variables. A curve that starts slowly (`ease-in`) makes the screen seem to hesitate just when the person is watching.

One personality for the whole product: a work app is short and dry, a toy shop may bounce. Parts of one component share one time.

## 3. Things come from somewhere

- A menu or popover grows from the button that opened it (`transform-origin` at the trigger). A dialog has no such button on screen and grows from its centre.
- Nothing appears out of a point. Start at 95% size with opacity 0, never at `scale(0)`.
- It leaves by the way it came. Next and Back move in opposite directions.
- One entrance per container: when a panel slides in, its contents are already in it.
- A staggered group is for a page seen once: 30 to 80ms between items, uneven, under 300ms in all, and clickable from the start.

## 4. The press

- Answer on the way down, not after the click: `:active { transform: scale(.97) }` or a clear change of ground, on everything that can be pressed.
- Changes that a hand can repeat quickly use CSS transitions, which turn round midway. Keyframes start again and jump.
- Input is never locked while something moves. Show the result at once and fall back if saving fails.
- After the first tooltip in a group, the next ones open with no delay.
- Slow where the person is deciding (hold to delete), fast where the system answers.

## 5. The phone is not a small desktop

```css
@media (hover: hover) and (pointer: fine) { .card:hover { transform: translateY(-2px); } }  /* or hover sticks after a tap */
html { -webkit-tap-highlight-color: transparent; }                                           /* then every control needs its own :active */
button, a { touch-action: manipulation; }
.app { height: 100dvh; } .hero { min-height: 100svh; }                                      /* 100vh hides the bottom bar */
.sheet { overscroll-behavior: contain; }                                                    /* the page behind stays still */
.bottom-bar { padding-bottom: env(safe-area-inset-bottom); }                                /* with viewport-fit=cover */
```

Give fields the right keyboard: `inputmode`, `type`, `autocomplete`, `enterkeyhint`.

## 6. Nothing jumps

- Reserve the room before the content arrives: image sizes, a skeleton in the true height, a place for the message under a field.
- Confirmation, errors and counts appear without moving what the hand is about to press.
- Numbers that change use `tabular-nums`. A button keeps its width while its label changes.
- A row that leaves gives up its space at once, so the others close the gap while it fades.
- No spinner or skeleton for waits under about 300ms; the flash looks like a fault.

## 7. Small things that add up

- Lift a white surface off the ground with a soft shadow plus a hairline of transparent ink (`0 0 0 1px rgb(0 0 0 / .06)`); a solid grey border looks heavy and fails on tints. Not in styles whose edge is the point, such as brutal.
- The inner corner is the outer corner minus the gap between them.
- Large type is set a little tighter, small capitals a little looser. Text columns stop at about 65 characters. Headings use `text-wrap: balance`.
- An icon beside text is centred on the letters, not on the line box. A play triangle sits slightly right of centre.
- "1 object", not "1 objects". After a week, "12 March" instead of "9 days ago".

## 8. Real people's data

Before calling a screen done, put these in: a name of 34 letters with a hyphen, a name of two letters, a missing name, an email with no place to break, 0, 1, 1,284, a negative amount, a status in German, twelve tags. Fix the layout, not the data.

## 9. Try it with your hands

1. Press everything twice, fast. Open and close it halfway. Nothing may jump, restart or ignore you.
2. Play motion at a fifth of the speed: `document.getAnimations().forEach((a) => (a.playbackRate = .2))` right after the click. Look at where it starts from and whether its parts stay together.
3. Count the jumps: run this in the page, then use it for a minute. Anything it prints is something that moved by itself. It cannot see parts that are drawn again from scratch on each change, so there compare a picture from before the click with one from after.

```js
new PerformanceObserver((l) => l.getEntries().forEach((e) => e.value > 0.01 && console.log(e.value.toFixed(3), e.sources.map((s) => s.node)))).observe({ type: "layout-shift", buffered: true })
```

4. Use a real phone when there is one. If not, say what you could not feel.
5. Look again the next day.
