/**
 * Safety timeout for "unmount after exit transition" logic. Reads the
 * element's actual (token-scaled) transition duration so a slow
 * `motionSpeed` never cuts an exit short, and `motion: "none"` unmounts
 * immediately.
 */
export function transitionFallbackMs(el: Element | null, padding = 80): number {
  if (!el || typeof getComputedStyle === "undefined") return 300;
  const { transitionDuration, transitionDelay } = getComputedStyle(el);
  const max = (value: string) =>
    Math.max(
      0,
      ...value.split(",").map((v) => {
        const n = parseFloat(v);
        return Number.isNaN(n) ? 0 : v.trim().endsWith("ms") ? n : n * 1000;
      }),
    );
  return max(transitionDuration) + max(transitionDelay) + padding;
}

/**
 * Like transitionFallbackMs, but also counts CSS animations, which the
 * recipe classes (.haki-pop, .haki-panel, .haki-rise…) use for exits.
 */
export function motionFallbackMs(el: Element | null, padding = 40): number {
  if (!el || typeof getComputedStyle === "undefined") return 200;
  const cs = getComputedStyle(el);
  const max = (value: string) =>
    Math.max(
      0,
      ...value.split(",").map((v) => {
        const n = parseFloat(v);
        return Number.isNaN(n) ? 0 : v.trim().endsWith("ms") ? n : n * 1000;
      }),
    );
  return (
    Math.max(
      max(cs.transitionDuration) + max(cs.transitionDelay),
      max(cs.animationDuration) + max(cs.animationDelay),
    ) + padding
  );
}
