import type { CSSProperties } from "react";

export type MenuPortalStyle = CSSProperties & {
  "--dropdown-hover-bg": string;
  "--dropdown-hover-fg": string;
  "--dropdown-hover-muted": string;
  "--dropdown-text": string;
  "--dropdown-text-muted": string;
};

/** Theme tokens for portal menus (Dropdown, Autocomplete), read from trigger/shell element. */
export const resolveMenuPortalTokens = (
  computedStyle: CSSStyleDeclaration,
): Omit<MenuPortalStyle, keyof CSSProperties> & {
  backgroundColor: string;
  borderColor: string;
  borderRadius: string;
} => {
  const get = (name: string, fallback: string) => computedStyle.getPropertyValue(name).trim() || fallback;
  return {
    backgroundColor: get("--surface", "#FFFFFF"),
    borderColor: get("--border", "#EBEBEB"),
    borderRadius: get("--haki-radius-card", "16px"),
    "--dropdown-hover-bg": get("--bg-soft", "#F7F7F7"),
    "--dropdown-hover-fg": get("--text", "#0A0A0A"),
    "--dropdown-hover-muted": get("--text-muted", "#656565"),
    "--dropdown-text": get("--text", "#0A0A0A"),
    "--dropdown-text-muted": get("--text-muted", "#656565"),
  };
};

const PORTAL_THEME_VARS = [
  "--ui-primary",
  "--ui-on-primary",
  "--ui-success",
  "--ui-warning",
  "--ui-danger",
  "--haki-motion-speed",
  "--ui-primary-rgb",
  "--ui-gradient",
  "--ui-primary-bg",
  "--ui-font",
  "--ui-radius",
  "--bg",
  "--bg-soft",
  "--surface",
  "--border",
  "--input",
  "--text",
  "--text-muted",
  "--hover",
] as const;

/**
 * Copy the theme CSS variables from an element inside the themed tree so a
 * portal rendered on document.body (outside the HakiProvider scope) can still
 * resolve var(--ui-primary), var(--surface), etc.
 */
export const resolveThemeVarStyle = (
  computedStyle: CSSStyleDeclaration,
): Record<string, string> => {
  const style: Record<string, string> = {};
  for (const name of PORTAL_THEME_VARS) {
    const value = computedStyle.getPropertyValue(name).trim();
    if (value) style[name] = value;
  }
  // Include semantic appearance and motion tokens, including future roles.
  for (let i = 0; i < computedStyle.length; i++) {
    const name = computedStyle.item(i);
    if (name.startsWith("--haki-") || name.startsWith("--chart-")) {
      const value = computedStyle.getPropertyValue(name).trim();
      if (value) style[name] = value;
    }
  }
  return style;
};

export const defaultMenuPortalStyle = (): MenuPortalStyle => ({
  backgroundColor: "var(--surface)", borderColor: "var(--border)",
  borderRadius: "var(--haki-radius-card, 16px)",
  "--dropdown-hover-bg": "var(--bg-soft)",
  "--dropdown-hover-fg": "var(--text)", "--dropdown-hover-muted": "var(--text-muted)",
  "--dropdown-text": "var(--text)", "--dropdown-text-muted": "var(--text-muted)",
});

const PORTAL_SCOPE_ATTRIBUTES = ["data-haki-style", "data-haki-palette", "data-haki-accent", "data-haki-refract", "data-haki-contrast"] as const;

/**
 * Theme attributes for a portal root. Variables travel inline through
 * resolveThemeVarStyle, but UI style rules (src/presets.css) are scoped by
 * `data-haki-style`, so a portal on document.body copies the nearest
 * themed ancestor's attributes too.
 */
export const resolvePortalAttributes = (el: Element | null | undefined): Record<string, string> => {
  const attrs: Record<string, string> = {};
  if (!el) return attrs;
  for (const name of PORTAL_SCOPE_ATTRIBUTES) {
    const owner = el.closest(`[${name}]`);
    if (owner) attrs[name] = owner.getAttribute(name) ?? "";
  }
  return attrs;
};
