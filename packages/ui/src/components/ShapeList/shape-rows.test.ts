import { describe, expect, it } from "vitest";
import type { SiteShape } from "../Map/types.ts";
import { rowsOf, treeOf } from "./shape-rows.ts";

const shape = (
  name: string,
  folder: string[],
  more: Partial<SiteShape> = {},
): SiteShape => ({
  id: name,
  name,
  folder,
  use: "plot",
  geometry: { type: "Point", coordinates: [77, 14] },
  ...more,
});

const SHAPES = [
  shape("A", ["Land"]),
  shape("B", ["Land"], { statuses: ["repair"] }),
  shape("C", ["Land"], { statuses: ["defect"] }),
  shape("D", ["Land"], { change: "match" }),
  shape("E", ["Land", "Old"]),
  shape("F", []),
];
const names = (isOpen: () => boolean) =>
  rowsOf(treeOf(SHAPES), isOpen).map((row) =>
    row.kind === "folder" ? `${row.name}/` : row.shape.name,
  );

describe("rowsOf", () => {
  it("puts what needs an answer first in its folder, and keeps the file's order", () => {
    expect(names(() => true)).toEqual([
      "Land/",
      "Old/",
      "E",
      "C",
      "D",
      "A",
      "B",
      "F",
    ]);
  });

  it("keeps a closed folder's shapes, at any depth, for its checkbox", () => {
    const rows = rowsOf(treeOf(SHAPES), () => false);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ kind: "folder", of: 2, position: 1 });
    expect(rows[0]?.kind === "folder" && [...rows[0].ids].sort()).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
    ]);
  });
});
