# HakiUI themes: research notes

This is the evidence behind the palettes, accents and UI styles in `src/lib/palettes.ts`, `src/lib/accents.ts` and `src/lib/styles.ts`. Agent-facing guidance is generated from `docs/themes/styles.json` into `ai/THEMES.md` and `ai/styles/<style>/SKILL.md`.

## Model

A theme has three independent axes:

| Axis | Sets | Where |
|---|---|---|
| Colour: a **palette** (full roles, one mode per variant) or an **accent** (primary on HakiUI neutrals, tuned per mode) | `--bg`, `--surface`, `--text`, `--ui-primary`, status, charts | `palettes.ts`, `accents.ts` |
| **UI style** | shape, material, depth, label type, press motion (`--haki-style-*`, `--haki-radius-*`) | `styles.ts` → `presets.css` |
| **Mode** | light or dark | `.dark` class / `theme.mode` |

Styles never set colour. Every recipe mixes palette roles (`var(--surface)`, `var(--text)`, `var(--ui-primary)`), so any style works with any palette or accent. The one exception is Noir, which replaces the primary with ink on purpose.

## Sources

Read successfully:
- hype4.academy glassmorphism generator: https://hype4.academy/tools/glassmorphism-generator (default CSS output; slider ranges not shown)
- hype4.academy claymorphism generator: https://hype4.academy/tools/claymorphism-generator
- liquidglass.onemorethink.dev (homepage and `/llms-full.txt`, first 100k characters): https://liquidglass.onemorethink.dev/
- LogRocket, "How to create Liquid Glass effects with CSS and SVG": https://blog.logrocket.com/how-create-liquid-glass-effects-css-and-svg/
- DEV, "How to create the Apple Liquid Glass effect with CSS and SVG": https://dev.to/fabiosleal/how-to-create-the-apple-liquid-glass-effect-with-css-and-svg-2o06
- Nielsen Norman Group, "Glassmorphism": https://www.nngroup.com/articles/glassmorphism/
- Axess Lab, "Neumorphism and accessibility": https://axesslab.com/neumorphism/
- MDN, `prefers-reduced-transparency`: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency
- Brutalist web design principles: https://brutalist-web.design/
- neobrutalism.dev, from source: `ekmas/neobrutalism-components` (`src/styling/globals.css`, `public/r/styling/blue.json`, `src/components/ui/button.tsx`)
- neumorphism.io, from source: `adamgiebl/neumorphism` (`src/Configuration.js`)

Did not load: ui.glass/generator (connection refused), css.glass (JavaScript shell only), aave.com/design/building-glass-for-the-web (TLS error). The parameters these generators expose (blur, transparency, colour, outline, saturation) are well known but were not verified against the live pages.

Palette hex values come from each palette's official source, listed in `SOURCES` in `palettes.ts`.

## Shared rules (every style)

1. Opaque first. Translucency is layered on top and removed under `prefers-reduced-transparency: reduce`, `prefers-contrast: more` and `@supports not (backdrop-filter)`. MDN marks `prefers-reduced-transparency` experimental with limited support, so the default must be usable without it.
2. Under `prefers-contrast: more`: opaque surfaces, a 1.5px `--text` border, no text shadow.
3. Under reduced motion (OS setting or `data-haki-motion="reduced|none"`): no lift, sink or spring transforms. Colour and shadow changes stay.
4. Glass and liquid charts keep an opaque plot area. Noir and neumorphism need non-colour cues (patterns, labels, icons).

## Glassmorphism (`glass`, stable)

hype4 default output: `background: rgba(255,255,255,.15); backdrop-filter: blur(20px); border-radius: 20px; border: 1px solid rgba(255,255,255,.3); box-shadow: 0 8px 32px rgba(0,0,0,.1), inset 0 1px 0 rgba(255,255,255,.5), inset 0 -1px 0 rgba(255,255,255,.1)`, plus 1px top and left edge highlights. Controls: Blur 20, Refraction .15 (background alpha), Depth 10.

