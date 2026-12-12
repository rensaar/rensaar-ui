import { textStyle } from "@rensaar/tokens";
import { Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Text",
  component: Text,
  args: {
    children: "Barlow for body copy, the same size on every viewport.",
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const p = canvas.getByText(/Barlow for body copy/);
    await expect(getComputedStyle(p).fontSize).toBe(textStyle.body.fontSize);
  },
});

export const Variants = meta.story({
  render: () => (
    <div className="flex flex-col gap-2">
      <Text variant="kicker" tone="accent">
        Kicker
      </Text>
      <Text variant="body-lg">Body large, for lead paragraphs.</Text>
      <Text>Body, the default.</Text>
      <Text variant="body-sm">Body small, for card copy.</Text>
      <Text variant="caption" tone="muted">
        Caption, for meta and figure captions.
      </Text>
      <Text variant="data">₹ 4,82,500</Text>
      <Text variant="data-strong">₹ 12,40,000</Text>
      <Text variant="data-label" tone="muted">
        Capacity (MWp)
      </Text>
      <Text as="code" variant="code">
        pnpm sync:design-system
      </Text>
    </div>
  ),
});

export const Tones = meta.story({
  render: () => (
    <div className="flex flex-col gap-2">
      <Text>Default ink.</Text>
      <Text tone="muted">
        Muted, for secondary text (never a lighter grey).
      </Text>
      <Text tone="accent">Accent, sparingly.</Text>
    </div>
  ),
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
