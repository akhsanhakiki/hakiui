The default series colors use HakiUI’s primary color and nearby hues. The default orange theme adds gold, amber, coral, and red.

Pass one `{ label, value, color? }` entry per category. The chart uses the
theme's `--chart-1` through `--chart-8` palette by default. Zero values appear
in the legend with a 0% share. Negative and non-finite values are ignored.
The plot displays “No data” when there are no positive values.

```tsx
<PieChart
  aria-label="Visits by channel"
  data={[{ label: "Organic search", value: 60 }, { label: "Direct", value: 40 }]}
/>
```

In HTML, load `hakiui.css` and `hakiui.js`, then set `data-haki-pie-chart` on a
div with JSON options in `data-chart`.
