"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  type ResolvedTheme,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from "./theme-script.ts";

interface ThemeContextValue {
  /** What the user chose: light, dark or system. */
  theme: ThemePreference;
  /** What is painted now. */
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const DARK_QUERY = "(prefers-color-scheme: dark)";

function subscribeToSystem(onChange: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", onChange);
  return () => {
    media.removeEventListener("change", onChange);
  };
}

const systemIsDark = (): boolean => window.matchMedia(DARK_QUERY).matches;

function readStored(storageKey: string): ThemePreference | null {
  try {
    const v = window.localStorage.getItem(storageKey);
    return v === "light" || v === "dark" || v === "system" ? v : null;
  } catch {
    return null;
  }
}

export interface ThemeProviderProps {
  children: ReactNode;
  /** Used until the user chooses. Default "system". */
  defaultTheme?: ThemePreference;
  /** Where the choice is kept. Must match ThemeScript's. */
  storageKey?: string;
}

/**
 * Holds the light or dark theme and writes it to `data-theme` on `<html>`,
 * the only switch the design system's tokens read. Pair it with
 * `<ThemeScript />` in `<head>` so the first paint is already right.
 */
export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = THEME_STORAGE_KEY,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemePreference>(defaultTheme);
  const dark = useSyncExternalStore(
    subscribeToSystem,
    systemIsDark,
    () => false,
  );
  const resolvedTheme: ResolvedTheme =
    theme === "system" ? (dark ? "dark" : "light") : theme;

  // Pick up a stored choice after hydration, so server and client agree first.
  useEffect(() => {
    const stored = readStored(storageKey);
    if (stored) setThemeState(stored);
  }, [storageKey]);

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
  }, [resolvedTheme]);

  const setTheme = useCallback(
    (next: ThemePreference) => {
      setThemeState(next);
      try {
        window.localStorage.setItem(storageKey, next);
      } catch {
        // Private mode or storage disabled: the choice lasts for this visit.
      }
    },
    [storageKey],
  );

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/** The current theme and a setter. Use inside a ThemeProvider. */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside a <ThemeProvider>.");
  return ctx;
}
