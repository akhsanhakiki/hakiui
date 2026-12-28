import { useRef, useState, type ReactNode } from "react";
import { motionFallbackMs } from "../../lib/motion";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children?: ReactNode;
  radius?: Radius;
  /** Called when the user dismisses the alert; omit to hide the close button. */
  onClose?: () => void;
  className?: string;
}

const VARIANT_META: Record<
  AlertVariant,
  { icon: typeof Info; color: string }
> = {
  info: { icon: Info, color: "var(--ui-primary)" },
  success: { icon: CheckCircle2, color: "var(--ui-success, #0CA30C)" },
  warning: { icon: AlertTriangle, color: "var(--ui-warning, #B87A00)" },
  danger: { icon: XCircle, color: "var(--ui-danger, #D03B3B)" },
};

export const Alert = ({
  variant = "info",
  title,
  children,
  radius,
  onClose,
  className = "",
}: AlertProps) => {
  const meta = VARIANT_META[variant];
  const ref = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);
  const dismiss = () => {
    if (!onClose || leaving) return;
    setLeaving(true);
    window.setTimeout(onClose, motionFallbackMs(ref.current));
  };
  const Icon = meta.icon;

  return (
    <div
      ref={ref}
      role="alert"
      data-state={leaving ? "closed" : "open"}
      className={`haki-notification haki-rise flex w-full items-start gap-3 px-4 py-3 ${className}`}
      style={{
        ...getRadiusStyle(radius, "card"),
        fontFamily: "var(--ui-font)",
        backgroundColor: `color-mix(in srgb, ${meta.color} 5%, var(--surface))`,
        border: `1px solid color-mix(in srgb, ${meta.color} 15%, var(--border))`,
        color: "var(--text)",
      }}
    >
      <Icon
        size={17}
        className="mt-0.5 shrink-0"
        style={{ color: meta.color }}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        {title && <div className="text-sm font-medium">{title}</div>}
        {children && (
          <div className={`text-sm text-(--text-muted) ${title ? "mt-0.5" : ""}`}>
            {children}
          </div>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={dismiss}
          className="haki-focus haki-press haki-dismiss shrink-0 rounded text-(--text-muted) transition-colors hover:text-(--text)"
          aria-label="Dismiss alert"
        >
          <XCircle size={15} />
        </button>
      )}
    </div>
  );
};
