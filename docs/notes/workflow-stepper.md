Use WorkflowStepper to show the current position in an ordered workflow. Steps before the active index are completed. Steps after it are upcoming.

```tsx
<WorkflowStepper
  steps={[{ label: "Account" }, { label: "Profile" }, { label: "Review" }]}
  defaultActiveStep={1}
  interactive
/>
```

- Set `orientation` to `horizontal` or `vertical`. Set `variant` to `numbered`, `dots`, or `segments`.
- Use `activeStep` with `onStepChange` to control the active index. Pass the number of steps to show a completed workflow.
- Enable `interactive` for selectable steps. Set `disabled` on individual steps to keep those buttons unavailable.
- In plain HTML, use `data-haki-workflow-stepper` and set `data-active-step` to the initial index. Use buttons for selectable steps. Selection emits `hakiui:change` with `detail.activeStep`.
