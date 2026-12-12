import { THEME_STORAGE_KEY, themeScript } from "./theme-script.ts";

export interface ThemeScriptProps {
  /** Must match the ThemeProvider's `storageKey`. */
  storageKey?: string;
  /** A CSP nonce, if your policy requires one for inline scripts. */
  nonce?: string;
}

/**
 * Put this in `<head>` (in Next.js, in the root layout, and add
 * `suppressHydrationWarning` to `<html>`). It sets the theme before the page
 * paints. Works in server components: it has no state.
 */
export function ThemeScript({
  storageKey = THEME_STORAGE_KEY,
  nonce,
}: ThemeScriptProps) {
  return (
    <script
      nonce={nonce}
      // The script is a fixed string built from the storage key, not user input.
      dangerouslySetInnerHTML={{ __html: themeScript(storageKey) }}
    />
  );
}
