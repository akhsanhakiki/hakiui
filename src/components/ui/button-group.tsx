import type { ReactNode } from "react";

export interface ButtonGroupProps {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}

/** Joins sibling buttons into one segmented control. */
export const ButtonGroup = ({ children, className = "", "aria-label": ariaLabel }: ButtonGroupProps) => (
  <div role="group" aria-label={ariaLabel} className={`haki-button-group ${className}`.trim()}>
    {children}
  </div>
);
