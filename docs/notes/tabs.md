Uncontrolled; first item active. No `value`/`onChange`, no `TabsList`/
`TabsTrigger`/`TabsContent` sub-components.
```tsx
<Tabs variant="segmented" items={[{ id: "overview", label: "Overview", content: <Overview /> }, { id: "settings", label: "Settings", content: <Settings /> }]} />
```

`variant`: `"underline"` (default) or `"segmented"`.
`size`: `"sm"`, `"md"` (default), or `"lg"`.
`radius`: `"none"`, `"sm"`, `"md"` (default), `"lg"`, or `"full"` for segmented tabs.
