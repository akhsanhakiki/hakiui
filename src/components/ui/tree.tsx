import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { bindTree, treeBranchIds, treeFileTone, type TreeNode } from "../../lib/tree";

export type { TreeNode } from "../../lib/tree";

export interface TreeProps {
  items: TreeNode[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Branch IDs to show when expansion is controlled by the caller. */
  expandedIds?: readonly string[];
  /** Initially open branches. Defaults to all branches. */
  defaultExpandedIds?: readonly string[];
  onExpandedChange?: (ids: string[]) => void;
  /** Accessible name for the tree. */
  label?: string;
  className?: string;
}

function Rows({ items, selected, expanded, first }: {
  items: TreeNode[];
  selected?: string;
  expanded: ReadonlySet<string>;
  first?: string;
}) {
  return items.map((node) => {
    const children = node.children ?? [];
    const branch = children.length > 0;
    const open = expanded.has(node.id);
    return (
      <div key={node.id} className="haki-tree__node" role="treeitem" aria-label={node.meta ? `${node.label}, ${node.meta}` : node.label}
        aria-selected={selected === node.id} aria-expanded={branch ? open : undefined}
        tabIndex={node.id === first ? 0 : -1} data-tree-id={node.id} data-tree-label={node.label}>
        <div className="haki-tree__item">
          {branch && <span className="haki-tree__chevron" data-tree-toggle aria-hidden="true" />}
          <span className="haki-tree__icon" data-icon={branch ? (open ? "open-folder" : "folder") : "file"}
            data-tone={branch ? undefined : treeFileTone(node.label)} aria-hidden="true" />
          <span className="haki-tree__label">{node.label}</span>
          {node.meta && <span className="haki-tree__meta">{node.meta}</span>}
        </div>
        {branch && (
          <div className="haki-tree__branch haki-collapse" data-tree-branch data-state={open ? "open" : "closed"}
            aria-hidden={open ? undefined : true} inert={!open}>
            <div role="group" className="haki-tree__group">
              <Rows items={children} selected={selected} expanded={expanded} />
            </div>
          </div>
        )}
      </div>
    );
  });
}

export function Tree({
  items, value, defaultValue, onChange, expandedIds, defaultExpandedIds,
  onExpandedChange, label = "Tree", className = "",
}: TreeProps) {
  const [internal, setInternal] = useState(defaultValue);
  const [internalExpanded, setInternalExpanded] = useState(defaultExpandedIds);
  const branches = useMemo(() => treeBranchIds(items), [items]);
  const expanded = new Set(expandedIds ?? internalExpanded ?? branches);
  const root = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof bindTree> | null>(null);
  const actions = {
    select(id: string) {
      if (value === undefined) setInternal(id);
      onChange?.(id);
    },
    toggle(id: string) {
      const next = expanded.has(id) ? [...expanded].filter((key) => key !== id) : [...expanded, id];
      if (expandedIds === undefined) setInternalExpanded(next);
      onExpandedChange?.(next);
    },
  };
  const handlers = useRef(actions);

  useLayoutEffect(() => {
    if (!root.current) return;
    const binding = bindTree(root.current, {
      select: (id) => handlers.current.select(id),
      toggle: (id) => handlers.current.toggle(id),
    });
    controller.current = binding;
    return () => {
      binding.destroy();
      controller.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    handlers.current = actions;
    controller.current?.sync();
  });

  return (
    <div ref={root} role="tree" aria-label={label} className={`haki-tree ${className}`.trim()}>
      <Rows items={items} selected={value ?? internal} expanded={expanded} first={items[0]?.id} />
    </div>
  );
}
