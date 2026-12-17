"use client";

import { type RefObject, useLayoutEffect, useState } from "react";
import { breakpoint, component } from "@rensaar/tokens";

const TABLET = Number.parseFloat(breakpoint["bp-tablet"]);
/** Below this, a column of tools doesn't fit: a phone on its side. */
const SHORT = 2 * Number.parseFloat(component["chart-min-height"]);

/**
 * Whether a canvas or a map is narrower than a tablet, or too short for a
 * column of tools, whatever the window's size.
 */
export function useCanvasSize(element: RefObject<HTMLElement | null>) {
  const [compact, setCompact] = useState(false);
  const [short, setShort] = useState(false);
  useLayoutEffect(() => {
    const el = element.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = el;
      setCompact(width > 0 && width < TABLET);
      setShort(height > 0 && height < SHORT);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [element]);
  return { compact, short };
}
