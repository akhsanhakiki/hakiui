```tsx
<ToastProvider position="bottom-right"><App /></ToastProvider>
// in a component:
const { toast, dismiss } = useToast();
const id = toast({ title: "Saved", variant: "success" }); // returns id
// dismiss(id) to close early
```
`ToastProvider` works without `HakiProvider`; it reads the stylesheet's theme tokens.
