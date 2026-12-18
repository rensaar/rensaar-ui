import type {
  GeoJSONSource,
  LayerSpecification,
  Map as MapLibre,
  StyleSpecification,
} from "maplibre-gl";
import type { FitPadding } from "./fit-padding.ts";
import { areaOf, boundsOf, contains } from "./geometry.ts";
import type { MapFeature } from "./map-data.ts";
import { hatchImage, markerImage, tagImage } from "./map-images.ts";
import { MARKER_IMAGES } from "./map-icons.ts";
import type { OverlayFeature } from "./map-overlay.ts";
import { HIT } from "./map-style.ts";
import type { MapTokens } from "./map-tokens.ts";
import type { MapPosition, SiteShape } from "./types.ts";

// What React doesn't need to see: small steps on MapLibre's own map.

/** The distance round the earth at the equator, in metres, as map tiles use it. */
const EQUATOR = 40_075_016.686;
/** MapLibre's zoom 0 is one tile this many pixels wide. */
const TILE = 512;
/** CSS defines 96 px to the inch, and an inch is 0.0254 m. */
const METRES_PER_CSS_PX = 0.0254 / 96;

export const metresPerPixel = (zoom: number, latitude: number): number =>
  (EQUATOR * Math.cos((latitude * Math.PI) / 180)) / (TILE * 2 ** zoom);

export const scaleAt = (zoom: number, latitude: number): number =>
  metresPerPixel(zoom, latitude) / METRES_PER_CSS_PX;

export const zoomForScale = (scale: number, latitude: number): number =>
  Math.log2(scaleAt(0, latitude) / scale);

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

/**
 * Bring a map to a new style: only what changed, so the shapes are not sent
 * again. `setStyle` would compare, and then reload, every shape.
 */
export function applyStyle(
  map: MapLibre,
  from: StyleSpecification,
  to: StyleSpecification,
): void {
  for (const layer of from.layers)
    if (!to.layers.some((l) => l.id === layer.id)) map.removeLayer(layer.id);
  for (const id of Object.keys(from.sources))
    if (!same(from.sources[id], to.sources[id])) {
      for (const layer of to.layers)
        if ("source" in layer && layer.source === id && map.getLayer(layer.id))
          map.removeLayer(layer.id);
      map.removeSource(id);
    }
  for (const [id, source] of Object.entries(to.sources))
    if (!map.getSource(id)) map.addSource(id, source);

  // From the top down, so each new layer has the one above it to sit under.
  let above: string | undefined;
  for (const layer of [...to.layers].reverse()) {
    const before = from.layers.find((l) => l.id === layer.id);
    if (!before || !map.getLayer(layer.id)) map.addLayer(layer, above);
    else patchLayer(map, before, layer);
    above = layer.id;
  }
}

type PaintArgs = Parameters<MapLibre["setPaintProperty"]>;
type LayoutArgs = Parameters<MapLibre["setLayoutProperty"]>;

function patchLayer(
  map: MapLibre,
  from: LayerSpecification,
  to: LayerSpecification,
) {
  if ("filter" in to && !same("filter" in from && from.filter, to.filter))
    map.setFilter(to.id, to.filter);
  const paint = (to.paint ?? {}) as Record<string, unknown>;
  const paintBefore = (from.paint ?? {}) as Record<string, unknown>;
  for (const [key, value] of Object.entries(paint))
    if (!same(paintBefore[key], value))
      map.setPaintProperty(...([to.id, key, value] as PaintArgs));
  const layout = (to.layout ?? {}) as Record<string, unknown>;
  const layoutBefore = (from.layout ?? {}) as Record<string, unknown>;
  for (const [key, value] of Object.entries(layout))
    if (!same(layoutBefore[key], value))
      map.setLayoutProperty(...([to.id, key, value] as LayoutArgs));
}

