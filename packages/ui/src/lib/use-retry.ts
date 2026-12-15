"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Seconds before each try. The last one repeats. */
const WAITS = [2, 4, 8, 30] as const;
const waitBefore = (attempt: number): number =>
  WAITS[Math.min(attempt, WAITS.length - 1)] ?? 30;

/** How long one try may take. A request can hang for ever on a bad network. */
const LIMIT = 30_000;

/**
 * Tries again after 2, 4 and 8 seconds, then every 30, and at once when the
 * browser says the network is back or when `retry` is called. It runs for as
 * long as the component that uses it is on the page.
 */
export function useRetry(onRetry: () => unknown) {
  const [{ attempt, seconds, trying }, set] = useState({
    attempt: 0,
    seconds: waitBefore(0),
    trying: false,
  });
  const latest = useRef(onRetry);
  const busy = useRef(false);
  useEffect(() => {
    latest.current = onRetry;
  });

  const retry = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    set((now) => ({ ...now, trying: true }));
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        latest.current(),
        new Promise((resolve) => {
          timer = setTimeout(resolve, LIMIT);
        }),
      ]);
    } catch {
      // Still no connection: the next try is already on its way.
    } finally {
      clearTimeout(timer);
      busy.current = false;
      set((now) => ({
        attempt: now.attempt + 1,
        seconds: waitBefore(now.attempt + 1),
        trying: false,
      }));
    }
  }, []);

  useEffect(() => {
    if (trying) return;
    const due = Date.now() + waitBefore(attempt) * 1000;
    const timer = setInterval(() => {
      // A tab in the background ticks late, so count from the clock.
      const left = Math.ceil((due - Date.now()) / 1000);
      if (left > 0) set((now) => ({ ...now, seconds: left }));
      else {
        clearInterval(timer);
        void retry();
      }
    }, 1000);
    const back = () => void retry();
    window.addEventListener("online", back);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", back);
    };
  }, [attempt, trying, retry]);

  return { seconds, wait: waitBefore(attempt), trying, retry };
}
