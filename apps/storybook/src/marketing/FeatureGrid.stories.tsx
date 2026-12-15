import { Feature, FeatureGrid } from "@rensaar/ui/marketing";
import { CableRouteArt, ExportDoneArt, SiteBoundaryArt } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { DemoFeatures, FEATURES } from "./demo";

const meta = preview.meta({
  title: "Marketing/Feature grid",
  component: FeatureGrid,
  parameters: { bleed: true },
  args: {
    title: "Everything your design team does by hand, in one pass",
    children: undefined,
  },
  render: (args) => <DemoFeatures {...args} />,
});

/** The approved FeatureGrid card. */
export const Card = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(6);
  },
});

/** Three features, each with a spot illustration in place of an icon. */
export const WithIllustrations = meta.story({
  render: () => (
    <DemoFeatures tone="subtle">
      {[<SiteBoundaryArt />, <CableRouteArt />, <ExportDoneArt />].map(
        (art, i) => (
          <Feature key={i} art={art} title={FEATURES[i]?.title}>
            {FEATURES[i]?.text}
          </Feature>
        ),
      )}
    </DemoFeatures>
  ),
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
