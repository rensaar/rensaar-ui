"use client";

import { type Ref, type RefCallback, useCallback } from "react";

function assign<T>(ref: Ref<T> | undefined, el: T | null) {
  if (typeof ref === "function") return ref(el);
  if (ref) ref.current = el;
}

/** One ref for an element that both the component and its caller need. */
export function useMergedRefs<T>(
  own: Ref<T>,
  callers: Ref<T> | undefined,
): RefCallback<T> {
  return useCallback(
    (el: T | null) => {
      assign(own, el);
      const cleanup = assign(callers, el);
      return () => {
        assign(own, null);
        if (typeof cleanup === "function") cleanup();
        else assign(callers, null);
      };
    },
    [own, callers],
  );
}
