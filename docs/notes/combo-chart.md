The default series colors use HakiUI’s primary color and nearby hues. The default orange theme adds gold, amber, coral, and red.

Use one row per category. A `bar` and `line` each name a numeric key and have
their own scale. Set `unit: "percent"` for values such as `3.7` (shown as
3.7%). React and Svelte can also use `format` and `axisFormat` callbacks.
Null, missing and non-finite observations are excluded from the summaries.
Missing line values break the line. Both axes include zero.

Use `ranges` for a selectable period, or `data` with a static `range` label.
Supply `delta` as a fraction. Focus the plot and use Left/Right or Home/End
to inspect a category. Escape clears the selection. On touch, tap a category.

```tsx
<ComboChart
  data={[{ label: "Jan", sessions: 4200, rate: 2.4 }]}
  bar={{ key: "sessions", label: "Sessions" }}
  line={{ key: "rate", label: "Conversion", unit: "percent" }}
/>
```

In HTML, load `hakiui.css` and `hakiui.js`, then set `data-haki-combo-chart` on a
div with JSON options in `data-chart`.
