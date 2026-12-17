"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Map as MapLibre } from "maplibre-gl";
import type { ImageryState } from "./types.ts";
import { IMAGERY } from "./map-style.ts";

/** Imagery may take this long before the map mentions it. */
const SLOW = 1_000;
/** After this long without all of it, it has failed. */
const LATE = 10_000;

/**
 * Watches the imagery's tiles. `broken` is true once it failed without showing
 * one: the map is then the plain ground.
 */
export function useImagery(map: MapLibre | null, wanted: boolean) {
  const [state, setState] = useState<ImageryState>("quiet");
  const [broken, setBroken] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const tiles = useRef({ loaded: 0, failed: 0 });

  useEffect(() => {
    if (!map || !wanted) return;
    const count = { loaded: 0, failed: 0 };
    tiles.current = count;
    let done = false;
    const fail = () => {
      done = true;
      setState("failed");
      setBroken(count.loaded === 0);
    };
    const slow = window.setTimeout(() => {
      if (!done) setState("loading");
    }, SLOW);
    const late = window.setTimeout(() => {
      if (!done) fail();
    }, LATE);
    const settle = () => {
      if (count.failed > count.loaded) {
        fail();
        return;
      }
      if (!map.getSource(IMAGERY) || !map.isSourceLoaded(IMAGERY)) return;
      if (count.loaded === 0) {
        fail();
        return;
      }
      done = true;
      setState("quiet");
    };
    const onIdle = () => {
      if (!done) settle();
    };
    const onData = (event: {
      sourceId?: string;
      tile?: { state?: string };
    }) => {
      // A tile the server doesn't have is "data" to MapLibre, not an error.
      if (event.sourceId !== IMAGERY || event.tile?.state !== "loaded") return;
      count.loaded += 1;
      if (!done) settle();
    };
    const onError = (event: object) => {
      // MapLibre adds the source, and leaves it out of its types.
      if (!("sourceId" in event) || event.sourceId !== IMAGERY) return;
      count.failed += 1;
      if (!done) settle();
    };
    map.on("sourcedata", onData);
    map.on("error", onError);
    map.on("idle", onIdle);
    return () => {
      window.clearTimeout(slow);
      window.clearTimeout(late);
      map.off("sourcedata", onData);
      map.off("error", onError);
      map.off("idle", onIdle);
      setState("quiet");
    };
  }, [map, wanted, attempt]);

  const retry = useCallback(() => {
    setBroken(false);
    setState("quiet");
    setAttempt((n) => n + 1);
  }, []);
  /** Put the notice away. The next failure, after another try, brings it back. */
  const dismiss = useCallback(() => {
    setState("quiet");
  }, []);
  return { state, broken, attempt, retry, dismiss };
}
