import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, Search } from "lucide-react";
import { motionFallbackMs } from "../../lib/motion";
import { getRadiusStyle, type Radius } from "../../lib/radius";
import {
  defaultMenuPortalStyle,
  resolveMenuPortalTokens,
  resolveThemeVarStyle,
  resolvePortalAttributes,
  type MenuPortalStyle,
} from "../../lib/resolve-menu-portal-tokens";

export interface AutocompleteOption {
  label: string;
  value: string;
  description?: ReactNode;
}

export interface AutocompleteProps {
  options: AutocompleteOption[];
  size?: "sm" | "md" | "lg";
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onInputChange?: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  label?: string;
  radius?: Radius;
  disabled?: boolean;
  className?: string;
}

type MenuPosition = {
  top: number;
  left: number;
  width: number;
};

export const Autocomplete = ({
  options,
  size = "md",
  value,
  defaultValue,
  onChange,
  onInputChange,
  placeholder = "Search...",
  emptyMessage = "No options found",
  label,
  radius,
  disabled = false,
  className = "",
}: AutocompleteProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);
  // isOpen = portal mounted; isEntered = slide/fade-in target
  const [isOpen, setIsOpen] = useState(false);
  const [isEntered, setIsEntered] = useState(false);
  const [hoveredValue, setHoveredValue] = useState<string | null>(null);
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const [query, setQuery] = useState("");
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const [menuStyle, setMenuStyle] = useState<MenuPortalStyle>(
    defaultMenuPortalStyle,
  );
  const [themeVars, setThemeVars] = useState<Record<string, string>>({});
  const [portalAttrs, setPortalAttrs] = useState<Record<string, string>>({});

  const sizeStyles = {
    sm: {
      container: "px-2 py-1 min-h-8",
      text: "text-sm",
      icon: 20,
      option: "px-2 py-1",
      optionLabel: "text-sm",
      optionDescription: "text-[11px]",
      check: 14,
      menu: "p-2.5",
    },
    md: {
      container: "px-3 py-2 min-h-9",
      text: "text-sm",
      icon: 20,
      option: "px-2.5 py-1.5",
      optionLabel: "text-sm",
      optionDescription: "text-sm",
      check: 15,
      menu: "p-2.5",
    },
    lg: {
      container: "px-3.5 py-2.5 min-h-10",
      text: "text-sm",
      icon: 20,
      option: "px-3 py-2",
      optionLabel: "text-sm",
      optionDescription: "text-sm",
      check: 16,
      menu: "p-2.5",
    },
  } as const;
  const currentSize = sizeStyles[size];

  const selectedValue = value ?? internalValue;
  const selectedOption = useMemo(
    () => options.find((option) => option.value === selectedValue),
    [options, selectedValue],
  );

  const filteredOptions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((option) => {
      const labelText = option.label.toLowerCase();
      const valueText = option.value.toLowerCase();
      const descriptionText =
        typeof option.description === "string"
          ? option.description.toLowerCase()
          : "";
      return (
        labelText.includes(needle) ||
        valueText.includes(needle) ||
        descriptionText.includes(needle)
      );
    });
  }, [options, query]);

  const measureMenuLayout = (): MenuPosition | null => {
    const fieldEl = fieldRef.current;
    if (!fieldEl) return null;
    const rect = fieldEl.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(fieldEl);
    const nextPosition: MenuPosition = {
      top: rect.bottom + 8,
      left: rect.left,
      width: rect.width,
    };
    setMenuPosition(nextPosition);
    setMenuStyle(resolveMenuPortalTokens(computedStyle));
    setThemeVars(resolveThemeVarStyle(computedStyle));
    setPortalAttrs(resolvePortalAttributes(fieldEl));
    return nextPosition;
  };

  const openMenu = () => {
    if (isOpen) return;
    if (!measureMenuLayout()) return;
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
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  const handleSelect = (nextValue: string) => {
    if (value === undefined) setInternalValue(nextValue);
    onChange?.(nextValue);
    setQuery("");
    requestClose();
  };

  // Mount closed under the field, then enter next frame so the transition
  // always starts from the field — never from the default (0,0) portal coords.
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

  const displayValue = isOpen ? query : (selectedOption?.label ?? "");

  const autocompleteMenu =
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
        {filteredOptions.length === 0 ? (
          <div
            className={`${currentSize.option} ${currentSize.optionLabel}`}
            style={{ color: menuStyle["--dropdown-text-muted"] }}
          >
            {emptyMessage}
          </div>
        ) : (
          <ul className="haki-stagger m-0 list-none p-0">
            {filteredOptions.map((option) => {
              const isSelected = option.value === selectedValue;
              const isHovered = hoveredValue === option.value;
              return (
                <li key={option.value} className="m-0 p-0">
                  <button
                    type="button"
                    onClick={() => handleSelect(option.value)}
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
        )}
      </div>,
      document.body,
    );

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-(--text)">
          {label}
        </label>
      )}
      <div ref={containerRef} className="relative w-full">
        <div
          ref={fieldRef}
          className={`haki-input-shell haki-input--${size}`}
          data-disabled={disabled || undefined}
          style={{
            ...getRadiusStyle(radius),
          }}
        >
          <Search
            size={currentSize.icon}
            className="shrink-0 text-(--text-muted)"
          />
          <input
            ref={inputRef}
            aria-label={label ?? placeholder}
            type="text"
            disabled={disabled}
            value={displayValue}
            onFocus={openMenu}
            onChange={(event) => {
              openMenu();
              setQuery(event.target.value);
              onInputChange?.(event.target.value);
            }}
            placeholder={placeholder}
            className="haki-input__value"
            style={{ fontFamily: "var(--ui-font)" }}
          />
        </div>
      </div>
      {autocompleteMenu}
    </div>
  );
};
