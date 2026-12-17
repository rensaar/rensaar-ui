import { areaOf, distance, rings } from "./geometry.ts";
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

export const formatCount = (n: number): string => whole.format(n);

/** Land in hectares: "18.6 ha", "0.03 ha". Less than a hundredth is in "64 m²". */
export function formatArea(squareMetres: number): string {
  const hectares = squareMetres / HECTARE;
  if (hectares < 0.01) return `${whole.format(squareMetres)} m²`;
  return `${(hectares < 0.1 ? hundredths : tenths).format(hectares)} ha`;
}

/** "140 m", "1.84 km". */
export function formatLength(metres: number): string {
  return Math.round(metres) < 1_000
    ? `${whole.format(metres)} m`
    : `${hundredths.format(metres / 1_000)} km`;
}

/** Metres along a line, or round an area's outside edge. */
export function lengthOf(geometry: ShapeGeometry): number {
  const [line = []] = rings(geometry);
  return line
    .slice(1)
    .reduce((sum, to, i) => sum + distance(line[i] ?? to, to), 0);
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
