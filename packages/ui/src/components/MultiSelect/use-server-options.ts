"use client";

import { useEffect, useRef, useState } from "react";
import type { MultiSelectOption } from "./MultiSelect.tsx";

/** Finds options on a server. Pass the `signal` on to `fetch`: it stops a search that is out of date. */
export type LoadOptions = (
  query: string,
  context: { signal: AbortSignal },
) => Promise<MultiSelectOption[]>;

/** Fewer letters than this would find nearly everything. */
const FROM = 2;

/** It asks once typing has stopped for this many milliseconds. */
const PAUSE = 250;

export interface ServerOptions {
  /** `idle` while there is too little to search for. */
  status: "idle" | "loading" | "done" | "failed";
  /** The last answer: while it loads, that of the search before. */
  found: MultiSelectOption[] | undefined;
  retry: () => void;
}

interface Answer {
  /** What it answers; nothing once it is asked again. */
  query?: string | undefined;
  found?: MultiSelectOption[] | undefined;
  failed: boolean;
}

/** Asks the server for what is typed, and forgets answers that come too late. */
export function useServerOptions(
  load: LoadOptions | undefined,
  query: string,
): ServerOptions {
  const [answer, setAnswer] = useState<Answer>({ failed: false });
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(load);
  useEffect(() => {
    latest.current = load;
  });
  const active = load !== undefined && query.length >= FROM;
  useEffect(() => {
    if (!active) return;
    const request = new AbortController();
    const { signal } = request;
    const ask = async () => {
      try {
        const found = await latest.current?.(query, { signal });
        if (!signal.aborted) setAnswer({ query, found, failed: false });
      } catch {
        if (!signal.aborted) setAnswer({ query, failed: true });
      }
    };
    const timer = setTimeout(() => void ask(), PAUSE);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [active, query, attempt]);

  const answered = answer.query === query;
  return {
    status: !active
      ? "idle"
      : !answered
        ? "loading"
        : answer.failed
          ? "failed"
          : "done",
    found: answer.found,
    retry: () => {
      setAnswer({ failed: false });
      setAttempt((n) => n + 1);
    },
  };
}
