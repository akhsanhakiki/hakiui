<script lang="ts">
  import { clampWorkflowStep, workflowStepState, type WorkflowStep } from "../lib/workflow-stepper";

  export let steps: readonly WorkflowStep[];
  export let activeStep: number | undefined = undefined;
  export let defaultActiveStep = 0;
  export let onStepChange: ((index: number) => void) | undefined = undefined;
  export let orientation: "horizontal" | "vertical" = "horizontal";
  export let variant: "numbered" | "dots" | "segments" = "numbered";
  export let interactive = false;
  export let className = "";

  let internalStep: number | undefined;
  $: current = clampWorkflowStep(activeStep ?? internalStep ?? defaultActiveStep, steps.length);

  function choose(index: number) {
    if (!interactive || steps[index].disabled || index === current) return;
    if (activeStep === undefined) internalStep = index;
    onStepChange?.(index);
  }
</script>

{#if steps.length}
  <ol class={`haki-workflow-stepper ${className}`} role="list" aria-label={$$restProps["aria-label"] ?? "Progress"}
    data-orientation={orientation} data-variant={variant}>
    {#each steps as { label, description, disabled }, index}
      {@const state = workflowStepState(index, current)}
      <li class="haki-workflow-stepper__item" data-state={state} data-disabled={disabled || undefined}
        aria-current={state === "current" ? "step" : undefined}>
        <!-- svelte-ignore a11y-no-static-element-interactions (Interactive steps render native buttons.) -->
        <svelte:element this={interactive ? "button" : "span"} class="haki-workflow-stepper__step"
          type={interactive ? "button" : undefined} disabled={interactive ? disabled : undefined} on:click={() => choose(index)}>
          <span class="haki-workflow-stepper__marker" aria-hidden="true"><span>{index + 1}</span></span>
          <span class="haki-workflow-stepper__copy">
            <span class="haki-workflow-stepper__label">{label}</span>
            {#if description}<span class="haki-workflow-stepper__description">{description}</span>{/if}
            <span class="haki-workflow-stepper__status">{state === "complete" ? "Completed" : state === "current" ? "Current step" : "Upcoming"}</span>
          </span>
        </svelte:element>
      </li>
    {/each}
  </ol>
{/if}
