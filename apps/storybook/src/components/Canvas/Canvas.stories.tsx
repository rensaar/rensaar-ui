import { Canvas, CanvasSlot } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { DemoToolbar, DemoZoom } from "../canvas-demo";
import { rgb } from "../checks";
import { PlanCanvas } from "../plan-drawing";
import { atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Canvas",
  component: Canvas,
  subcomponents: { CanvasSlot },
  render: () => (
    <PlanCanvas dots={24} data-testid="canvas">
      <CanvasSlot position="tools">
        <DemoToolbar />
      </CanvasSlot>
      <CanvasSlot position="zoom">
        <DemoZoom />
      </CanvasSlot>
    </PlanCanvas>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const style = getComputedStyle(canvas.getByTestId("canvas"));
    await expect(style.backgroundColor).toBe(rgb("color-canvas"));
    await expect(style.backgroundImage).toContain("radial-gradient");
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
