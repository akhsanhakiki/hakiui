The chat composer. Enter sends (Shift+Enter = newline); while `streaming` the send button becomes Stop (`onStop`). Put `ModelSelector` and attach buttons in `leading`.
```tsx
<PromptInput value={draft} onChange={setDraft} onSubmit={send} streaming={busy} onStop={stop}
  leading={<ModelSelector options={models} value={model} onChange={setModel} />}
  hint="Enter to send · Shift+Enter for a new line" />
```
