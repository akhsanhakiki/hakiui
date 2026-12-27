import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactElement, type ReactNode } from "react";

export interface PopoverProps {
  /** A button. Its click toggles the panel. */
  trigger: ReactElement<{ onClick?: (event: ReactMouseEvent) => void }>;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "bottom" | "top";
  className?: string;
}

/** Non-modal panel anchored to a trigger. The page keeps scrolling. */
export const Popover = ({ trigger, children, open, defaultOpen = false, onOpenChange, side = "bottom", className = "" }: PopoverProps) => {
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState(defaultOpen);
  const isOpen = open ?? internal;

  const setOpen = (next: boolean) => {
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: globalThis.MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [isOpen, open]);

  const triggerNode = isValidElement(trigger)
    ? cloneElement(trigger, {
        "aria-expanded": isOpen,
        "aria-controls": panelId,
        onClick: (event: ReactMouseEvent) => {
          trigger.props.onClick?.(event);
          if (!event.defaultPrevented) setOpen(!isOpen);
        },
      } as Partial<typeof trigger.props> & { "aria-expanded": boolean; "aria-controls": string })
    : trigger;

  return (
    <div ref={rootRef} className={`haki-popover ${className}`.trim()}>
      {triggerNode}
      {isOpen && (
        <div id={panelId} role="dialog" data-side={side} className="haki-popover__panel haki-pop">
          {children}
        </div>
      )}
    </div>
  );
};
