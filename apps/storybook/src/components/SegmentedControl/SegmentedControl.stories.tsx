import { Icon, Segment, SegmentedControl } from "@rensaar/ui";
import { Circle, Layers, Sparkle } from "lucide-react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Segmented control",
  component: SegmentedControl,
  args: {
    label: "View",
    defaultValue: "grid",
    onValueChange: fn(),
    children: (
      <>
        <Segment value="grid">
          <Icon icon={Sparkle} size="meta" />
          Grid
        </Segment>
        <Segment value="list">
          <Icon icon={Layers} size="meta" />
          List
        </Segment>
        <Segment value="board">
          <Icon icon={Circle} size="meta" />
          Board
        </Segment>
      </>
    ),
  },
  argTypes: { children: { control: false } },
});

const option = (radio: HTMLElement) => radio.closest("label") as HTMLElement;

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const grid = canvas.getByRole("radio", { name: "Grid" });
    await expect(getComputedStyle(option(grid)).backgroundColor).toBe(
      rgb("color-accent"),
    );
    await expect(getComputedStyle(option(grid)).color).toBe(rgb("color-bg"));
    const seg = getComputedStyle(option(grid));
    await expect(px(seg.paddingTop)).toBe(token("segment-padding-block"));
    await expect(px(seg.paddingLeft)).toBe(token("segment-padding-inline"));
    await expect(px(seg.columnGap)).toBe(token("segment-gap"));
    await userEvent.click(canvas.getByText("List"));
    const list = canvas.getByRole("radio", { name: "List" });
    await expect(list).toBeChecked();
    await expect(getComputedStyle(option(list)).backgroundColor).toBe(
      rgb("color-accent"),
    );
    await expect(args.onValueChange).toHaveBeenCalledWith("list");
  },
});

export const TextOnly = meta.story({
  args: {
    label: "Period",
    defaultValue: "month",
    children: (
      <>
        <Segment value="week">Week</Segment>
        <Segment value="month">Month</Segment>
        <Segment value="year">Year</Segment>
      </>
    ),
  },
});

export const IconsOnly = meta.story({
  args: {
    label: "View",
    hideLabel: true,
    children: (
      <>
        <Segment value="grid" iconOnly>
          <Icon icon={Sparkle} size="iconButton" />
          <span className="sr-only">Grid</span>
        </Segment>
        <Segment value="list" iconOnly>
          <Icon icon={Layers} size="iconButton" />
          <span className="sr-only">List</span>
        </Segment>
        <Segment value="board" iconOnly>
          <Icon icon={Circle} size="iconButton" />
          <span className="sr-only">Board</span>
        </Segment>
      </>
    ),
  },
  play: async ({ canvas }) => {
    // The label and words stay for screen readers only.
    await expect(
      canvas.getByRole("radiogroup", { name: "View" }),
    ).toBeVisible();
    await expect(canvas.getByText("View")).toHaveClass("sr-only");
    const grid = option(canvas.getByRole("radio", { name: "Grid" }));
    const s = getComputedStyle(grid);
    // .seg-icon: square padding, centred.
    await expect(px(s.paddingLeft)).toBe(token("segment-padding-block"));
    await expect(px(s.paddingRight)).toBe(token("segment-padding-block"));
    await expect(s.justifyContent).toBe("center");
    await expect(hasCoarseRule("pointer-coarse:min-w-touch", "min-width")).toBe(
      true,
    );
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const grid = canvas.getByRole("radio", { name: "Grid" });
    await expect(grid).toHaveFocus();
    await expect(getComputedStyle(option(grid)).outlineStyle).toBe("solid");
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
});

export const WithError = meta.story({
  args: { defaultValue: undefined, error: "Pick a view to continue." },
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
