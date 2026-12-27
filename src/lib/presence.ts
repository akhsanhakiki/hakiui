import { useEffect, useRef, useState } from "react";
import { motionFallbackMs } from "./motion";

export type PresenceState = "open" | "closed";

/**
 * Keeps an element mounted while its exit recipe plays. Returns `mounted`
 * (render or not), `state` (put on `data-state`) and a ref for the animated
 * node, whose computed animation/transition time sets the unmount delay.
 */
export function usePresence<T extends Element = HTMLElement>(open: boolean) {
  const [mounted, setMounted] = useState(open);
  const [state, setState] = useState<PresenceState>(open ? "open" : "closed");
  const ref = useRef<T>(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setState("open");
      return;
    }
    if (!mounted) return;
    setState("closed");
    const id = window.setTimeout(() => setMounted(false), motionFallbackMs(ref.current));
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return { mounted, state, ref };
}
