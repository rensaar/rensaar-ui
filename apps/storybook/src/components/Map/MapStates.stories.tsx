import { SiteMap } from "@rensaar/ui";
import preview from "../../../.storybook/preview";
import { Example } from "./map-example";
import { STATES } from "./map-states";

/**
 * One story for each row of the MapStates card, to look at. They are not run
 * as tests: no check in a story can see what the map draws, and the map's
 * controls are checked by the stories in Map.stories.tsx (docs/TESTING.md).
 */
const meta = preview.meta({
  title: "Components/Map states",
  tags: ["!test"],
  component: SiteMap,
  parameters: { bleed: true },
  args: {
    selectedIds: [],
    onSelectedIdsChange: () => undefined,
    className: "h-dvh",
  },
  render: (args) => <Example {...args} />,
});

export const Plot = meta.story({ args: STATES.plot });
/** Each plot keeps its own edge, and an overlap shows as a darker tint. */
export const PlotsOverlapping = meta.story({ args: STATES.plotsOverlapping });
export const ObstacleArea = meta.story({ args: STATES.obstacleArea });
export const ObstacleLine = meta.story({ args: STATES.obstacleLine });
/** One line in three parts: one label and one selection, gaps not drawn. */
export const LineInParts = meta.story({ args: STATES.lineInParts });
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
