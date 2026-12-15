import { Banner } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Banner",
  component: Banner,
  args: {
    role: "status",
    children: (
      <>
        <span>Your trial ends in 5 days.</span>
        <a href="#plans">Choose a plan</a>
      </>
    ),
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("status");
    const s = getComputedStyle(banner);
    await expect(s.backgroundColor).toBe(rgb("color-brand"));
    await expect(s.color).toBe(rgb("color-text-on-brand"));
    const link = getComputedStyle(canvas.getByRole("link"));
    await expect(link.color).toBe(rgb("color-text-on-brand"));
    await expect(link.textDecorationLine).toBe("underline");
  },
});

export const WithoutLink = meta.story({
  args: { children: "Exports are paused for maintenance until 14:00." },
});

/** The focus ring is white: the usual blue would be lost on the brand bar. */
export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const link = canvas.getByRole("link", { name: "Choose a plan" });
    await expect(link).toHaveFocus();
    await expect(getComputedStyle(link).outlineStyle).toBe("solid");
    await expect(getComputedStyle(link).outlineColor).toBe(
      rgb("color-text-on-brand"),
    );
  },
});

const long = {
  children: (
    <>
      <span>
        Your trial ends in 5 days. Choose a plan to keep your projects and
        exports.
      </span>
      <a href="#plans">Plans</a>
    </>
  ),
};

/** The message wraps on a phone; the link stays on one line. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("status");
    await expect(banner.scrollWidth).toBeLessThanOrEqual(banner.clientWidth);
    const link = canvas.getByRole("link", { name: "Choose a plan" });
    await expect(link.getBoundingClientRect().height).toBeLessThanOrEqual(
      px(getComputedStyle(link).lineHeight),
    );
  },
});
export const Tablet = meta.story({ args: long, globals: atTablet });
export const Desktop = meta.story({ args: long, globals: atDesktop });
