import { areaOf, lineLength, rings } from "./geometry.ts";
import { statusesOf } from "./map-data.ts";
import { OBSTACLES, USES } from "./map-icons.ts";
import type { ShapeGeometry, SiteShape } from "./types.ts";

const HECTARE = 10_000;
const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const tenths = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const hundredths = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export { formatCount } from "./count.ts";

/**
 * Land as the brand book writes it: "18.6 ha", "0.45 ha", then "300 m²" below a
 * tenth of a hectare and "0.6 m²" below one. The unit follows the rounded size,
 * so that 9,996 m² is "1.0 ha".
 */
export function formatArea(squareMetres: number): string {
  if (Math.round(squareMetres * 10) < 10)
    return `${tenths.format(squareMetres)} m²`;
  if (Math.round(squareMetres) < HECTARE / 10)
    return `${whole.format(squareMetres)} m²`;
  const hectares = squareMetres / HECTARE;
  return `${(Math.round(hectares * 100) < 100 ? hundredths : tenths).format(hectares)} ha`;
}

/** "140 m", "1,742 m", then "12.40 km" from 10,000 m. */
export function formatLength(metres: number): string {
  return Math.round(metres) < 10_000
    ? `${whole.format(metres)} m`
    : `${hundredths.format(metres / 1_000)} km`;
}

/** A match's distance, with 1 decimal: "3.2 m". */
export function formatDistance(metres: number): string {
  return `${tenths.format(metres)} m`;
}

/** Metres along a line and all its parts, or round an area's outside edge. */
export function lengthOf(geometry: ShapeGeometry): number {
  const parts = rings(geometry);
  return (geometry.type === "MultiLineString" ? parts : parts.slice(0, 1))
    .map(lineLength)
    .reduce((sum, length) => sum + length, 0);
}

/** A shape's size in words: an area, a length, or nothing for a point. */
export function sizeOf(geometry: ShapeGeometry): string | undefined {
  if (geometry.type === "Point") return undefined;
  return geometry.type === "Polygon"
    ? formatArea(areaOf(geometry))
    : formatLength(lengthOf(geometry));
}

const PROBLEM = {
  defect: "open defect",
  "to-check": "to check",
  repair: "repaired",
} as const;

/** One shape as the live region says it: "Plot 2, plot, 18.6 ha". */
export function describeShape(shape: SiteShape): string {
  const use =
    shape.use === "obstacle" && shape.obstacleType
      ? OBSTACLES[shape.obstacleType].label
      : USES[shape.use];
  return [
    shape.name,
    use.toLowerCase(),
    sizeOf(shape.geometry),
    ...statusesOf(shape).map((status) => PROBLEM[status]),
    shape.change === "match" ? "1 match to answer" : undefined,
  ]
    .filter(Boolean)
    .join(", ");
}
