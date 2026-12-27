The default series colors use HakiUI’s primary color and nearby hues. The default orange theme adds gold, amber, coral, and red.

Series colours come from `--chart-1…8` in order; don't pass `color` unless a
one-off is required. Charts fill their container width — give the parent a
width.
```tsx
<BarChart data={[{ month: "Jan", revenue: 12, cost: 8 }, …]} xKey="month" series={[{ key: "revenue", label: "Revenue" }, { key: "cost", label: "Cost" }]} height={240} />
```
