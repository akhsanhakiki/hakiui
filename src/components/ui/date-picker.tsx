import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { getRadiusStyle, type Radius } from "../../lib/radius";
import {
  defaultMenuPortalStyle,
  resolveMenuPortalTokens,
  resolveThemeVarStyle,
  resolvePortalAttributes,
  type MenuPortalStyle,
} from "../../lib/resolve-menu-portal-tokens";

export interface DatePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  label?: string;
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  radius?: Radius;
  disabled?: boolean;
  /** Allow clearing the selection with an inline × button. */
  clearable?: boolean;
  minDate?: Date;
  maxDate?: Date;
  /** Format the value shown in the trigger. */
  formatValue?: (date: Date) => string;
  className?: string;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const isSameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  !!a &&
  !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const stripTime = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

const defaultFormat = (date: Date) =>
  date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export const DatePicker = ({
  value,
  defaultValue = null,
  onChange,
  label,
  placeholder = "Pick a date",
  size = "md",
  radius,
  disabled = false,
  clearable = false,
  minDate,
  maxDate,
  formatValue = defaultFormat,
  className = "",
}: DatePickerProps) => {
  const shellRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const fieldId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<Date | null>(defaultValue);
  const selected = value !== undefined ? value : internalValue;
  const [viewDate, setViewDate] = useState<Date>(selected ?? new Date());
  const [dir, setDir] = useState<"next" | "prev" | null>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [portalStyle, setPortalStyle] = useState<MenuPortalStyle>(
    defaultMenuPortalStyle,
  );
  const [themeVars, setThemeVars] = useState<Record<string, string>>({});
  const [portalAttrs, setPortalAttrs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) setViewDate(selected ?? new Date());
  }, [isOpen, selected]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !shellRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const updatePosition = () => {
      const el = shellRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const popoverHeight = 330;
      const openUp =
        rect.bottom + popoverHeight + 8 > window.innerHeight &&
        rect.top - popoverHeight - 8 > 0;
      setPosition({
        top: openUp ? rect.top - popoverHeight - 8 : rect.bottom + 8,
        left: Math.min(rect.left, Math.max(8, window.innerWidth - 296)),
      });
      const computedStyle = window.getComputedStyle(el);
      setPortalStyle(resolveMenuPortalTokens(computedStyle));
      setThemeVars(resolveThemeVarStyle(computedStyle));
      setPortalAttrs(resolvePortalAttributes(el));
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen]);

  const setDate = (date: Date | null) => {
    if (value === undefined) setInternalValue(date);
    onChange?.(date);
    setIsOpen(false);
  };

  const isDisabledDay = (date: Date) => {
    if (minDate && stripTime(date) < stripTime(minDate)) return true;
    if (maxDate && stripTime(date) > stripTime(maxDate)) return true;
    return false;
  };

  const daysInMonth = new Date(
    viewDate.getFullYear(),
    viewDate.getMonth() + 1,
    0,
  ).getDate();
  const firstDayOfMonth = new Date(
    viewDate.getFullYear(),
    viewDate.getMonth(),
    1,
  ).getDay();
  const today = new Date();

  const popover =
    !disabled &&
    createPortal(
      <div
        ref={popoverRef}
        data-state={isOpen ? "open" : "closed"}
        inert={!isOpen || undefined}
        className="haki-pop-t fixed z-9999 w-[280px] select-none p-4 haki-menu-panel"
        {...portalAttrs}
        style={{
          ...(themeVars as React.CSSProperties),
          top: position.top,
          left: position.left,
          backgroundColor: portalStyle.backgroundColor,
          border: `1px solid ${portalStyle.borderColor}`,
          borderRadius: portalStyle.borderRadius,
          fontFamily: "var(--ui-font)",
        }}
        aria-hidden={!isOpen}
        role="dialog"
      >
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() =>
              { setDir("prev"); setViewDate(
                new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1),
              ); }
            }
            className="haki-focus haki-press rounded-md p-1 transition-[background-color,transform] duration-(--haki-duration-fast) hover:bg-(--dropdown-hover-bg)"
            style={{ color: portalStyle["--dropdown-text"] }}
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>
          <span
            className="text-sm font-medium"
            style={{ color: portalStyle["--dropdown-text"] }}
          >
            {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
          </span>
          <button
            type="button"
            onClick={() =>
              { setDir("next"); setViewDate(
                new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1),
              ); }
            }
            className="haki-focus haki-press rounded-md p-1 transition-[background-color,transform] duration-(--haki-duration-fast) hover:bg-(--dropdown-hover-bg)"
            style={{ color: portalStyle["--dropdown-text"] }}
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="mb-2 grid grid-cols-7 gap-1 text-center">
          {DAYS.map((d) => (
            <div
              key={d}
              className="text-xs font-medium"
              style={{ color: portalStyle["--dropdown-text-muted"] }}
            >
              {d}
            </div>
          ))}
        </div>
        <div key={`${viewDate.getFullYear()}-${viewDate.getMonth()}`} className={`grid grid-cols-7 gap-1 text-center ${dir === "next" ? "haki-page-next" : dir === "prev" ? "haki-page-prev" : ""}`}>
          {[...Array(firstDayOfMonth)].map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {[...Array(daysInMonth)].map((_, i) => {
            const date = new Date(
              viewDate.getFullYear(),
              viewDate.getMonth(),
              i + 1,
            );
            const isSelected = isSameDay(date, selected);
            const isToday = isSameDay(date, today);
            const dayDisabled = isDisabledDay(date);
            return (
              <button
                type="button"
                key={i + 1}
                disabled={dayDisabled}
                onClick={() => setDate(date)}
                className={`haki-focus mx-auto flex h-8 w-8 items-center justify-center text-sm transition-[background-color,color] duration-(--haki-duration-fast) disabled:cursor-not-allowed disabled:opacity-35 ${isSelected ? "font-medium text-(--ui-on-primary,#fff)" : "hover:bg-(--dropdown-hover-bg)"}`}
                style={{
                  ...getRadiusStyle(radius),
                  ...(isSelected
                    ? { background: "var(--ui-primary-bg)" }
                    : {
                        color: portalStyle["--dropdown-text"],
                        ...(isToday
                          ? {
                              boxShadow:
                                "inset 0 0 0 1px var(--ui-primary)",
                            }
                          : {}),
                      }),
                }}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>,
      document.body,
    );

  return (
    <div className={`haki-field ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="haki-label">
          {label}
        </label>
      )}
      <div
        ref={shellRef}
        className={`haki-input-shell haki-input--${size}`}
        data-disabled={disabled || undefined}
        style={radius ? getRadiusStyle(radius) : undefined}
      >
        <button
          ref={triggerRef}
          id={fieldId}
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen((prev) => !prev)}
          className="haki-input__hit"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
        >
          <span className="haki-input__adornment">
            <CalendarIcon aria-hidden />
          </span>
          <span className="haki-input__value truncate" data-empty={selected ? undefined : ""}>
            {selected ? formatValue(selected) : placeholder}
          </span>
        </button>
        {clearable && selected && !disabled && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={() => setDate(null)}
            className="haki-input__toggle haki-focus haki-press"
          >
            <X size={20} aria-hidden />
          </button>
        )}
      </div>
      {popover}
    </div>
  );
};
