import { formatCount } from "../Map/describe.ts";
import type { SiteWords } from "../Map/site-words.ts";
import type {
  BlockerKind,
  NoticeKind,
  Readiness,
  SiteShape,
} from "../Map/types.ts";

/** A narrower filter: one blocker or notice kind that has shapes, from the import summary. */
export type NarrowFilter = Exclude<
  BlockerKind | NoticeKind,
  "out-of-date" | "no-plot" | "unmarked" | "removed"
>;

/**
 * What the list shows. The first six have a button. "to-resolve" and the
 * narrower filters list the shapes the app found for them.
 */
export type ShapeFilter =
  | "all"
  | "unmarked"
  | "plot"
  | "obstacle"
  | "left-out"
  | "to-resolve"
  | NarrowFilter;

/** The filters the list can work out from the shapes' use. */
export type UseFilter = "all" | "unmarked" | "plot" | "obstacle" | "left-out";

export const isUseFilter = (filter: ShapeFilter): filter is UseFilter =>
  filter === "all" ||
  filter === "unmarked" ||
  filter === "plot" ||
  filter === "obstacle" ||
  filter === "left-out";

export const passes = (shape: SiteShape, filter: UseFilter): boolean =>
  filter === "all" || shape.use === filter;

export const FILTERS = [
  "all",
  "unmarked",
  "plot",
  "obstacle",
  "left-out",
  "to-resolve",
] as const;

const BLOCKERS: readonly NarrowFilter[] = [
  "open-defect",
  "unanswered-match",
  "no-type",
  "no-height",
];

/** The button that is on while a narrower filter is. */
export const buttonOf = (filter: ShapeFilter): (typeof FILTERS)[number] =>
  isUseFilter(filter) || filter === "to-resolve"
    ? filter
    : BLOCKERS.includes(filter)
      ? "to-resolve"
      : "unmarked";

/** How many shapes the app says are behind a filter it works out. */
export function readinessCount(
  readiness: Readiness | undefined,
  filter: "to-resolve" | NarrowFilter,
): number | undefined {
  if (!readiness) return undefined;
  const all = [...readiness.blockers, ...readiness.notices];
  const kinds = filter === "to-resolve" ? BLOCKERS : [filter];
  return all
    .filter(({ kind }) => (kinds as readonly string[]).includes(kind))
    .reduce((sum, { count }) => sum + count, 0);
}

const KEY = {
  all: "all",
  unmarked: "notMarked",
  plot: "plots",
  obstacle: "obstacles",
  "left-out": "leftOut",
  "to-resolve": "toResolve",
  "open-defect": "openDefect",
  "unanswered-match": "unansweredMatch",
  "no-type": "noType",
  "no-height": "noHeight",
  "split-plot": "splitPlot",
  "line-to-check": "lineToCheck",
  "joined-plot": "joinedPlot",
} as const satisfies Record<ShapeFilter, string>;

/** A filter's words: its button or chip, what it found, empty, and in a search. */
export const filterWords = (words: SiteWords, filter: ShapeFilter) => {
  const key = KEY[filter];
  return {
    chip: words[`filter.${key}.chip`],
    found: (n: number) => words[`filter.${key}.found`]({ n }),
    empty: words[`filter.${key}.empty`],
    match: words[`filter.${key}.match`],
  };
};

/** "1 point", "3 shapes", for what a search found. */
export const countOf = (n: number, one: string, many = `${one}s`): string =>
  `${formatCount(n)} ${n === 1 ? one : many}`;
