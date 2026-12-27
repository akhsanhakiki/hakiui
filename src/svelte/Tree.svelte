<script lang="ts">
  import { tick } from "svelte";
  import { bindTree, treeBranchIds, type TreeNode } from "../lib/tree";
  import TreeRows from "./TreeRows.svelte";

  export let items: TreeNode[] = [];
  export let value: string | undefined = undefined;
  export let defaultValue: string | undefined = undefined;
  export let onChange: ((id: string) => void) | undefined = undefined;
  export let expandedIds: readonly string[] | undefined = undefined;
  export let defaultExpandedIds: readonly string[] | undefined = undefined;
  export let onExpandedChange: ((ids: string[]) => void) | undefined = undefined;
  export let label = "Tree";
  export let className = "";

  let internal = defaultValue;
  let internalExpanded = defaultExpandedIds;
  $: selected = value ?? internal;
  $: expanded = new Set(expandedIds ?? internalExpanded ?? treeBranchIds(items));

  function activate(node: HTMLElement, state: { selected?: string; expanded: ReadonlySet<string>; items: TreeNode[] }) {
    const binding = bindTree(node, {
      select(id) {
        if (value === undefined) internal = id;
        onChange?.(id);
      },
      toggle(id) {
        const current = state.expanded;
        const next = current.has(id) ? [...current].filter((key) => key !== id) : [...current, id];
        if (expandedIds === undefined) internalExpanded = next;
        onExpandedChange?.(next);
      },
    });

    let mounted = true;
    return {
      update(next: typeof state) {
        state = next;
        void tick().then(() => { if (mounted) binding.sync(); });
      },
      destroy() {
        mounted = false;
        binding.destroy();
      },
    };
  }
</script>

<div role="tree" aria-label={label} class={`haki-tree ${className}`.trim()} use:activate={{ selected, expanded, items }}>
  <TreeRows {items} {selected} {expanded} first={items[0]?.id} />
</div>
