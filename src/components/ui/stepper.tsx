import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export interface StepperProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  labelPlacement?: "top" | "left";
  size?: "sm" | "md" | "lg";
  radius?: Radius;
  disabled?: boolean;
  formatValue?: (value: number) => string;
  className?: string;
  "aria-label"?: string;
}

const SIZE_STYLES = {
  sm: { height: 32, button: 32, font: "text-[13px] font-medium", icon: 14, minW: 28, radius: "12px" },
  md: { height: 40, button: 36, font: "text-sm font-medium", icon: 14, minW: 32, radius: "var(--haki-radius-card)" },
  lg: { height: 44, button: 40, font: "text-sm font-medium", icon: 16, minW: 40, radius: "18px" },
} as const;

export const Stepper = ({
  value,
  defaultValue = 0,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  label,
  labelPlacement = "top",
  size = "md",
  radius,
  disabled = false,
  formatValue = (v) => String(v),
  className = "",
  "aria-label": ariaLabel,
}: StepperProps) => {
  const id = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const current = value ?? internalValue;
  const s = SIZE_STYLES[size];

  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const commit = (next: number) => {
    const clamped = clamp(next);
    if (value === undefined) setInternalValue(clamped);
    onChange?.(clamped);
  };

  const decrement = () => commit(current - step);
  const increment = () => commit(current + step);

  const atMin = current <= min;
  const atMax = current >= max;

  const control = (
    <div
      className={`haki-stepper-shell inline-flex w-fit max-w-full items-stretch overflow-hidden ${className}`}
      data-disabled={disabled || undefined}
      style={{
        ...(radius ? getRadiusStyle(radius) : { borderRadius: s.radius }),
        height: s.height,
        fontFamily: "var(--ui-font)",
      }}
    >
      <button
        type="button"
        aria-label="Decrease value"
        tabIndex={-1}
        disabled={disabled || atMin}
        onClick={decrement}
        className="haki-press flex shrink-0 cursor-pointer items-center justify-center text-(--text-muted) transition-[color,transform] duration-(--haki-duration-fast) hover:text-(--text) disabled:cursor-not-allowed disabled:opacity-40"
        style={{ width: s.button }}
      >
        <Minus size={s.icon} />
      </button>
      <div
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-valuenow={current}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-label={ariaLabel ?? label}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "ArrowUp") {
            e.preventDefault();
            increment();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            decrement();
          }
        }}
        id={id}
        className={`flex shrink-0 select-none items-center justify-center px-1 tabular-nums text-(--text) outline-none ${s.font}`}
        style={{ minWidth: s.minW }}
      >
        <span key={current} className="haki-num-in">{formatValue(current)}</span>
      </div>
      <button
        type="button"
        aria-label="Increase value"
        tabIndex={-1}
        disabled={disabled || atMax}
        onClick={increment}
        className="haki-press flex shrink-0 cursor-pointer items-center justify-center text-(--text-muted) transition-[color,transform] duration-(--haki-duration-fast) hover:text-(--text) disabled:cursor-not-allowed disabled:opacity-40"
        style={{ width: s.button }}
      >
        <Plus size={s.icon} />
      </button>
    </div>
  );

  if (!label) return control;

  return (
    <div
      className={`inline-flex max-w-full ${labelPlacement === "left" ? "flex-row items-center gap-4" : "flex-col items-start gap-1"}`}
    >
      <label htmlFor={id} className="haki-label whitespace-nowrap">
        {label}
      </label>
      {control}
    </div>
  );
};
