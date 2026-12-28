import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { listKeyIndex } from "../../lib/list-keys";
import { motionFallbackMs } from "../../lib/motion";
import { getRadiusStyle, type Radius } from "../../lib/radius";
import {
  defaultMenuPortalStyle,
  resolveMenuPortalTokens,
  resolveThemeVarStyle,
  resolvePortalAttributes,
  type MenuPortalStyle,
} from "../../lib/resolve-menu-portal-tokens";

export interface DropdownOption {
  label: string;
  value: string;
  description?: ReactNode;
  disabled?: boolean;
  /** Status color drawn as a dot in the menu and on the trigger. */
  tone?: "success" | "warning" | "danger" | "neutral";
}

export interface DropdownProps {
  options: DropdownOption[];
  size?: "sm" | "md" | "lg";
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  radius?: Radius;
  disabled?: boolean;
  className?: string;
  /** Accessible name for a trigger without a visible field label. */
  "aria-label"?: string;
  /** Aligns the popup to the trailing edge of the trigger. */
  align?: "start" | "end";
}

type MenuPosition = {
  top: number;
  left: number;
  width: number;
};

export const Dropdown = ({
  options,
  size = "md",
  value,
  defaultValue,
  onChange,
  placeholder = "Select an option",
  label,
  radius,
  disabled = false,
  className = "",
  "aria-label": ariaLabel,
  align = "start",
}: DropdownProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const fieldId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);
  const focusMenuOnOpen = useRef(false);
  // Index among the enabled options that keyboard focus is heading to.
  const focusIndex = useRef(0);
  const typed = useRef({ text: "", at: 0 });
  // isOpen = portal mounted; isEntered = slide/fade-in target
  const [isOpen, setIsOpen] = useState(false);
  const [isEntered, setIsEntered] = useState(false);
  const [hoveredValue, setHoveredValue] = useState<string | null>(null);
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const [menuStyle, setMenuStyle] = useState<MenuPortalStyle>(
    defaultMenuPortalStyle,
  );
  const [themeVars, setThemeVars] = useState<Record<string, string>>({});
  const [portalAttrs, setPortalAttrs] = useState<Record<string, string>>({});
  const selectedValue = value ?? internalValue;
  const sizeStyles = {
    sm: {
      option: "px-2 py-1",
      optionLabel: "text-sm",
      optionDescription: "text-xs",
      check: 14,
      menu: "p-2.5",
    },
    md: {
      option: "px-2.5 py-1.5",
      optionLabel: "text-sm",
      optionDescription: "text-sm",
      check: 15,
      menu: "p-2.5",
    },
    lg: {
      option: "px-3 py-2",
      optionLabel: "text-sm",
      optionDescription: "text-sm",
      check: 16,
      menu: "p-2.5",
    },
  } as const;
  const currentSize = sizeStyles[size];

  const selectedOption = useMemo(
    () => options.find((option) => option.value === selectedValue),
    [options, selectedValue],
  );

  const measureMenuLayout = (): MenuPosition | null => {
    const triggerEl = triggerRef.current;
    if (!triggerEl) return null;
    const rect = triggerEl.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(triggerEl);
    const width = Math.max(rect.width, 200);
    const nextPosition: MenuPosition = {
      top: rect.bottom + 8,
      left: align === "end" ? Math.max(0, rect.right - width) : rect.left,
      width,
    };
    setMenuPosition(nextPosition);
    setMenuStyle(resolveMenuPortalTokens(computedStyle));
    setThemeVars(resolveThemeVarStyle(computedStyle));
    setPortalAttrs(resolvePortalAttributes(triggerEl));
    return nextPosition;
  };

  const enabledOptions = options.filter((option) => !option.disabled);
  const selectedIndex = enabledOptions.findIndex((option) => option.value === selectedValue);
  const optionButtons = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);

  const openMenu = (focusOption: boolean, index = Math.max(selectedIndex, 0)) => {
    if (!measureMenuLayout()) return;
    focusMenuOnOpen.current = focusOption;
    focusIndex.current = index;
    isClosingRef.current = false;
    setIsEntered(false);
    setIsOpen(true);
  };

  const requestClose = () => {
    if (!isOpen) return;
    isClosingRef.current = true;
    setIsEntered(false);
    setHoveredValue(null);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (disabled || event.ctrlKey || event.metaKey || event.altKey) return;
    const open = isOpen && !isClosingRef.current;
    if (event.key === "Tab") {
      if (!open) return;
      if (menuRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
      requestClose();
      return;
    }
    const focused = optionButtons().indexOf(document.activeElement as HTMLButtonElement);
    const current = focused >= 0 ? focused : open ? focusIndex.current : selectedIndex;
    // Opening with an arrow lands on the current choice before moving from it.
    const opening = !open && (event.key === "ArrowDown" || event.key === "ArrowUp");
    const next = opening && selectedIndex >= 0
      ? selectedIndex
      : listKeyIndex(event.key, enabledOptions.map((option) => option.label), current, typed.current);
    if (next === null) return;
    event.preventDefault();
    focusIndex.current = next;
    if (!isOpen) {
      openMenu(true, next);
      return;
    }
    focusMenuOnOpen.current = true;
    if (isClosingRef.current) {
      isClosingRef.current = false;
      setIsEntered(true);
    }
    optionButtons()[next]?.focus();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !containerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        isClosingRef.current = true;
        setIsEntered(false);
        setHoveredValue(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (menuRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
        isClosingRef.current = true;
        setIsEntered(false);
        setHoveredValue(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleSelect = (nextValue: string) => {
    if (value === undefined) setInternalValue(nextValue);
    onChange?.(nextValue);
    triggerRef.current?.focus();
    requestClose();
  };

  // Mount closed under the trigger, then enter next frame so the transition
  // always starts from the trigger — never from the default (0,0) portal coords.
  useLayoutEffect(() => {
    if (!isOpen) return;

    measureMenuLayout();

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (!isClosingRef.current) setIsEntered(true);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const updatePosition = () => {
      measureMenuLayout();
    };

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isEntered && focusMenuOnOpen.current) {
      optionButtons()[focusIndex.current]?.focus();
    }
  }, [isEntered]);

  // Unmount after exit transition (keep portal mounted while isEntered animates out)
  useEffect(() => {
    if (!isOpen || isEntered || !isClosingRef.current) return;

    const menuEl = menuRef.current;
    if (!menuEl) {
      setIsOpen(false);
      isClosingRef.current = false;
      return;
    }

    let done = false;
    const finishClose = () => {
      if (done) return;
      done = true;
      setIsOpen(false);
      isClosingRef.current = false;
    };

    const handleTransitionEnd = (event: TransitionEvent) => {
      if (event.target !== menuEl) return;
      if (
        event.propertyName !== "opacity" &&
        event.propertyName !== "transform"
      ) {
        return;
      }
      finishClose();
    };

    menuEl.addEventListener("transitionend", handleTransitionEnd);
    // Fallback if transitionend does not fire (reduced motion / interrupted)
    const timeoutId = window.setTimeout(finishClose, motionFallbackMs(menuEl));

    return () => {
      menuEl.removeEventListener("transitionend", handleTransitionEnd);
      window.clearTimeout(timeoutId);
    };
  }, [isOpen, isEntered]);

  const dropdownMenu =
    !disabled &&
    isOpen &&
    menuPosition &&
    createPortal(
      <div
        ref={menuRef}
        data-state={isEntered ? "open" : "closed"}
        className={`haki-pop-t fixed z-9999 max-h-64 overflow-y-auto haki-menu-panel ${currentSize.menu}`}
        {...portalAttrs}
        style={{
          ...(themeVars as React.CSSProperties),
          top: menuPosition.top,
          left: menuPosition.left,
          width: menuPosition.width,
          backgroundColor: menuStyle.backgroundColor,
          border: `1px solid ${menuStyle.borderColor}`,
          borderRadius: menuStyle.borderRadius,
        }}
        aria-hidden={!isEntered}
      >
        <ul id={`${fieldId}-list`} role="listbox" aria-label={ariaLabel ?? label ?? placeholder} className="m-0 list-none p-0">
          {options.map((option) => {
            const isSelected = option.value === selectedValue;
            const isHovered = hoveredValue === option.value && !option.disabled;

            return (
              <li key={option.value} role="none" className="m-0 p-0">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={option.disabled}
                  onClick={() => handleSelect(option.value)}
                  onFocus={() => setHoveredValue(option.value)}
                  onMouseEnter={() => setHoveredValue(option.value)}
                  onMouseLeave={() =>
                    setHoveredValue((current) =>
                      current === option.value ? null : current,
                    )
                  }
                  className={`flex w-full items-start justify-between gap-2 rounded-[var(--ui-radius)] text-left transition-[background-color,color] duration-(--haki-duration-fast) ease-(--haki-ease-standard) disabled:cursor-not-allowed disabled:opacity-40 ${currentSize.option}`}
                  style={{
                    backgroundColor: isHovered
                      ? menuStyle["--dropdown-hover-bg"]
                      : "transparent",
                    color: menuStyle["--dropdown-text"],
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {option.tone && <span className="haki-status-dot" data-tone={option.tone} aria-hidden />}
                    <div className="min-w-0">
                    <div
                      className={`truncate transition-colors duration-(--haki-duration-base) ${currentSize.optionLabel} ${isSelected ? "font-medium" : ""}`}
                      style={{
                        color: menuStyle["--dropdown-text"],
                      }}
                    >
                      {option.label}
                    </div>
                    {option.description && (
                      <div
                        className={`mt-0.5 truncate transition-colors duration-(--haki-duration-base) ${currentSize.optionDescription}`}
                        style={{
                          color: menuStyle["--dropdown-text-muted"],
                        }}
                      >
                        {option.description}
                      </div>
                    )}
                    </div>
                  </div>
                  {isSelected && (
                    <Check
                      size={currentSize.check}
                      className="mt-0.5 shrink-0 text-(--haki-accent-ink)"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>,
      document.body,
    );

  return (
    <div ref={containerRef} className={`haki-dropdown ${className}`} onKeyDown={handleKeyDown}>
      {label && (
        <label htmlFor={fieldId} className="haki-label">
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        id={fieldId}
        type="button"
        disabled={disabled}
        data-disabled={disabled || undefined}
        onClick={event => {
          if (isOpen && isEntered) requestClose();
          else if (!isOpen) openMenu(event.detail === 0);
        }}
        className={`haki-dropdown__trigger haki-dropdown__trigger--${size}`}
        style={radius ? getRadiusStyle(radius) : undefined}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${fieldId}-list` : undefined}
      >
        <span className="haki-dropdown__value" data-empty={selectedOption ? undefined : ""}>
          {selectedOption?.tone && <span className="haki-status-dot" data-tone={selectedOption.tone} aria-hidden />}
          <span className="truncate">{selectedOption?.label ?? placeholder}</span>
        </span>
        <span className="haki-dropdown__chevron" data-open={isEntered ? "" : undefined}>
          <ChevronDown aria-hidden />
        </span>
      </button>
      {dropdownMenu}
    </div>
  );
};
