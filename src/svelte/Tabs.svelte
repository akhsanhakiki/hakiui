<script lang="ts">
  import Base from "./_Base.svelte";

  export let className = "";
  export let as = "div";
  export let variant: "underline" | "segmented" = "underline";
  export let size: "sm" | "md" | "lg" = "md";
  export let radius: "none" | "sm" | "md" | "lg" | "full" = "md";
  /** Selected tab id. With `value` or `onChange`, the component drives the
   *  `data-haki-tab` buttons and `data-haki-panel` panels in the slot. */
  export let value: string | undefined = undefined;
  export let onChange: ((id: string) => void) | undefined = undefined;

  $: driven = value !== undefined || onChange !== undefined;

  function drive(node: HTMLElement, state: { driven: boolean; value: string | undefined }) {
    const all = (selector: string) => Array.from(node.querySelectorAll<HTMLElement>(selector));
    function apply() {
      if (!state.driven) return;
      const tabs = all("[data-haki-tab]");
      const current = state.value
        ?? (tabs.find(tab => tab.getAttribute("aria-selected") === "true") ?? tabs[0])?.dataset.hakiTab;
      const known = tabs.some(tab => tab.dataset.hakiTab === current);
      tabs.forEach((tab, index) => {
        const active = tab.dataset.hakiTab === current;
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active || (!known && index === 0) ? 0 : -1;
      });
      for (const panel of all("[data-haki-panel]")) panel.hidden = panel.dataset.hakiPanel !== current;
    }
    function choose(tab: HTMLElement) {
      const id = tab.dataset.hakiTab!;
      if (tab.getAttribute("aria-selected") === "true") return;
      value = id;
      state = { ...state, value: id };
      apply();
      onChange?.(id);
    }
    function click(event: Event) {
      const tab = (event.target as HTMLElement).closest<HTMLElement>("[data-haki-tab]");
      if (state.driven && tab) choose(tab);
    }
    function keydown(event: KeyboardEvent) {
      const tabs = all("[data-haki-tab]");
      const index = tabs.indexOf(event.target as HTMLElement);
      if (!state.driven || index < 0) return;
      const to = event.key === "ArrowRight" ? index + 1 : event.key === "ArrowLeft" ? index - 1
        : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
      if (to === null) return;
      event.preventDefault();
      const next = tabs[(to + tabs.length) % tabs.length];
      next.focus();
      choose(next);
    }
    node.addEventListener("click", click);
    node.addEventListener("keydown", keydown);
    apply();
    return {
      update(next: typeof state) { state = next; apply(); },
      destroy() {
        node.removeEventListener("click", click);
        node.removeEventListener("keydown", keydown);
      },
    };
  }

  $: classes = `${variant === "underline" ? "" : `haki-tabs--${variant}`} ${size === "md" ? "" : `haki-tabs--${size}`} ${radius === "md" ? "" : `haki-tabs--radius-${radius}`} ${className}`.trim();
</script>

{#if driven}
  <div style="display:contents" use:drive={{ driven, value }}>
    <Base component="tabs" {as} className={classes} {...$$restProps}>
      <slot />
    </Base>
  </div>
{:else}
  <Base component="tabs" {as} className={classes} {...$$restProps}>
    <slot />
  </Base>
{/if}
