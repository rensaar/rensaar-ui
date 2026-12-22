"use client";

import { type FocusEvent, useEffect, useRef } from "react";

/**
 * For a bar that goes once it has done its job: when it goes with the focus in
 * it, the focus returns to where it came from. Put the handlers on the bar.
 */
export function useFocusBack(shown: boolean) {
  const back = useRef<HTMLElement>(undefined);
  useEffect(() => {
    if (shown) return;
    if (document.activeElement === document.body) back.current?.focus();
    back.current = undefined;
  }, [shown]);
  return {
    onFocus: (event: FocusEvent<HTMLElement>) => {
      const from = event.relatedTarget;
      if (from instanceof HTMLElement && !event.currentTarget.contains(from))
        back.current = from;
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      const to = event.relatedTarget;
      if (to && !event.currentTarget.contains(to)) back.current = undefined;
    },
  };
}
