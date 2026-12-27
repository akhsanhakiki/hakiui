import { useEffect, useRef, useState, type ReactNode } from "react";

// Tooltips share one warm-up: after any tooltip closes, the next one within
// this window opens without the delay, so scanning a toolbar feels instant.
const OPEN_DELAY = 300;
const WARM_WINDOW = 300;
let lastClosed = 0;

/** Tooltip: delayed open, instant hand-off between neighbours, 4px offset fade (.haki-tip). */
export const Tooltip = ({
  content,
  position = "top",
  children,
}: {
  content: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  children: ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const positionClasses = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => {
    window.clearTimeout(timer.current);
    const warm = Date.now() - lastClosed < WARM_WINDOW;
    if (warm) setOpen(true);
    else timer.current = window.setTimeout(() => setOpen(true), OPEN_DELAY);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen((was) => {
      if (was) lastClosed = Date.now();
      return false;
    });
  };

  return (
    <div
      className="relative flex items-center justify-center"
      onPointerEnter={show}
      onPointerLeave={hide}
      onFocus={show}
      onBlur={hide}
      onKeyDown={(e) => e.key === "Escape" && hide()}
    >
      {children}
      <div
        role="tooltip"
        data-state={open ? "open" : "closed"}
        data-side={position}
        className={`haki-tooltip-surface haki-tip pointer-events-none absolute z-50 whitespace-nowrap rounded-lg px-3 py-2 text-xs ${positionClasses[position]}`}
        style={{
          background: "var(--haki-style-overlay-bg, var(--surface))",
          color: "var(--text)",
          fontFamily: "var(--ui-font)",
        }}
      >
        {content}
      </div>
    </div>
  );
};
