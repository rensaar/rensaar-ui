import { Button, ButtonGroup, Icon } from "@rensaar/ui";
import {
  ArrowRight,
  Download,
  Plus,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Button",
  component: Button,
  args: { children: "Export layout", onClick: fn() },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "soft",
        "ghost",
        "danger",
        "danger-secondary",
        "inverse-outline",
        "link",
      ],
    },
    size: {
      control: "inline-radio",
      options: ["xs", "sm", "md", "lg", "xl", "2xl"],
    },
  },
});

/** The approved Button card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary">
          <Icon icon={Plus} />
          New project
        </Button>
        <Button>
          <Icon icon={Download} />
          Export
        </Button>
        <Button variant="soft">
          <Icon icon={Sparkles} />
          Preview change
        </Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="link">
          View all layouts <Icon icon={ArrowRight} />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="danger">
          <Icon icon={Trash2} />
          Delete project
        </Button>
        <Button variant="danger-secondary">Delete workspace</Button>
        <Button iconOnly aria-label="Settings">
          <Icon icon={Settings} />
        </Button>
        <ButtonGroup aria-label="Period" size="sm">
          <Button aria-pressed={false}>Day</Button>
          <Button aria-pressed>Week</Button>
          <Button aria-pressed={false}>Month</Button>
        </ButtonGroup>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <Button variant="primary" size="xs">
          XS
        </Button>
        <Button variant="primary" size="sm">
          Small
        </Button>
        <Button variant="primary">Medium</Button>
        <Button variant="primary" size="lg">
          Large
        </Button>
        <Button variant="primary" size="xl">
          Extra large
        </Button>
        <Button variant="primary" size="2xl">
          2XL
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" loading>
          Saving
        </Button>
        <Button loading>Saving</Button>
        <Button variant="primary" disabled>
          Disabled
        </Button>
        <Button disabled>Disabled</Button>
      </div>
    </div>
  ),
});

export const Primary = meta.story({
  args: { variant: "primary" },
  // A play function's events don't set :hover, so hover and pressed colours
  // are checked as classes in the unit tests.
  play: async ({ canvas, userEvent, args }) => {
    const b = canvas.getByRole("button", { name: "Export layout" });
    const s = getComputedStyle(b);
    await expect(s.backgroundColor).toBe(rgb("color-brand"));
    await expect(s.color).toBe(rgb("color-text-on-brand"));
    await expect(px(s.height)).toBe(token("control-md"));
    await expect(px(s.paddingLeft)).toBe(token("button-padding-md"));
    await userEvent.click(b);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const Secondary = meta.story({
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByRole("button"));
    await expect(s.backgroundColor).toBe(rgb("color-surface-raised"));
    await expect(px(s.borderTopWidth)).toBe(0);
    await expect(s.boxShadow).not.toBe("none");
  },
});

export const Soft = meta.story({
  args: { variant: "soft", children: "Preview change" },
});

/** Only on a dark band, beside a primary button. */
export const InverseOutline = meta.story({
  args: { variant: "inverse-outline", children: "Book a demo" },
  render: (args) => (
    <div className="flex gap-2 bg-inverse p-6">
      <Button {...args} />
      <Button {...args} disabled />
    </div>
  ),
});
export const Ghost = meta.story({
  args: { variant: "ghost", children: "Cancel" },
});
export const Danger = meta.story({
  args: { variant: "danger", children: "Delete project" },
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(canvas.getByRole("button")).backgroundColor,
    ).toBe(rgb("color-danger-solid"));
  },
});
export const DangerSecondary = meta.story({
  args: { variant: "danger-secondary", children: "Delete workspace" },
});
export const Link = meta.story({
  args: { variant: "link", children: "View all layouts" },
});

export const IconOnly = meta.story({
  args: {
    iconOnly: true,
    "aria-label": "Settings",
    children: <Icon icon={Settings} />,
  },
  play: async ({ canvas }) => {
    const s = getComputedStyle(
      canvas.getByRole("button", { name: "Settings" }),
    );
    await expect(px(s.width)).toBe(token("control-md"));
    await expect(px(s.height)).toBe(token("control-md"));
    await expect(hasCoarseRule("pointer-coarse:h-control-lg", "height")).toBe(
      true,
    );
  },
});

/** The width, the name and the focus stay while a request runs. */
export const Loading = meta.story({
  args: { variant: "primary", loading: true, children: "Save changes" },
  play: async ({ canvas, args, userEvent }) => {
    const b = canvas.getByRole("button", { name: "Save changes" });
    await expect(b).toHaveAttribute("aria-busy", "true");
    await userEvent.tab();
    await expect(b).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const Disabled = meta.story({
  args: { variant: "primary", disabled: true },
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByRole("button"));
    await expect(s.backgroundColor).toBe(rgb("color-bg-muted"));
    await expect(s.color).toBe(rgb("color-text-disabled"));
    await expect(s.backgroundImage).toBe("none");
    await expect(s.opacity).toBe("1");
  },
});

export const Block = meta.story({
  args: { variant: "primary", size: "lg", block: true, children: "Sign in" },
});

/** Whether an element draws a ring or shadow; Tailwind leaves empty ones. */
const ringOf = (el: HTMLElement) =>
  /\d*[1-9]\d*px/.test(getComputedStyle(el).boxShadow);

export const Group = meta.story({
  render: () => (
    <ButtonGroup aria-label="Period" size="sm">
      <Button aria-pressed={false}>Day</Button>
      <Button aria-pressed>Week</Button>
      <Button aria-pressed={false}>Month</Button>
    </ButtonGroup>
  ),
  play: async ({ canvas }) => {
    const week = canvas.getByRole("button", { name: "Week", pressed: true });
    const s = getComputedStyle(week);
    await expect(s.backgroundColor).toBe(rgb("color-state-pressed"));
    // The group sets the size and draws one ring round all of them.
    await expect(px(s.height)).toBe(token("control-sm"));
    await expect(ringOf(week)).toBe(false);
    await expect(ringOf(canvas.getByRole("group", { name: "Period" }))).toBe(
      true,
    );
  },
});

export const AsLink = meta.story({
  render: () => (
    <Button asChild variant="primary">
      <a href="#start">Start a project</a>
    </Button>
  ),
  play: async ({ canvas }) => {
    const a = canvas.getByRole("link", { name: "Start a project" });
    await expect(getComputedStyle(a).textDecorationLine).toBe("none");
  },
});

export const KeyboardFocus = meta.story({
  args: { variant: "primary" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const b = canvas.getByRole("button");
    await expect(b).toHaveFocus();
    const s = getComputedStyle(b);
    await expect(s.outlineStyle).toBe("solid");
    await expect(s.outlineColor).toBe(rgb("color-focus-ring"));
  },
});

const Row = () => (
  <div className="flex flex-wrap items-center justify-end gap-2">
    <Button variant="ghost">Cancel</Button>
    <Button>Save draft</Button>
    <Button variant="primary">Publish layout</Button>
  </div>
);
export const Mobile = meta.story({ render: Row, globals: atMobile });
export const Tablet = meta.story({
  tags: ["!test"],
  render: Row,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Row,
  globals: atDesktop,
});
