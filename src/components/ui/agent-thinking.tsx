import { useEffect, useState, type CSSProperties } from "react";
import { agentTime, infinityPath, spinOrder, startAgentClock, waveOrder, type AgentThinkingOptions } from "../../lib/agent-thinking";

export type { AgentThinkingVariant } from "../../lib/agent-thinking";

export interface AgentThinkingProps extends AgentThinkingOptions {
  className?: string;
}

function AgentElapsed({ active, elapsedSeconds }: Pick<AgentThinkingProps, "active" | "elapsedSeconds">) {
  const [elapsed, setElapsed] = useState(0);
  const shouldTime = active && elapsedSeconds === undefined;
  useEffect(() => {
    if (shouldTime) return startAgentClock(setElapsed);
  }, [shouldTime]);
  return <span className="haki-agent-thinking__time" aria-hidden="true">{agentTime(elapsedSeconds ?? elapsed)}</span>;
}

export function AgentThinking({
  variant = "wave", label = "Thinking", active = true, showTimer = true, elapsedSeconds,
  shimmer = true, tone = variant === "stars" ? "subtle" : "neutral", className = "",
}: AgentThinkingProps) {
  const dots = variant === "spin" ? spinOrder : variant === "stars" ? [0, 1, 2, 3, 4] : waveOrder;

  return (
    <span className={`haki-agent-thinking ${className}`.trim()} data-variant={variant} data-tone={tone} data-active={active}>
      {variant === "infinity" ? (
        <svg className="haki-agent-thinking__orbit" viewBox="0 0 18 12" aria-hidden="true">
          <path d={infinityPath} />
          <path className="haki-agent-thinking__comet" d={infinityPath} pathLength={1} />
        </svg>
      ) : (
        <span className="haki-agent-thinking__dots" aria-hidden="true">
          {dots.map((phase, index) => (
            <span key={index} className="haki-agent-thinking__dot" data-static={phase < 0 || undefined}
              style={{ "--i": phase } as CSSProperties} />
          ))}
        </span>
      )}
      <span className="haki-agent-thinking__label" data-shimmer={shimmer} role="status">{label}</span>
      {showTimer && <AgentElapsed active={active} elapsedSeconds={elapsedSeconds} />}
    </span>
  );
}
