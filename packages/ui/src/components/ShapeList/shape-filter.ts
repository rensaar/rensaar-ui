import { formatCount } from "../Map/describe.ts";
import { lacksFacts, statusesOf } from "../Map/map-data.ts";
import type { SiteShape } from "../Map/types.ts";

/** What the list shows. The first six have a button; the rest come from a link. */
export type ShapeFilter =
  | "all"
  | "unmarked"
  | "plot"
  | "obstacle"
  | "left-out"
  | "problem"
  /** One kind of problem, from the import summary. */
  | "defect"
  | "match"
  | "facts"
  | "joined"
  /** Plots that overlap. */
  | "overlap";

export const passes = (shape: SiteShape, filter: ShapeFilter): boolean => {
  switch (filter) {
    case "all":
      return true;
    case "problem":
      // Leaving a shape out settles whatever was wrong with it.
      return (
        shape.use !== "left-out" &&
        (shape.change === "match" ||
          statusesOf(shape).some((status) => status !== "repair"))
      );
    case "defect":
      // Only in shapes that are used: the rest are left out anyway.
      return (
        (shape.use === "plot" || shape.use === "obstacle") &&
        statusesOf(shape).includes("defect")
      );
    case "match":
      return shape.use !== "left-out" && shape.change === "match";
    case "facts":
      return lacksFacts(shape);
    case "joined":
      return (
        shape.use === "plot" &&
        shape.joinedFrom !== undefined &&
        statusesOf(shape).includes("to-check")
      );
    case "overlap":
      return shape.use === "plot" && (shape.overlaps?.length ?? 0) > 0;
    default:
      return shape.use === filter;
  }
};

export const FILTERS = [
  { value: "all", label: "All" },
  { value: "unmarked", label: "Not marked" },
  { value: "plot", label: "Plots" },
  { value: "obstacle", label: "Obstacles" },
  { value: "left-out", label: "Left out" },
  { value: "problem", label: "Problems" },
] as const;

/** The button that is on while a narrower filter is. */
export const buttonOf = (filter: ShapeFilter) => {
  switch (filter) {
    case "defect":
    case "match":
    case "facts":
    case "joined":
      return "problem";
    case "overlap":
      return "plot";
    default:
      return filter;
  }
};

/** "1 plot", "3 plots". */
export const countOf = (n: number, one: string, many = `${one}s`): string =>
  `${formatCount(n)} ${n === 1 ? one : many}`;

/** What a filter found, in words: "2 open defects". */
export function found(filter: ShapeFilter, n: number): string {
  switch (filter) {
    case "all":
      return countOf(n, "shape");
    case "unmarked":
      return `${formatCount(n)} not marked`;
    case "plot":
      return countOf(n, "plot");
    case "obstacle":
      return countOf(n, "obstacle");
    case "left-out":
      return `${formatCount(n)} left out`;
    case "problem":
      return `${countOf(n, "shape")} with a problem`;
    case "defect":
      return `${countOf(n, "shape")} with an open defect`;
    case "match":
      return `${countOf(n, "match", "matches")} to answer`;
    case "facts":
      return `${countOf(n, "obstacle")} without a type or height`;
    case "joined":
      return `${countOf(n, "joined plot")} to check`;
    case "overlap":
      return `${countOf(n, "plot")} overlapping`;
  }
}

/** What a search looked among: "No shapes left out match “Pump”". */
export const NAMES: Record<ShapeFilter, string> = {
  all: "shapes",
  unmarked: "shapes not marked",
  plot: "plots",
  obstacle: "obstacles",
  "left-out": "shapes left out",
  problem: "shapes with a problem",
  defect: "shapes with an open defect",
  match: "matches to answer",
  facts: "obstacles without a type or height",
  joined: "joined plots to check",
  overlap: "overlapping plots",
};

/** What an empty list means. */
export const EMPTY: Record<ShapeFilter, string> = {
  all: "No shapes in this file",
  unmarked: "Every shape is marked",
  plot: "No plots yet",
  obstacle: "No obstacles yet",
  "left-out": "Nothing left out",
  problem: "No problems left",
  defect: "No open defects",
  match: "No matches to answer",
  facts: "Every obstacle has a type and a height",
  joined: "No joined plots to check",
  overlap: "No plots overlap",
};
