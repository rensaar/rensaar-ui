import { CtaBand } from "@rensaar/ui/marketing";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { rgb, settled } from "../components/checks";
import { DemoCta } from "./demo";

const meta = preview.meta({
  title: "Marketing/CTA band",
  component: CtaBand,
  parameters: { bleed: true },
  args: {
    title: "Your next site, laid out by this afternoon",
    actions: undefined,
  },
  render: (args) => <DemoCta {...args} />,
});

/** The approved CtaBand card. */
export const Card = meta.story({
  play: async ({ canvas, userEvent }) => {
    const demo = canvas.getByRole("button", { name: "Book a demo" });
    await expect(getComputedStyle(demo).color).toBe(rgb("color-text-inverse"));
    await userEvent.tab();
    await userEvent.tab();
    await expect(demo).toHaveFocus();
    await settled();
    await expect(getComputedStyle(demo).outlineColor).toBe(
      rgb("color-focus-ring-on-band"),
    );
    demo.blur();
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
