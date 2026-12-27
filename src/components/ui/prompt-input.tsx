import { useEffect, useRef, type ReactNode } from "react";
import { ArrowUp, Square } from "lucide-react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Called with the trimmed draft on Enter or the send button. */
  onSubmit: (value: string) => void;
  /** While a response streams the send button becomes a stop button. */
  streaming?: boolean;
  onStop?: () => void;
  placeholder?: string;
  /** Grows with content up to this many rows, then scrolls. */
  maxRows?: number;
  disabled?: boolean;
  /** Toolbar slots on the bottom row: model picker, attach, etc. */
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Files or context chips shown above the draft. */
  attachments?: ReactNode;
  /** Place the draft and controls on one row. */
  layout?: "stacked" | "compact";
  /** Hint under the box, e.g. "Enter to send · Shift+Enter for a new line". */
  hint?: ReactNode;
  autoFocus?: boolean;
  radius?: Radius;
  className?: string;
  "aria-label"?: string;
}

/**
 * The chat composer: an auto-growing textarea in a bordered box with a
 * toolbar row. Enter sends, Shift+Enter breaks a line; the send button turns
 * into a stop button while `streaming`. If focus is still in the composer
 * when the stream ends, it returns to the textarea.
 */
export const PromptInput = ({
  value,
  onChange,
  onSubmit,
  streaming = false,
  onStop,
  placeholder = "Ask anything…",
  maxRows = 8,
  disabled = false,
  leading,
  trailing,
  attachments,
  layout = "stacked",
  hint,
  autoFocus = false,
  radius,
  className = "",
  "aria-label": ariaLabel = "Message",
}: PromptInputProps) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  const wasStreaming = useRef(streaming);
  const canSend = value.trim().length > 0 && !disabled && !streaming;

  // Auto-size: reset to one row, then grow to content, capped at maxRows.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    const line = parseFloat(getComputedStyle(el).lineHeight) || 20;
    const max = line * maxRows;
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? "auto" : "hidden";
  }, [value, maxRows]);

  useEffect(() => {
    const input = ref.current;
    if (input && wasStreaming.current && !streaming && input.parentElement?.contains(input.ownerDocument.activeElement)) {
      input.focus({ preventScroll: true });
    }
    wasStreaming.current = streaming;
  }, [streaming]);

  const submit = () => {
    if (!canSend) return;
    onSubmit(value.trim());
  };

  return (
    <div className={`w-full ${className}`} style={{ fontFamily: "var(--ui-font)" }}>
      <div
        className="haki-composer-surface flex flex-col"
        data-layout={layout}
        data-streaming={streaming}
        style={{
          ...getRadiusStyle(radius, "panel"),
          background: "var(--haki-style-surface-bg, var(--surface))",
          border: "var(--haki-style-surface-border, 1px solid var(--border))",
        }}
      >
        {attachments && <div className="haki-composer-attachments">{attachments}</div>}
        <textarea
          ref={ref}
          rows={1}
          value={value}
          disabled={disabled}
          autoFocus={autoFocus}
          placeholder={placeholder}
          aria-label={ariaLabel}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          className="w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm leading-6 outline-none placeholder:text-(--text-muted) disabled:opacity-50"
          style={{ color: "var(--text)", caretColor: "var(--ui-primary)" }}
        />
        <div className="haki-composer-toolbar flex items-center gap-2 px-2 pb-2">
          <div className="haki-composer-leading flex min-w-0 flex-1 items-center gap-1.5">{leading}</div>
          {trailing && <div className="haki-composer-trailing">{trailing}</div>}
          <button
            type="button"
            onClick={streaming ? onStop : submit}
            disabled={!streaming && !canSend}
            aria-label={streaming ? "Stop generating" : "Send message"}
            className="haki-press flex size-8 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] duration-(--haki-duration-base) ease-(--haki-ease-standard) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ui-primary)/35 disabled:cursor-not-allowed"
            style={{
              background: streaming ? "var(--text)" : canSend ? "var(--ui-primary-bg)" : "var(--bg-soft)",
              color: streaming ? "var(--bg)" : canSend ? "var(--ui-on-primary, #ffffff)" : "var(--text-muted)",
            }}
          >
            <span className="haki-swap" aria-hidden>
              <Square size={12} fill="currentColor" data-active={streaming} />
              <ArrowUp size={15} data-active={!streaming} />
            </span>
          </button>
        </div>
      </div>
      {hint && <p className="mt-1.5 text-center text-[10px] text-(--text-muted)">{hint}</p>}
    </div>
  );
};
