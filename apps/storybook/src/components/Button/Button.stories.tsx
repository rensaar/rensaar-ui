import { layout } from "@rensaar/tokens";
import { Button, Icon } from "@rensaar/ui";
import { ArrowRight, Download, Trash2 } from "lucide-react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Button",
  component: Button,
  args: { children: "Continue", onClick: fn() },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["primary", "secondary", "ghost", "danger"],
    },
    size: { control: "inline-radio", options: ["default", "icon"] },
  },
});

const corners = (el: HTMLElement) =>
  el.querySelectorAll(":scope > [data-blueprint-corner]").length;

export const Primary = meta.story({
  args: { variant: "primary" },
  // Hover and pressed colours are unit-tested as classes and their contrast
  // is checked in @rensaar/tokens: a play function's events don't set :hover.
  play: async ({ canvas, userEvent, args }) => {
    const b = canvas.getByRole("button", { name: "Continue" });
    await expect(getComputedStyle(b).backgroundColor).toBe(rgb("color-accent"));
    await expect(getComputedStyle(b).color).toBe(rgb("color-bg"));
    await expect(px(getComputedStyle(b).borderTopLeftRadius)).toBe(0);
    await expect(corners(b)).toBe(4);
    await userEvent.click(b);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const Secondary = meta.story({
  args: { variant: "secondary", children: "Cancel" },
  play: async ({ canvas }) => {
    const b = canvas.getByRole("button", { name: "Cancel" });
    await expect(getComputedStyle(b).borderTopColor).toBe(
      rgb("color-border-control"),
    );
    await expect(corners(b)).toBe(4);
  },
});

export const Ghost = meta.story({
  args: { variant: "ghost", children: "Learn more" },
  play: async ({ canvas }) => {
    const b = canvas.getByRole("button", { name: "Learn more" });
    await expect(getComputedStyle(b).color).toBe(rgb("color-accent"));
    await expect(corners(b)).toBe(0);
  },
});

export const Danger = meta.story({
  args: {
    variant: "danger",
    children: (
      <>
        Delete project
        <Icon icon={Trash2} size="button" />
      </>
    ),
  },
  play: async ({ canvas }) => {
    const b = canvas.getByRole("button", { name: "Delete project" });
    await expect(getComputedStyle(b).backgroundColor).toBe(rgb("color-error"));
    await expect(corners(b)).toBe(4);
  },
});

export const WithIcon = meta.story({
  args: {
    variant: "primary",
    children: (
      <>
        Continue
        <Icon icon={ArrowRight} size="button" />
      </>
    ),
  },
});

export const IconOnly = meta.story({
  args: {
    size: "icon",
    "aria-label": "Download",
    children: <Icon icon={Download} size="iconButton" />,
  },
  play: async ({ canvas }) => {
    const b = canvas.getByRole("button", { name: "Download" });
    // target-min square with a mouse; target-touch on touch screens.
    await expect(getComputedStyle(b).width).toBe(layout["target-min"]);
    await expect(getComputedStyle(b).height).toBe(layout["target-min"]);
    await expect(hasCoarseRule("pointer-coarse:size-touch", "width")).toBe(
      true,
    );
  },
});

export const IconOnlyGhost = meta.story({
  args: {
    variant: "ghost",
    size: "icon",
    "aria-label": "Download",
    children: <Icon icon={Download} size="iconButton" />,
  },
});

export const Block = meta.story({
  args: { variant: "primary", block: true, children: "Create account" },
  decorators: [(Story) => <div className="max-w-tablet">{Story()}</div>],
});

export const Disabled = meta.story({
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      <Button {...args} variant="primary" disabled>
        Primary
      </Button>
      <Button {...args} variant="secondary" disabled>
        Secondary
      </Button>
      <Button {...args} variant="ghost" disabled>
        Ghost
      </Button>
    </div>
  ),
  parameters: {
    // Disabled controls are exempt from contrast (WCAG 1.4.3).
    a11y: {
      config: {
        rules: [{ id: "color-contrast", selector: "button:not([disabled])" }],
      },
    },
  },
  play: async ({ canvas }) => {
    const b = canvas.getByRole("button", { name: "Primary" });
    await expect(b).toBeDisabled();
    await expect(getComputedStyle(b).opacity).toBe("0.45");
  },
});

export const AsLink = meta.story({
  render: (args) => (
    <Button {...args} asChild variant="primary">
      <a href="#start">Start a project</a>
    </Button>
  ),
  play: async ({ canvas }) => {
    const a = canvas.getByRole("link", { name: "Start a project" });
    await expect(corners(a)).toBe(4);
    await expect(getComputedStyle(a).textDecorationLine).toBe("none");
  },
});

export const KeyboardFocus = meta.story({
  args: { variant: "primary" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const b = canvas.getByRole("button", { name: "Continue" });
    await expect(b).toHaveFocus();
    const s = getComputedStyle(b);
    await expect(s.outlineStyle).toBe("solid");
    await expect(s.outlineColor).toBe(rgb("color-accent"));
    await expect(
      hasCoarseRule("pointer-coarse:min-h-touch", "min-height"),
    ).toBe(true);
  },
});

const Row = () => (
  <div className="flex flex-wrap items-center gap-3">
    <Button variant="primary">Continue</Button>
    <Button>Cancel</Button>
    <Button variant="ghost">Learn more</Button>
    <Button size="icon" aria-label="Download">
      <Icon icon={Download} size="iconButton" />
    </Button>
  </div>
);

export const Mobile = meta.story({ render: Row, globals: atMobile });
export const Tablet = meta.story({ render: Row, globals: atTablet });
export const Desktop = meta.story({ render: Row, globals: atDesktop });
