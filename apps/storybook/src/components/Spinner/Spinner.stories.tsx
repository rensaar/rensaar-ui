import { duration } from "@rensaar/tokens";
import { Spinner, Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, styleWhen, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Spinner",
  component: Spinner,
  args: { label: "Loading layouts" },
  argTypes: { size: { control: "inline-radio", options: ["md", "lg"] } },
});

/** Seconds, as the browser reports a duration: "800ms" → 0.8. */
const seconds = (value: string) =>
  value.endsWith("ms")
    ? Number.parseFloat(value) / 1000
    : Number.parseFloat(value);

export const Default = meta.story({
  play: async ({ canvas }) => {
    const ring = canvas.getByRole("status", { name: "Loading layouts" });
    const s = getComputedStyle(ring);
    await expect(px(s.width)).toBe(token("icon-md"));
    await expect(px(s.height)).toBe(token("icon-md"));
    // A quiet ring with a brand arc, one full turn a cycle.
    await expect(s.borderTopColor).toBe(rgb("color-brand"));
    await expect(s.borderRightColor).toBe(rgb("color-border-strong"));
    await expect(s.animationName).toBe("rw-spin");
    await expect(seconds(s.animationDuration)).toBe(
      seconds(duration["duration-spinner"]),
    );
    // Slower for people who ask for less motion.
    const slow = styleWhen(
      ring,
      "prefers-reduced-motion",
      "animation-duration",
    );
    await expect(seconds(slow ?? "0s")).toBeGreaterThan(
      seconds(s.animationDuration),
    );
  },
});

export const Large = meta.story({
  args: { size: "lg" },
  play: async ({ canvas }) => {
    await expect(px(getComputedStyle(canvas.getByRole("status")).width)).toBe(
      token("icon-xl"),
    );
  },
});

const Line = () => (
  <Text className="flex items-center gap-2" tone="muted">
    <Spinner label="Loading layouts" />
    Loading layouts…
  </Text>
);
export const WithText = meta.story({ render: Line });

/** In the middle of an empty region. */
export const Centred = meta.story({
  render: () => (
    <div className="flex flex-col items-center gap-3 py-8">
      <Spinner size="lg" label="Loading the plant" />
      <Text tone="muted">Loading the plant…</Text>
    </div>
  ),
});

export const Mobile = meta.story({
  tags: ["!test"],
  render: Line,
  globals: atMobile,
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: Line,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Line,
  globals: atDesktop,
});