HakiUI mapping:
- `.15` alpha is too thin behind text in a component library. NN/g shows a 30% panel with 25px blur still leaks background edges. Text surfaces use 52% (`color-mix(var(--surface) 52%, transparent)`) and the `opacity` knob is clamped to at least .45. Overlays use +22%.
- `blur(20px) saturate(160%)` on surfaces, `blur(24px) saturate(170%)` on overlays.
- Light: white 50% edge, `0 8px 32px rgb(15 23 42 / .10)` plus inset top highlight. Dark: edge at a fifth of the light alpha, stronger drop shadow `rgb(0 0 0 / .35)`, dimmer highlight.
- Performance: backdrop-filter re-samples the backdrop on every change. Fine for cards, menus, modals and nav; avoid on long lists. Never animate the blur radius.

Knobs: `blur`, `opacity`, `saturation`, `borderOpacity`, `depth`.

## Liquid glass (`liquid`, stable)

- onemorethink is a WebGL2 engine, not CSS. Defaults: rim refraction 6.5% of the viewport, blur 3px, saturation 1.5×, tint .85 white on light pages and .62 dark grey on dark pages. Light glass has no edge line; dark glass gets a white hairline rim. Materials: `clear` and `tinted`. Lens parameters: refraction 37, dispersion .12, rimIntensity .55, pressBounce .4. Springs freeze under reduced motion.
- LogRocket: `feDisplacementMap scale=55` (R/G channels), `feGaussianBlur 1`, saturate 50, a specular rim from an `feImage`, used as `backdrop-filter: url(#filter) brightness(150%)`. SVG filters in `backdrop-filter` work only in Chromium.
- DEV: `feTurbulence fractalNoise baseFrequency .008 numOctaves 2`, blur 2, displacement 70; layers are filter, white 25% tint, inset specular (1px at .75 white plus 5px glow), content.

HakiUI mapping:
- CSS approximation on every browser: low blur (8px light, 10px dark), saturate 180%, brightness 1.06 (light) or .92 (dark), clear fill around 30%, and an inset specular stack (top-left 1px white .75, inner 5px glow, bottom-right rim) plus a soft drop shadow.
- Light: transparent edge. Dark: `1px solid rgb(255 255 255 / .18)` rim (onemorethink).
- Controls are capsules (radius 999px). Press is a spring, `cubic-bezier(.34,1.56,.64,1)`, scale .96 then 1.02.
- True refraction (`LIQUID_GLASS_SVG`, filter id `haki-liquid`) is opt-in through `styleOptions.liquid.refraction` or class `haki-liquid-refract`. Engines that reject `url()` in `backdrop-filter` drop that declaration and keep the frosted one.
- Low blur means weaker contrast than frosted glass: long text belongs on an opaque inner layer.

Knobs: `material`, `tint`, `blur`, `saturation`, `specular`, `refraction`.

## Claymorphism (`clay`, stable)

hype4 default: `border-radius: 26px; background: #fff; backdrop-filter: blur(5px); box-shadow: 35px 35px 68px rgba(145,192,255,.5), inset -8px -8px 16px rgba(145,192,255,.6), inset 0 11px 28px #fff`. Controls: Roundness 26, Opacity 1, Depth 8, Background blur 5, Colour, Shadow.

HakiUI mapping:
- Radius 26 on cards (controls 18, panels 32).
- The shadow colour is the signature. `--haki-style-tint` derives from the primary (mixed with white in light mode, black in dark). Surface shadow: `18px 18px 40px` tint, inner shade `-8px -8px 16px`, inner highlight `0 11px 28px` white. The 68px blur was reduced to 40px for component density.
- Dark: outer shadow `rgb(0 0 0 / .5)`, inner shade in tint, highlight at white .10.
- No borders, so focus is a 3px primary outline. Dark text on pastel fills; never white text on pastel.
- Cheap: no backdrop filter.

