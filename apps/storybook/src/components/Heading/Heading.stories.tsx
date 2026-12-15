import { textStyle } from "@rensaar/tokens";
import { Heading } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Heading",
  component: Heading,
  args: { level: 1, children: "Plant layout in minutes" },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByRole("heading", { level: 1 }));
    await expect(s.color).toBe(rgb("color-text-strong"));
    await expect(s.fontFamily).toContain("Inter");
    await expect(s.fontWeight).toBe("600");
  },
});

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
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(canvas.getByRole("heading", { level: 2 })).fontSize,
    ).toBe(textStyle["heading-4"].fontSize);
  },
});

const sizes = (canvas: { getAllByRole: (r: "heading") => HTMLElement[] }) =>
  canvas
    .getAllByRole("heading")
    .slice(0, 4)
    .map((h) => getComputedStyle(h).fontSize);

type Style = keyof typeof textStyle;
const px = (...styles: Style[]) => styles.map((s) => textStyle[s].fontSize);

// Headings 1 and 2 step down on smaller screens; 3 and 4 stay.
export const Mobile = meta.story({
  render: Levels,
  globals: atMobile,
  play: async ({ canvas }) => {
    await expect(sizes(canvas)).toEqual(
      px("heading-1-mobile", "heading-2-mobile", "heading-3", "heading-4"),
    );
  },
});

export const Tablet = meta.story({
  render: Levels,
  globals: atTablet,
  play: async ({ canvas }) => {
    await expect(sizes(canvas)).toEqual(
      px("heading-1-tablet", "heading-2", "heading-3", "heading-4"),
    );
  },
});

export const Desktop = meta.story({
  render: Levels,
  globals: atDesktop,
  play: async ({ canvas }) => {
    await expect(sizes(canvas)).toEqual(
      px("heading-1", "heading-2", "heading-3", "heading-4"),
    );
  },
});
