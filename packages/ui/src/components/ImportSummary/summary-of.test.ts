import { describe, expect, it } from "vitest";
import type { SiteShape } from "../Map/types.ts";
import { importTotals } from "./summary-of.ts";

const shape = (id: string, more: Partial<SiteShape>): SiteShape => ({
  id,
  name: id,
  use: "plot",
  geometry: { type: "Point", coordinates: [77, 14] },
  ...more,
});
const kinds = (shapes: SiteShape[]) =>
  importTotals(shapes).blockers.map((blocker) => blocker.kind);

describe("importTotals", () => {
  it("is stopped by each thing that needs an answer, and by having no plot", () => {
    expect(kinds([shape("a", {})])).toEqual([]);
    expect(kinds([shape("a", { statuses: ["defect"] })])).toEqual(["defect"]);
    expect(kinds([shape("a", { change: "match" })])).toEqual(["match"]);
    expect(
      kinds([
        shape("a", {}),
        shape("b", { use: "obstacle", obstacleType: "tree" }),
      ]),
    ).toEqual(["facts"]);
    expect(kinds([shape("a", { use: "left-out" })])).toEqual(["plot"]);
  });

  it("lets a problem go with the shape that is left out", () => {
    expect(
      kinds([
        shape("a", {}),
        shape("b", { use: "left-out", statuses: ["defect"] }),
        shape("c", { use: "unmarked", statuses: ["defect"] }),
      ]),
    ).toEqual([]);
  });

  it("takes a height of 0 as an answer", () => {
    expect(
      kinds([
        shape("a", {}),
        shape("b", { use: "obstacle", obstacleType: "road", height: 0 }),
      ]),
    ).toEqual([]);
  });
});
