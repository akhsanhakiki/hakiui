The default series colors use HakiUI’s primary color and nearby hues. The default orange theme adds gold, amber, coral, and red.

Pass one `{ label, value, color? }` entry per category. The center shows the
sum of all valid values. Set `totalLabel` to name the total, and use
`valueFormatter` in React or Svelte to format the total and legend values.
Zero values appear in the legend with a 0% share. Negative and non-finite
values are ignored. The plot displays “No data” when there are no positive values.

```tsx
<DonutChart
  aria-label="Seats by status"
  totalLabel="Seats"
  data={[{ label: "Assigned", value: 18 }, { label: "Available", value: 6 }]}
/>
```

In HTML, load `hakiui.css` and `hakiui.js`, then set `data-haki-donut-chart` on a
div with JSON options in `data-chart`.
