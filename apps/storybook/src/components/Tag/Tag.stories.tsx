import { component } from "@rensaar/tokens";
import { Tag } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Tag",
  component: Tag,
  args: { children: "Draft" },
  argTypes: {
    tone: {
      control: "inline-radio",
      options: ["accent", "neutral", "outline", "success", "warning", "error"],
    },
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByText("Draft"));
    await expect(px(s.paddingTop)).toBe(token("tag-padding-block"));
    await expect(px(s.paddingLeft)).toBe(token("tag-padding-inline"));
    await expect(px(s.letterSpacing)).toBeCloseTo(
      Number.parseFloat(component["tag-tracking"]) * px(s.fontSize),
    );
  },
});

const All = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Tag tone="accent">Live</Tag>
    <Tag tone="outline">In review</Tag>
    <Tag tone="neutral">Draft</Tag>
    <Tag tone="success">Paid</Tag>
    <Tag tone="warning">Due soon</Tag>
    <Tag tone="error">Overdue</Tag>
  </div>
);

export const Tones = meta.story({
  render: All,
  play: async ({ canvas }) => {
    const live = canvas.getByText("Live");
    await expect(getComputedStyle(live).backgroundColor).toBe(
      rgb("color-accent-100"),
    );
    await expect(getComputedStyle(live).color).toBe(rgb("color-accent-800"));
    await expect(px(getComputedStyle(live).borderTopLeftRadius)).toBe(0);
    const overdue = canvas.getByText("Overdue");
    await expect(getComputedStyle(overdue).color).toBe(rgb("color-error-800"));
    await expect(
      getComputedStyle(canvas.getByText("In review")).borderTopColor,
    ).toBe(rgb("color-accent"));
  },
});

export const Mobile = meta.story({ render: All, globals: atMobile });
export const Tablet = meta.story({ render: All, globals: atTablet });
export const Desktop = meta.story({ render: All, globals: atDesktop });
