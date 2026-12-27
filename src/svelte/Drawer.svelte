<script lang="ts">
  import { onDestroy } from "svelte";
  import { exitMs } from "./presence";

  export let open = false;
  export let className = "";

  let node: HTMLElement;
  let mounted = open;
  let state: "open" | "closed" = open ? "open" : "closed";
  let timer: ReturnType<typeof setTimeout> | undefined;

  function sync(next: boolean) {
    clearTimeout(timer);
    if (next) {
      mounted = true;
      state = "open";
    } else if (mounted) {
      state = "closed";
      timer = setTimeout(() => (mounted = false), exitMs(node));
    }
  }

  $: sync(open);
  onDestroy(() => clearTimeout(timer));
</script>

{#if mounted}
  <div bind:this={node} class={`haki-drawer ${className}`.trim()} data-state={state} inert={state === "closed" || undefined} role="dialog" aria-modal="true" {...$$restProps}><slot /></div>
{/if}
