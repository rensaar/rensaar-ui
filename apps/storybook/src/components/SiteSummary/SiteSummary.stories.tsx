import { useState } from "react";
import { SiteRevisions, SiteSummary } from "@rensaar/ui";
import { fn } from "storybook/test";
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
    setbackNotKnown: 26,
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
      <div className="w-canvas-inspector-width overflow-hidden rounded-lg border border-strong">
        <SiteSummary
          {...args}
          buildable={{
            area: BUILDABLE_AREA,
            shown: true,
            onShownChange: fn(),
          }}
        />
      </div>
      <div className="w-canvas-inspector-width overflow-hidden rounded-lg border border-strong">
        <SiteRevisions revisions={REVISIONS} onDownload={fn()} />
      </div>
    </div>
  ),
});

/** Plots that share no land, and nothing to flag. */
export const NothingToFlag = meta.story({
  args: {
    shapes: CONFIRMED.filter((s) => s.id === "plot-1" || s.id === "neem"),
    area: 28_000,
    selectedIds: [],
  },
});
