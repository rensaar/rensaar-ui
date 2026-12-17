"use client";

import { type RefObject, useLayoutEffect, useState } from "react";
import { breakpoint } from "@rensaar/tokens";

export type ReviewSize = "phone" | "tablet" | "desktop";

const TABLET = Number.parseFloat(breakpoint["bp-tablet"]);
const DESKTOP = Number.parseFloat(breakpoint["bp-desktop"]);

/** Which of the three arrangements the page's own width gives it. */
export function useReviewSize(
  element: RefObject<HTMLElement | null>,
): ReviewSize {
  const [size, setSize] = useState<ReviewSize>("desktop");
  useLayoutEffect(() => {
    const el = element.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const { width } = el.getBoundingClientRect();
      if (width > 0)
        setSize(
          width < TABLET ? "phone" : width < DESKTOP ? "tablet" : "desktop",
        );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [element]);
  return size;
}
