import { motion } from "@rensaar/tokens";
import { Progress, Spinner, Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasMediaRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Progress and spinner",
  component: Progress,
  args: { "aria-label": "Uploading 12 survey files", value: 40 },
});

/** Seconds, as the browser reports a duration: "120ms" → 0.12. */
const seconds = (value: string) =>
  value.endsWith("ms")
    ? Number.parseFloat(value) / 1000
    : Number.parseFloat(value);

const reducedRule = () =>
  hasMediaRule(
    "motion-reduce:animation-reduced",
    "prefers-reduced-motion",
    "animation-duration",
  );

export const Determinate = meta.story({
  play: async ({ canvas }) => {
    const track = canvas.getByRole("progressbar", { name: /Uploading/ });
    await expect(track).toHaveAttribute("aria-valuenow", "40");
    const t = getComputedStyle(track);
    await expect(px(t.height)).toBe(token("progress-height"));
    await expect(t.backgroundColor).toBe(rgb("color-neutral-200"));
    await expect(px(t.borderTopLeftRadius)).toBe(0);
    const bar = track.firstElementChild;
    if (!(bar instanceof HTMLElement)) throw new Error("no bar");
    await expect(getComputedStyle(bar).backgroundColor).toBe(
      rgb("color-accent"),
    );
    await expect(bar.getBoundingClientRect().width).toBeCloseTo(
      track.getBoundingClientRect().width * 0.4,
    );
  },
});

export const Indeterminate = meta.story({
  args: { value: undefined, "aria-label": "Calculating yield" },
  play: async ({ canvas }) => {
    const track = canvas.getByRole("progressbar");
    await expect(track).not.toHaveAttribute("aria-valuenow");
    const bar = track.firstElementChild;
    if (!(bar instanceof HTMLElement)) throw new Error("no bar");
    const b = getComputedStyle(bar);
    await expect(b.animationName).toBe("rs-slide");
    await expect(seconds(b.animationDuration)).toBe(
      seconds(motion["duration-progress"]),
    );
    await expect(b.animationTimingFunction).toBe(motion["easing-progress"]);
    await expect(bar.getBoundingClientRect().width).toBeCloseTo(
      track.getBoundingClientRect().width * 0.35,
    );
    await expect(reducedRule()).toBe(true);
  },
});

export const SpinnerInline = meta.story({
  name: "Spinner",
  render: () => (
    <Text as="p" className="flex items-center gap-2">
      <Spinner label="Loading layouts" />
      Loading layouts…
    </Text>
  ),
  play: async ({ canvas }) => {
    const s = canvas.getByRole("status", { name: "Loading layouts" });
    const c = getComputedStyle(s);
    await expect(px(c.width)).toBe(token("spinner-size"));
    await expect(c.color).toBe(rgb("color-accent"));
    await expect(c.animationName).toBe("rs-turn");
    await expect(seconds(c.animationDuration)).toBe(
      seconds(motion["duration-spinner"]),
    );
    await expect(c.animationTimingFunction).toBe(motion["easing-spinner"]);
    // A "+" of two strokes, never a ring.
    await expect(px(c.borderTopLeftRadius)).toBe(0);
    const v = getComputedStyle(s, "::before");
    const h = getComputedStyle(s, "::after");
    await expect(px(v.width)).toBe(token("choice-stroke"));
    await expect(px(h.height)).toBe(token("choice-stroke"));
    await expect(v.backgroundColor).toBe(rgb("color-accent"));
    await expect(reducedRule()).toBe(true);
  },
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
