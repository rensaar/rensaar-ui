/** Longitude, then latitude, in degrees, as GeoJSON writes them. */
export type MapPosition = readonly [number, number];

/** A GeoJSON geometry, of the kinds a land file holds. */
export type ShapeGeometry =
  | { type: "Point"; coordinates: MapPosition }
  | { type: "LineString"; coordinates: readonly MapPosition[] }
  /** One line that the file draws in parts. The gaps between them are not drawn. */
  | {
      type: "MultiLineString";
      coordinates: readonly (readonly MapPosition[])[];
    }
  | {
      /** The outside, then any holes. Each ring ends where it starts. */
      type: "Polygon";
      coordinates: readonly (readonly MapPosition[])[];
    };

/** What a shape is for. Every shape has one. */
export type ShapeUse = "plot" | "obstacle" | "unmarked" | "left-out";

export type ObstacleType =
  | "tree"
  | "building"
  | "water-body"
  | "stream"
  | "canal"
  | "road"
  | "transmission-line"
  | "other";

/** What needs attention. The map marks the first a shape has, in this order. */
export type ShapeStatus = "defect" | "to-check" | "repair";

/** How a shape differs from the current site. */
export type ShapeChange =
  | "unchanged"
  | "added"
  | "removed"
  | "corrected"
  /** A proposed match that the person has still to answer. */
  | "match";

/** One shape of a site, or of a file being imported. */
export interface SiteShape {
  id: string;
  name: string;
  geometry: ShapeGeometry;
  use: ShapeUse;
  /** The file's folders it is in, outermost first. */
  folder?: readonly string[];
  /** What an obstacle is. Without one, it is marked as something to check. */
  obstacleType?: ObstacleType;
  /** An obstacle's height in metres, 0 on the surface. Without one, it is something to check. */
  height?: number;
  /** In metres, for a road, stream or canal drawn as a line. */
  width?: number;
  /** A transmission line's, in kV. Without one it isn't known, which is something to check. */
  voltage?: number;
  /** A transmission line's. Default AC. */
  current?: "AC" | "DC";
  /** The area the file states, in square metres. For information. */
  fileArea?: number;
  /** The plots this one overlaps, and the land they share in square metres. */
  overlaps?: readonly { id: string; name: string; area: number }[];
  /**
   * What the person should look at, besides missing facts, which are found
   * here. The list shows all, the map one.
   */
  statuses?: readonly ShapeStatus[];
  /** The open part: the gap to close, or where the edge crosses itself. */
  defect?: ShapeGeometry;
  /** Made by joining these points, by id, in the file's order. */
  joinedFrom?: readonly string[];
  change?: ShapeChange;
  /** The current site's shape, when this one corrects it or may match it. */
  previous?: ShapeGeometry;
  /** The text on the map. Default the name. */
  label?: string;
}

/** What stops a draft from being confirmed. The app's API decides. */
export type BlockerKind =
  | "out-of-date"
  | "no-plot"
  | "open-defect"
  | "unanswered-match"
  | "no-type"
  | "no-height";

/** What is good to know before confirming, and never stops it. */
export type NoticeKind =
  "removed" | "split-plot" | "line-to-check" | "joined-plot" | "unmarked";

/**
 * What the app's API says about confirming a draft: 1 item for each kind
 * there is, with its count. The library shows it and works none of it out.
 */
export interface Readiness {
  blockers: readonly { kind: BlockerKind; count: number }[];
  notices: readonly { kind: NoticeKind; count: number }[];
}

/**
 * How the imagery is doing. It is here, not with the code that loads it, so
 * that our published types never lead an app to MapLibre's.
 */
export type ImageryState = "quiet" | "loading" | "failed";
