Place AgentThinking immediately above PromptInput while a request is pending.
Choose `wave`, `spin`, `stars` or `infinity`. Use `label` for the current
activity. The timer starts when active; pass `elapsedSeconds` when your app
tracks request timing or `showTimer={false}` for a label alone.

```tsx
{waiting && <AgentThinking variant="wave" label="Searching the docs" />}
<PromptInput value={draft} onChange={setDraft} onSubmit={send}
  streaming={waiting} onStop={stop} />
```

For HTML, use `.haki-agent-thinking` with `data-variant` and
`data-active="true"`. Add `data-haki-agent-thinking` and a
`.haki-agent-thinking__time` child to enable the elapsed clock with hakiui.js.
Use a separate ThinkingSteps or ToolCalls block when you have actual steps
or tool results to display.
