<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { agentTime, infinityPath, spinOrder, startAgentClock, waveOrder, type AgentThinkingOptions } from "../lib/agent-thinking";

  export let variant: NonNullable<AgentThinkingOptions["variant"]> = "wave";
  export let label = "Thinking";
  export let active = true;
  export let showTimer = true;
  export let elapsedSeconds: number | undefined = undefined;
  export let shimmer = true;
  export let tone: AgentThinkingOptions["tone"] = undefined;
  export let className = "";
  let mounted = false;
  let elapsed = 0;
  let stop: (() => void) | undefined;
  onMount(() => { mounted = true; });
  onDestroy(() => stop?.());

  function syncClock(enabled: boolean) {
    stop?.();
    stop = enabled ? startAgentClock((seconds) => { elapsed = seconds; }) : undefined;
  }
  $: syncClock(mounted && active && showTimer && elapsedSeconds === undefined);
  $: dots = variant === "spin" ? spinOrder : variant === "stars" ? [0, 1, 2, 3, 4] : waveOrder;
</script>

<span class={`haki-agent-thinking ${className}`.trim()} data-variant={variant}
  data-tone={tone ?? (variant === "stars" ? "subtle" : "neutral")} data-active={active}>
  {#if variant === "infinity"}
    <svg class="haki-agent-thinking__orbit" viewBox="0 0 18 12" aria-hidden="true">
      <path d={infinityPath} />
      <path class="haki-agent-thinking__comet" d={infinityPath} pathLength="1" />
    </svg>
  {:else}
    <span class="haki-agent-thinking__dots" aria-hidden="true">
      {#each dots as phase}
        <span class="haki-agent-thinking__dot" data-static={phase < 0 ? "" : undefined} style:--i={phase}></span>
      {/each}
    </span>
  {/if}
  <span class="haki-agent-thinking__label" data-shimmer={shimmer} role="status">{label}</span>
  {#if showTimer}<span class="haki-agent-thinking__time" aria-hidden="true">{agentTime(elapsedSeconds ?? elapsed)}</span>{/if}
</span>
