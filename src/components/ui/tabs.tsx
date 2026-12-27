import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export type TabsVariant = "underline" | "segmented";
export type TabsSize = "sm" | "md" | "lg";

export interface TabsProps {
  items: { id: string; label: ReactNode; content: ReactNode }[];
  variant?: TabsVariant;
  size?: TabsSize;
  radius?: Radius;
  /** Selected tab id. Set it to control the tabs from outside. */
  value?: string;
  /** Called with the tab id when the user picks another tab. */
  onChange?: (id: string) => void;
}

export const Tabs = ({
  items,
  variant = "underline",
  size = "md",
  radius = "md",
  value,
  onChange,
}: TabsProps) => {
  const [internal, setInternal] = useState(items[0]?.id ?? "");
  const active = value ?? internal;
  const setActive = (id: string) => {
    if (value === undefined) setInternal(id);
    if (id !== active) onChange?.(id);
  };
  const instanceId = useId();
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const activeItem = items.find((item) => item.id === active);
  const [ind, setInd] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const i = items.findIndex((item) => item.id === active);
    const el = tabsRef.current[i];
    setInd(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
  }, [active, items, size, variant]);

  const selectByIndex = (index: number) => {
    const nextIndex = (index + items.length) % items.length;
    const next = items[nextIndex];
    if (!next) return;
    setActive(next.id);
    tabsRef.current[nextIndex]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectByIndex(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectByIndex(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectByIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      selectByIndex(items.length - 1);
    }
  };

  const listClass =
    variant === "underline"
      ? "relative flex w-full border-b"
      : "relative flex w-fit max-w-full overflow-x-auto border border-(--border) bg-(--bg-soft) p-0.5";

  const sizeClass =
    size === "sm"
      ? "px-2 py-1.5 text-sm"
      : size === "lg"
        ? "px-3 py-2.5 text-sm"
        : "px-2.5 py-2 text-sm";

  const tabClass = (selected: boolean) => {
    if (variant === "underline") {
      return `haki-focus relative -mb-px border-b-2 border-transparent font-medium transition-colors duration-(--haki-duration-fast) ease-(--haki-ease-standard) ${sizeClass} ${selected ? "text-(--haki-accent-ink)" : "text-(--text-muted) hover:text-(--text)"}`;
    }
    return `haki-focus haki-press relative shrink-0 border-0 font-medium transition-[color,transform] duration-(--haki-duration-fast) ease-(--haki-ease-standard) ${sizeClass} ${selected ? "text-(--haki-accent-ink)" : "text-(--text-muted) hover:text-(--text)"}`;
  };

  return (
    <div className="haki-tabset flex flex-col gap-4">
      <div
        className={listClass}
        style={variant === "underline" ? { borderColor: "color-mix(in srgb, var(--border) 50%, transparent)" } : getRadiusStyle(radius)}
        role="tablist"
      >
        {ind && (
          <span
            aria-hidden
            className={variant === "underline" ? "haki-indicator -bottom-px h-0.5 bg-(--ui-primary)" : "haki-indicator haki-indicator--raised haki-indicator--surface top-0.5 bottom-0.5"}
            style={{
              ...(variant === "segmented" ? getRadiusStyle(radius) : {}),
              ["--haki-ind-x" as string]: `${ind.x}px`,
              ["--haki-ind-w" as string]: `${ind.w}px`,
            }}
          />
        )}
        {items.map((item, index) => {
          const selected = active === item.id;
          const tabId = `${instanceId}-${item.id}-tab`;
          const panelId = `${instanceId}-${item.id}-panel`;
          return (
          <button
            type="button"
            key={item.id}
            onClick={() => setActive(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            ref={(node) => { tabsRef.current[index] = node; }}
            id={tabId}
            role="tab"
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected || (!activeItem && index === 0) ? 0 : -1}
            className={tabClass(selected)}
            style={variant === "segmented" ? getRadiusStyle(radius) : undefined}
          >
            {item.label}
          </button>
          );
        })}
      </div>
      <div
        id={`${instanceId}-${activeItem?.id}-panel`}
        role="tabpanel"
        aria-labelledby={`${instanceId}-${activeItem?.id}-tab`}
        key={activeItem?.id}
        className="haki-fade px-2 py-2 text-(--text)"
      >
        {activeItem?.content}
      </div>
    </div>
  );
};
