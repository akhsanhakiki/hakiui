import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { motionFallbackMs } from "../../lib/motion";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";
import { getRadiusStyle, type Radius } from "../../lib/radius";
import { resolveThemeVarStyle, resolvePortalAttributes } from "../../lib/resolve-menu-portal-tokens";

export type ToastVariant = "default" | "success" | "error" | "warning" | "info";

export type ToastOptions = {
  title: string;
  description?: ReactNode;
  variant?: ToastVariant;
  /** Auto-dismiss delay in ms. Pass 0 to keep the toast until closed. */
  duration?: number;
};

type ToastItem = Required<Pick<ToastOptions, "title" | "variant" | "duration">> &
  Pick<ToastOptions, "description"> & { id: number; leaving: boolean };

type ToastContextType = {
  toast: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within a ToastProvider");
  return context;
};

const VARIANT_META: Record<
  ToastVariant,
  { icon: typeof Info | null; color: string }
> = {
  default: { icon: null, color: "var(--ui-primary)" },
  success: { icon: CheckCircle2, color: "var(--ui-success, #0CA30C)" },
  error: { icon: XCircle, color: "var(--ui-danger, #D03B3B)" },
  warning: { icon: AlertTriangle, color: "var(--ui-warning, #B87A00)" },
  info: { icon: Info, color: "var(--ui-primary)" },
};

const MAX_TOASTS = 5;

export type ToastProviderProps = {
  children: ReactNode;
  /** Corner where toasts stack. */
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left";
  radius?: Radius;
};

export const ToastProvider = ({
  children,
  position = "bottom-right",
  radius,
}: ToastProviderProps) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [themeVars, setThemeVars] = useState<Record<string, string>>({});
  const [portalAttrs, setPortalAttrs] = useState<Record<string, string>>({});
  const idRef = useRef(0);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const timersRef = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    setMounted(true);
    const timers = timersRef.current;
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  // The stack portals to document.body, outside the themed tree — snapshot the
  // theme variables from inside it whenever toasts are shown.
  useEffect(() => {
    if (toasts.length === 0 || !anchorRef.current) return;
    setThemeVars(resolveThemeVarStyle(getComputedStyle(anchorRef.current)));
    setPortalAttrs(resolvePortalAttributes(anchorRef.current));
  }, [toasts.length]);

  const nodesRef = useRef(new Map<number, HTMLElement>());
  const dismiss = useCallback((id: number) => {
    const pending = timersRef.current.get(id);
    if (pending) {
      clearTimeout(pending);
      timersRef.current.delete(id);
    }
    setToasts((current) =>
      current.map((t) => (t.id === id ? { ...t, leaving: true } : t)),
    );
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
      nodesRef.current.delete(id);
    }, motionFallbackMs(nodesRef.current.get(id) ?? null));
  }, []);

  const toast = useCallback(
    ({
      title,
      description,
      variant = "default",
      duration = 4000,
    }: ToastOptions) => {
      const id = ++idRef.current;
      setToasts((current) => {
        const next = [...current, { id, title, description, variant, duration, leaving: false }];
        return next.slice(Math.max(0, next.length - MAX_TOASTS));
      });
      if (duration > 0) {
        timersRef.current.set(
          id,
          setTimeout(() => dismiss(id), duration),
        );
      }
      return id;
    },
    [dismiss],
  );

  const contextValue = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  const positionClasses = {
    "top-right": "top-4 right-4 items-end",
    "top-left": "top-4 left-4 items-start",
    "bottom-right": "bottom-4 right-4 items-end",
    "bottom-left": "bottom-4 left-4 items-start",
  }[position];
  const fromTop = position.startsWith("top");

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <span ref={anchorRef} hidden aria-hidden />
      {mounted &&
        createPortal(
          <div
            className={`pointer-events-none fixed z-9999 flex w-full max-w-sm flex-col ${positionClasses}`}
            {...portalAttrs}
            style={themeVars as React.CSSProperties}
            role="region"
            aria-label="Notifications"
          >
            {toasts.map((t) => {
              const meta = VARIANT_META[t.variant];
              const Icon = meta.icon;
              return (
                <div
                  key={t.id}
                  ref={(el) => { if (el) nodesRef.current.set(t.id, el); }}
                  className="haki-collapse w-full"
                  data-state={t.leaving ? "closed" : "open"}
                >
                <div className={fromTop ? "pb-2" : "pt-2"}>
                <div
                  role="status"
                  data-state={t.leaving ? "closed" : "open"}
                  data-from={fromTop ? "top" : "bottom"}
                  className="haki-notification haki-rise pointer-events-auto flex w-full items-start gap-3 px-4 py-3"
                  style={{
                    ...getRadiusStyle(radius, "card"),
                    backgroundColor: `color-mix(in srgb, ${meta.color} 5%, var(--surface))`,
                    border: `1px solid color-mix(in srgb, ${meta.color} 15%, var(--border))`,
                    color: "var(--text)",
                    fontFamily: "var(--ui-font)",
                  }}
                >
                  {Icon && (
                    <Icon
                      size={17}
                      className="mt-0.5 shrink-0"
                      style={{ color: meta.color }}
                      aria-hidden
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">{t.title}</div>
                    {t.description && (
                      <div className="mt-0.5 text-xs text-(--text-muted)">
                        {t.description}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismiss(t.id)}
                    className="haki-focus haki-press haki-dismiss shrink-0 rounded text-(--text-muted) transition-[color,transform] duration-(--haki-duration-fast) hover:text-(--text)"
                    aria-label="Dismiss notification"
                  >
                    <X size={15} />
                  </button>
                </div>
                </div>
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
};
