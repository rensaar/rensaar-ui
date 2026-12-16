import { SiteFooter } from "@rensaar/ui/marketing";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { rgb } from "../components/checks";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { DemoFooter } from "./demo";

const meta = preview.meta({
  title: "Marketing/Site footer",
  component: SiteFooter,
  parameters: { bleed: true },
  args: {
    legal: "© 2026 Rensaar Private Limited",
    brand: undefined,
    children: undefined,
  },
  render: (args) => <DemoFooter {...args} />,
});

/** The approved SiteFooter card. */
export const Card = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("contentinfo")).toBeVisible();
    const links = canvas.getAllByRole("link");
    await expect(links).toHaveLength(12);
    const last = links.at(-1);
    if (!last) throw new Error("no links");
    await expect(getComputedStyle(last).color).toBe(rgb("color-text-muted"));
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
