---
name: hakiui-design
description: Design direction and design review for landing pages, product pages, marketing sites, dashboards and multi-screen web apps built with HakiUI, shadcn or plain CSS. Use when asked to build or design a landing page, a product showcase with generated pictures or 3D (three.js, Blender), dashboard, admin panel, back office, portal, SaaS product or app interface; to redesign or restyle one, change its style, theme or colour; to make one bolder, calmer, simpler, clearer or livelier; to review, critique or score a design; to polish before shipping; or when something looks generic, cluttered or AI-made.
---

# HakiUI Design

Get to a page that could only belong to this product, in one or two tries. Decide what it is for before how it looks.

## Route

Pick by what the person wants done, whether or not they name a command. Read that one reference and follow it. Open the files it names when you reach the step that needs them, not all at the start.

| They want | Command | Read |
|---|---|---|
| A landing page, marketing site or other page that persuades or explains, new or rebuilt | `new` | [references/new.md](references/new.md) |
| A page that sells or shows a physical thing: packaging, a device, furniture, food, skincare, with pictures from an image model or a 3D model | `product` | [references/product.md](references/product.md), which leads into `new` |
| One screen people decide something on: a dashboard, queue, monitor or console, new or rebuilt | `dashboard` | [references/dashboard.md](references/dashboard.md) |
| A product with several screens and navigation: an app, admin panel, back office, portal or workspace, or a new screen inside one | `app` | [references/app.md](references/app.md) |
| A different style, theme, colour or mood with the same content and structure | `restyle` | [references/restyle.md](references/restyle.md) |
| An opinion: "review", "critique", "what is wrong", "why does this look off" | `review` | [references/review.md](references/review.md) |
| A nudge to a page that is basically right: "too plain", "too loud", "too busy", "the copy is unclear", "add some life", "the type is off", "what does a new user see" | `adjust` | [references/adjust.md](references/adjust.md) |
| Ready to ship: "polish", "finish", "make it responsive", "check accessibility" | `finish` | [references/finish.md](references/finish.md) |

Telling close cases apart:

- "Redesign", "make this better" and "looks AI-made" mean rebuild: `app` or `dashboard` if people work in it, otherwise `new`. Keep facts, links, forms and data.
- "Make it brutalist", "try dark", "use our green" means `restyle`, even on a dashboard. If the person also says the layout is the problem, it is a rebuild.
- "App dashboard", "admin dashboard" and "internal tool" mean `app` as soon as the work needs more than one screen. One person, one moment, one decision means `dashboard`.
- A shop or landing page whose product you could hold means `product`, even if nobody mentions pictures. A service, a place or software means `new`; it borrows [references/photo.md](references/photo.md) when it needs a picture.
- A question gets `review` and no edits. Edit only when asked.
- `adjust` keeps the idea and moves one quality. If the idea is the problem, it is a rebuild; say so.
- A small fix ("this button is misaligned") needs no command. Fix it, keep the existing language, run the checker.
- Unsure between two that would change different things? Ask one question.

## Rules that hold everywhere

1. **The brief wins.** A colour, font, style, layout or reference the person names is a decision. Do it well, including things this skill would otherwise avoid, and record it with `slop-ok`.
2. **The project wins next.** Read what is there: `DESIGN.md`, framework, tokens, components, `hakiui.json`, the active style. Extend it. On shadcn stay on shadcn; on plain CSS stay plain. Never ask anyone to switch libraries.
3. **A new design gets its own fixed look**, chosen for its subject: palette, type, shape and density. It need not survive every HakiUI style. Inside an existing product, use that product's look. HakiUI components stay flexible; a design with its own look pins their style and palette on its root and declares its treatments ([references/styles.md](references/styles.md)).
4. **Invent nothing that will be read as true.** No made-up customers, quotes, metrics, prices or features. Sample data is allowed in an app screen if labelled as sample and if it adds up.
5. **Look at the rendered page** before calling it done. `node <this-skill>/scripts/look.mjs <file or address>` takes the pictures at 1440 and 390 and measures them; add `--work` for a dashboard or app. Open the pictures: measured clean is not the same as good. Without Node, use your own browser tool, emulating the phone. If you cannot render, say so.
6. **References before invention.** New pages and screens start from [references/looks.md](references/looks.md) and pass through [references/visual.md](references/visual.md) before markup. Neutral ground, one vivid colour, real depth, something with light on it. The usual failure is a flat cartoon under a heavy headline.
7. **One bold thing.** Put the effort into one element the person will remember or act on, and keep the rest quiet. It never makes the reader wait: what they came for keeps its place, above all on a phone ("What a drawing may cost" in [references/visual.md](references/visual.md)). In an app the frame stays neutral and every screen keeps the same measures, with its own lead.
8. **It answers the hand.** Anything that can be pressed follows [references/feel.md](references/feel.md): it answers on the way down, moves only for a reason, and never makes the page jump.
9. **A correction is a rule.** When the person changes a choice that will come up again, offer to write it in the project's `DESIGN.md` as one line with their reason, so nobody has to say it twice. Write only what they said.

## On HakiUI

- With no project yet, a single HTML file with `@hakistudio/hakiui/dist/hakiui.css` is enough for a first version.
- Never guess a prop, class or component name. `node <this-skill>/scripts/kit.mjs api Table Menu` prints how to use them, and `api` alone lists all names.
- Use its components for controls, tables and charts. Set the look through variables (`--ui-primary`, `--ui-on-primary`, `--ui-font`, `--haki-radius-control`, `--haki-style-*`), not by overriding component internals.
- Icons come from HakiUI's set of 2,000. `node <this-skill>/scripts/kit.mjs icons oven timer` prints the names that fit; use them exactly. If nothing fits, use a word instead.
- The style is `data-haki-style`, the provider's `style` or `initialTheme.style`, or `theme.style` in `hakiui.json`. What each style permits is in [references/styles.md](references/styles.md).
- Motion, presses, touch and real data: [references/feel.md](references/feel.md). Keep motion in CSS when a transition does the job. For timelines or scroll scenes, use the `gsap-*` skills if the project has them.

## The checker

```sh
node <this-skill>/scripts/check-slop.mjs [--style <id>] [--json] <files or folders>
```

`--rules` lists what it looks for. It finds treatments that arrived by default, judged against the design's declared look, or else the active style. Each finding is a question: was this chosen? Fix it, or keep it with `slop-ok: <rule> <reason>` in a comment in that file. Clean does not mean good; it means the common mistakes are absent.

This one reads code; `look.mjs` measures the page: contrast from real pixels, cut or covered words, sideways scroll, targets, focus, names, console errors. To run the code checker after each edit, the person can opt in: [hooks/README.md](hooks/README.md). Never install it unasked.

## Keep the context small

Run, copy or look at these; never read them in full: `scripts/*`, `assets/*` (read the comment at the top), `samples/*/index.html`, and in the HakiUI package `llms-full.txt` and `docs/icons/list.json`. Open only the screenshots you need to judge.

## Report

End with what you built or found, the choice that carries it, what you looked at (widths, states), what the checker still says and why, and what the person still has to supply.
