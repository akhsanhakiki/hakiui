import { type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export interface PromptSuggestion {
  title: string;
  prompt: string;
  category?: string;
  icon?: ReactNode;
}

export interface PromptSuggestionsProps {
  items: PromptSuggestion[];
  onPick: (prompt: string) => void;
  /** Grid columns from the sm breakpoint. */
  columns?: 1 | 2 | 3;
  radius?: Radius;
  className?: string;
}

/**
 * The empty-state starters of an AI chat: a grid of prompt cards, each
 * with a title, the full prompt and an optional category. Picking one hands
 * the prompt to the composer.
 */
export const PromptSuggestions = ({ items, onPick, columns = 2, radius, className = "" }: PromptSuggestionsProps) => (
  <div
    className={`haki-suggestions-surface haki-stagger grid gap-2 ${columns === 3 ? "sm:grid-cols-3" : columns === 2 ? "sm:grid-cols-2" : ""} ${className}`}
    style={{ fontFamily: "var(--ui-font)" }}
  >
    {items.map((s) => (
      <button
        key={s.title}
        type="button"
        onClick={() => onPick(s.prompt)}
        className="haki-press group flex flex-col p-3 text-left transition-[border-color,transform] duration-(--haki-duration-fast) ease-(--haki-ease-standard) hover:border-(--ui-primary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ui-primary)/35"
        style={{ ...getRadiusStyle(radius, "card"), background: "var(--haki-style-surface-bg, var(--surface))", border: "var(--haki-style-surface-border, 1px solid var(--border))", color: "var(--text)" }}
      >
        <span className="flex items-start justify-between gap-2">
          <span className="flex items-center gap-1.5 text-sm font-medium">
            {s.icon && <span className="text-(--haki-accent-ink)">{s.icon}</span>}
            {s.title}
          </span>
          <ArrowUpRight size={13} className="mt-0.5 shrink-0 text-(--text-muted) transition-[color,transform] duration-(--haki-duration-base) ease-(--haki-ease-out) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--haki-accent-ink)" />
        </span>
        <span className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-(--text-muted)">{s.prompt}</span>
        {s.category && (
          <span className="mt-2 inline-flex w-fit rounded-full px-1.5 py-0.5 text-[10px] font-medium" style={{ backgroundColor: "var(--bg-soft)", color: "var(--text-muted)" }}>
            {s.category}
          </span>
        )}
      </button>
    ))}
  </div>
);
