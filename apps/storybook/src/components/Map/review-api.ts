import type {
  BlockerKind,
  NoticeKind,
  Readiness,
  ShapeFilter,
  SiteShape,
} from "@rensaar/ui";

// What the app's API answers about a draft. The library shows it and works
// none of it out; the stories and the demo page ask here instead.

// A removed plot or obstacle has no shape in the draft: the API counts it
// from the changes list, so the demo is told how many.
type Kind = Exclude<
  BlockerKind | NoticeKind,
  "out-of-date" | "no-plot" | "removed"
>;

const used = (shape: SiteShape) =>
  shape.use === "plot" || shape.use === "obstacle";

/** Which shapes are behind each kind. */
const RULES: Record<Kind, (shape: SiteShape) => boolean> = {
  "open-defect": (s) => used(s) && s.statuses?.includes("defect") === true,
  "unanswered-match": (s) => s.use !== "left-out" && s.change === "match",
  "no-type": (s) => s.use === "obstacle" && s.obstacleType === undefined,
  "no-height": (s) => s.use === "obstacle" && s.height === undefined,
  // The demo files have no split plots.
  "split-plot": () => false,
  "line-to-check": (s) =>
    s.use === "obstacle" &&
    s.obstacleType === "transmission-line" &&
    s.voltage === undefined,
  "joined-plot": (s) =>
    s.use === "plot" &&
    s.joinedFrom !== undefined &&
    s.statuses?.includes("to-check") === true,
  unmarked: (s) => s.use === "unmarked",
};

const BLOCKERS = [
  "open-defect",
  "unanswered-match",
  "no-type",
  "no-height",
] as const;
const NOTICES = [
  "split-plot",
  "line-to-check",
  "joined-plot",
  "unmarked",
] as const;

const count = (shapes: readonly SiteShape[], kind: Kind) =>
  shapes.filter(RULES[kind]).length;

/** What stops the confirmation, and what is good to know. */
export function readinessOf(
  shapes: readonly SiteShape[],
  { outOfDate = false, removed = 0 } = {},
): Readiness {
  const plots = shapes.some((shape) => shape.use === "plot");
  return {
    blockers: [
      ...(outOfDate ? [{ kind: "out-of-date" as const, count: 1 }] : []),
      ...(plots ? [] : [{ kind: "no-plot" as const, count: 1 }]),
      ...BLOCKERS.map((kind) => ({ kind, count: count(shapes, kind) })),
    ].filter(({ count }) => count > 0),
    notices: [
      { kind: "removed" as const, count: removed },
      ...NOTICES.map((kind) => ({ kind, count: count(shapes, kind) })),
    ].filter(({ count }) => count > 0),
  };
}

/** The shapes behind To resolve or a narrower filter; nothing for the rest. */
export function idsFor(
  shapes: readonly SiteShape[],
  filter: ShapeFilter,
): string[] | undefined {
  const kinds: readonly Kind[] | undefined =
    filter === "to-resolve"
      ? BLOCKERS
      : filter in RULES && filter !== "unmarked"
        ? [filter as Kind]
        : undefined;
  if (!kinds) return undefined;
  return shapes
    .filter((shape) => kinds.some((kind) => RULES[kind](shape)))
    .map((shape) => shape.id);
}
