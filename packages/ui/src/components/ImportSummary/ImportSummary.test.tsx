import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Readiness } from "../Map/types.ts";
import type { ShapeFilter } from "../ShapeList/shape-filter.ts";
import { ImportSummary, type ImportSummaryProps } from "./ImportSummary.tsx";

function setup(readiness: Readiness, props: Partial<ImportSummaryProps> = {}) {
  const onFilter = vi.fn<(filter: ShapeFilter) => void>();
  const onImportAgain = vi.fn<() => void>();
  render(
    <ImportSummary
      shapes={[]}
      readiness={readiness}
      onFilter={onFilter}
      onImportAgain={onImportAgain}
      {...props}
    />,
  );
  const group = (name: string) =>
    within(screen.getByRole("group", { name })).getAllByRole("listitem");
  return { onFilter, onImportAgain, group };
}

describe("ImportSummary", () => {
  it("lists what stops the confirmation in the design's order, each line a way to its shapes", async () => {
    const { onFilter, group } = setup({
      blockers: [
        { kind: "no-height", count: 1 },
        { kind: "open-defect", count: 2 },
        { kind: "unanswered-match", count: 1 },
        { kind: "no-plot", count: 1 },
      ],
      notices: [
        { kind: "unmarked", count: 8 },
        { kind: "joined-plot", count: 1 },
      ],
    });
    expect(group("Before you confirm").map((item) => item.textContent)).toEqual(
      [
        "No plot marked yet",
        "2 open defects",
        "1 match to answer",
        "1 obstacle without a height",
      ],
    );
    expect(
      screen.queryByRole("button", { name: "No plot marked yet" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "2 open defects" }),
    );
    expect(onFilter).toHaveBeenLastCalledWith("open-defect");

    // A joined plot not accepted is good to know, and never stops anything.
    expect(group("Good to know").map((item) => item.textContent)).toEqual([
      "1 joined plot not accepted, so left out",
      "8 shapes not marked, so left out",
    ]);
    await userEvent.click(
      screen.getByRole("button", { name: "8 shapes not marked, so left out" }),
    );
    expect(onFilter).toHaveBeenLastCalledWith("unmarked");
  });

  it("says what is left when Confirm is pressed too soon, in the app's words", () => {
    setup(
      {
        blockers: [
          { kind: "open-defect", count: 2 },
          { kind: "no-type", count: 1 },
        ],
        notices: [{ kind: "unmarked", count: 3 }],
      },
      {
        blocked: true,
        labels: {
          "confirm.blocked.title": ({ n }) => `${String(n)} à régler`,
          "summary.label": "Résumé de l’import",
        },
      },
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "3 à régler2 open defects and 1 obstacle without a type. When you confirm, 3 shapes not marked will be left out.",
    );
    expect(
      screen.getByRole("region", { name: "Résumé de l’import" }),
    ).toBeInTheDocument();
  });

  it("says only that the site changed, when it did, and offers to import again", async () => {
    const { onImportAgain, group } = setup(
      {
        blockers: [
          { kind: "open-defect", count: 2 },
          { kind: "out-of-date", count: 1 },
        ],
        notices: [],
      },
      { blocked: true },
    );
    expect(group("Before you confirm").map((item) => item.textContent)).toEqual(
      ["The site changed after this import began"],
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "This import can’t be confirmed",
    );
    await userEvent.click(screen.getByRole("button", { name: "Import again" }));
    expect(onImportAgain).toHaveBeenCalledOnce();
  });

  it("says so when nothing stops the confirmation", () => {
    const { group } = setup({ blockers: [], notices: [] });
    expect(group("Before you confirm").map((item) => item.textContent)).toEqual(
      ["Nothing stops the confirmation"],
    );
  });
});
