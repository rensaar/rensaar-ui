"use client";

import {
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

/**
 * Which point of a chart is being read. The plot is one tab stop: the arrow
 * keys, Home and End move between points, and Escape puts the hint away.
 * A finger's tap shows a point, and a tap elsewhere puts it away.
 */
export function useActivePoint<T extends HTMLElement>(count: number) {
  const ref = useRef<T>(null);
  const [chosen, setActive] = useState<number | null>(null);
  // The data can get shorter while a point is shown.
  const active = chosen !== null && chosen < count ? chosen : null;
  const open = active !== null;
  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => {
      if (!ref.current?.contains(event.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("pointerdown", away);
    };
  }, [open]);

  return {
    ref,
    active,
    setActive,
    plotProps: {
      tabIndex: 0,
      role: "application",
      onFocus: (event: FocusEvent) => {
        if (event.target.matches(":focus-visible"))
          setActive((now) => now ?? 0);
      },
      onBlur: () => {
        setActive(null);
      },
      onPointerLeave: (event: PointerEvent) => {
        if (event.pointerType !== "touch") setActive(null);
      },
      onKeyDown: (event: KeyboardEvent) => {
        if (event.ctrlKey || event.metaKey || event.altKey || count === 0)
          return;
        const last = count - 1;
        const next = {
          ArrowRight: active === null ? 0 : Math.min(active + 1, last),
          ArrowDown: active === null ? 0 : Math.min(active + 1, last),
          ArrowLeft: active === null ? last : Math.max(active - 1, 0),
          ArrowUp: active === null ? last : Math.max(active - 1, 0),
          Home: 0,
          End: last,
        }[event.key];
        if (next !== undefined) {
          event.preventDefault();
          setActive(next);
        } else if (event.key === "Escape" && open) {
          event.stopPropagation();
          setActive(null);
        }
      },
    },
  };
}
