import React, { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePresence } from "../../lib/presence";
import { getRadiusStyle, type Radius } from "../../lib/radius";
import {
  defaultMenuPortalStyle,
  resolveMenuPortalTokens,
  resolveThemeVarStyle,
  resolvePortalAttributes,
  type MenuPortalStyle,
} from "../../lib/resolve-menu-portal-tokens";

export type MenuItem =
  | {
      label: string;
      description?: string;
      icon?: ReactNode;
      /** Shortcut caps, e.g. ["⌘", "N"]. */
      shortcut?: string[];
      danger?: boolean;
      disabled?: boolean;
      onSelect: () => void;
    }
  | { heading: string }
  | { separator: true };

/** Where the menu opens relative to its trigger. */
export type MenuPlacement =
  | "bottom"
  | "above"
  | "left"
  | "right"
  | "bottom-start"
  | "bottom-end"
  | "top-start"
  | "top-end";

export interface MenuProps {
  items: MenuItem[];
  /** Renders the trigger; spread `props` onto a button-like element. */
  trigger: (props: {
    ref: React.Ref<HTMLButtonElement>;
    onClick: () => void;
    "aria-haspopup": "menu";
    "aria-expanded": boolean;
    "aria-controls": string;
  }) => ReactNode;
  /** `bottom` and `above` stack on the trigger. `left` and `right` sit beside it. */
  placement?: "bottom" | "above" | "left" | "right" | "bottom-start" | "bottom-end" | "top-start" | "top-end";
  radius?: Radius;
  className?: string;
}

const isAction = (i: MenuItem): i is Extract<MenuItem, { onSelect: () => void }> => "onSelect" in i;

const GAP = 4;
const VIEW_PAD = 8;

type MenuSide = "top" | "bottom" | "left" | "right";
type MenuCoords = { top: number; left: number; side: MenuSide };

const preferredSide = (placement: MenuPlacement): MenuSide => {
  if (placement === "left" || placement === "right") return placement;
  if (placement === "above" || placement.startsWith("top")) return "top";
  return "bottom";
};

const placeMenu = (
  trigger: HTMLElement,
  menu: HTMLElement | null,
  placement: MenuPlacement,
): MenuCoords => {
  const rect = trigger.getBoundingClientRect();
  const w = menu?.offsetWidth || 192;
  const h = menu?.offsetHeight || 0;
  const end = placement.endsWith("end");
  const anchor = (side: MenuSide) => {
    if (side === "bottom") return { top: rect.bottom + GAP, left: end ? rect.right - w : rect.left };
    if (side === "top") return { top: rect.top - h - GAP, left: end ? rect.right - w : rect.left };
    if (side === "right") return { top: rect.top, left: rect.right + GAP };
    return { top: rect.top, left: rect.left - w - GAP };
  };
  const fits = (side: MenuSide, box: { top: number; left: number }) => {
    if (side === "bottom") return box.top + h <= window.innerHeight - VIEW_PAD;
    if (side === "top") return box.top >= VIEW_PAD;
    if (side === "right") return box.left + w <= window.innerWidth - VIEW_PAD;
    return box.left >= VIEW_PAD;
  };
  const opposite: Record<MenuSide, MenuSide> = { top: "bottom", bottom: "top", left: "right", right: "left" };
  let side = preferredSide(placement);
  let box = anchor(side);
  if (!fits(side, box)) {
    const flipped = opposite[side];
    const alt = anchor(flipped);
    if (fits(flipped, alt)) {
      side = flipped;
      box = alt;
    }
  }
  const top = Math.min(Math.max(VIEW_PAD, box.top), Math.max(VIEW_PAD, window.innerHeight - h - VIEW_PAD));
  const left = Math.min(Math.max(VIEW_PAD, box.left), Math.max(VIEW_PAD, window.innerWidth - w - VIEW_PAD));
  return { top, left, side };
};

/**
 * An action menu — the "…" on a list row, the file menu, the account menu.
 * Keyboard: arrows move, Enter/Space selects, Escape closes; outside clicks
 * close. Portaled to document.body so overflow parents cannot clip it.
 */
