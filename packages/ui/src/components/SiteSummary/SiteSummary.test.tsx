import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { SiteShape } from "../Map/types.ts";
import { type SiteRevision, SiteRevisions } from "./SiteRevisions.tsx";
import { SiteSummary } from "./SiteSummary.tsx";

const square = (id: string, name: string, more: Partial<SiteShape> = {}) =>
  ({
    id,
    name,
    use: "plot",
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [77, 14],
          [77.001, 14],
          [77.001, 14.001],
          [77, 14.001],
          [77, 14],
        ],
      ],
    },
    ...more,
  }) satisfies SiteShape;

const LINE: SiteShape = {
  id: "line",
  name: "132 kV line",
  use: "obstacle",
  obstacleType: "transmission-line",
  height: 28,
  current: "DC",
  geometry: {
    type: "LineString",
    coordinates: [
      [77, 14],
      [77.01, 14],
    ],
  },
};

describe("SiteSummary", () => {
  it("says the plots add up to more only when they share land", () => {
    const shapes = [square("a", "Plot 1"), square("b", "Plot 2")];
    const { rerender } = render(
      <SiteSummary shapes={shapes} area={12_000} outerEdge={440} />,
    );
    expect(screen.getByText(/the plots add up to 2\.4 ha/)).toBeVisible();
    rerender(<SiteSummary shapes={shapes} area={23_900} outerEdge={440} />);
    expect(screen.queryByText(/add up to/)).not.toBeInTheDocument();
  });

  it("selects a plot from its record", async () => {
    const onSelect = vi.fn();
    render(
      <SiteSummary
        shapes={[square("a", "Plot 1"), square("b", "Plot 2")]}
        area={24_000}
        outerEdge={440}
        selectedIds={["a"]}
        onSelect={onSelect}
      />,
    );
    expect(screen.getByRole("button", { name: "Plot 1" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(screen.getByRole("button", { name: "Plot 2" }));
    expect(onSelect).toHaveBeenCalledWith("b");
  });

  it("flags a line until its voltage is known", async () => {
    const onShow = vi.fn();
    const props = { area: 0, outerEdge: 0, setbackNotKnown: 26, onShow };
    const { rerender } = render(<SiteSummary shapes={[LINE]} {...props} />);
    expect(
      screen.getByText(/largest DC setback, 26 m, until/),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Show 132 kV line" }),
    );
    expect(onShow).toHaveBeenCalledWith("line");
    rerender(<SiteSummary shapes={[{ ...LINE, voltage: 132 }]} {...props} />);
    expect(screen.queryByText(/voltage not known/)).not.toBeInTheDocument();
  });
});

describe("SiteRevisions", () => {
  const revisions: SiteRevision[] = [
    {
      number: 1,
      time: "2 Dec 2026, 09:18",
      by: "Arun Patra",
      file: {
        name: "boundary.kml",
        type: "KML",
        size: 38_000,
        coordinateSystem: "WGS 84",
      },
    },
    { number: 2, time: "10 Dec 2026, 11:05", by: "Kavya S.", editedFrom: 1 },
  ];

  it("puts the newest first, and only it is current", () => {
    render(<SiteRevisions revisions={revisions} onDownload={vi.fn()} />);
    const [first, second] = screen.getAllByRole("listitem");
    expect(first).toHaveTextContent(
      /Revision 2.*Current.*Edited from revision 1/,
    );
    expect(second).not.toHaveTextContent("Current");
  });

  it("offers the original file only where there is one", async () => {
    const onDownload = vi.fn();
    render(<SiteRevisions revisions={revisions} onDownload={onDownload} />);
    const [edited, uploaded] = screen.getAllByRole("listitem");
    if (!edited || !uploaded) throw new Error("two revisions expected");
    expect(within(edited).queryByRole("button")).not.toBeInTheDocument();
    await userEvent.click(
      within(uploaded).getByRole("button", {
        name: "Download boundary.kml, the original file of revision 1",
      }),
    );
    expect(onDownload).toHaveBeenCalledWith(revisions[0]);
  });
});
