import React, {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  darkNeutrals,
  defaultThemeTokens,
  type ContrastMode,
  lightNeutrals,
  type MotionMode,
  type NeutralTokens,
  type ShadowConfig,
  type ShadowDirection,
  type ShadowPlacement,
  type ShadowSize,
  type ThemeMode,
} from "../lib/tokens";
import {
  pauseTransitions,
  readThemePreference,
  resolvePresetTheme,
  THEME_STORAGE_KEY,
  writeThemePreference,
  type StyleOptions,
  type UiStyleId,
} from "../lib/themes";

export { lightNeutrals, darkNeutrals };
export type {
  ContrastMode,
  MotionMode,
  NeutralTokens,
  ShadowConfig,
  ShadowDirection,
  ShadowPlacement,
  ShadowSize,
  ThemeMode,
};

export type Theme = {
  primaryColor: string;
  gradientColor: string;
  useGradient: boolean;
  fontFamily: string;
  borderRadius: number;
  /** Neutral palette mode. Defaults to "light" (neutral light background). */
  mode?: ThemeMode;
  /** Motion mode. Defaults to "full". See `MotionMode`. */
  motion?: MotionMode;
  /** Animation speed multiplier (1 = normal, 2 = twice as slow). Default 1. */
  motionSpeed?: number;
  /** Status colours; default to the built-ins when omitted. */
  successColor?: string;
  warningColor?: string;
  dangerColor?: string;
  /** Shadow rule configuration (direction, color, strength, distance/blur scale, spread). */
  shadow?: ShadowConfig;
  /**
   * Colour palette id, for example "catppuccin-mocha". It sets the colours
   * and the mode, and replaces primaryColor and the status colours.
   * See `palettes` in `@hakistudio/hakiui/themes`.
   */
  palette?: string;
  /**
   * Accent id, for example "blue". Sets the primary and gradient on the
   * HakiUI neutrals, tuned per mode. Ignored when `palette` is set.
   * See `accents` in `@hakistudio/hakiui/themes`.
   */
  accent?: string;
  /**
   * UI style id. Stable: "default", "glass", "liquid", "clay", "brutal",
   * "noir". Experimental: "soft", "terminal", "aurora", "skeuo".
   * See `uiStyles` and `stableStyles`.
   */
  style?: UiStyleId;
  /**
   * "high" raises text on the primary fill to 4.5:1 and outlines the controls.
   * The system's "more contrast" setting does the same through CSS.
   */
  contrast?: ContrastMode;
  /** Knobs for the active style, for example `{ glass: { blur: 12, opacity: .6 } }`. */
  styleOptions?: StyleOptions;
};

export const defaultTheme: Theme = defaultThemeTokens;

type ThemeContextType = {
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a HakiProvider");
  return context;
};

export type HakiProviderProps = {
  children: ReactNode;
  initialTheme?: Theme;
  className?: string;
  /**
   * Save palette, accent, style, mode and contrast to localStorage and restore them on
   * mount. `true` uses the "hakiui-theme" key; a string uses that key. Pair
   * with `themeInitScript()` in <head> to avoid a flash on first paint.
   */
  persist?: boolean | string;
};

// useLayoutEffect warns during server rendering; the effect only matters in the browser.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export const HakiProvider = ({
  children,
  initialTheme = defaultTheme,
  className = "",
  persist = false,
}: HakiProviderProps) => {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const storageKey = persist === true ? THEME_STORAGE_KEY : persist || "";
  const restored = useRef(false);
  useEffect(() => {
    if (!storageKey) return;
    const saved = readThemePreference(storageKey);
    restored.current = true;
    if (saved.palette || saved.accent || saved.style || saved.mode || saved.contrast) {
      setTheme((current) => ({
        ...current,
        ...(saved.palette !== undefined && { palette: saved.palette }),
        ...(saved.accent !== undefined && { accent: saved.accent }),
        ...(saved.style !== undefined && { style: saved.style as UiStyleId }),
        ...(saved.mode !== undefined && { mode: saved.mode }),
        ...(saved.contrast !== undefined && { contrast: saved.contrast }),
      }));
    }
  }, [storageKey]);
  useEffect(() => {
    if (!storageKey || !restored.current) return;
    writeThemePreference(
      { palette: theme.palette, accent: theme.accent, style: theme.style, mode: theme.mode, contrast: theme.contrast },
      storageKey,
    );
  }, [storageKey, theme.palette, theme.accent, theme.style, theme.mode, theme.contrast]);
  // A palette sets the mode, colours and status roles. A style adds its
  // material variables. Without either, this equals resolveThemeVariables.
  const preset = useMemo(() => resolvePresetTheme(theme), [theme]);
  const mode: ThemeMode = preset.mode;
  const context = useMemo(() => ({ theme, setTheme }), [theme]);

  // Repaint a theme change once instead of animating every control.
  const rootRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  useIsomorphicLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    pauseTransitions(rootRef.current);
  }, [theme.palette, theme.accent, theme.style, theme.contrast, mode]);

  return (
    <ThemeContext.Provider value={context}>
      <div
        ref={rootRef}
        className={`${mode} ${className}`}
        data-haki-motion={theme.motion ?? "full"}
        {...preset.attributes}
        style={
          {
            ...preset.variables,
            color: "var(--text)",
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
