import type { MapPosition, ShapeGeometry } from "./types.ts";

// Plain sums over longitude and latitude. A site is a few kilometres across,
// so a flat plane, squeezed by the latitude, is close enough to place a label.

/** West, south, east, north. */
export type Bounds = readonly [number, number, number, number];

const EARTH = 6_371_008.8;
const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** The parts of a geometry as lines of positions: a point is a line of one. */
export function rings(geometry: ShapeGeometry): readonly MapPosition[][] {
  if (geometry.type === "Point") return [[geometry.coordinates]];
  if (geometry.type === "LineString") return [[...geometry.coordinates]];
  return geometry.coordinates.map((part) => [...part]);
}

export function boundsOf(geometries: readonly ShapeGeometry[]): Bounds | null {
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;
  for (const geometry of geometries)
    for (const ring of rings(geometry))
      for (const [x, y] of ring) {
        west = Math.min(west, x);
        south = Math.min(south, y);
        east = Math.max(east, x);
        north = Math.max(north, y);
      }
  return west === Infinity ? null : [west, south, east, north];
}

export const touches = (a: Bounds, b: Bounds): boolean =>
  a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];

/** The area inside a ring, in square metres. */
function ringArea(ring: readonly MapPosition[]): number {
  let sum = 0;
  ring.forEach(([x, y], i) => {
    const [x2, y2] = ring[(i + 1) % ring.length] ?? [x, y];
    sum += rad(x2 - x) * (2 + Math.sin(rad(y)) + Math.sin(rad(y2)));
  });
  return Math.abs((sum * EARTH * EARTH) / 2);
}

/** A shape's area in square metres, its holes left out. 0 for a line or point. */
export function areaOf(geometry: ShapeGeometry): number {
  if (geometry.type !== "Polygon") return 0;
  const [outside = [], ...holes] = geometry.coordinates;
  return holes.reduce((sum, hole) => sum - ringArea(hole), ringArea(outside));
}

/** Metres between two positions. */
export function distance(a: MapPosition, b: MapPosition): number {
  const x = rad(b[0] - a[0]) * Math.cos(rad((a[1] + b[1]) / 2));
  return Math.hypot(x, rad(b[1] - a[1])) * EARTH;
}

/** Whether a position is inside an area, and not in one of its holes. */
export function contains(
  geometry: ShapeGeometry,
  [x, y]: MapPosition,
): boolean {
  if (geometry.type !== "Polygon") return false;
  let inside = false;
  for (const ring of geometry.coordinates)
    ring.forEach(([x1, y1], i) => {
      const [x2, y2] = ring[(i + 1) % ring.length] ?? [x1, y1];
      if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1)
        inside = !inside;
    });
  return inside;
}

/** The middle of a line, measured along it. */
export function middleOf(line: readonly MapPosition[]): MapPosition {
  const parts = line.slice(1).map((to, i) => {
    const from = line[i] ?? to;
    return { from, to, length: distance(from, to) };
  });
  let left = parts.reduce((sum, { length }) => sum + length, 0) / 2;
  for (const { from, to, length } of parts) {
    if (left <= length) {
      const t = length === 0 ? 0 : left / length;
      return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    }
    left -= length;
  }
  return line[0] ?? [0, 0];
}

/** Rows tried across an area when its centre falls outside it. */
const ROWS = 9;

/**
 * Where an area's label sits: its centre, or else the widest place across it,
 * clear of the smaller areas inside it.
 */
function insideOf(
  geometry: ShapeGeometry & { type: "Polygon" },
  inner: readonly (readonly MapPosition[])[],
): MapPosition {
  const [outside = []] = geometry.coordinates;
  const clear = (at: MapPosition) =>
    contains(geometry, at) &&
    !inner.some((ring) =>
      contains({ type: "Polygon", coordinates: [[...ring]] }, at),
    );
  const all = [...geometry.coordinates, ...inner];
  let twice = 0;
  let cx = 0;
  let cy = 0;
  const [ox, oy] = outside[0] ?? [0, 0];
  outside.forEach(([x, y], i) => {
    const [x2, y2] = outside[(i + 1) % outside.length] ?? [x, y];
    const cross = (x - ox) * (y2 - oy) - (x2 - ox) * (y - oy);
    twice += cross;
    cx += (x + x2 - 2 * ox) * cross;
    cy += (y + y2 - 2 * oy) * cross;
  });
  if (twice !== 0) {
    const centre: MapPosition = [ox + cx / (3 * twice), oy + cy / (3 * twice)];
    if (clear(centre)) return centre;
  }
  const box = boundsOf([geometry]) ?? [ox, oy, ox, oy];
  let best: MapPosition = [ox, oy];
  let width = 0;
  for (let row = 1; row < ROWS; row++) {
    const y = box[1] + ((box[3] - box[1]) * row) / ROWS;
    const crossings = all
      .flatMap((ring) =>
        ring.flatMap(([x1, y1], i) => {
          const [x2, y2] = ring[(i + 1) % ring.length] ?? [x1, y1];
          return y1 > y !== y2 > y
            ? [((x2 - x1) * (y - y1)) / (y2 - y1) + x1]
            : [];
        }),
      )
      .sort((a, b) => a - b);
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      const from = crossings[i] ?? 0;
      const to = crossings[i + 1] ?? 0;
      const middle: MapPosition = [(from + to) / 2, y];
      if (to - from > width && clear(middle)) {
        width = to - from;
        best = middle;
      }
    }
  }
  return best;
}

/**
 * Where a shape's label and type marker sit. An area's stays off the outer
 * edges of the smaller areas it holds.
 */
export function anchorOf(
  geometry: ShapeGeometry,
  inner: readonly (readonly MapPosition[])[] = [],
): MapPosition {
  if (geometry.type === "Point") return geometry.coordinates;
  if (geometry.type === "LineString") return middleOf(geometry.coordinates);
  if (geometry.type === "MultiLineString")
    return middleOf(longestOf(geometry.coordinates));
  return insideOf(geometry, inner);
}

/** Metres along one line. */
export const lineLength = (line: readonly MapPosition[]): number =>
  line.slice(1).reduce((sum, to, i) => sum + distance(line[i] ?? to, to), 0);

/** The longest part of a line drawn in parts, where its label goes. */
const longestOf = (parts: readonly (readonly MapPosition[])[]) =>
  parts.reduce<readonly MapPosition[]>(
    (best, part) => (lineLength(part) > lineLength(best) ? part : best),
    [],
  );

/** The highest corner of an area, and of those the one furthest right. */
export function cornerOf(geometry: ShapeGeometry): MapPosition {
  return rings(geometry)
    .flat()
    .reduce((best, at) =>
      at[1] > best[1] || (at[1] === best[1] && at[0] > best[0]) ? at : best,
    );
}

/**
 * The two ends of the line that joins a shape to the one it may match: centre
 * to centre, or for lines and points the two nearest positions.
 */
export function linkBetween(
  a: ShapeGeometry,
  b: ShapeGeometry,
): readonly [MapPosition, MapPosition] {
  if (a.type === "Polygon" && b.type === "Polygon")
    return [anchorOf(a), anchorOf(b)];
  let best: readonly [MapPosition, MapPosition] = [anchorOf(a), anchorOf(b)];
  let least = Infinity;
  for (const from of rings(a).flat())
    for (const to of rings(b).flat()) {
      const d = distance(from, to);
      if (d < least) {
        least = d;
        best = [from, to];
      }
    }
  return best;
}
