import { useState } from "react";
import { SiteRevisions, SiteSummary } from "@rensaar/ui";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import {
  BUILDABLE_AREA,
  CONFIRMED,
  OUTER_EDGE,
  REVISIONS,
  SITE_AREA,
} from "../../pages/site-data";

const meta = preview.meta({
  title: "Components/SiteSummary",
  component: SiteSummary,
  subcomponents: { SiteRevisions },
  args: {
    shapes: CONFIRMED,
    area: SITE_AREA,
    outerEdge: OUTER_EDGE,
    selectedIds: ["plot-2"],
    onClear: fn(),
    setbackOf: () => "Default for a building",
    onSelect: fn(),
    onShow: fn(),
    onEditFacts: fn(),
  },
  render: function Summary(args) {
    const [shown, setShown] = useState(false);
    return (
      <SiteSummary
        {...args}
        buildable={{
          area: BUILDABLE_AREA,
          shown,
          onShownChange: setShown,
        }}
        className="w-canvas-inspector-width"
      />
    );
  },
});

/** The approved SiteSummary card: what the site holds, and how it came to be. */
export const Card = meta.story({
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="flex flex-wrap items-start gap-5">
      {[[], ["pump-house"], ["plot-2"]].map((selectedIds) => (
        <div
          key={selectedIds.join() || "none"}
          className="w-canvas-inspector-width overflow-hidden rounded-lg border border-strong"
        >
          <SiteSummary
            {...args}
            selectedIds={selectedIds}
            buildable={{
              area: BUILDABLE_AREA,
              shown: true,
              onShownChange: fn(),
            }}
          />
        </div>
      ))}
      <div className="w-canvas-inspector-width overflow-hidden rounded-lg border border-strong">
        <SiteRevisions revisions={REVISIONS} onDownload={fn()} />
      </div>
    </div>
  ),
});

/** An obstacle selected on the map: its record first, and its row in its open group. */
export const ObstacleSelected = meta.story({
  args: { selectedIds: ["pump-house"] },
  render: function Selected(args) {
    const [selectedIds, setSelectedIds] = useState(args.selectedIds);
    return (
      <SiteSummary
        {...args}
        selectedIds={selectedIds}
        onSelect={(id) => {
          setSelectedIds([id]);
        }}
        onClear={() => {
          setSelectedIds([]);
        }}
        className="w-canvas-inspector-width"
      />
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = () => c.getByRole("button", { name: /^Pump house/ });
    const record = () => c.queryByRole("region", { name: "Selected obstacle" });
    await expect(row()).toHaveAttribute("aria-pressed", "true");
    await expect(record()).toHaveTextContent("Default for a building");
    // The record takes its own button with it: the focus goes to the row.
    await userEvent.click(c.getByRole("button", { name: "Clear selection" }));
    await waitFor(() => expect(record()).toBeNull());
    await expect(row()).toHaveFocus();
    await expect(row()).toHaveAttribute("aria-pressed", "false");
    await userEvent.keyboard("{Enter}");
    await expect(record()).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(record()).toBeNull());
    await userEvent.click(row());
  },
});

/** Plots that share no land, and nothing to flag. */
export const NothingToFlag = meta.story({
  args: {
    shapes: CONFIRMED.filter((s) => s.id === "plot-1" || s.id === "neem"),
    area: 28_000,
    selectedIds: [],
  },
});
