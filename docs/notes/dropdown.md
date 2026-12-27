Single-select, string values only. No `multiple`, no `<option>` children.
```tsx
<Dropdown label="Role" placeholder="Choose…" options={[{label:"Admin",value:"admin"},{label:"Viewer",value:"viewer"}]} value={role} onChange={setRole} />
```
