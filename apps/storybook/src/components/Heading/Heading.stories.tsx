import { textStyle } from "@rensaar/tokens";
import { Heading } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Heading",
  component: Heading,
  args: { level: 1, children: "Plant layout in minutes" },
});

export const Default = meta.story({});

const Levels = () => (
  <div className="flex flex-col gap-3" data-testid="levels">
    <Heading level={1}>Heading 1</Heading>
    <Heading level={2}>Heading 2</Heading>
    <Heading level={3}>Heading 3</Heading>
    <Heading level={4}>Heading 4</Heading>
    <Heading level={5}>Heading 5</Heading>
    <Heading level={6}>Heading 6</Heading>
  </div>
);

export const AllLevels = meta.story({ render: Levels });

export const VisualSizeDiffersFromLevel = meta.story({
  args: { level: 2, size: 4, children: "An h2 set at size 4" },
});

const sizes = (canvas: { getAllByRole: (r: "heading") => HTMLElement[] }) =>
  canvas
    .getAllByRole("heading")
    .slice(0, 4)
    .map((h) => getComputedStyle(h).fontSize);

/** The design system's sizes for heading levels 1-4 at one viewport. */
const expected = (suffix: "" | "-tablet" | "-mobile") =>
  (["1", "2", "3", "4"] as const).map(
    (n) => textStyle[`heading-${n}${suffix}`].fontSize,
  );

// Headings 1-4 step down per viewport (heading-*-tablet, heading-*-mobile).
export const Mobile = meta.story({
  render: Levels,
  globals: atMobile,
  play: async ({ canvas }) => {
    await expect(sizes(canvas)).toEqual(expected("-mobile"));
  },
});

export const Tablet = meta.story({
  render: Levels,
  globals: atTablet,
  play: async ({ canvas }) => {
    await expect(sizes(canvas)).toEqual(expected("-tablet"));
  },
});

export const Desktop = meta.story({
  render: Levels,
  globals: atDesktop,
  play: async ({ canvas }) => {
    await expect(sizes(canvas)).toEqual(expected(""));
  },
});
