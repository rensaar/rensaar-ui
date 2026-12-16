import { Badge, Count, Icon, StatusDot } from "@rensaar/ui";
import { Check } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Badge",
  component: Badge,
  args: { children: "Draft" },
  argTypes: {
    tone: {
      control: "inline-radio",
      options: ["neutral", "brand", "success", "warning", "danger", "outline"],
    },
  },
});

const All = () => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="success">
        <Icon icon={Check} />
        Paid
      </Badge>
      <Badge tone="warning">Pending</Badge>
      <Badge tone="danger">Overdue</Badge>
      <Badge tone="brand">Pro plan</Badge>
      <Badge>Draft</Badge>
      <Badge tone="outline">v2.4</Badge>
    </div>
    <div className="flex flex-wrap items-center gap-5">
      <StatusDot tone="success">Active</StatusDot>
      <StatusDot tone="warning">Exporting</StatusDot>
      <StatusDot tone="danger">Failed</StatusDot>
      <StatusDot>Archived</StatusDot>
    </div>
  </div>
);

/** The approved Badge card, rebuilt from the components. */
export const Card = meta.story({ render: All });

export const Default = meta.story({
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByText("Draft"));
    await expect(px(s.height)).toBe(token("badge-height"));
    await expect(px(s.paddingLeft)).toBe(token("space-2"));
    await expect(s.backgroundColor).toBe(rgb("color-bg-muted"));
    await expect(s.color).toBe(rgb("color-text"));
    await expect(px(s.borderTopLeftRadius)).toBeGreaterThan(0);
  },
});

export const Tones = meta.story({
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>Draft</Badge>
      <Badge tone="brand">Pro plan</Badge>
      <Badge tone="success">Paid</Badge>
      <Badge tone="warning">Pending</Badge>
      <Badge tone="danger">Overdue</Badge>
      <Badge tone="outline">v2.4</Badge>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const [word, tone] of [
      ["Pro plan", "brand"],
      ["Paid", "success"],
      ["Pending", "warning"],
      ["Overdue", "danger"],
    ] as const) {
      const s = getComputedStyle(canvas.getByText(word));
      await expect(s.backgroundColor).toBe(rgb(`color-${tone}-subtle`));
      await expect(s.color).toBe(rgb(`color-${tone}-text`));
    }
    // The outline is all there is of this one.
    await expect(getComputedStyle(canvas.getByText("v2.4")).boxShadow).not.toBe(
      "none",
    );
  },
});

export const WithIcon = meta.story({
  args: {
    tone: "success",
    children: (
      <>
        <Icon icon={Check} />
        Paid
      </>
    ),
  },
  play: async ({ canvas }) => {
    const icon = canvas.getByText("Paid").querySelector("svg");
    if (!icon) throw new Error("no icon");
    await expect(px(getComputedStyle(icon).width)).toBe(token("icon-xs"));
  },
});

export const Pill = meta.story({
  args: { pill: true, tone: "brand", children: "Beta" },
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByText("Beta"));
    await expect(px(s.borderTopLeftRadius)).toBeGreaterThanOrEqual(
      px(s.height) / 2,
    );
  },
});

/** A number beside a tab or a navigation item. */
export const Counts = meta.story({
  render: () => (
    <div className="flex items-center gap-3">
      <Count>12</Count>
      <Count tone="brand">3</Count>
    </div>
  ),
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByText("3"));
    await expect(px(s.height)).toBe(token("count-height"));
    await expect(s.backgroundColor).toBe(rgb("color-brand"));
    await expect(s.color).toBe(rgb("color-text-on-brand"));
    const quiet = getComputedStyle(canvas.getByText("12"));
    await expect(quiet.backgroundColor).toBe(rgb("color-bg-muted"));
    await expect(quiet.fontVariantNumeric).toBe("tabular-nums");
  },
});

/** A dot and a word, for a status column. */
export const StatusDots = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <StatusDot tone="live">Running</StatusDot>
      <StatusDot tone="success">Active</StatusDot>
      <StatusDot tone="warning">Exporting</StatusDot>
      <StatusDot tone="danger">Failed</StatusDot>
      <StatusDot>Archived</StatusDot>
    </div>
  ),
  play: async ({ canvas }) => {
    const dot = canvas.getByText("Failed").firstElementChild;
    if (!dot) throw new Error("no dot");
    await expect(dot).toHaveAttribute("aria-hidden", "true");
    const s = getComputedStyle(dot);
    await expect(px(s.width)).toBe(token("status-dot"));
    await expect(s.backgroundColor).toBe(rgb("color-danger"));
    const warning = canvas.getByText("Exporting").firstElementChild;
    if (!warning) throw new Error("no dot");
    await expect(getComputedStyle(warning).backgroundColor).toBe(
      rgb("color-warning-solid"),
    );
  },
});

export const Mobile = meta.story({
  tags: ["!test"],
  render: All,
  globals: atMobile,
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: All,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: All,
  globals: atDesktop,
});
