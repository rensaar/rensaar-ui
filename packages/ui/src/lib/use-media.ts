"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Whether a media query matches, for what CSS can't switch: which of two
 * parts to render. False on the server and until the page is interactive.
 */
export function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => {
        media.removeEventListener("change", onChange);
      };
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
