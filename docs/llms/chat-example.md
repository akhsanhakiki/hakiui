### An AI chat screen, assembled
```tsx
<div className="flex h-screen bg-(--bg)">
  <Sidebar header={…} footer={…}>…</Sidebar>
  <main className="flex min-w-0 flex-1 flex-col">
    <div className="mx-auto w-full max-w-3xl flex-1 space-y-6 overflow-y-auto p-6">
      {messages.length === 0 && <PromptSuggestions items={starters} onPick={setDraft} />}
      {messages.map((m) => (
        <ChatMessage key={m.id} role={m.role} name={m.role === "user" ? "You" : "Assistant"} time={m.time} streaming={m.streaming}>
          {m.role === "assistant" && m.steps && <ThinkingSteps steps={m.steps} streaming={m.streaming} />}
          {m.role === "assistant" && m.tools && <ToolCalls calls={m.tools} />}
          <p>{m.text}</p>
        </ChatMessage>
      ))}
    </div>
    <div className="mx-auto w-full max-w-3xl p-4"><PromptInput … /></div>
  </main>
</div>
```
