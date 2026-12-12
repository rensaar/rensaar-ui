import { iconSize, textStyle } from "@rensaar/tokens";
import { Alert } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Alert",
  component: Alert,
  args: {
    tone: "info",
    title: "Yield figures use the 2025 weather file",
    children: "Re-run the yield report to use the 2026 file.",
    role: "status",
  },
});

const tones = {
  info: ["color-accent-100", "color-accent"],
  success: ["color-success-100", "color-success"],
  warning: ["color-warning-100", "color-warning"],
  error: ["color-error-100", "color-error"],
} as const;

const checkTone = async (el: HTMLElement, tone: keyof typeof tones) => {
  const [tint, ink] = tones[tone];
  const s = getComputedStyle(el);
  await expect(s.backgroundColor).toBe(rgb(tint));
  await expect(s.borderTopColor).toBe(rgb(ink));
  await expect(px(s.borderTopWidth)).toBe(1);
  await expect(px(s.borderTopLeftRadius)).toBe(0);
  await expect(s.color).toBe(rgb("color-text"));
  const icon = el.querySelector("svg");
  if (!icon) throw new Error("no icon");
  await expect(getComputedStyle(icon).color).toBe(rgb(ink));
  await expect(px(getComputedStyle(icon).width)).toBe(iconSize.status);
  await expect(px(getComputedStyle(icon).marginTop)).toBe(
    token("status-icon-offset"),
  );
};

export const Info = meta.story({
  play: async ({ canvas }) => {
    const alert = canvas.getByRole("status");
    await checkTone(alert, "info");
    await expect(getComputedStyle(alert).fontSize).toBe(
      textStyle["input-text"].fontSize,
    );
    const title = canvas.getByText(/weather file/);
    const t = getComputedStyle(title);
    await expect(t.fontFamily).toContain("Barlow Condensed");
    await expect(t.fontSize).toBe(textStyle["heading-5"].fontSize);
    await expect(t.color).toBe(rgb("color-accent"));
    await expect(px(t.marginBottom)).toBe(token("alert-title-gap"));
  },
});

export const Success = meta.story({
  args: {
    tone: "success",
    title: "Layout approved",
    children: "Send it to the EPC team when you’re ready.",
  },
  play: async ({ canvas }) => checkTone(canvas.getByRole("status"), "success"),
});

export const Warning = meta.story({
  args: {
    tone: "warning",
    title: "Two strings exceed the inverter’s input voltage",
    children: "Shorten strings 14 and 15 or choose a higher-rated inverter.",
  },
  play: async ({ canvas }) => checkTone(canvas.getByRole("status"), "warning"),
});

export const ErrorTone = meta.story({
  name: "Error",
  args: {
    tone: "error",
    role: "alert",
    title: "2 fields need attention",
    children: "Fix the amount and the place of supply to create the invoice.",
  },
  play: async ({ canvas }) => checkTone(canvas.getByRole("alert"), "error"),
});

export const WithoutTitle = meta.story({
  args: { title: undefined },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas, canvasElement }) => {
    // Full width of its container at every size.
    const alert = canvas.getByRole("status");
    const parent = alert.parentElement ?? canvasElement;
    const p = getComputedStyle(parent);
    await expect(alert.getBoundingClientRect().width).toBeCloseTo(
      parent.clientWidth - px(p.paddingLeft) - px(p.paddingRight),
      1,
    );
  },
});
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
