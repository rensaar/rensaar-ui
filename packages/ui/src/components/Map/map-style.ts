import type {
  ExpressionSpecification,
  FilterSpecification,
  LayerSpecification,
  StyleSpecification,
} from "maplibre-gl";
import { MAP_FONT, mapLetterSpacing } from "./map-fonts.ts";
import type { MapTokens } from "./map-tokens.ts";

/** The map's sources: the site, and what is drawn over it for a moment. */
export const SHAPES = "shapes";
export const OVERLAY = "overlay";
export const IMAGERY = "imagery";

/** Layers a pointer can hit. The fills are unseen: an edge alone is hard to hit. */
export const HIT = ["hit-area", "hit-line", "hit-point"];

export interface MapStyleOptions {
  imagery?: { tiles: string; tileSize: number; maxZoom: number };
  labels: boolean;
  leftOut: boolean;
  /** The buildable-area preview is on: plots keep only their edge. */
  preview: boolean;
}

const get = (name: string): ExpressionSpecification => ["get", name];
const is = (name: string, ...values: string[]): ExpressionSpecification => [
  "in",
  get(name),
  ["literal", values],
];
const all = (...parts: ExpressionSpecification[]): FilterSpecification => [
  "all",
  ...parts,
];
const when = (state: string): ExpressionSpecification => [
  "boolean",
  ["feature-state", state],
  false,
];
const shown = (state: string): ExpressionSpecification => [
  "case",
  when(state),
  1,
  0,
];

