import { formatArea, formatCount } from "../Map/describe.ts";
import { statusesOf } from "../Map/map-data.ts";
import type { SiteShape } from "../Map/types.ts";
import {
  countOf,
  passes,
  type ShapeFilter,
} from "../ShapeList/shape-filter.ts";

/** One kind of thing that stops the confirmation. */
export interface ImportBlocker {
  kind: "defect" | "match" | "facts" | "joined" | "plot";
  /** "2 open defects". */
  text: string;
  /** What the list shows to deal with it. */
  filter: ShapeFilter;
}

export interface ImportTotals {
  /** "1,284" "shapes", then plots, obstacles and the rest, in that order. */
  counts: { count: string; label: string }[];
  blockers: ImportBlocker[];
  /** "2 plots overlap · 0.40 ha", or nothing. */
  overlap: string | undefined;
  unmarked: number;
}

function lacking(shapes: readonly SiteShape[]): string {
  const noType = shapes.some((shape) => !shape.obstacleType);
  const noHeight = shapes.some((shape) => shape.height === undefined);
  return [noType ? "type" : "", noHeight ? "height" : ""]
    .filter(Boolean)
    .join(" or ");
}

/** What a draft holds, and what is left to do before it can be confirmed. */
export function importTotals(shapes: readonly SiteShape[]): ImportTotals {
  const only = (filter: ShapeFilter) =>
    shapes.filter((shape) => passes(shape, filter));
  const plots = only("plot");
  const unmarked = only("unmarked").length;
  const repairs = shapes.filter((s) => statusesOf(s).includes("repair")).length;
  const counts = [
    { n: shapes.length, label: shapes.length === 1 ? "shape" : "shapes" },
    { n: plots.length, label: plots.length === 1 ? "plot" : "plots" },
    { n: only("obstacle").length, label: "obstacles" },
    { n: unmarked, label: "not marked" },
    { n: only("left-out").length, label: "left out" },
    { n: repairs, label: "repairs" },
  ].map(({ n, label }) => ({
    count: formatCount(n),
    label: n === 1 ? label.replace(/(obstacle|repair)s$/, "$1") : label,
  }));

  const defects = only("defect").length;
  const matches = only("match").length;
  const facts = only("facts");
  const joined = only("joined").length;
  const blockers: ImportBlocker[] = [];
  if (defects > 0)
    blockers.push({
      kind: "defect",
      text: countOf(defects, "open defect"),
      filter: "defect",
    });
  if (matches > 0)
    blockers.push({
      kind: "match",
      text: `${countOf(matches, "match", "matches")} to answer`,
      filter: "match",
    });
  if (facts.length > 0)
    blockers.push({
      kind: "facts",
      text: `${countOf(facts.length, "obstacle")} without a ${lacking(facts)}`,
      filter: "facts",
    });
  if (joined > 0)
    blockers.push({
      kind: "joined",
      text: `${countOf(joined, "joined plot")} to check`,
      filter: "joined",
    });
  if (plots.length === 0)
    blockers.push({ kind: "plot", text: "No plot", filter: "all" });

  // Each overlap is on both plots, and counts once.
  const shared = new Map<string, number>();
  for (const plot of plots)
    for (const other of plot.overlaps ?? [])
      shared.set([plot.id, other.id].sort().join("\n"), other.area);
  const overlapping = only("overlap").length;
  const land = [...shared.values()].reduce((sum, area) => sum + area, 0);
  return {
    counts,
    blockers,
    overlap:
      overlapping > 0
        ? `${countOf(overlapping, "plot")} ${overlapping === 1 ? "overlaps" : "overlap"} · ${formatArea(land)}`
        : undefined,
    unmarked,
  };
}
