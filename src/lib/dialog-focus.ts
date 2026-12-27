import { useEffect, useRef, type RefObject } from "react";

/** Keep keyboard navigation inside an open modal surface and restore its trigger. */
export function useDialogFocus(ref: RefObject<HTMLElement | null>, open: boolean) {
  const wasOpen = useRef(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  if (open && !wasOpen.current && typeof document !== "undefined") triggerRef.current = document.activeElement as HTMLElement | null;
  wasOpen.current = open;
  useEffect(() => {
    const panel = ref.current;
    if (!open || !panel) return;
    const trigger = triggerRef.current;
    const focusable = () => Array.from(panel.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])',
    )).filter(el => !el.closest('[hidden], [inert]') && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden");
    if (!panel.contains(document.activeElement)) (focusable()[0] ?? panel).focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0] ?? panel;
      const last = items[items.length - 1] ?? panel;
      if (!panel.contains(document.activeElement) || (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("keydown", keydown);
      if (trigger?.isConnected) trigger.focus();
    };
  }, [open, ref]);
}
