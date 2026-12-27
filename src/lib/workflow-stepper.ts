export interface WorkflowStep {
  label: string;
  description?: string;
  disabled?: boolean;
}

export function clampWorkflowStep(index: number, count: number) {
  return Number.isFinite(index) ? Math.max(0, Math.min(Math.trunc(index), count)) : 0;
}

export function workflowStepState(index: number, active: number) {
  return index < active ? "complete" : index === active ? "current" : "upcoming";
}
