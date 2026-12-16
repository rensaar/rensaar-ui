import { Hero } from "@rensaar/ui/marketing";
import { Button } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { px } from "../components/viewports";
import { DemoHero } from "./demo";

const meta = preview.meta({
  title: "Marketing/Hero",
  component: Hero,
  parameters: { bleed: true },
  args: { title: "Lay out a 100 MW solar plant before lunch" },
  render: (args) => <DemoHero {...args} />,
});

/** The approved Hero card. */
export const Card = meta.story({
  play: async ({ canvas }) => {
    const title = canvas.getByRole("heading", { level: 1 });
    await expect(px(getComputedStyle(title).fontSize)).toBe(
      window.innerWidth >= 1024 ? 72 : window.innerWidth >= 600 ? 60 : 48,
    );
    await expect(
      canvas.getByRole("link", {
        name: "New Cable routing for central inverters",
      }),
    ).toBeVisible();
  },
});

/** Only the headline and a button: every other part is optional. */
export const TitleOnly = meta.story({
  render: () => (
    <Hero
      title="Size a battery beside any plant"
      actions={
        <Button variant="primary" size="xl">
          Start free trial
        </Button>
      }
    />
  ),
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
