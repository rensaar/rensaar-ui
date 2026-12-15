import { StatsBand } from "@rensaar/ui/marketing";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { DemoStats, STATS } from "./demo";

const meta = preview.meta({
  title: "Marketing/Stats band",
  component: StatsBand,
  parameters: { bleed: true },
  args: { title: "Built for utility scale", children: undefined },
  render: (args) => <DemoStats {...args} />,
});

/** The approved StatsBand card. */
export const Card = meta.story({
  render: (args) => (
    <DemoStats {...args} className="tablet:py-16 desktop:py-16" />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("definition")).toHaveLength(4);
  },
});

/** Three figures: the last one is centred on a phone. */
export const Three = meta.story({
  render: (args) => <DemoStats {...args} stats={STATS.slice(0, 3)} />,
});
export const ThreeMobile = meta.story({
  tags: ["!test"],
  globals: atMobile,
  render: (args) => <DemoStats {...args} stats={STATS.slice(0, 3)} />,
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
