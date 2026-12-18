"use client";

import { type ComponentPropsWithRef, useId } from "react";
import type { LucideIcon } from "lucide-react";
import { size, space } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { MARKERS, OBSTACLES } from "./map-icons.ts";
import type { MarkerKind } from "./map-data.ts";
import type { MarkerTone } from "./map-images.ts";
import type { ObstacleType, ShapeGeometry, ShapeUse } from "./types.ts";

/** What the small picture shows. */
export type MapSwatchOf =
  | {
      /** A shape, by what it is for, drawn as an area unless you say. */
      use: ShapeUse;
      form?: ShapeGeometry["type"];
      /** Its edge alone, as plots are while the buildable area shows. */
      edgeOnly?: boolean;
    }
  | { marker: MarkerKind }
  | { obstacle: ObstacleType }
  | { buildable: true };

export interface MapSwatchProps extends Omit<
  ComponentPropsWithRef<"svg">,
  "children"
> {
  of: MapSwatchOf;
  /** `sm` in a list row, `md` in a legend. Default `md`. */
  size?: "sm" | "md";
}

const px = (token: string) => Number.parseFloat(token);
const WIDTH = px(space["space-6"]);
const HEIGHT = px(space["space-4"]);
/** Where a line starts and ends, and where an area's edge runs. */
const INSET = px(space["space-0-5"]);
const EDGE = INSET + px(size["map-line-width-hair"]);
const CASING = px(size["map-casing-width"]);
/** A marker is drawn whole, at the map's own proportions. */
const MARKER = px(size["map-marker-size"]);
const MARKER_WIDTH = (MARKER * WIDTH) / HEIGHT;

/** A marker's glyph is drawn this thick, in the 24 units Lucide draws in. */
export const GLYPH_STROKE =
  (px(size["map-marker-glyph-stroke"]) * 24) / px(size["icon-xs"]);

const LINE = {
  plot: {
    color: "stroke-map-plot",
    dot: "fill-map-plot",
    width: px(size["map-line-width"]),
    dash: undefined,
  },
  obstacle: {
    color: "stroke-map-obstacle",
    dot: "fill-map-obstacle",
    width: px(size["map-line-width"]),
    dash: undefined,
  },
  unmarked: {
    color: "stroke-map-unmarked",
    dot: "fill-map-unmarked",
    width: px(size["map-line-width-thin"]),
    dash: "var(--rw-map-dash-unmarked)",
  },
  "left-out": {
    color: "stroke-map-left-out",
    dot: "fill-map-left-out",
    width: px(size["map-line-width-thin"]),
    dash: "var(--rw-map-dash-left-out)",
  },
  buildable: {
    color: "stroke-map-plot",
    dot: "fill-map-plot",
    width: px(size["map-line-width-thin"]),
    dash: "var(--rw-map-dash-buildable)",
  },
} as const;

const DISC: Record<MarkerTone, string> = {
  neutral: "fill-map-marker",
  danger: "fill-map-marker-danger",
  warning: "fill-map-marker-warning",
  success: "fill-map-marker-success",
};

/**
 * How something is drawn on the map, at the size of a word, for legends and
 * lists. Decoration: the words are beside it.
 */
export function MapSwatch({
  of,
  size: scale = "md",
  className,
  ...props
}: MapSwatchProps) {
  const marker =
    "marker" in of
      ? MARKERS[of.marker]
      : "obstacle" in of
        ? { icon: OBSTACLES[of.obstacle].icon, tone: "neutral" as const }
        : undefined;
  return (
    <svg
      viewBox={
        marker
          ? [-MARKER_WIDTH / 2, -MARKER / 2, MARKER_WIDTH, MARKER].join(" ")
          : [0, 0, WIDTH, HEIGHT].join(" ")
      }
      aria-hidden="true"
      className={cn(
        "block shrink-0",
        scale === "sm" ? "h-icon-md w-icon-lg" : "h-4 w-6",
        className,
      )}
      {...props}
    >
      {marker ? <MarkerPicture {...marker} /> : <ShapePicture of={of} />}
    </svg>
  );
}

