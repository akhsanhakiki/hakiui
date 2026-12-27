export type AgentThinkingVariant = "wave" | "spin" | "stars" | "infinity";

export interface AgentThinkingOptions {
  variant?: AgentThinkingVariant;
  label?: string;
  /** Set false to freeze the indicator and its internal clock. */
  active?: boolean;
  showTimer?: boolean;
  /** Override the internal clock with elapsed seconds from your request. */
  elapsedSeconds?: number;
  shimmer?: boolean;
  tone?: "neutral" | "subtle" | "accent";
}

export const waveOrder = [0, 1, 2, 1, 2, 3, 2, 3, 4];
export const spinOrder = [0, 1, 2, 7, -1, 3, 6, 5, 4];
export const infinityPath = "M8 4.5C5.5 1 2 2 2 6s3.5 5 6 1.5l2-3C12.5 1 16 2 16 6s-3.5 5-6 1.5Z";

export function startAgentClock(update: (seconds: number) => void) {
  const start = performance.now();
  update(0);
  const id = setInterval(() => update((performance.now() - start) / 1000), 100);
  return () => clearInterval(id);
}

export function agentTime(seconds: number) {
  return (Number.isFinite(seconds) ? Math.max(0, seconds) : 0).toFixed(1) + "s";
}
