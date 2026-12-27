`title` is required. No `size`, `footer`, or `Dialog.*` sub-components — put
action buttons at the bottom of `children`:
```tsx
<Modal isOpen={open} onClose={() => setOpen(false)} title="Delete project">
  <p className="text-sm text-(--text-muted)">This cannot be undone.</p>
  <div className="mt-6 flex justify-end gap-2">
    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
    <Button onClick={confirm}>Delete</Button>
  </div>
</Modal>
```
