"use client";

import { useEffect, useState } from "react";

/**
 * Whether `on` has lasted for `wait` milliseconds. It turns off at once. Use it
 * to say that something is loading only when it takes long enough to notice.
 */
export function useLasting(on: boolean, wait: number): boolean {
  const [lasted, setLasted] = useState(false);
  useEffect(() => {
    if (!on) return;
    const timer = setTimeout(() => {
      setLasted(true);
    }, wait);
    return () => {
      clearTimeout(timer);
      setLasted(false);
    };
  }, [on, wait]);
  return on && lasted;
}
