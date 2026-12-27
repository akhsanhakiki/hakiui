import { bindTree, treeFileTone, type TreeNode } from "./tree";

export function mountHtmlTree(root: HTMLElement) {
  const document = root.ownerDocument;
  const create = (tag: string, className: string) => {
    const element = document.createElement(tag);
    element.className = className;
    return element;
  };
  const nodes = new Map<string, HTMLElement>();

  function setOpen(node: HTMLElement, open: boolean) {
    const branch = node.querySelector<HTMLElement>(":scope > [data-tree-branch]");
    if (!branch) return;
    node.setAttribute("aria-expanded", String(open));
    branch.dataset.state = open ? "open" : "closed";
    branch.toggleAttribute("inert", !open);
    if (open) branch.removeAttribute("aria-hidden");
    else branch.setAttribute("aria-hidden", "true");
    node.querySelector<HTMLElement>(":scope > .haki-tree__item > .haki-tree__icon")!.dataset.icon = open ? "open-folder" : "folder";
  }

  function rows(container: HTMLElement, items: TreeNode[], expanded: Set<string> | undefined) {
    for (const item of items) {
      if (!item || typeof item.id !== "string" || typeof item.label !== "string") continue;
      const node = create("div", "haki-tree__node");
      node.setAttribute("role", "treeitem");
      node.setAttribute("aria-label", item.meta ? `${item.label}, ${item.meta}` : item.label);
      node.setAttribute("aria-selected", String(root.dataset.treeValue === item.id));
      node.dataset.treeId = item.id;
      node.dataset.treeLabel = item.label;
      nodes.set(item.id, node);
      const row = create("div", "haki-tree__item");
      const icon = create("span", "haki-tree__icon");
      icon.setAttribute("aria-hidden", "true");
      icon.dataset.icon = "file";
      const tone = treeFileTone(item.label);
      if (tone) icon.dataset.tone = tone;
      const label = create("span", "haki-tree__label");
      label.textContent = item.label;
      row.append(icon, label);
      if (item.meta) {
        const meta = create("span", "haki-tree__meta");
        meta.textContent = item.meta;
        row.append(meta);
      }
      node.append(row);
      if (Array.isArray(item.children) && item.children.length) {
        const toggle = create("span", "haki-tree__chevron");
        toggle.dataset.treeToggle = "";
        toggle.setAttribute("aria-hidden", "true");
        row.prepend(toggle);
        const branch = create("div", "haki-tree__branch haki-collapse");
        branch.dataset.treeBranch = "";
        const group = create("div", "haki-tree__group");
        group.setAttribute("role", "group");
        branch.append(group);
        node.append(branch);
        setOpen(node, expanded?.has(item.id) ?? true);
        rows(group, item.children, expanded);
      }
      container.append(node);
    }
  }

  const source = root.dataset.treeItems;
  if (!source) return;
  let items: TreeNode[];
  let expanded: Set<string> | undefined;
  try {
    items = JSON.parse(source);
    if (!Array.isArray(items)) return;
    if (root.dataset.treeExpanded !== undefined) {
      const ids = JSON.parse(root.dataset.treeExpanded);
      if (Array.isArray(ids)) expanded = new Set(ids);
    }
  } catch {
    return;
  }
  root.classList.add("haki-tree");
  root.setAttribute("role", "tree");
  if (!root.hasAttribute("aria-label") && !root.hasAttribute("aria-labelledby")) root.setAttribute("aria-label", "Tree");
  root.replaceChildren();
  rows(root, items, expanded);
  const tree = bindTree(root, {
    select(id) {
      for (const [key, node] of nodes) node.setAttribute("aria-selected", String(key === id));
      root.dataset.treeValue = id;
      root.dispatchEvent(new CustomEvent("hakiui:change", { detail: { value: id } }));
    },
    toggle(id) {
      const node = nodes.get(id);
      if (!node) return;
      setOpen(node, node.getAttribute("aria-expanded") === "false");
      tree.sync();
      const ids = [...nodes].filter(([, item]) => item.getAttribute("aria-expanded") === "true").map(([key]) => key);
      root.dataset.treeExpanded = JSON.stringify(ids);
      root.dispatchEvent(new CustomEvent("hakiui:expand", { detail: { ids } }));
    },
  });
}
