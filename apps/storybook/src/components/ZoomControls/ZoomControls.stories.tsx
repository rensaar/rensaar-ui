import { CanvasSlot, ZoomControls } from "@rensaar/ui";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { DemoZoom } from "../canvas-demo";
import { PlanCanvas } from "../plan-drawing";
import { atDesktop, atMobile, atTablet } from "../viewports";

const OnCanvas = ({ start }: { start?: number }) => (
  <PlanCanvas dots={21}>
    <CanvasSlot position="zoom">
      <DemoZoom start={start} />
    </CanvasSlot>
  </PlanCanvas>
);

const none = () => undefined;
const meta = preview.meta({
  title: "Components/ZoomControls",
  component: ZoomControls,
  args: {
    value: 100,
    onValueChange: none,
    onZoomIn: none,
    onZoomOut: none,
    onFit: none,
  },
  render: () => <OnCanvas />,
});

/** The approved ZoomControls card, with its menu open. */
export const Card = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Zoom 100%/ }));
    const menu = await screen.findByRole("menu", { name: "Zoom level" });
    const group = canvas.getByRole("group", { name: "Zoom", hidden: true });
    // The menu lines up with the whole group, not with the figure.
    await waitFor(async () => {
      await expect(
        Math.abs(
          menu.getBoundingClientRect().right -
            group.getBoundingClientRect().right,
        ),
      ).toBeLessThan(1.5);
    });
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Zoom in (+)" }));
    const value = canvas.getByRole("button", {
      name: "Zoom 125%, choose a level",
    });
    await expect(value).toHaveTextContent("125%");
    await userEvent.click(value);
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: "50%" }),
    );
    await expect(value).toHaveTextContent("50%");
    await userEvent.click(canvas.getByRole("button", { name: /^Fit to site/ }));
    await expect(value).toHaveTextContent("100%");
  },
});

/** Zoom in stops at the largest level. */
export const AtTheLimit = meta.story({
  render: () => <OnCanvas start={400} />,
  play: async ({ canvas }) => {
    const zoomIn = canvas.getByRole("button", { name: "Zoom in (+)" });
    await expect(zoomIn).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(zoomIn);
    await expect(canvas.getByText("400%")).toBeVisible();
  },
});

/** A column, without the level: people pinch. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    await waitFor(async () => {
      await expect(canvas.getAllByRole("button")).toHaveLength(3);
    });
    const [zoomIn, zoomOut, fit] = canvas.getAllByRole("button");
    await expect(zoomIn).toHaveAccessibleName("Zoom in (+)");
    await expect(zoomOut).toHaveAccessibleName("Zoom out (−)");
    await expect(fit).toHaveAccessibleName(/^Fit to site/);
    await expect(zoomIn?.getBoundingClientRect().left).toBe(
      fit?.getBoundingClientRect().left,
    );
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
