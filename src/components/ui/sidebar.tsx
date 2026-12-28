import React, { type ReactNode } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export interface SidebarProps {
  children: ReactNode;
  /** Brand / new-chat area at the top. */
  header?: ReactNode;
  /** Symbol that stays when the sidebar folds. The fold button then sits at the foot. */
  logo?: ReactNode;
  /** `plain` has no frame, corners, shadow or fill, for a menu that shares the page's ground. */
  variant?: "panel" | "plain";
  /** Account / settings area pinned to the bottom. */
  footer?: ReactNode;
  /** Rail mode: 60px wide, items show icons only. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  width?: number;
  className?: string;
  "aria-label"?: string;
}

interface SidebarContextValue {
  collapsed: boolean;
}
const SidebarContext = React.createContext<SidebarContextValue>({ collapsed: false });

/**
 * The app-shell navigation column of an AI product: brand + new chat on top,
 * grouped history in the middle, account at the bottom. Collapses to an
 * icon rail. Children are `SidebarSection`s of `SidebarItem`s.
 */
export const Sidebar = ({
  children,
  header,
  logo,
  variant = "panel",
  footer,
  collapsed = false,
  onCollapsedChange,
  width = 260,
  className = "",
  "aria-label": ariaLabel = "Sidebar",
}: SidebarProps) => {
  const toggle = onCollapsedChange && (
    <button
      type="button"
      onClick={() => onCollapsedChange(!collapsed)}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      aria-expanded={!collapsed}
      className={`haki-focus haki-press grid h-8 shrink-0 place-items-center rounded-md text-(--text-muted) transition-[background-color,color,transform] duration-(--haki-duration-fast) hover:bg-(--hover) hover:text-(--text) ${logo ? "w-[42px]" : "w-8"}`}
    >
      <span className="haki-swap">
        <PanelLeftOpen size={16} data-active={collapsed} />
        <PanelLeftClose size={16} data-active={!collapsed} />
      </span>
    </button>
  );
  return (
  <SidebarContext.Provider value={{ collapsed }}>
    <aside
      aria-label={ariaLabel}
      className={`${variant === "plain" ? "overflow-hidden" : "haki-sidebar-surface"} flex h-full min-h-0 shrink-0 flex-col transition-[width] duration-(--haki-duration-base) ease-(--haki-ease-out) ${className}`}
      style={{
        width: collapsed ? 60 : width,
        fontFamily: "var(--ui-font)",
        backgroundColor: variant === "plain" ? "transparent" : "var(--bg-soft)",
        color: "var(--text)",
        border: `1px solid ${variant === "plain" ? "transparent" : "var(--surface)"}`,
      }}
    >
      <div className={`flex h-14 shrink-0 items-center gap-1 ${logo ? "px-2" : collapsed ? "justify-center px-2" : "px-3"}`}>
        {logo && <span className="grid w-[42px] shrink-0 place-items-center">{logo}</span>}
        {!collapsed && <div className="haki-fade min-w-0 flex-1">{header}</div>}
        {!logo && toggle}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2">{children}</div>
      {footer && (
        <div className="shrink-0 p-2" style={{ borderTop: "1px solid var(--border)" }}>
          {footer}
        </div>
      )}
      {logo && toggle && <div className="shrink-0 p-2">{toggle}</div>}
    </aside>
  </SidebarContext.Provider>
  );
};

export interface SidebarSectionProps {
  /** Group title, e.g. "Pinned", "Today". Hidden in rail mode. */
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}

export const SidebarSection = ({ title, action, children }: SidebarSectionProps) => {
  const { collapsed } = React.useContext(SidebarContext);
  return (
    <section className="py-2">
      {title && (
        // Folded, the title keeps its height so the icons below stay where they are.
        <div className={`flex items-center justify-between overflow-hidden whitespace-nowrap px-[11px] pb-1 transition-opacity duration-(--haki-duration-fast) ${collapsed ? "invisible opacity-0" : ""}`}>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-(--text-muted)">{title}</span>
          {action}
        </div>
      )}
      <div className="flex flex-col gap-0.5">{children}</div>
    </section>
  );
};

export interface SidebarItemProps {
  children: ReactNode;
  icon?: ReactNode;
  active?: boolean;
  /** Secondary line, e.g. a relative date. Hidden in rail mode. */
  meta?: ReactNode;
  /** Hover-revealed controls, e.g. a Menu. */
  actions?: ReactNode;
  onClick?: () => void;
  href?: string;
  radius?: Radius;
}

export const SidebarItem = ({ children, icon, active = false, meta, actions, onClick, href, radius }: SidebarItemProps) => {
  const { collapsed } = React.useContext(SidebarContext);
  const Tag = href ? "a" : "button";
  const radiusStyle = radius ? getRadiusStyle(radius) : { borderRadius: "var(--haki-radius-sm)" };
  return (
    <div
      className="haki-sidebar-row group relative flex items-center"
      data-active={active || undefined}
      style={{ ...radiusStyle, background: active ? "var(--ui-primary-bg)" : undefined }}
    >
      <Tag
        href={href}
        type={href ? undefined : "button"}
        onClick={onClick}
        aria-current={active ? "page" : undefined}
        title={collapsed && typeof children === "string" ? children : undefined}
        className={`flex min-w-0 flex-1 items-center gap-2 text-left text-sm transition-colors duration-(--haki-duration-fast) hover:bg-(--hover) haki-focus haki-focus--inset min-h-9 px-[11px] py-2`}
        style={{ ...radiusStyle, color: active ? "var(--ui-on-primary)" : "var(--text)" }}
      >
        {icon && <span className={`flex w-5 shrink-0 justify-center ${active ? "text-(--ui-on-primary)" : "text-(--text-muted)"}`}>{icon}</span>}
        {collapsed ? (
          <span className="sr-only">{children}</span>
        ) : (
          <span className="haki-fade min-w-0 flex-1">
            <span className={`block truncate leading-tight ${active ? "font-medium" : ""}`}>{children}</span>
            {meta && <span className={`mt-0.5 block truncate text-[10px] ${active ? "text-(--ui-on-primary)" : "text-(--text-muted)"}`}>{meta}</span>}
          </span>
        )}
      </Tag>
      {actions && !collapsed && (
        <span className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-(--haki-duration-fast) group-hover:opacity-100 focus-within:opacity-100 [&:has([aria-expanded=true])]:opacity-100">
          {actions}
        </span>
      )}
    </div>
  );
};