Knobs: `radius`, `depth`, `shadowColor`.

## Neo-brutalism (`brutal`, stable)

neobrutalism.dev tokens: `--border-radius: 5px; --box-shadow-x: 4px; --box-shadow-y: 4px; --shadow: 4px 4px 0 0 var(--border); --border: oklch(0% 0 0)`, font weights 500 (base) and 700 (heading). Buttons use `border-2` and translate by the shadow offset on hover while the shadow goes to none. The current source has no dark mode block.

HakiUI mapping:
- Ink is `var(--text)`, so dark mode flips outlines and shadows to near-white without extra rules.
- 2px outlines, `4px 4px 0 0` on surfaces, `3px 3px` on controls, radius 5.
- Press "sink": hover lifts by 1px with a slightly bigger shadow; active translates by the control shadow offset and drops the shadow. "lift" and "none" are available.
- Focus is a 3px **accent** outline, because ink is already everywhere.
- Badges get an ink border and chart bars a 2px ink stroke.
- Cheapest style to render.

Knobs: `borderWidth`, `shadowX`, `shadowY`, `radius`, `press`.

## Noir (`noir`, stable)

No single generator; this is an editorial monochrome system.
- Light: paper `--bg`, ink `--text`. Dark: the same roles from the dark neutrals or palette.
- Primary becomes ink (`--ui-primary: var(--text)`, `--ui-on-primary: var(--bg)`); primary buttons are inverted fills.
- 1px hairlines at 18% ink on surfaces and 40% on controls; no shadows; radius 0–6.
- Inputs are underlined (`inset 0 -1px 0`).
- Labels uppercase, tracking .12em, weight 500. Display face Playfair Display (Fraunces and Instrument Serif are good alternatives).
- Charts: greyscale ramp for series 2–4.
- Risk: state carried by lightness alone. Keep status colours and add icons and text.

Knobs: `serifDisplay`, `radius`, `uppercaseLabels`, `accent`.

## Neumorphism (`soft`, experimental)

neumorphism.io source: distance 20 (5–50), blur 60, intensity .15 (.01–.6), radius 50, shape flat/concave/convex/pressed, light source from four corners. Formula: `x y blur shade(c,-i), -x -y blur shade(c,+i)`; pressed uses inset.

Axess Lab: buttons that share the page colour fail WCAG 1.4.11 (3:1 for component boundaries). HakiUI keeps a faint 1px border, a coloured primary button and a solid focus ring, and ships the style as experimental.

## Terminal, aurora, skeuomorphic (experimental)

- Terminal: monospace, radius 0, primary outlines, dark-mode phosphor glow `text-shadow: 0 0 4px` and scanlines `repeating-linear-gradient(0deg, rgb(0 0 0 / .18) 0 1px, transparent 1px 3px)`.
- Aurora: gradient border via `padding-box` / `border-box` backgrounds, gradient primary button (check contrast at the lightest stop), light glass surfaces over a colour mesh.
- Skeuomorphic: subtle vertical gradients, a top inner highlight, embossed labels, pressed inset on active.

These ship in the source and in `themes.css` but are hidden from pickers until they have had visual QA across every component.

## Accents

Nine accents on the HakiUI neutrals. Each has a light tone (at least 3:1 on white, the non-text minimum) and a tuned dark tone (at least 4.5:1 on `#121212`, so it reads as text and focus rings). HakiUI orange stays first and is the default. `tests/themes.test.mjs` checks both thresholds.

## Palettes

Twelve families (HakiUI, Catppuccin, Solarized, Gruvbox, Nord, Tokyo Night, Rosé Pine, Everforest, Flexoki, Ayu, Dracula/Alucard, One), each with a light and a dark variant. Where an official text role fails AA, the variant uses the closest official step that passes, with a comment in `palettes.ts`. `paletteFamilies()` names each family's main variant per mode, and `paletteCounterpart()` follows it when the mode toggles (Catppuccin Latte ↔ Mocha).
