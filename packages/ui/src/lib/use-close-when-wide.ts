"use client";

import { useEffect, useRef } from "react";
import { desktopQuery } from "./media.ts";

/**
 * Closes a navigation sheet when the window reaches the width that shows its
 * links in place. Left open there, it would be hidden but still block the page.
 */
export function useCloseWhenWide(
  open: boolean,
  setOpen: (open: boolean) => void,
) {
  const close = useRef(setOpen);
  useEffect(() => {
    close.current = setOpen;
  });
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia(desktopQuery);
    const closeIfWide = () => {
      if (wide.matches) close.current(false);
    };
    closeIfWide();
    wide.addEventListener("change", closeIfWide);
    return () => {
      wide.removeEventListener("change", closeIfWide);
    };
  }, [open]);
}
