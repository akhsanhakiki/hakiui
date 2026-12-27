import React, { useRef, useState, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import { motionFallbackMs } from "../../lib/motion";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export interface ChipProps {
  children: ReactNode;
  /** Renders as a button when set. */
  onClick?: () => void;
  /** Shows a remove affordance and renders it as a second button. */
  onRemove?: () => void;
  selected?: boolean;
  disabled?: boolean;
  size?: "sm" | "md";
  color?: "primary" | "neutral";
  icon?: ReactNode;
  radius?: Radius;
  className?: string;
}

/**
 * An interactive tag: a suggestion, a filter, a selected option. Unlike
 * Badge it is meant to be clicked, so it has hover, selected and disabled
 * states and an optional remove button.
 */
export const Chip = ({
  children,
  onClick,
  onRemove,
  selected = false,
  disabled = false,
  size = "md",
  color = "neutral",
  icon,
  radius,
  className = "",
}: ChipProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [leaving, setLeaving] = useState(false);
  const remove = () => {
    if (!onRemove || leaving) return;
    setLeaving(true);
    window.setTimeout(onRemove, motionFallbackMs(ref.current));
  };
  const accent = color === "primary" || selected;
  const base = accent ? "var(--ui-primary)" : "var(--text)";
  const shell: React.CSSProperties = {
    ...getRadiusStyle(radius, "chip"),
    fontFamily: "var(--ui-font)",
    color: accent ? "var(--haki-accent-ink)" : "var(--text)",
    backgroundColor: selected
      ? `color-mix(in srgb, ${base} 12%, transparent)`
      : "var(--bg-soft)",
    border: `1px solid ${selected ? `color-mix(in srgb, ${base} 45%, transparent)` : "var(--border)"}`,
  };
  const sizing = size === "sm" ? "h-6 px-1.5 text-xs gap-1" : "h-7 px-1.5 text-sm gap-1.5";
  const Tag = onClick ? "button" : "span";
  return (
    <span
      ref={ref}
      data-state={leaving ? "closed" : "open"}
      className={`haki-chip-surface inline-flex items-center overflow-hidden transition-[background-color,border-color,color] duration-(--haki-duration-base) ease-(--haki-ease-standard) ${leaving ? "haki-pop" : ""} ${className}`}
      style={shell}
    >
      <Tag
        type={onClick ? "button" : undefined}
        onClick={onClick}
        disabled={onClick ? disabled : undefined}
        aria-pressed={onClick && selected ? true : undefined}
        className={`inline-flex items-center font-medium transition-[background-color,transform] duration-(--haki-duration-fast) ${onClick ? "haki-press" : ""} ${sizing} ${onClick ? "cursor-pointer hover:bg-(--hover) disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ui-primary)/35" : ""}`}
      >
        {onClick && !icon && (
          <span className={`haki-collapse-x transition-[margin] duration-(--haki-duration-base) ease-(--haki-ease-out) ${selected ? "" : size === "sm" ? "-mr-1" : "-mr-1.5"}`} data-state={selected ? "open" : "closed"} aria-hidden>
            <span><Check size={size === "sm" ? 11 : 12} strokeWidth={2.5} /></span>
          </span>
        )}
        {icon && <span className="shrink-0">{icon}</span>}
        {children}
      </Tag>
      {onRemove && (
        <button
          type="button"
          onClick={remove}
          disabled={disabled}
          aria-label="Remove"
          className="flex h-full items-center border-l border-(--border) px-1.5 text-(--text-muted) transition-colors duration-(--haki-duration-fast) hover:bg-(--hover) hover:text-(--text) disabled:opacity-50"
        >
          <X size={size === "sm" ? 11 : 12} />
        </button>
      )}
    </span>
  );
};
