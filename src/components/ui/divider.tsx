import type { ReactNode } from "react";

export interface DividerProps {
  orientation?: "horizontal" | "vertical";
  children?: ReactNode;
  className?: string;
}

/** A hairline rule, with an optional label centered in the gap. */
export const Divider = ({ orientation = "horizontal", children, className = "" }: DividerProps) => (
  <div
    role="separator"
    aria-orientation={orientation}
    className={`haki-divider ${orientation === "vertical" ? "haki-divider--vertical" : ""} ${className}`.trim()}
  >
    {children}
  </div>
);