function MarkerPicture({
  icon: Glyph,
  tone,
}: {
  icon: LucideIcon;
  tone: MarkerTone;
}) {
  const rim = MARKER / 2;
  const ring = rim - px(size["map-line-width-hair"]);
  const glyph = px(size["icon-xs"]);
  return (
    <>
      <circle r={rim} className="fill-map-casing" />
      <circle r={ring} className="fill-map-label" />
      <circle r={ring - CASING} className={DISC[tone]} />
      <Glyph
        x={-glyph / 2}
        y={-glyph / 2}
        size={glyph}
        strokeWidth={GLYPH_STROKE}
        className={
          tone === "warning"
            ? "text-map-marker-glyph-on-warning"
            : "text-map-label"
        }
      />
    </>
  );
}

function ShapePicture({ of }: { of: MapSwatchOf }) {
  const hatch = useId();
  if ("marker" in of || "obstacle" in of) return null;
  const look = "buildable" in of ? "buildable" : of.use;
  const form = "buildable" in of ? "Polygon" : (of.form ?? "Polygon");
  const { color, dot: solid, width, dash } = LINE[look];
  const right = WIDTH - EDGE;
  const bottom = HEIGHT - EDGE;
  const ground = (
    <rect width={WIDTH} height={HEIGHT} className="fill-map-ground" />
  );
  if (form === "Point") {
    const radius = px(size["map-point-radius"]);
    const dot =
      look === "left-out" ? radius - px(size["map-line-width-hair"]) : radius;
    const ring =
      look === "unmarked" ? radius - px(size["map-line-width-thin"]) : 0;
    return (
      <>
        {ground}
        <g transform={`translate(${String(WIDTH / 2)} ${String(HEIGHT / 2)})`}>
          <circle r={dot + CASING} className="fill-map-casing" />
          <circle r={dot} className={solid} />
          <circle r={ring} className="fill-map-casing" />
        </g>
      </>
    );
  }
  const spacing = px(size["map-hatch-spacing"]);
  // Dashes count in line widths, so the line is drawn one unit wide, then
  // scaled up to its width.
  const at = (n: number) => String(n / width);
  const path =
    form === "LineString" || form === "MultiLineString"
      ? `M${at(INSET)} ${at(HEIGHT / 2)}H${at(WIDTH - INSET)}`
      : `M${at(EDGE)} ${at(EDGE)}H${at(right)}V${at(bottom)}H${at(EDGE)}Z`;
  const area = form === "Polygon" && !("edgeOnly" in of && of.edgeOnly);
  const fill = {
    plot: "fill-map-plot-fill",
    buildable: "fill-map-buildable",
    obstacle: undefined,
    unmarked: undefined,
    "left-out": undefined,
  }[look];
  return (
    <>
      {look === "obstacle" && area ? (
        <pattern
          id={hatch}
          width={spacing}
          height={spacing}
          patternUnits="userSpaceOnUse"
          patternTransform={`scale(${at(1)}) rotate(45)`}
        >
          <line
            y2={spacing}
            strokeWidth={px(size["map-line-width-thin"])}
            className="stroke-map-obstacle-hatch"
          />
        </pattern>
      ) : null}
      {ground}
      <g
        transform={`scale(${String(width)})`}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {area ? (
          <path
            d={path}
            className={fill}
            fill={look === "obstacle" ? `url(#${hatch})` : "none"}
          />
        ) : null}
        <path
          d={path}
          strokeWidth={1 + (2 * CASING) / width}
          className="stroke-map-casing"
        />
        <path
          d={path}
          strokeWidth={1}
          strokeLinecap={dash && look !== "left-out" ? "butt" : "round"}
          className={color}
          style={{ strokeDasharray: dash }}
        />
      </g>
    </>
  );
}
