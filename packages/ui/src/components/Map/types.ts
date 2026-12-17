/** Longitude, then latitude, in degrees, as GeoJSON writes them. */
export type MapPosition = readonly [number, number];

/** A GeoJSON geometry, of the kinds a land file holds. */
export type ShapeGeometry =
  | { type: "Point"; coordinates: MapPosition }
  | { type: "LineString"; coordinates: readonly MapPosition[] }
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
  /** What an obstacle is. Without one, it is marked as something to check. */
  obstacleType?: ObstacleType;
  /** Everything the person should look at. The list shows all, the map one. */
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
