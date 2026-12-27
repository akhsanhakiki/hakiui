Action menu with arrow keys / Enter / Escape and outside-click close. The panel is portaled to `document.body` so overflow parents cannot clip it. `placement` is `bottom`, `above`, `left`, or `right` (`bottom-start`, `bottom-end`, `top-start`, and `top-end` still align the panel to an edge). Spread the `props` the trigger receives onto a button:
```tsx
<Menu
  trigger={(p) => <Button {...p} variant="ghost" size="sm" aria-label="More"><MoreHorizontal size={14} /></Button>}
  items={[
    { heading: "Actions" },
    { label: "Rename", icon: <Pencil size={13} />, shortcut: ["⌘", "E"], onSelect: rename },
    { separator: true },
    { label: "Delete", icon: <Trash2 size={13} />, danger: true, onSelect: remove },
  ]}
/>
```
