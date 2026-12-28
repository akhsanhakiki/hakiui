<script lang="ts">
  import { tick } from "svelte";
  import Base from "./_Base.svelte";
  import { listKeyIndex } from "../lib/list-keys";

  export let className = "";
  export let as = "div";
  export let options: readonly { label: string; value: string; disabled?: boolean }[] | undefined = undefined;
  export let size: "sm" | "md" | "lg" | undefined = undefined;
  export let value: string | undefined = undefined;
  export let onChange: ((value: string) => void) | undefined = undefined;
  export let placeholder: string | undefined = undefined;
  export let disabled: boolean | undefined = undefined;

  let open = false;
  let root: HTMLElement;
  let trigger: HTMLButtonElement;
  let menu: HTMLElement;
  $: selected = options?.find(option => option.value === value);
  $: if (disabled) open = false;
  const typed = { text: "", at: 0 };

  const optionButtons = () => Array.from(menu?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
  const selectedIndex = () => (options ?? []).filter(option => !option.disabled).findIndex(option => option.value === value);

  function close(refocus = false) {
    open = false;
    if (refocus) trigger?.focus();
  }

  async function toggle(event: MouseEvent) {
    if (open) {
      close();
      return;
    }
    open = true;
    if (event.detail === 0) {
      await tick();
      optionButtons()[Math.max(selectedIndex(), 0)]?.focus();
    }
  }

  async function handleKeyDown(event: KeyboardEvent) {
    if (disabled || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Tab") {
      if (open) close(menu.contains(document.activeElement));
      return;
    }
    const labels = (options ?? []).filter(option => !option.disabled).map(option => option.label);
    const focused = optionButtons().indexOf(document.activeElement as HTMLButtonElement);
    const selected = selectedIndex();
    // Opening with an arrow lands on the current choice before moving from it.
    const opening = !open && (event.key === "ArrowDown" || event.key === "ArrowUp");
    const next = opening && selected >= 0
      ? selected
      : listKeyIndex(event.key, labels, focused >= 0 ? focused : selected, typed);
    if (next === null) return;
    event.preventDefault();
    open = true;
    await tick();
    optionButtons()[next]?.focus();
  }

  function choose(nextValue: string) {
    value = nextValue;
    onChange?.(nextValue);
    close(true);
  }

  function handleWindowClick(event: MouseEvent) {
    if (open && !root?.contains(event.target as Node)) close();
  }
</script>

<svelte:window on:click={handleWindowClick} on:keydown={event => {
  if (open && event.key === "Escape") close(root?.contains(document.activeElement));
}} />

{#if options}
  <!-- svelte-ignore a11y-no-static-element-interactions a11y_no_static_element_interactions -->
  <svelte:element this={as} class={`haki-dropdown ${className}`.trim()} bind:this={root} on:keydown={handleKeyDown}>
    <button bind:this={trigger} type="button" {disabled} class={`haki-dropdown__trigger haki-dropdown__trigger--${size ?? "md"}`}
      aria-label={$$restProps["aria-label"]} aria-haspopup="listbox" aria-expanded={open} on:click={toggle}>
      <span class="haki-dropdown__value">{selected?.label ?? placeholder ?? "Select an option"}</span>
    </button>
    <div bind:this={menu} class="haki-dropdown__menu haki-menu-panel" role="listbox" aria-label={$$restProps["aria-label"] ?? placeholder ?? "Options"} hidden={!open}>
      {#each options as option (option.value)}
        <button type="button" class="haki-dropdown__item" role="option" aria-selected={option.value === value} aria-current={option.value === value ? "true" : undefined}
          disabled={option.disabled} on:click={() => choose(option.value)}>
          {option.label}
          {#if option.value === value}<span aria-hidden="true">✓</span>{/if}
        </button>
      {/each}
    </div>
  </svelte:element>
{:else}
  <Base component="dropdown" {as} {className} {size} {value} {placeholder} {disabled} {...$$restProps}><slot /></Base>
{/if}
