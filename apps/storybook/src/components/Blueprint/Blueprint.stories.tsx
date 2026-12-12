import { blueprint } from "@rensaar/tokens";
import { Blueprint, Heading, Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Layout/Blueprint",
  component: Blueprint,
  args: { className: "max-w-tablet p-4" },
});

const content = (
  <>
    <Heading level={3} size={5}>
      Plant layout
    </Heading>
    <Text variant="body-sm" tone="muted">
      A wireframe object: square, transparent, hairline-bordered.
    </Text>
  </>
);

export const Default = meta.story({
  args: { children: content, "data-testid": "frame" } as never,
  play: async ({ canvas }) => {
    const frame = canvas.getByTestId("frame");
    const corners = frame.querySelectorAll("[data-blueprint-corner]");
    await expect(corners).toHaveLength(4);
    const box = frame.getBoundingClientRect();
    const tl = (corners[0] as HTMLElement).getBoundingClientRect();
    // The mark is blueprint-mark-size and overhangs the corner as in
    // bundle.css: the offset, less the 1px border it sits inside.
    const size = px(blueprint["blueprint-mark-size"]);
    const overhang =
      px(blueprint["blueprint-mark-offset"]) -
      px(getComputedStyle(frame).borderTopWidth);
    await expect(tl.width).toBe(size);
    await expect(tl.left - box.left).toBe(-overhang);
    await expect(tl.top - box.top).toBe(-overhang);
    // Square corners: no radius at all.
    await expect(px(getComputedStyle(frame).borderRadius)).toBe(0);
  },
});

export const AsChild = meta.story({
  render: (args) => (
    <Blueprint {...args} asChild>
      <section aria-label="Plan">{content}</section>
    </Blueprint>
  ),
  play: async ({ canvas }) => {
    const section = canvas.getByRole("region", { name: "Plan" });
    await expect(
      section.querySelectorAll(":scope > [data-blueprint-corner]"),
    ).toHaveLength(4);
  },
});

export const Mobile = meta.story({
  args: { children: content },
  globals: atMobile,
});
export const Tablet = meta.story({
  args: { children: content },
  globals: atTablet,
});
export const Desktop = meta.story({
  args: { children: content },
  globals: atDesktop,
});
