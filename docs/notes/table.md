```tsx
<Table>
  <TableHeader><TableColumn>Name</TableColumn><TableColumn>Status</TableColumn></TableHeader>
  <TableBody>
    {rows.map(r => <TableRow key={r.id}><TableCell>{r.name}</TableCell><TableCell><Badge color="success" variant="soft">{r.status}</Badge></TableCell></TableRow>)}
  </TableBody>
</Table>
```
`TableHeader` already renders the `<tr>` — put `TableColumn`s directly inside
it. No sorting/selection props.
