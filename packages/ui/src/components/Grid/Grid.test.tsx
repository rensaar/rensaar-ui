import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Grid, GridCell } from "./Grid.tsx";

describe("Grid", () => {
  it("has 4 / 8 / 12 columns with the viewport's gutters", () => {
    render(<Grid data-testid="g" />);
    expect(screen.getByTestId("g")).toHaveClass(
      "grid",
      "grid-cols-4",
      "tablet:grid-cols-8",
      "desktop:grid-cols-12",
      "gap-gutter-mobile",
      "tablet:gap-gutter-tablet",
      "desktop:gap-gutter-desktop",
    );
  });

  it.each([
    [undefined, ["col-span-full", "tablet:col-span-4", "desktop:col-span-4"]],
    [3, ["col-span-full", "tablet:col-span-4", "desktop:col-span-3"]],
    [6, ["col-span-full", "desktop:col-span-6"]],
    [8, ["col-span-full", "desktop:col-span-8"]],
    [12, ["col-span-full"]],
  ] as const)("a cell of span %s spans like bundle.css", (span, classes) => {
    render(<GridCell data-testid="c" span={span} />);
    const cell = screen.getByTestId("c");
    expect(cell).toHaveClass(...classes);
    if (span !== undefined && span >= 6) {
      expect(cell.className).not.toContain("tablet:col-span-4");
    }
  });
});
