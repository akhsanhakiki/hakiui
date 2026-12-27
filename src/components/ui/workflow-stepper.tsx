import { useState } from "react";
import { clampWorkflowStep, workflowStepState, type WorkflowStep } from "../../lib/workflow-stepper";

export type { WorkflowStep } from "../../lib/workflow-stepper";

export interface WorkflowStepperProps {
  steps: readonly WorkflowStep[];
  /** Zero-based current step. Pass steps.length to mark every step complete. */
  activeStep?: number;
  /** Initial current step when activeStep is uncontrolled. */
  defaultActiveStep?: number;
  onStepChange?: (index: number) => void;
  orientation?: "horizontal" | "vertical";
  variant?: "numbered" | "dots" | "segments";
  /** Makes steps selectable with buttons. */
  interactive?: boolean;
  className?: string;
  "aria-label"?: string;
}

export function WorkflowStepper({
  steps,
  activeStep,
  defaultActiveStep = 0,
  onStepChange,
  orientation = "horizontal",
  variant = "numbered",
  interactive = false,
  className = "",
  "aria-label": ariaLabel = "Progress",
}: WorkflowStepperProps) {
  const [internalStep, setInternalStep] = useState(defaultActiveStep);
  const current = clampWorkflowStep(activeStep ?? internalStep, steps.length);
  const Control = interactive ? "button" : "span";

  if (!steps.length) return null;

  return (
    <ol className={`haki-workflow-stepper ${className}`} role="list" aria-label={ariaLabel}
      data-orientation={orientation} data-variant={variant}>
      {steps.map(({ label, description, disabled }, index) => {
        const state = workflowStepState(index, current);
        return (
          <li key={index} className="haki-workflow-stepper__item" data-state={state} data-disabled={disabled || undefined}
            aria-current={state === "current" ? "step" : undefined}>
            <Control className="haki-workflow-stepper__step" {...(interactive ? {
              type: "button", disabled, onClick: () => {
                if (index === current) return;
                if (activeStep === undefined) setInternalStep(index);
                onStepChange?.(index);
              },
            } : {})}>
              <span className="haki-workflow-stepper__marker" aria-hidden="true">
                <span>{index + 1}</span>
              </span>
              <span className="haki-workflow-stepper__copy">
                <span className="haki-workflow-stepper__label">{label}</span>
                {description && <span className="haki-workflow-stepper__description">{description}</span>}
                <span className="haki-workflow-stepper__status">{state === "complete" ? "Completed" : state === "current" ? "Current step" : "Upcoming"}</span>
              </span>
            </Control>
          </li>
        );
      })}
    </ol>
  );
}
