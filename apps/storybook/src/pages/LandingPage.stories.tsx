import { SkipLink } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import {
  DemoCta,
  DemoFeatures,
  DemoFooter,
  DemoHero,
  DemoLogos,
  DemoNav,
  DemoPricing,
  DemoStats,
} from "../marketing/demo";

/**
 * A full marketing page, composed from the marketing blocks. Copy the
 * arrangement, not the content: its figures, prices, logos and product
 * drawing are placeholders.
 */
const LandingPage = () => (
  <div className="bg-default">
    <SkipLink />
    <DemoNav />
    <main id="main" tabIndex={-1} className="outline-hidden">
      <DemoHero underNav />
      <DemoLogos className="pt-6 pb-12 tablet:pt-6 tablet:pb-12 desktop:pt-6 desktop:pb-12" />
      <DemoFeatures tone="subtle" />
      <DemoStats />
      <DemoPricing />
      <DemoCta className="pt-0 tablet:pt-0 desktop:pt-0" />
    </main>
    <DemoFooter />
  </div>
);

const meta = preview.meta({
  title: "Pages/LandingPage",
  component: LandingPage,
  parameters: { bleed: true },
});

/** The approved LandingPage card, rebuilt from the components. */
export const Card = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
  },
});
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
