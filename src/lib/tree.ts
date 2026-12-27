export interface TreeNode {
  id: string;
  label: string;
  meta?: string;
  children?: TreeNode[];
}

export function treeBranchIds(items: TreeNode[]): string[] {
  return items.flatMap((node) => node.children?.length ? [node.id, ...treeBranchIds(node.children)] : []);
}

export function treeFileTone(label: string) {
  const extension = label.split(".").pop()?.toLowerCase();
  if (extension === "ts" || extension === "tsx" || extension === "js" || extension === "jsx") return "code";
  if (extension === "css" || extension === "scss") return "style";
  if (extension === "md" || extension === "mdx") return "document";
  return undefined;
}

const itemSelector = "[data-tree-id][role=treeitem]";
const branchSelector = "[data-tree-branch]";
const parentOf = (item: HTMLElement) => item.parentElement?.closest<HTMLElement>(itemSelector);

/** Bind keyboard and pointer behavior to the same tree markup in each renderer. */
export function bindTree(root: HTMLElement, actions: {
  select: (id: string) => void;
  toggle: (id: string) => void;
}) {
  const getItems = () => [...root.querySelectorAll<HTMLElement>(itemSelector)]
    .filter((item) => item.closest('[role="tree"]') === root);
  const getVisible = (items = getItems()) =>
    items.filter((item) => !item.closest(`${branchSelector}[data-state="closed"]`));
  const findItem = (target: EventTarget | null) => {
    const item = (target as HTMLElement | null)?.closest?.<HTMLElement>(itemSelector);
    return item?.closest('[role="tree"]') === root ? item : undefined;
  };
  const document = root.ownerDocument;
  let tabStop: HTMLElement | undefined;
  let focusedWithin = false;
  let search = "";
  let lastKeyTime = 0;

  function sync() {
    const items = getItems();
    const visible = new Set(getVisible(items));
    const active = findItem(document.activeElement);
    const previous = active ?? tabStop;
    let next = previous;
    while (next && !visible.has(next)) next = parentOf(next) ?? undefined;
    next ??= [...visible].find((item) => item.getAttribute("aria-selected") === "true") ?? visible.values().next().value;
    for (const item of items) item.tabIndex = item === next ? 0 : -1;
    tabStop = next;
    if (previous && previous !== next && (active || (focusedWithin && document.activeElement === document.body))) {
      next?.focus({ preventScroll: true });
    }
  }

  function focusin(event: FocusEvent) {
    const item = findItem(event.target);
    if (!item || !getVisible().includes(item)) return;
    focusedWithin = true;
    sync();
  }

  function focusout(event: FocusEvent) {
    if (event.relatedTarget && !root.contains(event.relatedTarget as Node)) focusedWithin = false;
  }

  function click(event: MouseEvent) {
    const row = (event.target as Element).closest?.(".haki-tree__item");
    const item = row && findItem(row);
    if (!item || !getVisible().includes(item)) return;
    const id = item.dataset.treeId!;
    item.focus({ preventScroll: true });
    if (!(event.target as Element).closest("[data-tree-toggle]")) actions.select(id);
    if (item.hasAttribute("aria-expanded")) actions.toggle(id);
  }

  function keydown(event: KeyboardEvent) {
    const item = findItem(event.target);
    if (!item || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const visible = getVisible();
    const index = visible.indexOf(item);
    if (index < 0) return;
    const id = item.dataset.treeId!;
    const open = item.getAttribute("aria-expanded");
    const rtl = document.defaultView?.getComputedStyle(root).direction === "rtl";
    const expandKey = rtl ? "ArrowLeft" : "ArrowRight";
    const collapseKey = rtl ? "ArrowRight" : "ArrowLeft";
    let next: HTMLElement | undefined;

    switch (event.key) {
      case "ArrowDown": next = visible[index + 1]; break;
      case "ArrowUp": next = visible[index - 1]; break;
      case "Home": next = visible[0]; break;
      case "End": next = visible[visible.length - 1]; break;
      case expandKey:
        if (open === "false") actions.toggle(id);
        else if (open === "true" && visible[index + 1] && parentOf(visible[index + 1]) === item) next = visible[index + 1];
        break;
      case collapseKey:
        if (open === "true") actions.toggle(id);
        else next = parentOf(item) ?? undefined;
        break;
      case "Enter":
        actions.select(id);
        if (open !== null) actions.toggle(id);
        break;
      case " ": actions.select(id); break;
      default: {
        if (event.key.length !== 1) return;
        const now = Date.now();
        const character = event.key.toLocaleLowerCase();
        search = now - lastKeyTime > 500 || search === character ? character : search + character;
        lastKeyTime = now;
        const candidates = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
        next = candidates.find((candidate) => candidate.dataset.treeLabel?.toLocaleLowerCase().startsWith(search));
      }
    }

    event.preventDefault();
    next?.focus();
  }

  root.addEventListener("click", click);
  root.addEventListener("keydown", keydown);
  root.addEventListener("focusin", focusin);
  root.addEventListener("focusout", focusout);
  sync();
  return {
    sync,
    destroy() {
      root.removeEventListener("click", click);
      root.removeEventListener("keydown", keydown);
      root.removeEventListener("focusin", focusin);
      root.removeEventListener("focusout", focusout);
    },
  };
}
