/** Where the chosen theme is kept between visits. */
export const THEME_STORAGE_KEY = "rensaar-theme";

/** A theme the user can choose; "system" follows the device. */
export type ThemePreference = "light" | "dark" | "system";

/** The theme actually painted. */
export type ResolvedTheme = "light" | "dark";

/**
 * The inline script that sets `data-theme` on `<html>` before the first
 * paint, so a dark-mode visitor never sees a light flash. It reads the stored
 * choice, falls back to the device setting, and never throws.
 */
export function themeScript(storageKey: string = THEME_STORAGE_KEY): string {
  const key = JSON.stringify(storageKey);
  return `(function(){try{var p=localStorage.getItem(${key});var d=p==="dark"||(p!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();`;
}
