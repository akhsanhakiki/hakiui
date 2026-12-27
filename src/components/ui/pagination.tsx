import { useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type PaginationSize = "sm" | "md" | "lg";

export interface PaginationProps {
  total: number;
  page: number;
  onChange: (page: number) => void;
  size?: PaginationSize;
}

const SIZE_STYLES: Record<
  PaginationSize,
  {
    root: string;
    rail: string;
    page: string;
    ellipsis: string;
    indicator: string;
    nav: string;
    icon: number;
  }
> = {
  sm: {
    root: "gap-1.5",
    rail: "gap-0.5",
    page: "h-7 w-7 text-xs",
    ellipsis: "w-7 text-xs",
    indicator: "h-7",
    nav: "px-2 py-1 text-xs",
    icon: 14,
  },
  md: {
    root: "gap-2",
    rail: "gap-1",
    page: "h-8 w-8 text-sm",
    ellipsis: "w-8 text-sm",
    indicator: "h-8",
    nav: "px-3 py-1.5 text-sm",
    icon: 16,
  },
  lg: {
    root: "gap-2.5",
    rail: "gap-1.5",
    page: "h-10 w-10 text-base",
    ellipsis: "w-10 text-base",
    indicator: "h-10",
    nav: "px-3.5 py-2 text-base",
    icon: 18,
  },
};

export const Pagination = ({
  total,
  page,
  onChange,
  size = "md",
}: PaginationProps) => {
  const s = SIZE_STYLES[size];
  const rail = useRef<HTMLDivElement>(null);
  const [ind, setInd] = useState<{ x: number; w: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  // Too narrow for one line: the numbers take their own, Previous and Next go below.
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = root.current, host = el?.parentElement;
    if (!el || !host || typeof ResizeObserver === "undefined") return;
    const span = (box: Element): number => {
      // Added up from the parts, so the answer does not change once they wrap.
      const parts = [...box.children].filter((c) => !c.hasAttribute("aria-hidden")) as HTMLElement[];
      const gap = parseFloat(getComputedStyle(box).columnGap) || 0;
      return parts.reduce((sum, c) => sum + (c === rail.current ? span(c) : c.offsetWidth), gap * (parts.length - 1));
    };
    const fit = () => {
      const pad = getComputedStyle(host);
      const room = host.clientWidth - (parseFloat(pad.paddingLeft) || 0) - (parseFloat(pad.paddingRight) || 0);
      if (room > 0) setNarrow(span(el) > room + 1);
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(host);
    return () => watch.disconnect();
  }, [page, total, size]);
  useLayoutEffect(() => {
    const el = rail.current?.querySelector<HTMLElement>('[aria-current="page"]');
    setInd(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
  }, [page, total, size, narrow]);

  const getPages = () => {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    if (page <= 3) return [1, 2, 3, 4, "...", total];
    if (page >= total - 2)
      return [1, "...", total - 3, total - 2, total - 1, total];
    return [1, "...", page - 1, page, page + 1, "...", total];
  };

  return (
    <div ref={root} className={`flex max-w-full flex-wrap items-center ${s.root} select-none ${narrow ? "w-full justify-center" : ""}`}>
      <button
        type="button"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className={`haki-focus flex items-center gap-1 border-0 bg-transparent ${s.nav} text-(--text-muted) haki-press transition-[color,transform] duration-(--haki-duration-fast) hover:text-(--text) disabled:opacity-50 cursor-pointer`}
      >
        <ChevronLeft size={s.icon} /> Previous
      </button>
      <div ref={rail} className={`relative flex items-center ${s.rail} ${narrow ? "order-first basis-full justify-center" : ""}`}>
        {ind && (
          <span
            aria-hidden
            className={`haki-indicator top-0 ${s.indicator} rounded-full haki-indicator--raised`}
            style={{ background: "var(--ui-primary-bg)", ["--haki-ind-x" as string]: `${ind.x}px`, ["--haki-ind-w" as string]: `${ind.w}px` }}
          />
        )}
        {getPages().map((p, i) => {
          if (p === "...")
            return (
              <span
                key={`ellipsis-${i}`}
                className={`flex ${s.ellipsis} items-center justify-center text-(--text-muted)`}
              >
                ...
              </span>
            );
          const isActive = p === page;
          return (
            <button
              type="button"
              key={`page-${p}`}
              onClick={() => onChange(p as number)}
              aria-current={isActive ? "page" : undefined}
              className={`haki-focus haki-press relative flex ${s.page} items-center justify-center rounded-full cursor-pointer transition-[color,background-color,transform] duration-(--haki-duration-fast) ease-(--haki-ease-standard) ${isActive ? "text-(--ui-on-primary,#fff)" : "bg-transparent text-(--text) hover:bg-(--hover)"}`}
            >
              {p}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => onChange(Math.min(total, page + 1))}
        disabled={page === total}
        className={`haki-focus flex items-center gap-1 border-0 bg-transparent ${s.nav} text-(--text-muted) haki-press transition-[color,transform] duration-(--haki-duration-fast) hover:text-(--text) disabled:opacity-50 cursor-pointer`}
      >
        Next <ChevronRight size={s.icon} />
      </button>
    </div>
  );
};
