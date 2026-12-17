"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import type { Map as MapLibre, StyleSpecification } from "maplibre-gl";
import { boundsOf } from "./geometry.ts";
import { addImages, applyStyle } from "./map-engine.ts";
import { loadMapFonts } from "./map-fonts.ts";
import { mapStyle, type MapStyleOptions } from "./map-style.ts";
import { type MapTokens, readMapTokens } from "./map-tokens.ts";
import type { ShapeGeometry } from "./types.ts";
import { workerUrl } from "./worker-url.ts";

export interface Camera {
  zoom: number;
  latitude: number;
  /** Degrees the map is turned, clockwise. */
  bearing: number;
}

const MAX_ZOOM = 22;

/** The closest the map goes when it first shows the site. */
export const startZoom = (t: MapTokens): number =>
  t.number("map-detail-zoom") + 2;

/**
 * MapLibre in an element, for as long as the element is there. It loads on its
 * own, after the page: the map is the heaviest part of one.
 */
export function useMap(
  host: RefObject<HTMLElement | null>,
  icons: RefObject<HTMLElement | null>,
  options: MapStyleOptions,
  first: readonly ShapeGeometry[],
  names: readonly string[],
) {
  const [map, setMap] = useState<MapLibre | null>(null);
  const [failed, setFailed] = useState(false);
  const [camera, setCamera] = useState<Camera | null>(null);
  /** Counts the moves that ended, for what is only worked out then. */
  const [settled, setSettled] = useState(0);
  const style = useRef<StyleSpecification | null>(null);
  const start = useRef({ options, first, labels: names });

  useEffect(() => {
    start.current = { options, first, labels: names };
  });

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    const leaving = new AbortController();
    let made: MapLibre | undefined;
    void import("maplibre-gl")
      .then(async ({ Map: Engine, setWorkerUrl }) => {
        const t = readMapTokens(container);
        await loadMapFonts(t, start.current.labels);
        // The page may have moved on while it waited.
        if (leaving.signal.aborted) return;
        setWorkerUrl(workerUrl());
        const { options: now, first: geometries } = start.current;
        const bounds = boundsOf(geometries);
        const initial = mapStyle(t, now);
        const engine = new Engine({
          container,
          style: initial,
          attributionControl: false,
          boxZoom: false,
          keyboard: false,
          pitchWithRotate: false,
          touchPitch: false,
          maxPitch: 0,
          maxZoom: MAX_ZOOM,
          renderWorldCopies: false,
          fadeDuration: t.number("duration-base"),
          ...(bounds
            ? {
                bounds: [...bounds] as [number, number, number, number],
                fitBoundsOptions: {
                  padding: t.number("space-4"),
                  maxZoom: startZoom(t),
                },
              }
            : {}),
        });
        made = engine;
        // The element around the map is the one people reach and hear about.
        const canvas = engine.getCanvas();
        for (const name of ["tabindex", "role", "aria-label"])
          canvas.removeAttribute(name);
        const look = () => {
          setCamera({
            zoom: engine.getZoom(),
            latitude: engine.getCenter().lat,
            bearing: engine.getBearing(),
          });
        };
        const settle = () => {
          setSettled((n) => n + 1);
        };
        engine.on("move", look);
        engine.on("moveend", settle);
        engine.on("resize", settle);
        // Not "load": that waits for the imagery, and the shapes never do.
        engine.once("style.load", () => {
          if (icons.current) addImages(engine, t, icons.current);
          style.current = initial;
          look();
          setMap(engine);
        });
      })
      .catch(() => {
        if (!leaving.signal.aborted) setFailed(true);
      });
    return () => {
      leaving.abort();
      style.current = null;
      made?.remove();
      setMap(null);
    };
  }, [host, icons]);

  // The theme is an attribute on the page, or on a part of it.
  const [theme, setTheme] = useState(0);
  useEffect(() => {
    if (!host.current) return;
    const observer = new MutationObserver(() => {
      setTheme((n) => n + 1);
    });
    let el: Element | null = host.current;
    while (el) {
      if (el.hasAttribute("data-theme") || el === document.documentElement)
        observer.observe(el, { attributeFilter: ["data-theme"] });
      el = el.parentElement;
    }
    return () => {
      observer.disconnect();
    };
  }, [host]);

  const { imagery, labels, leftOut, preview } = options;
  const tiles = imagery?.tiles;
  const tileSize = imagery?.tileSize;
  const maxZoom = imagery?.maxZoom;
  useEffect(() => {
    const container = host.current;
    const from = style.current;
    if (!map || !container || !from) return;
    const t = readMapTokens(container);
    const to = mapStyle(t, {
      imagery:
        tiles && tileSize && maxZoom ? { tiles, tileSize, maxZoom } : undefined,
      labels,
      leftOut,
      preview,
    });
    applyStyle(map, from, to);
    style.current = to;
  }, [host, map, theme, tiles, tileSize, maxZoom, labels, leftOut, preview]);

  useEffect(() => {
    if (!map || !host.current || !icons.current || theme === 0) return;
    addImages(map, readMapTokens(host.current), icons.current);
  }, [host, icons, map, theme]);

  return { map, failed, camera, settled };
}
