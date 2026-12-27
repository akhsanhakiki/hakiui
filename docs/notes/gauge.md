Gauge renders a segmented semicircle with a centered value and an optional
caption. Its default range is 0–100, displayed as a percentage. Set `min`
and `max` for a custom range. Values outside the range are clamped. Use
`segments` to adjust the number of wedges, `color` to customize the fill,
and `valueFormatter` in React or Svelte to customize the readout. The fill
defaults to the HakiUI primary color, with a tint for the remaining track.

```tsx
import { Gauge } from "@hakistudio/hakiui";

<Gauge value={70.8} label="Sales Growth" />
```

Svelte exports `Gauge` from `@hakistudio/hakiui/svelte`. In HTML, load
`hakiui.css` and `hakiui.js` and provide options as JSON.

```html
<div data-haki-gauge data-gauge='{"value":70.8,"label":"Sales Growth"}'></div>
```

Place the gauge in a card with the dashboard heading, actions, and related
metrics when needed. The chart scales to its container width.
