import { textStyle } from "@rensaar/tokens";
import { Amount, Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const variants = [
  "lead",
  "xl",
  "lg",
  "md",
  "md-strong",
  "sm",
  "xs",
  "eyebrow",
  "figure",
  "figure-lg",
  "figure-xl",
  "code",
] as const;

const meta = preview.meta({
  title: "Components/Text",
  component: Text,
  args: { children: "12 MWp ground-mount, 3 inverters" },
  argTypes: {
    variant: { control: "select", options: variants },
    tone: {
      control: "inline-radio",
      options: ["default", "strong", "muted", "brand", "danger"],
    },
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByText(/ground-mount/));
    await expect(s.fontSize).toBe(textStyle["text-md"].fontSize);
    await expect(s.color).toBe(rgb("color-text"));
    await expect(s.fontFamily).toContain("Inter");
  },
});

export const Variants = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <Text variant="eyebrow" tone="brand">
        Ground-mount PV
      </Text>
      <Text variant="lead" className="max-w-lead">
        Upload a site boundary and get tables, strings and cables in about a
        minute.
      </Text>
      <Text variant="xl">Extra large, for marketing pages.</Text>
      <Text variant="lg">Large, for onboarding and long help.</Text>
      <Text>Medium, the default.</Text>
      <Text variant="md-strong">Medium strong, for emphasis.</Text>
      <Text variant="sm" tone="muted">
        Small, for help and meta: last edited 3 minutes ago.
      </Text>
      <Text variant="xs" tone="muted">
        Extra small, for captions: updated 15 Dec, 11:24.
      </Text>
      <Text as="code" variant="code" className="self-start">
        block-07.dxf
      </Text>
    </div>
  ),
  play: async ({ canvas }) => {
    const code = getComputedStyle(canvas.getByText("block-07.dxf"));
    await expect(code.fontFamily).toContain("JetBrains Mono");
    const caption = getComputedStyle(canvas.getByText(/^Extra small/));
    await expect(caption.fontSize).toBe(textStyle["text-xs"].fontSize);
  },
});

/** Figures share one digit width, so they line up and don't jitter. */
export const Figures = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <Text variant="figure-xl" tone="strong">
        50.04 MWp
      </Text>
      <Text variant="figure-lg" tone="strong">
        91,816
      </Text>
      <Text variant="figure">
        <Amount value={482500} />
      </Text>
    </div>
  ),
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByText("50.04 MWp"));
    await expect(s.fontSize).toBe(textStyle["figure-xl"].fontSize);
    await expect(s.fontVariantNumeric).toBe("tabular-nums");
    const small = canvas.getByText("₹ 4,82,500").parentElement;
    if (!small) throw new Error("no figure");
    await expect(getComputedStyle(small).fontSize).toBe(
      textStyle.figure.fontSize,
    );
    await expect(getComputedStyle(small).fontWeight).toBe(
      String(textStyle.figure.fontWeight),
    );
    await expect(getComputedStyle(small).fontVariantNumeric).toBe(
      "tabular-nums",
    );
  },
});

export const Tones = meta.story({
  render: () => (
    <div className="flex flex-col gap-2">
      {/* In another font, size and colour, it keeps its own. */}
      <div className="font-mono text-xs text-muted">
        <Text>Default text.</Text>
      </div>
      <Text tone="strong">Strong, for names and figures.</Text>
      <Text tone="muted">Muted, for meta and help.</Text>
      <Text tone="brand">Brand, for an eyebrow.</Text>
      <Text tone="danger">Danger, for what went wrong.</Text>
    </div>
  ),
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByText("Default text."));
    await expect(s.fontFamily).toContain("Inter");
    await expect(s.fontSize).toBe(textStyle["text-md"].fontSize);
    await expect(s.color).toBe(rgb("color-text"));
    for (const [text, name] of [
      [/^Strong/, "color-text-strong"],
      [/^Muted/, "color-text-muted"],
      [/^Brand/, "color-brand-text"],
      [/^Danger/, "color-danger"],
    ] as const)
      await expect(getComputedStyle(canvas.getByText(text)).color).toBe(
        rgb(name),
      );
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
