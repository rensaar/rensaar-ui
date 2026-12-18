import { formatCount } from "../Map/describe.ts";
import { statusesOf } from "../Map/map-data.ts";
import type { SiteShape } from "../Map/types.ts";

/** "1,284" "shapes", then plots, obstacles, not marked, left out and repairs. */
export function countsOf(
  shapes: readonly SiteShape[],
): { count: string; label: string }[] {
  const using = (use: SiteShape["use"]) =>
    shapes.filter((shape) => shape.use === use).length;
  const repairs = shapes.filter((s) => statusesOf(s).includes("repair")).length;
  return [
    { n: shapes.length, one: "shape", many: "shapes" },
    { n: using("plot"), one: "plot", many: "plots" },
    { n: using("obstacle"), one: "obstacle", many: "obstacles" },
    { n: using("unmarked"), one: "not marked", many: "not marked" },
    { n: using("left-out"), one: "left out", many: "left out" },
    { n: repairs, one: "repair", many: "repairs" },
  ].map(({ n, one, many }) => ({
    count: formatCount(n),
    label: n === 1 ? one : many,
  }));
}
