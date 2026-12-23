import { useState } from "react";
import {
  CanvasLegend,
  CanvasSlot,
  LayerSwatch,
  NorthArrow,
  ScaleBar,
} from "@rensaar/ui";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { LEGEND, PlanCanvas } from "../plan-drawing";
import { atDesktop, atMobile, atTablet } from "../viewports";

const OnCanvas = ({ start = 0 }: { start?: number }) => {
  const [bearing, setBearing] = useState(start);
  return (
    <PlanCanvas dots={15}>
      <CanvasSlot position="legend">
        <CanvasLegend items={LEGEND} />
        <div className="flex flex-col gap-2">
          <NorthArrow
            bearing={bearing}
            onReset={() => {
              setBearing(0);
            }}
          />
          <ScaleBar metresPerPixel={1.04} />
        </div>
      </CanvasSlot>
    </PlanCanvas>
  );
};

const meta = preview.meta({
  title: "Components/CanvasLegend",
  component: CanvasLegend,
  subcomponents: { LayerSwatch, ScaleBar, NorthArrow },
  args: { items: LEGEND },
  render: () => <OnCanvas />,
});

/** The approved CanvasLegend card, rebuilt from the components. */
export const Card = meta.story({});

export const Default = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Legend" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(5);
    await expect(
      canvas.getByRole("img", { name: "Scale: 100 metres" }),
    ).toBeVisible();
  },
});

/** Its heading closes and opens it, by keyboard too. */
export const OpenAndClose = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("button", { name: "Legend" });
    await expect(heading).toHaveAttribute("aria-expanded", "true");
    heading.focus();
    await userEvent.keyboard("{Enter}");
    await expect(heading).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("list")).toBeNull();
    // The heading stays, with the focus on it.
    await expect(heading).toBeVisible();
    await expect(heading).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(heading).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("list")).toBeVisible();
  },
});

/** On a narrow canvas the legend is a button. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    const button = await canvas.findByRole("button", { name: "Legend" });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("group", { name: "Legend" })).toBeNull();
    await userEvent.click(button);
    await expect(canvas.getByRole("group", { name: "Legend" })).toBeVisible();
  },
});

/** The view is turned. A click on the arrow turns north up again. */
export const Turned = meta.story({
  render: () => <OnCanvas start={30} />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Turn north up" }),
    );
    await waitFor(async () => {
      await expect(
        canvas.getByRole("button", { name: "North is up" }),
      ).toBeVisible();
    });
  },
});

export const Scales = meta.story({
  render: () => (
    <div className="flex flex-wrap items-end gap-4 bg-canvas p-4">
      {[0.1, 0.3, 1, 3, 6, 11].map((m) => (
        <ScaleBar key={m} metresPerPixel={m} />
      ))}
    </div>
  ),
});

export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
