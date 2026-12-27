import { useId, useState, type CSSProperties } from "react";

export interface SliderProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  /** Show the current value next to the label. */
  showValue?: boolean;
  formatValue?: (value: number) => string;
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}

const TRACK_HEIGHT = { sm: 4, md: 6 } as const;
const THUMB = { sm: 14, md: 18 } as const;

export const Slider = ({
  value,
  defaultValue = 0,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = false,
  formatValue = (v) => String(v),
  size = "md",
  disabled = false,
  className = "",
}: SliderProps) => {
  const id = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const current = value ?? internalValue;
  const percent = max > min ? ((current - min) / (max - min)) * 100 : 0;
  const trackH = TRACK_HEIGHT[size];
  const thumbPx = THUMB[size];

  return (
    <div
      className={`w-full ${disabled ? "opacity-50" : ""} ${className}`}
      style={{ fontFamily: "var(--ui-font)" }}
    >
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-3">
          {label && (
            <label
              htmlFor={id}
              className="text-sm font-medium text-(--text)"
            >
              {label}
            </label>
          )}
          {showValue && (
            <span className="text-xs tabular-nums text-(--text-muted)">
              {formatValue(current)}
            </span>
          )}
        </div>
      )}
      <div className="relative">
      {dragging && !disabled && (
        <span
          aria-hidden
          className="haki-pop pointer-events-none absolute -top-7 -translate-x-1/2 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums"
          data-side="top"
          style={{ left: `calc(${percent}% + ${(0.5 - percent / 100) * thumbPx}px)`, background: "var(--text)", color: "var(--bg)" }}
        >
          {formatValue(current)}
        </span>
      )}
      <input
        id={id}
        type="range"
        onPointerDown={() => setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onBlur={() => setDragging(false)}
        className="haki-slider__input"
        style={{ "--haki-slider-pct": `${percent}%`, "--haki-slider-thumb": `${thumbPx}px`, "--haki-slider-track-height": `${trackH}px` } as CSSProperties}
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        onChange={(e) => {
          const next = Number(e.target.value);
          if (value === undefined) setInternalValue(next);
          onChange?.(next);
        }}
      />
      </div>
    </div>
  );
};
