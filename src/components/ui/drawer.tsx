import React, { type ReactNode, useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

import { useDialogFocus } from "../../lib/dialog-focus";

export type DrawerSide = "left" | "right" | "top" | "bottom";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  /** Edge the drawer slides in from. Defaults to "left". */
  side?: DrawerSide;
  /** Panel width (left/right) or height (top/bottom). Defaults to "320px". */
  size?: string;
  title?: ReactNode;
  children: ReactNode;
  closeOnOverlayClick?: boolean;
  showCloseButton?: boolean;
  className?: string;
}

const edgePosition: Record<DrawerSide, string> = {
  left: "inset-y-0 left-0",
  right: "inset-y-0 right-0",
  top: "inset-x-0 top-0",
  bottom: "inset-x-0 bottom-0",
};

const edgeBorder: Record<DrawerSide, React.CSSProperties> = {
  left: { borderRight: "1px solid var(--border)" },
  right: { borderLeft: "1px solid var(--border)" },
  top: { borderBottom: "1px solid var(--border)" },
  bottom: { borderTop: "1px solid var(--border)" },
};

const closedTransform: Record<DrawerSide, string> = {
  left: "-translate-x-full",
  right: "translate-x-full",
  top: "-translate-y-full",
  bottom: "translate-y-full",
};

const isHorizontal = (side: DrawerSide) => side === "left" || side === "right";

export const Drawer = ({
  isOpen,
  onClose,
  side = "left",
  size = "320px",
  title,
  children,
  closeOnOverlayClick = true,
  showCloseButton = true,
  className = "",
}: DrawerProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialogFocus(panelRef, isOpen);
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const horizontal = isHorizontal(side);
  const panelShell: React.CSSProperties = {
    fontFamily: "var(--ui-font)",
    background: "var(--haki-style-overlay-bg, var(--bg))",
    color: "var(--text)",
    ...(horizontal
      ? { width: size, maxWidth: "85vw" }
      : { height: size, maxHeight: "85vh" }),
    ...edgeBorder[side],
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity ${
        isOpen
          ? "opacity-100 duration-(--haki-duration-base) ease-(--haki-ease-standard)"
          : "pointer-events-none opacity-0 duration-(--haki-duration-base) ease-(--haki-ease-in)"
      }`}
      aria-hidden={!isOpen}
      inert={!isOpen || undefined}
    >
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-xs"
        onClick={closeOnOverlayClick ? onClose : undefined}
        role="presentation"
      />
      <div
        className={`haki-drawer-surface haki-slide-panel absolute flex flex-col transition-transform ${edgePosition[side]} ${
          isOpen
            ? "translate-x-0 translate-y-0 duration-(--haki-duration-slow) ease-(--haki-ease-out)"
            : `${closedTransform[side]} duration-(--haki-duration-base) ease-(--haki-ease-in)`
        } ${className}`}
        style={panelShell}
        data-side={side}
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
      >
        {(title || showCloseButton) && (
          <header
            className="flex shrink-0 items-center gap-3 px-6 py-5"
            style={{ borderBottom: "1px solid var(--border)" }}
          >
            {title && (
              <h3
                id={titleId}
                className="min-w-0 flex-1 truncate text-base font-semibold"
              >
                {title}
              </h3>
            )}
            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                className="haki-drawer__close haki-focus haki-press rounded-md text-(--text-muted) transition-[background-color,color,transform] duration-(--haki-duration-fast) hover:bg-(--hover) hover:text-(--text)"
                aria-label="Close"
              >
                <X size={18} strokeWidth={2} />
              </button>
            )}
          </header>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>
      </div>
    </div>
  );
};
