import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { Durations, Easings, MotionDemo } from "./depth";

const meta = preview.meta({ title: "Foundations/Motion" });

export const Entrances = meta.story({
  render: () => <MotionDemo />,
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByText("Menus and popovers");
    await userEvent.click(canvas.getByRole("button", { name: "Replay" }));
    await expect(canvas.getByText("Menus and popovers")).not.toBe(first);
  },
});
export const AllDurations = meta.story({ render: () => <Durations /> });
export const AllEasings = meta.story({ render: () => <Easings /> });
