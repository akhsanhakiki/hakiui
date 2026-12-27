import React from "react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export type ButtonVariant = "primary" | "gradient" | "secondary" | "outline" | "ghost";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** `primary` is the solid brand color; `gradient` blends the brand colors. */
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  radius?: Radius;
  /** Renders a link with the same look. With `disabled` it keeps the look and drops the address. */
  href?: string;
  target?: React.HTMLAttributeAnchorTarget;
  rel?: string;
  download?: string | boolean;
  /** "loading" shows a spinner; "success" morphs it into a drawn check. */
  status?: "idle" | "loading" | "success";
  /** Gradient variant: start color. Defaults to the theme primary color. */
  gradientFrom?: string;
  /** Gradient variant: end color. Defaults to the theme gradient color. */
  gradientTo?: string;
  /** Gradient variant: angle in degrees (`135`) or any CSS direction (`"to right"`, `"45deg"`). Defaults to 180 (top to bottom). */
  gradientDirection?: number | string;
}

/** CSS variables for a custom gradient; unset values fall back to the theme. */
const gradientStyle = (from?: string, to?: string, direction?: number | string): Record<string, string> => {
  const vars: Record<string, string> = {};
  if (from) vars["--haki-btn-gradient-from"] = from;
  if (to) vars["--haki-btn-gradient-to"] = to;
  if (direction !== undefined && direction !== "") {
    vars["--haki-btn-gradient-angle"] = typeof direction === "number" ? `${direction}deg` : direction;
  }
  return vars;
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      radius,
      status = "idle",
      gradientFrom,
      gradientTo,
      gradientDirection,
      children,
      disabled,
      style: styleProp,
      href,
      target,
      rel,
      download,
      type,
      ...props
    },
    ref,
  ) => {
    const shared = {
      className: `haki-btn haki-btn--${variant} haki-btn--${size} ${className}`,
      style: {
        ...(radius ? getRadiusStyle(radius) : {}),
        ...(variant === "gradient" ? (gradientStyle(gradientFrom, gradientTo, gradientDirection) as React.CSSProperties) : {}),
        ...styleProp,
      },
      "aria-busy": status === "loading" || undefined,
    };
    const content = (
      <>
        <span className="haki-collapse-x haki-btn__status" data-state={status === "idle" ? "closed" : "open"} aria-hidden>
          <span className="haki-swap">
            <svg data-active={status === "loading"} className="haki-spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <svg data-active={status === "success"} className="haki-draw" data-state={status === "success" ? "on" : "off"} width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
        {children}
      </>
    );

    if (href !== undefined) {
      const anchorProps = props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>;
      return (
        <a
          ref={ref as unknown as React.Ref<HTMLAnchorElement>}
          {...shared}
          {...anchorProps}
          href={disabled ? undefined : href}
          target={target}
          rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
          download={download}
          {...(disabled ? { role: "link", "aria-disabled": true, onClick: (event: React.MouseEvent) => event.preventDefault() } : {})}
        >
          {content}
        </a>
      );
    }

    return (
      <button ref={ref} type={type} disabled={disabled} {...shared} {...props}>
        {content}
      </button>
    );
  },
);

Button.displayName = "Button";
