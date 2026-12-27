/** Longest running animation/transition (incl. delay) on a node and its direct children. */
export function exitMs(node: Element | null | undefined, padding = 40): number {
  if (!node || typeof getComputedStyle === "undefined") return 0;
  const toMs = (list: string) =>
    list.split(",").map((v) => {
      const n = parseFloat(v);
      return Number.isNaN(n) ? 0 : v.trim().endsWith("ms") ? n : n * 1000;
    });
  const longest = (el: Element) => {
    const cs = getComputedStyle(el);
    let max = 0;
    for (const [d, w] of [
      [cs.animationDuration, cs.animationDelay],
      [cs.transitionDuration, cs.transitionDelay],
    ]) {
      const ds = toMs(d);
      const ws = toMs(w);
      ds.forEach((ms, i) => (max = Math.max(max, ms + (ws[i % ws.length] || 0))));
    }
    return max;
  };
  let max = longest(node);
  for (const child of Array.from(node.children)) max = Math.max(max, longest(child));
  return max ? max + padding : 0;
}
