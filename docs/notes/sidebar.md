The AI app-shell column: brand/new-chat in `header`, grouped history (Pinned / Today / Yesterday…) as sections, account in `footer`. Passing `onCollapsedChange` shows the collapse toggle; collapsed = 56px icon rail. Put a `Menu` in `actions` for rename / pin / delete.
```tsx
<Sidebar header={<Button size="sm" variant="outline" className="w-full"><Plus size={14} /> New chat</Button>} footer={<Avatar name="Kai Ito" size="sm" />} collapsed={collapsed} onCollapsedChange={setCollapsed}>
  <SidebarSection title="Pinned">
    <SidebarItem icon={<Pin size={14} />} active meta="Today">Q3 revenue summary</SidebarItem>
  </SidebarSection>
</Sidebar>
```
