import { Banner, Button } from "@rensaar/ui";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Banner",
  component: Banner,
  args: {
    onDismiss: fn(),
    children: (
      <>
        Cable routing for central inverters is here.{" "}
        <a href="#new">See what’s new</a>
      </>
    ),
  },
});

const trial = (
  <Banner
    tone="warning"
    aria-label="Plan"
    action={
      <Button variant="secondary" size="sm">
        Choose a plan
      </Button>
    }
  >
    Your trial ends in 3 days. Projects stay; exports stop until you choose a
    plan.
  </Banner>
);
const payment = (
  <Banner
    tone="danger"
    action={
      <Button asChild variant="secondary" size="sm">
        <a href="#card">Update card</a>
      </Button>
    }
  >
    The last payment failed. Update your card by 20 Dec to keep exporting.
  </Banner>
);

/** The approved Banner card. An app shows one at a time. */
export const Card = meta.story({
  render: (args) => (
    <div className="grid gap-4">
      <Banner {...args} />
      {trial}
      {payment}
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const bar = canvas.getByRole("region", { name: "Announcement" });
    const s = getComputedStyle(bar);
    await expect(s.backgroundColor).toBe(rgb("color-brand"));
    await expect(s.color).toBe(rgb("color-text-on-brand"));
    const link = getComputedStyle(canvas.getByRole("link"));
    await expect(link.color).toBe(rgb("color-text-on-brand"));
    await expect(link.textDecorationLine).toBe("underline");
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss" }));
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
});

/** Something that will happen. It stays until the cause is fixed. */
export const Warning = meta.story({
  render: () => trial,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("region", { name: "Plan" });
    await expect(getComputedStyle(bar).backgroundColor).toBe(
      rgb("color-warning-subtle"),
    );
    await expect(canvas.queryByRole("button", { name: "Dismiss" })).toBeNull();
  },
});

/** Something that already blocks people. */
export const Danger = meta.story({
  render: () => payment,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("alert");
    await expect(getComputedStyle(bar).backgroundColor).toBe(
      rgb("color-danger-subtle"),
    );
    // A Button that is a link still looks like a Button.
    const action = getComputedStyle(canvas.getByRole("link"));
    await expect(action.textDecorationLine).toBe("none");
    await expect(action.color).toBe(rgb("color-text-strong"));
  },
});

/** The focus ring is white: the usual blue would be lost on the brand bar. */
export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    for (const el of [
      canvas.getByRole("link"),
      canvas.getByRole("button", { name: "Dismiss" }),
    ]) {
      await userEvent.tab();
      await expect(el).toHaveFocus();
      await expect(getComputedStyle(el).outlineStyle).toBe("solid");
      await expect(getComputedStyle(el).outlineColor).toBe(
        rgb("color-text-on-brand"),
      );
    }
  },
});

/** On a phone the message wraps and the action drops under it. */
export const Mobile = meta.story({
  globals: atMobile,
  render: () => trial,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("region");
    await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth);
    const text = canvas.getByText(/trial ends/).getBoundingClientRect();
    const action = canvas.getByRole("button").getBoundingClientRect();
    await expect(action.top).toBeGreaterThanOrEqual(text.bottom);
  },
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: () => trial,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: () => trial,
  globals: atDesktop,
});
