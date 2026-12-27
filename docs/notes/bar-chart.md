Series colours come from `--chart-1…8`, a palette of hues derived from
HakiUI’s primary color; don't pass `color` unless a
one-off is required. Charts fill their container width — give the parent a
width.
```tsx
<BarChart data={[{ month: "Jan", revenue: 12, cost: 8 }, …]} xKey="month" series={[{ key: "revenue", label: "Revenue" }, { key: "cost", label: "Cost" }]} height={240} />
```

Set `variant="layered"` to draw rounded bars that share an axis and overlap
in series order. Put the larger reference series first and the measured
series last. The active foreground bar gets a striped gradient, a marker,
and a tooltip with the category's values. The highlight defaults to the
HakiUI primary color. Hover, tap, or focus a category
to inspect it. Left and Right move between categories, Home and End jump
to either end, and Escape dismisses the tooltip.

```tsx
<BarChart
  variant="layered"
  data={[
    { month: "Jul", period: "July 2026", target: 27000, sales: 12200 },
    { month: "Aug", period: "August 2026", target: 33000, sales: 19500 },
    { month: "Sep", period: "September 2026", target: 26300, sales: 11300 },
  ]}
  xKey="month"
  series={[{ key: "target", label: "Target" }, { key: "sales", label: "Sales" }]}
  tooltipLabelKey="period"
  defaultActiveIndex={1}
  aria-label="Monthly sales and targets"
/>
```

Svelte accepts the same layered options. In HTML, load `hakiui.css` and
`hakiui.js`, then add `"variant":"layered"` to the JSON in `data-chart` on
a `data-haki-bar-chart` element. Both charts fit inside a dashboard card, with
the heading and a HakiUI `Dropdown` for period selection supplied by the
surrounding layout. Use its selected value to choose the chart data.
