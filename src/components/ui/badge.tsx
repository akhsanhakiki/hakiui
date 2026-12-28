import React, { type ReactNode } from "react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export type BadgeColor =
  | "primary"
  | "neutral"
  | "success"
  | "warning"
  | "danger";
export type BadgeVariant = "solid" | "soft" | "outline";

export interface BadgeProps {
  children: ReactNode;
  color?: BadgeColor;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  radius?: Radius;
  className?: string;
}

const COLOR_HEX: Record<BadgeColor, string> = {
  primary: "var(--ui-primary)",
  neutral: "var(--text-muted)",
  success: "var(--ui-success, #0CA30C)",
  warning: "var(--ui-warning, #B87A00)",
  danger: "var(--ui-danger, #D03B3B)",
};

export const Badge = ({
  children,
  color = "primary",
  variant = "soft",
  size = "md",
  radius = "full",
  className = "",
}: BadgeProps) => {
  const base = COLOR_HEX[color];
  // The status inks and on-colours exist only in high contrast.
  const tone = color === "success" || color === "warning" || color === "danger" ? color : undefined;
  const ink = color === "primary" ? "var(--haki-accent-ink)" : `color-mix(in srgb, ${tone ? `var(--haki-${tone}-ink, ${base})` : base} 72%, var(--text))`;

  const variantStyle: React.CSSProperties =
    variant === "solid"
      ? { backgroundColor: color === "primary" ? base : `oklch(from ${base} min(l, var(--haki-solid-l, .55)) c h)`, color: color === "primary" ? "var(--ui-on-primary)" : `var(--haki-on-${color}, #ffffff)` }
      : variant === "outline"
        ? {
            backgroundColor: "transparent",
            color: ink,
            border: `1px solid color-mix(in srgb, ${base} 55%, transparent)`,
          }
        : {
            backgroundColor: `color-mix(in srgb, ${base} 13%, transparent)`,
            color: ink,
          };

  return (
    <span
      className={`haki-counter inline-flex items-center gap-1 font-medium transition-[background-color,color,border-color] duration-(--haki-duration-base) ease-(--haki-ease-standard) ${size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-0.5 text-xs"} ${className}`}
      style={{
        ...getRadiusStyle(radius),
        fontFamily: "var(--ui-font)",
        ...variantStyle,
      }}
    >
      {children}
    </span>
  );
};
