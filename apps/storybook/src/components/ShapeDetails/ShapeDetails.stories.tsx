import { type ComponentProps, useState } from "react";
import {
  ChoosingMatch,
  CrossingBoundary,
  JoinedPlot,
  OpenBoundary,
  OtherDefect,
  ProposedMatch,
  RepairDone,
  ShapeDetails,
  ShapeProblem,
  type SiteShape,
} from "@rensaar/ui";
import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { REVIEW } from "../Map/review-demo";

const none = () => undefined;
const shape = (id: string): SiteShape => {
  const found = REVIEW.find((s) => s.id === id);
  if (!found) throw new Error(`No shape ${id}`);
  return found;
};

/** Details that keep their own facts, as a page's draft would. */
function Example({
  shapes,
  onChange,
  ...props
}: ComponentProps<typeof ShapeDetails>) {
  const [own, setOwn] = useState(shapes);
  return (
    <ShapeDetails
      onShow={none}
      {...props}
      shapes={own}
      onChange={(facts) => {
        setOwn(own.map((s) => ({ ...s, ...facts })));
        onChange(facts);
      }}
      className="w-canvas-inspector-width max-w-full rounded-lg border"
    />
  );
}

const match = (
  <ProposedMatch
    current="Plot 2"
    overlap={0.92}
    onConfirm={none}
    onChooseAnother={none}
    onMarkAsNew={none}
  />
);
const open = (
  <OpenBoundary
    gap={140}
    limit={100}
    onShow={none}
    onClose={none}
    onLeaveOut={none}
  />
);
const repaired = (
  <RepairDone
    repair={{ kind: "loop", area: 0.6 }}
    onShow={none}
    onUndo={none}
  />
);

const meta = preview.meta({
  title: "Components/ShapeDetails",
  component: ShapeDetails,
  subcomponents: {
    ShapeProblem,
    OpenBoundary,
    CrossingBoundary,
    RepairDone,
    ProposedMatch,
    ChoosingMatch,
    JoinedPlot,
    OtherDefect,
  },
  args: { shapes: [shape("plot-2")], onChange: fn(), onAnnounce: fn() },
  render: (args) => <Example {...args} />,
});

/** The approved ShapeDetails card, rebuilt from the components. */
export const Card = meta.story({
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="flex flex-wrap items-start gap-5">
      <Example {...args} match={match} />
      <Example {...args} shapes={[shape("power-line")]} />
      <Example {...args} shapes={[{ ...shape("canal"), width: 6 }]} />
      <Example
        {...args}
        shapes={[shape("polygon-0412")]}
        problems={
          <>
            {open}
            {repaired}
          </>
        }
      />
    </div>
  ),
});

/** A type change clears what no longer applies, says so, and can be undone. */
export const ChangingTheType = meta.story({
  args: { shapes: [shape("power-line")] },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("textbox", { name: "Voltage" })).toBeDisabled();
    await userEvent.selectOptions(
      c.getByRole("combobox", { name: "Type" }),
      "Canal",
    );
    await expect(
      c.queryByRole("textbox", { name: "Voltage" }),
    ).not.toBeInTheDocument();
    await expect(c.getByRole("textbox", { name: /^Width/ })).toBeVisible();
    await expect(
      c.getByText(/^Changed from transmission line\./),
    ).toBeVisible();
  },
});

/** A boundary that crosses itself: the larger part is chosen first. */
export const KeepingAPart = meta.story({
  args: {
    shapes: [{ ...shape("polygon-0413"), statuses: ["defect"] }],
    problems: (
      <CrossingBoundary
        parts={[
          { id: "a", letter: "A", area: 124_000 },
          { id: "b", letter: "B", area: 16_000 },
        ]}
        limit={1}
        onShow={none}
        onKeep={none}
        onLeaveOut={none}
      />
    ),
  },
});

/** A plot joined from points, until someone accepts it. */
export const Joined = meta.story({
  args: {
    shapes: [
      {
        ...shape("plot-3"),
        name: "Joined plot",
        statuses: ["to-check"],
        joinedFrom: Array.from({ length: 12 }, (_, i) => `bp-${String(i)}`),
      },
    ],
    joined: (
      <JoinedPlot
        first="BP-01"
        last="BP-12"
        closing={84}
        onAccept={none}
        onChangePoints={none}
        onLeaveOut={none}
      />
    ),
  },
});

/** A defect that can't be repaired here: the reason, and Leave out as the only way on. */
export const CantBeFixed = meta.story({
  args: {
    shapes: [{ ...shape("polygon-0413"), use: "plot", statuses: ["defect"] }],
    marks: [],
    problems: (
      <OtherDefect
        reason="hole-cannot-be-cut"
        onShow={none}
        onLeaveOut={none}
      />
    ),
  },
});

/** A hole whose edge encloses no area: the API sends no limit, so none is named. */
export const HoleWithNoArea = meta.story({
  args: {
    shapes: [{ ...shape("polygon-0413"), use: "plot", statuses: ["defect"] }],
    marks: [],
    problems: (
      <OtherDefect reason="loop-in-a-hole" onShow={none} onLeaveOut={none} />
    ),
  },
});

/** A point can't be a plot: Plot stays shown, turned off, with the API's reason. */
export const MarkOff = meta.story({
  args: {
    shapes: [{ ...shape("neem"), use: "unmarked" }],
    marks: ["obstacle"],
    markOff: "pointNotPlot",
  },
});

/** A line matched by distance, up to 10 m, in place of overlap. */
export const MatchByDistance = meta.story({
  args: {
    shapes: [shape("power-line")],
    match: (
      <ProposedMatch
        current="132 kV line"
        distance={3.2}
        onConfirm={none}
        onChooseAnother={none}
        onMarkAsNew={none}
      />
    ),
  },
});

/** Another shape is being chosen for the match. */
export const Choosing = meta.story({
  args: { match: <ChoosingMatch current="Plot 2" onCancel={none} /> },
});

/** Several selected: what they share, and "Mixed" where they differ. */
export const Several = meta.story({
  args: { shapes: [shape("pump-house"), shape("neem"), shape("canal")] },
});

/** Nothing selected. */
export const Nothing = meta.story({ args: { shapes: [] } });
