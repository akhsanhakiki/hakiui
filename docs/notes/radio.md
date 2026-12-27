No group component — render one `Radio` per option:
```tsx
{["Monthly","Yearly"].map(p => <Radio key={p} checked={plan===p} onChange={() => setPlan(p)}>{p}</Radio>)}
```
