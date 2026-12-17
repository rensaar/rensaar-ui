import { useState } from "react";
import {
  MapSwatch,
  type MapView,
  SiteMap,
  type SiteMapProps,
} from "@rensaar/ui";
import preview from "../../../.storybook/preview";
import { manyShapes, STATES } from "./map-states";
import { area, SITE } from "./site-demo";

const Example = ({
  selectedIds: start,
  view: shown,
  ...props
}: SiteMapProps) => {
  const [selectedIds, setSelectedIds] = useState<readonly string[]>(start);
  const [view, setView] = useState<MapView>(shown ?? "use");
  return (
    <SiteMap
      onViewChange={setView}
      {...props}
      view={view}
      selectedIds={selectedIds}
      onSelectedIdsChange={setSelectedIds}
    />
  );
};

const meta = preview.meta({
  title: "Components/Map",
  component: SiteMap,
  subcomponents: { MapSwatch },
  parameters: { bleed: true },
  args: {
    shapes: SITE,
    selectedIds: [],
    onSelectedIdsChange: () => undefined,
    className: "h-dvh",
  },
  render: (args) => <Example {...args} />,
});

/** The approved Map card, on the plain ground. */
export const Card = meta.story({ args: { selectedIds: ["plot-2"] } });

// One story for each row of the MapStates card.

export const Plot = meta.story({ args: STATES.plot });
/** Each plot keeps its own edge, and an overlap shows as a darker tint. */
export const PlotsOverlapping = meta.story({ args: STATES.plotsOverlapping });
export const ObstacleArea = meta.story({ args: STATES.obstacleArea });
export const ObstacleLine = meta.story({ args: STATES.obstacleLine });
export const ObstaclePoint = meta.story({ args: STATES.obstaclePoint });
export const NotMarked = meta.story({ args: STATES.notMarked });
export const LeftOut = meta.story({ args: STATES.leftOut });
export const Selected = meta.story({ args: STATES.selected });
export const OpenDefect = meta.story({ args: STATES.openDefect });
export const Repair = meta.story({ args: STATES.repair });
export const VoltageNotKnown = meta.story({ args: STATES.voltageNotKnown });
export const JoinedPlot = meta.story({ args: STATES.joinedPlot });
export const Added = meta.story({ args: STATES.added });
export const Removed = meta.story({ args: STATES.removed });
export const Corrected = meta.story({ args: STATES.corrected });
export const ProposedMatch = meta.story({ args: STATES.proposedMatch });
export const ObstacleWithAProblem = meta.story({
  args: STATES.obstacleWithAProblem,
});
export const BuildableArea = meta.story({ args: STATES.buildableArea });

const MANY = manyShapes();
/** 15,672 shapes: far out, the ones not marked yet are a quiet texture. */
export const Overview = meta.story({ args: { shapes: MANY } });

/** Choosing the shape that replaces another. */
export const Picking = meta.story({
  args: {
    pick: {
      prompt: "Choose the shape that replaces Plot 2",
      current: {
        geometry: area([
          [490, 76],
          [720, 92],
          [712, 262],
          [496, 268],
        ]),
        label: "Plot 2 now",
      },
      tagOf: (shape) => `${shape.name} · 91%`,
      onPick: () => undefined,
      onCancel: () => undefined,
    },
  },
});
