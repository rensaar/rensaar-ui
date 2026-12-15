"use client";

import { useEffect, useRef } from "react";

/**
 * One Escape closes this and nothing else. A dialog around it listens on the
 * document, so this has to hear the key first, on the window.
 */
export function useEscapeToClose(isOpen: boolean, onEscape: () => void) {
  const close = useRef(onEscape);
  useEffect(() => {
    close.current = onEscape;
  });
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      event.stopPropagation();
      close.current();
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown, { capture: true });
    };
  }, [isOpen]);
}
