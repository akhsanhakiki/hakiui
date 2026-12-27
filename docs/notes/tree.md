Each node needs a unique, stable ID. Click a row to select it and toggle its
branch. The chevron toggles the branch while keeping the current selection.
Use arrows to navigate and expand or collapse, or Space to select the focused
item.

`defaultExpandedIds` sets the initial open folders. Omit it to start with all
folders open, or pass `[]` to start closed. For external controls, use
`expandedIds` and `onExpandedChange` together.

```tsx
<Tree
  label="Project files"
  items={[{ id: "src", label: "src", children: [{ id: "app", label: "app.tsx" }] }]}
  defaultExpandedIds={["src"]}
/>
```

For plain HTML, load hakiui.css and hakiui.js and use a `data-haki-tree` element with
JSON in `data-tree-items`. Use `data-tree-expanded` for initial open IDs
and `data-tree-value` for selection. Selection fires `hakiui:change` with
`detail.value`. Expansion fires `hakiui:expand` with `detail.ids`.
