import React, { useEffect, useId, type ReactNode } from "react";
import { useDialogFocus } from "../../lib/dialog-focus";
import { usePresence } from "../../lib/presence";
import { X } from "lucide-react";
import { getRadiusStyle } from "../../lib/radius";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
  const { mounted, state, ref } = usePresence<HTMLDivElement>(isOpen);
  const titleId = useId();
  useDialogFocus(ref, isOpen && mounted);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);
  if (!mounted) return null;

  const panelShell: React.CSSProperties = {
    ...getRadiusStyle(undefined, "panel"),
    fontFamily: "var(--ui-font)",
    background: "var(--haki-style-overlay-bg, var(--bg))",
    color: "var(--text)",
    border: "var(--haki-style-surface-border, 1px solid var(--border))",
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${state === "closed" ? "pointer-events-none" : ""}`}>
      <div
        className="haki-scrim absolute inset-0 bg-black/40 backdrop-blur-xs"
        data-state={state}
        onClick={onClose}
        role="presentation"
      />
      <div
        ref={ref}
        data-state={state}
        className="haki-dialog-panel haki-panel relative flex w-full max-w-md min-h-0 flex-col overflow-hidden text-(--text)"
        style={panelShell}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header
          className="flex shrink-0 items-center gap-3 px-6 py-5"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <h3 id={titleId} className="min-w-0 flex-1 truncate text-base font-semibold">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="haki-focus haki-press flex shrink-0 rounded-md p-1.5 text-(--text-muted) transition-[background-color,color,transform] duration-(--haki-duration-fast) hover:bg-(--hover) hover:text-(--text)"
            aria-label="Close"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
};
