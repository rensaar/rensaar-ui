import { duration, easing } from "@rensaar/tokens";
import { Switch } from "@rensaar/ui";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import {
  hasCoarseRule,
  hasMediaRule,
  rgb,
  takesClicks,
  token,
} from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Switch",
  component: Switch,
  args: {
    children: "Email me when an export finishes",
    onCheckedChange: fn(),
  },
});

const thumbOf = (input: HTMLElement) => input.nextElementSibling as HTMLElement;
const settled = (...els: Element[]) =>
  Promise.all(els.flatMap((el) => el.getAnimations()).map((a) => a.finished));

const Settings = () => (
  <div className="flex flex-col items-start gap-4">
    <Switch defaultChecked>Email me when an export finishes</Switch>
    <Switch>Weekly usage summary</Switch>
    <Switch defaultChecked disabled>
      Security alerts (always on)
    </Switch>
  </div>
);

/** The approved Switch card, rebuilt from the component. */
export const Card = meta.story({ render: Settings });

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const sw = canvas.getByRole("switch", {
      name: "Email me when an export finishes",
    });
    await expect(takesClicks(sw, sw)).toBe(true);
    const track = getComputedStyle(sw);
    await expect(px(track.width)).toBe(token("switch-width"));
    await expect(px(track.height)).toBe(token("switch-height"));
    await expect(track.backgroundColor).toBe(rgb("color-switch-track"));
    await expect(px(track.borderTopLeftRadius)).toBeGreaterThanOrEqual(
      token("switch-height") / 2,
    );
    const thumb = getComputedStyle(thumbOf(sw));
    await expect(px(thumb.width)).toBe(token("switch-thumb"));
    await expect(thumb.backgroundColor).toBe(rgb("color-switch-thumb"));
    await userEvent.click(canvas.getByText("Email me when an export finishes"));
    await expect(sw).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true);
  },
});

export const On = meta.story({
  args: { defaultChecked: true },
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch");
    await settled(sw, thumbOf(sw));
    await expect(getComputedStyle(sw).backgroundColor).toBe(rgb("color-brand"));
    const thumb = getComputedStyle(thumbOf(sw));
    await expect(thumb.backgroundColor).toBe(rgb("color-text-on-brand"));
    // From one end of the track to the other, 2px in from each.
    await expect(px(thumb.translate)).toBe(
      token("switch-width") - token("switch-thumb") - token("space-1"),
    );
  },
});

/** Seconds, as the browser reports a duration: "160ms" is 0.16. */
const seconds = (value: string) =>
  value.endsWith("ms")
    ? Number.parseFloat(value) / 1000
    : Number.parseFloat(value);

/** The thumb slides and the track fades; with reduced motion they don't. */
export const Motion = meta.story({
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch");
    const track = getComputedStyle(sw);
    const thumb = getComputedStyle(thumbOf(sw));
    const base = seconds(duration["duration-base"]);
    await expect(seconds(track.transitionDuration)).toBe(base);
    await expect(thumb.transitionProperty).toBe("translate, background-color");
    for (const d of thumb.transitionDuration.split(", "))
      await expect(seconds(d)).toBe(base);
    await expect(thumb.transitionTimingFunction).toContain(
      easing["ease-spring"],
    );
    await expect(
      hasMediaRule("motion-reduce:transition-none", "prefers-reduced-motion"),
    ).toBe(true);
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("switch")).toBeDisabled();
  },
});

export const DisabledOn = meta.story({
  args: {
    disabled: true,
    defaultChecked: true,
    children: "Security alerts (always on)",
  },
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch");
    await expect(sw).toBeDisabled();
    await expect(sw).toBeChecked();
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const sw = canvas.getByRole("switch");
    await expect(sw).toHaveFocus();
    await settled(sw);
    const s = getComputedStyle(sw);
    await expect(s.outlineStyle).toBe("solid");
    await expect(s.outlineColor).toBe(rgb("color-focus-ring"));
    await userEvent.keyboard(" ");
    await expect(sw).toBeChecked();
  },
});

export const Touch = meta.story({
  play: async () => {
    await expect(
      hasCoarseRule("pointer-coarse:min-h-touch", "min-height"),
    ).toBe(true);
  },
});

export const Mobile = meta.story({
  tags: ["!test"],
  render: Settings,
  globals: atMobile,
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: Settings,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Settings,
  globals: atDesktop,
});