/** Draw the hatch, every marker and the name tag at this screen's pixel ratio. */
export function addImages(map: MapLibre, t: MapTokens, icons: Element): void {
  const ratio = window.devicePixelRatio || 1;
  const set = (
    id: string,
    data: ImageData,
    options: NonNullable<Parameters<MapLibre["addImage"]>[2]> = {
      pixelRatio: ratio,
    },
  ) => {
    if (map.hasImage(id)) map.removeImage(id);
    map.addImage(id, data, options);
  };
  set("hatch", hatchImage(t, ratio));
  const tag = tagImage(t, ratio);
  set("tag", tag.data, tag.options);
  for (const { id, tone } of MARKER_IMAGES) {
    const svg = icons.querySelector(`[data-marker="${id}"]`);
    if (svg) set(id, markerImage(t, tone, svg, ratio));
  }
}

export function setFeatures(
  map: MapLibre,
  source: string,
  features: readonly (MapFeature | OverlayFeature)[],
): void {
  void map.getSource<GeoJSONSource>(source)?.setData({
    type: "FeatureCollection",
    // MapLibre's types ask for arrays it may change. It doesn't change them.
    features,
  });
}

export type ScreenBox = [[number, number], [number, number]];

/** The shapes drawn inside a box on the screen, each once. */
export function shapesIn(map: MapLibre, box: ScreenBox): string[] {
  const layers = HIT.filter((id) => map.getLayer(id));
  return [
    ...new Set(
      map
        .queryRenderedFeatures(box, { layers })
        .map((f) => String(f.properties.shape)),
    ),
  ];
}

/**
 * The one shape someone means by pointing at a place: a point before a line, a
 * line before an area, and of areas the smallest, which is the one on top of
 * whatever holds it.
 */
export function shapeUnder(
  map: MapLibre,
  at: { x: number; y: number },
  shapes: ReadonlyMap<string, SiteShape>,
  reach: number,
): string | undefined {
  const hits = shapesIn(map, [
    [at.x - reach, at.y - reach],
    [at.x + reach, at.y + reach],
  ]).flatMap((id) => shapes.get(id) ?? []);
  const { lng, lat } = map.unproject([at.x, at.y]);
  return meant(hits, [lng, lat])?.id;
}

const RANK = {
  Point: 0,
  LineString: 1,
  MultiLineString: 1,
  Polygon: 2,
} as const;

export function meant(
  hits: readonly SiteShape[],
  at: MapPosition,
): SiteShape | undefined {
  const inside = (s: SiteShape) =>
    s.geometry.type !== "Polygon" || contains(s.geometry, at);
  return [...hits].sort(
    (a, b) =>
      Number(inside(b)) - Number(inside(a)) ||
      RANK[a.geometry.type] - RANK[b.geometry.type] ||
      areaOf(a.geometry) - areaOf(b.geometry),
  )[0];
}

/** The closest scale in the zoom menu: a selection never comes closer. */
const CLOSEST_SCALE = 500;

/**
 * Zoom to selection and flying to a shape fit what is drawn, not the centre
 * lines, with a wider margin than Fit the site: half the casing, half a marker
 * where a shape has one, and space-6 more on every side. Never closer than
 * 1 : 500, so a short line or a point keeps its surroundings.
 */
export function selectionFit(
  padding: FitPadding,
  t: MapTokens,
  marked: boolean,
  latitude: number,
): { padding: FitPadding; maxZoom: number } {
  const more =
    t.number("space-6") +
    t.number("map-casing-width") / 2 +
    (marked ? t.number("map-marker-size") / 2 : 0);
  return {
    padding: {
      top: padding.top + more,
      right: padding.right + more,
      bottom: padding.bottom + more,
      left: padding.left + more,
    },
    maxZoom: zoomForScale(CLOSEST_SCALE, latitude),
  };
}

export function fitTo(
  map: MapLibre,
  geometries: readonly SiteShape["geometry"][],
  options: { padding: FitPadding; duration: number; maxZoom: number },
): void {
  const bounds = boundsOf(geometries);
  if (bounds) map.fitBounds([...bounds], options);
}