/** Every layer of the map, with every value from the tokens. */
export function mapStyle(
  t: MapTokens,
  { imagery, labels, leftOut, preview }: MapStyleOptions,
): StyleSpecification {
  const casing = t.color("color-map-casing");
  const selection = t.color("color-map-selection");
  const casingWidth = t.number("map-casing-width");
  const wide = t.number("map-line-width");
  const thin = t.number("map-line-width-thin");
  const hair = t.number("map-line-width-hair");
  const picked = t.number("map-line-width-selected");
  const radius = t.number("map-point-radius");
  const detail = t.number("map-detail-zoom");
  const marker = t.number("map-marker-size");
  const padding = t.number("map-label-padding");
  const small = t.number("font-size-2xs");
  const text = t.number("font-size-xs");
  const spacing = mapLetterSpacing(t);
  const joins = { "line-join": "round", "line-cap": "round" } as const;

  const uses = leftOut
    ? ["plot", "obstacle", "unmarked", "left-out", "removed"]
    : ["plot", "obstacle", "unmarked", "removed"];
  const kind = is("kind", "shape");
  const lines = is("form", "area", "line");

  /** A line twice: the casing, then the colour over it. */
  const cased = (
    id: string,
    filter: FilterSpecification,
    color: string,
    width: number,
    more: {
      dash?: string;
      source?: string;
      minzoom?: number;
      opacity?: ExpressionSpecification;
    } = {},
  ): LayerSpecification[] => {
    const shared = {
      type: "line" as const,
      source: more.source ?? SHAPES,
      filter,
      layout: joins,
      ...(more.minzoom === undefined ? {} : { minzoom: more.minzoom }),
    };
    const opacity =
      more.opacity === undefined ? {} : { "line-opacity": more.opacity };
    return [
      {
        ...shared,
        id: `${id}-casing`,
        paint: {
          "line-color": casing,
          "line-width": width + 2 * casingWidth,
          ...opacity,
        },
      },
      {
        ...shared,
        id,
        // Round ends would close the gaps between dashes, except where the
        // dashes have no length and the ends are the dots.
        layout: {
          "line-join": "round",
          "line-cap":
            more.dash === undefined || t.dash(more.dash)[0] === 0
              ? "round"
              : "butt",
        },
        paint: {
          "line-color": color,
          "line-width": width,
          ...(more.dash === undefined
            ? {}
            : { "line-dasharray": t.dash(more.dash) }),
          ...opacity,
        },
      },
    ];
  };

  /** A point twice: its casing, then its colour, as a ring or a dot. */
  const dot = (
    id: string,
    filter: FilterSpecification,
    color: string,
    outer: number,
    inner: number,
    opacity?: ExpressionSpecification,
  ): LayerSpecification[] => {
    const shared = {
      type: "circle" as const,
      source: SHAPES,
      filter,
      minzoom: detail,
    };
    return [
      {
        ...shared,
        id: `${id}-casing`,
        paint: {
          "circle-color": casing,
          "circle-radius": outer + casingWidth,
          ...(opacity ? { "circle-opacity": opacity } : {}),
        },
      },
      {
        ...shared,
        id,
        paint: {
          "circle-color": inner > 0 ? casing : color,
          "circle-radius": inner > 0 ? inner : outer,
          "circle-stroke-color": color,
          "circle-stroke-width": inner > 0 ? outer - inner : 0,
          ...(opacity
            ? { "circle-opacity": opacity, "circle-stroke-opacity": opacity }
            : {}),
        },
      },
    ];
  };

  const words = {
    "text-color": t.color("color-map-label"),
    "text-halo-color": casing,
    "text-halo-width": casingWidth,
  };
  const overview = imagery
    ? t.color("color-map-unmarked")
    : t.color("color-map-overview-plain");
  const unmarked = is("use", "unmarked");
  const points = is("form", "point");
  // A label under a marker starts past its edge. Text offsets count in ems.
  const below: ExpressionSpecification = ["boolean", ["get", "below"], false];
  const past = (marker / 2 + padding) / text;
  // Its name gives way to a marker, and each of them keeps its own padding.
  const clear = past + padding / text;
  const under = [0, clear];
  const above = [0, -clear];
  const sides = ["left", [clear, 0], "right", [-clear, 0]];

  return {
    version: 8,
    sources: {
      ...(imagery
        ? {
            [IMAGERY]: {
              type: "raster" as const,
              tiles: [imagery.tiles],
              tileSize: imagery.tileSize,
              maxzoom: imagery.maxZoom,
            },
          }
        : {}),
      [SHAPES]: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        promoteId: "shape",
        tolerance: 0.5,
      },
      [OVERLAY]: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      },
    },
    layers: [
      {
        id: "ground",
        type: "background",
        paint: { "background-color": t.color("color-map-ground") },
      },
      ...(imagery
        ? [
            {
              id: IMAGERY,
              type: "raster" as const,
              source: IMAGERY,
              paint: {
                "raster-saturation": t.number("map-imagery-saturation"),
                "raster-fade-duration": t.number("duration-base"),
              },
            },
          ]
        : []),
      {
        id: "hit-area",
        type: "fill",
        source: SHAPES,
        filter: all(kind, is("form", "area"), is("use", ...uses)),
        paint: { "fill-color": casing, "fill-opacity": 0 },
      },
      {
        id: "hit-line",
        type: "line",
        source: SHAPES,
        filter: all(kind, lines, is("use", ...uses)),
        paint: {
          "line-color": casing,
          "line-width": marker,
          "line-opacity": 0,
        },
      },
      {
        id: "hit-point",
        type: "circle",
        source: SHAPES,
        filter: all(kind, points, is("use", ...uses)),
        paint: {
          "circle-color": casing,
          "circle-radius": marker / 2,
          "circle-opacity": 0,
        },
      },
      ...cased(
        "previous",
        all(is("kind", "previous")),
        t.color("color-map-previous"),
        thin,
        { dash: "map-dash-previous" },
      ),
      {
        id: "plot-fill",
        type: "fill",
        source: SHAPES,
        filter: all(kind, is("form", "area"), is("use", "plot")),
        layout: { visibility: preview ? "none" : "visible" },
        paint: { "fill-color": t.color("color-map-plot-fill") },
      },
      {
        id: "obstacle-fill",
        type: "fill",
        source: SHAPES,
        filter: all(kind, is("form", "area"), is("use", "obstacle")),
        paint: { "fill-pattern": "hatch" },
      },
      {
        id: "buildable-fill",
        type: "fill",
        source: OVERLAY,
        filter: all(is("kind", "buildable")),
        paint: { "fill-color": t.color("color-map-buildable") },
      },
      {
        id: "selected-fill",
        type: "fill",
        source: SHAPES,
        filter: all(kind, is("form", "area")),
        paint: {
          "fill-color": t.color("color-map-selection-fill"),
          "fill-opacity": shown("selected"),
        },
      },
      // Far out, unmarked shapes are a texture: hairlines and dots, no casing.
      {
        id: "overview-line",
        type: "line",
        source: SHAPES,
        maxzoom: detail,
        filter: all(kind, lines, unmarked),
        paint: { "line-color": overview, "line-width": hair },
      },
      {
        id: "overview-dot",
        type: "circle",
        source: SHAPES,
        maxzoom: detail,
        filter: all(
          kind,
          points,
          is("use", "unmarked", ...(leftOut ? ["left-out"] : [])),
        ),
        paint: {
          "circle-color": overview,
          "circle-radius": t.number("map-overview-dot-radius"),
        },
      },
      ...(leftOut
        ? cased(
            "left-out",
            all(kind, lines, is("use", "left-out")),
            t.color("color-map-left-out"),
            thin,
            { dash: "map-dash-left-out" },
          )
        : []),
      ...cased(
        "unmarked",
        all(kind, lines, unmarked),
        t.color("color-map-unmarked"),
        thin,
        { dash: "map-dash-unmarked", minzoom: detail },
      ),
      ...cased(
        "obstacle",
        all(kind, lines, is("use", "obstacle")),
        t.color("color-map-obstacle"),
        wide,
      ),
      ...cased(
        "plot",
        all(kind, lines, is("use", "plot")),
        t.color("color-map-plot"),
        wide,
      ),
      ...cased(
        "removed",
        all(kind, lines, is("use", "removed")),
        t.color("color-map-removed"),
        wide,
        { dash: "map-dash-previous" },
      ),
      ...cased(
        "buildable",
        all(is("kind", "buildable")),
        t.color("color-map-plot"),
        thin,
        { dash: "map-dash-buildable", source: OVERLAY },
      ),
      ...cased(
        "dropped",
        all(is("kind", "dropped")),
        t.color("color-map-left-out"),
        thin,
        { dash: "map-dash-left-out", source: OVERLAY },
      ),
      ...cased(
        "current",
        all(is("kind", "previous")),
        t.color("color-map-previous"),
        thin,
        { dash: "map-dash-previous", source: OVERLAY },
      ),
      ...cased("hover", all(kind, lines), selection, thin, {
        opacity: shown("hover"),
      }),
      ...cased("selected", all(kind, lines), selection, picked, {
        opacity: shown("selected"),
      }),
      ...cased("kept", all(is("kind", "kept")), selection, picked, {
        source: OVERLAY,
      }),
      ...cased(
        "defect",
        all(is("kind", "defect"), is("use", ...uses), [
          "!=",
          ["geometry-type"],
          "Point",
        ]),
        t.color("color-map-defect"),
        wide,
        { dash: "map-dash-defect" },
      ),
      ...cased("closing", all(is("kind", "closing")), selection, wide, {
        source: OVERLAY,
      }),
      ...cased(
        "link",
        all(is("kind", "link")),
        t.color("color-map-link"),
        thin,
        { dash: "map-dash-link" },
      ),
      ...(leftOut
        ? dot(
            "left-out-point",
            all(kind, points, is("use", "left-out")),
            t.color("color-map-left-out"),
            radius - hair,
            0,
          )
        : []),
      ...dot(
        "unmarked-point",
        all(kind, points, unmarked),
        t.color("color-map-unmarked"),
        radius,
        radius - thin,
      ),
      ...dot(
        "hover-point",
        all(kind, points),
        selection,
        radius,
        radius - thin,
        shown("hover"),
      ),
      ...dot(
        "selected-point",
        all(kind, points),
        selection,
        radius + hair,
        0,
        shown("selected"),
      ),
      {
        id: "type-line",
        type: "symbol",
        source: SHAPES,
        filter: all(is("kind", "type"), is("form", "line")),
        layout: {
          "symbol-placement": "line",
          "symbol-spacing": t.number("map-symbol-spacing"),
          "icon-image": get("icon"),
          "icon-rotation-alignment": "viewport",
          "icon-padding": padding,
        },
      },
      {
        id: "type",
        type: "symbol",
        source: SHAPES,
        filter: all(is("kind", "type"), is("form", "area", "point")),
        layout: {
          "icon-image": get("icon"),
          "icon-allow-overlap": true,
          "icon-padding": padding,
        },
      },
      {
        id: "label",
        type: "symbol",
        source: SHAPES,
        // Far out, unmarked shapes have no name.
        filter: all(is("kind", "label"), is("use", ...uses), [
          "any",
          is("use", "plot", "obstacle", "removed"),
          [">=", ["zoom"], detail],
        ]),
        layout: {
          visibility: labels ? "visible" : "none",
          "symbol-sort-key": get("sort"),
          "text-field": get("text"),
          "text-font": MAP_FONT,
          "text-letter-spacing": spacing,
          "text-size": text,
          "text-optional": true,
          "text-padding": padding,
          // Past its marker, on whichever side is free: above a line first,
          // below anything else.
          "text-variable-anchor-offset": [
            "case",
            is("form", "line"),
            ["literal", ["bottom", above, "top", under, ...sides]],
            below,
            ["literal", ["top", under, "bottom", above, ...sides]],
            ["literal", ["center", [0, 0]]],
          ],
        },
        // A shape with its name on a tag doesn't say it twice.
        paint: { ...words, "text-opacity": ["case", when("tagged"), 0, 1] },
      },
      {
        id: "status",
        type: "symbol",
        source: SHAPES,
        filter: all(is("kind", "status"), is("use", ...uses)),
        layout: {
          "icon-image": get("icon"),
          "icon-allow-overlap": true,
          "icon-padding": padding,
          "icon-offset": [
            "case",
            get("beside"),
            ["literal", [marker / 2, -marker / 2]],
            ["literal", [0, 0]],
          ],
        },
      },
      {
        id: "note",
        type: "symbol",
        source: OVERLAY,
        filter: all(is("kind", "note")),
        layout: {
          "text-field": get("text"),
          "text-font": MAP_FONT,
          "text-letter-spacing": spacing,
          "text-size": ["case", is("place", "centre"), text, small],
          "text-padding": padding,
          "text-allow-overlap": true,
          "text-anchor": [
            "match",
            get("place"),
            "below",
            "top",
            "left",
            "bottom-right",
            "right",
            "bottom-left",
            "center",
          ],
          "text-offset": [
            "match",
            get("place"),
            "below",
            ["literal", [0, past]],
            "left",
            ["literal", [-radius / small, -radius / small]],
            "right",
            ["literal", [radius / small, -radius / small]],
            ["literal", [0, 0]],
          ],
        },
        paint: words,
      },
      {
        id: "tag",
        type: "symbol",
        source: OVERLAY,
        filter: all(is("kind", "tag")),
        layout: {
          "icon-image": "tag",
          "icon-text-fit": "both",
          "text-field": get("text"),
          "text-font": MAP_FONT,
          "text-letter-spacing": spacing,
          "text-size": text,
          "text-allow-overlap": true,
          "icon-allow-overlap": true,
          "text-anchor": ["case", below, "top", "center"],
          "text-offset": [
            "case",
            below,
            ["literal", [0, past]],
            ["literal", [0, 0]],
          ],
        },
        paint: { "text-color": casing },
      },
    ],
  };
}
