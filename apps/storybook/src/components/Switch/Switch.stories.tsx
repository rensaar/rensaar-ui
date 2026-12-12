import { Switch } from "@rensaar/ui";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Switch",
  component: Switch,
  args: { children: "Autosave", onCheckedChange: fn() },
});

const track = (input: HTMLElement) => input.nextElementSibling as HTMLElement;
const thumb = (input: HTMLElement) => getComputedStyle(track(input), "::after");

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const sw = canvas.getByRole("switch", { name: "Autosave" });
    const t = getComputedStyle(track(sw));
    await expect(px(t.width)).toBe(token("switch-width"));
    await expect(px(t.height)).toBe(token("switch-height"));
    await expect(t.borderTopColor).toBe(rgb("color-border-control"));
    await expect(px(t.borderTopLeftRadius)).toBe(0);
    const off = thumb(sw);
    await expect(px(off.width)).toBe(token("switch-thumb-size"));
    await expect(px(off.top)).toBe(token("switch-thumb-inset"));
    await expect(off.backgroundColor).toBe(rgb("color-border-control"));
    await userEvent.click(canvas.getByText("Autosave"));
    await expect(sw).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true);
  },
});

export const On = meta.story({
  args: { defaultChecked: true },
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch");
    await expect(getComputedStyle(track(sw)).backgroundColor).toBe(
      rgb("color-accent"),
    );
    const on = thumb(sw);
    await expect(on.backgroundColor).toBe(rgb("color-bg"));
    await expect(px(on.translate)).toBe(token("switch-travel"));
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("switch")).toBeDisabled();
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const sw = canvas.getByRole("switch");
    await expect(sw).toHaveFocus();
    const ring = getComputedStyle(track(sw));
    await expect(ring.outlineStyle).toBe("solid");
    await expect(ring.outlineColor).toBe(rgb("color-accent"));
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

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
