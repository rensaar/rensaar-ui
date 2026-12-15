import { Pricing } from "@rensaar/ui/marketing";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { DemoPricing } from "./demo";

const meta = preview.meta({
  title: "Marketing/Pricing",
  component: Pricing,
  parameters: { bleed: true },
  args: { title: "Simple, per-seat pricing", children: undefined },
  render: (args) => <DemoPricing {...args} />,
});

/** The approved Pricing card. */
export const Card = meta.story({
  render: (args) => <DemoPricing {...args} tone="subtle" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Most popular")).toBeVisible();
    await expect(canvas.getByText(/4,900/)).toBeVisible();
  },
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
