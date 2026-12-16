import { LogoStrip } from "@rensaar/ui/marketing";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { DemoLogos } from "./demo";

const meta = preview.meta({
  title: "Marketing/Logo strip",
  component: LogoStrip,
  parameters: { bleed: true },
  args: { label: "Trusted by EPC teams across India", children: undefined },
  render: (args) => <DemoLogos {...args} />,
});

/** The approved LogoStrip card. */
export const Card = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(6);
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
