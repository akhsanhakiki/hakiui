<script lang="ts">
  import { treeFileTone, type TreeNode } from "../lib/tree";

  export let items: TreeNode[];
  export let selected: string | undefined = undefined;
  export let expanded: ReadonlySet<string>;
  export let first: string | undefined = undefined;
</script>

{#each items as node (node.id)}
  {@const children = node.children ?? []}
  {@const branch = children.length > 0}
  {@const open = expanded.has(node.id)}
  <div class="haki-tree__node" role="treeitem" aria-label={node.meta ? `${node.label}, ${node.meta}` : node.label}
    aria-selected={selected === node.id} aria-expanded={branch ? open : undefined}
    tabindex={node.id === first ? 0 : -1} data-tree-id={node.id} data-tree-label={node.label}>
    <div class="haki-tree__item">
      {#if branch}<span class="haki-tree__chevron" data-tree-toggle aria-hidden="true"></span>{/if}
      <span class="haki-tree__icon" data-icon={branch ? (open ? "open-folder" : "folder") : "file"}
        data-tone={branch ? undefined : treeFileTone(node.label)} aria-hidden="true"></span>
      <span class="haki-tree__label">{node.label}</span>
      {#if node.meta}<span class="haki-tree__meta">{node.meta}</span>{/if}
    </div>
    {#if branch}
      <div class="haki-tree__branch haki-collapse" data-tree-branch data-state={open ? "open" : "closed"}
        aria-hidden={open ? undefined : true} inert={!open}>
        <div role="group" class="haki-tree__group">
          <svelte:self items={children} {selected} {expanded} />
        </div>
      </div>
    {/if}
  </div>
{/each}