export const Menu = ({ items, trigger, placement = "bottom-end", radius, className = "" }: MenuProps) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  const [coords, setCoords] = useState<MenuCoords>({ top: 0, left: 0, side: "bottom" });
  const [portalStyle, setPortalStyle] = useState<MenuPortalStyle>(defaultMenuPortalStyle);
  const [themeVars, setThemeVars] = useState<Record<string, string>>({});
  const [portalAttrs, setPortalAttrs] = useState<Record<string, string>>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const actions = items.map((it, i) => (isAction(it) && !it.disabled ? i : -1)).filter((i) => i >= 0);
  const pres = usePresence<HTMLDivElement>(open);

  const syncPlacement = () => {
    const triggerEl = triggerRef.current;
    if (!triggerEl) return;
    setCoords(placeMenu(triggerEl, menuRef.current, placement));
    const computedStyle = window.getComputedStyle(triggerEl);
    setPortalStyle(resolveMenuPortalTokens(computedStyle));
    setThemeVars(resolveThemeVarStyle(computedStyle));
    setPortalAttrs(resolvePortalAttributes(triggerEl));
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (rootRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (open) setIndex(actions[0] ?? -1);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    if (!pres.mounted) return;
    syncPlacement();
  }, [open, pres.mounted, placement, items]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const update = () => syncPlacement();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, placement]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (dir: 1 | -1) => {
    if (actions.length === 0) return;
    const at = actions.indexOf(index);
    const next = actions[(at + dir + actions.length) % actions.length];
    setIndex(next);
  };

  const menu =
    pres.mounted &&
    createPortal(
      <div
        id={id}
        role="menu"
        data-state={pres.state}
        data-side={coords.side}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            move(1);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            move(-1);
          } else if ((e.key === "Enter" || e.key === " ") && index >= 0) {
            e.preventDefault();
            const it = items[index];
            if (isAction(it)) {
              it.onSelect();
              setOpen(false);
            }
          }
        }}
        ref={(el) => {
          menuRef.current = el;
          pres.ref.current = el;
          if (el && open) el.focus();
        }}
        className="haki-pop haki-menu__content fixed z-9999 w-max max-w-72 haki-menu-panel outline-none"
        {...portalAttrs}
        style={{
          ...(themeVars as React.CSSProperties),
          ...getRadiusStyle(radius, "card"),
          top: coords.top,
          left: coords.left,
          fontFamily: "var(--ui-font)",
          background: `var(--haki-style-overlay-bg, ${portalStyle.backgroundColor || "var(--surface)"})`,
          border: `var(--haki-style-surface-border, 1px solid ${portalStyle.borderColor || "var(--border)"})`,
        }}
      >
        {items.map((it, i) => {
          if ("separator" in it) return <div key={i} role="separator" className="haki-menu__separator" />;
          if ("heading" in it)
            return (
              <div key={i} className="haki-menu__heading">
                {it.heading}
              </div>
            );
          const focused = i === index;
          return (
            <button
              key={i}
              type="button"
              role="menuitem"
              disabled={it.disabled}
              tabIndex={-1}
              onMouseEnter={() => setIndex(i)}
              onClick={() => {
                it.onSelect();
                setOpen(false);
              }}
              className={`haki-menu__item haki-focus${it.danger ? " haki-menu__item--danger" : ""}`}
              style={{ backgroundColor: focused ? "var(--hover)" : "transparent" }}
            >
              {it.icon && <span className="haki-menu__icon">{it.icon}</span>}
              <span className="haki-menu__item-text">
                <span className="block truncate">{it.label}</span>
                {it.description && <span className="haki-menu__description">{it.description}</span>}
              </span>
              {it.shortcut && <span className="haki-menu__shortcut">{it.shortcut.join(" ")}</span>}
            </button>
          );
        })}
      </div>,
      document.body,
    );

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      {trigger({
        ref: triggerRef,
        onClick: () => setOpen((o) => !o),
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": id,
      })}
      {menu}
    </div>
  );
};
