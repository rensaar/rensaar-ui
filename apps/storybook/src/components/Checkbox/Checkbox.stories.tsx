import { Checkbox } from "@rensaar/ui";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token, passesClicksThrough } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Checkbox",
  component: Checkbox,
  args: {
    children: "Email me when the layout is ready",
    onCheckedChange: fn(),
  },
});

const box = (input: HTMLElement) => input.nextElementSibling as HTMLElement;
const mark = (input: HTMLElement) => getComputedStyle(box(input), "::after");
/** Browsers draw borders in whole device pixels: 1.5 is 1 at 1x. */
const stroke = () =>
  Math.floor(token("choice-stroke") * window.devicePixelRatio) /
  window.devicePixelRatio;

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("checkbox", {
      name: "Email me when the layout is ready",
    });
    const s = getComputedStyle(box(input));
    await expect(px(s.width)).toBe(token("choice-size"));
    await expect(px(s.borderTopWidth)).toBe(stroke());
    await expect(s.borderTopColor).toBe(rgb("color-border-control"));
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await expect(mark(input).content).toBe("none");
    await expect(passesClicksThrough(box(input))).toBe(true);
    await userEvent.click(
      canvas.getByText("Email me when the layout is ready"),
    );
    await expect(input).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true);
    await expect(getComputedStyle(box(input)).backgroundColor).toBe(
      rgb("color-accent"),
    );
  },
});

export const Checked = meta.story({
  args: { defaultChecked: true },
  play: async ({ canvas }) => {
    const tick = mark(canvas.getByRole("checkbox"));
    await expect(px(tick.width)).toBe(token("check-tick-width"));
    await expect(px(tick.height)).toBe(token("check-tick-height"));
    await expect(px(tick.left)).toBe(token("check-tick-x"));
    await expect(tick.borderRightColor).toBe(rgb("color-bg"));
    await expect(px(tick.borderRightWidth)).toBe(stroke());
    await expect(px(tick.borderTopWidth)).toBe(0);
    await expect(tick.rotate).toBe("45deg");
  },
});

export const Indeterminate = meta.story({
  args: { indeterminate: true, children: "All pages" },
  play: async ({ canvas }) => {
    const input = canvas.getByRole<HTMLInputElement>("checkbox");
    await expect(input.indeterminate).toBe(true);
    await expect(getComputedStyle(box(input)).backgroundColor).toBe(
      rgb("color-accent"),
    );
    const dash = mark(input);
    await expect(dash.backgroundColor).toBe(rgb("color-bg"));
    await expect(px(dash.height)).toBe(token("choice-stroke"));
    await expect(px(dash.top)).toBe(token("check-dash-y"));
    await expect(px(dash.left)).toBe(token("check-dash-inset"));
    await expect(px(dash.borderRightWidth)).toBe(0);
  },
});

/** "Select all" over a list: mixed while only some are ticked. */
export const SelectAll = meta.story({
  render: function SelectAll() {
    const pages = ["Site plan", "Single-line diagram", "Bill of quantities"];
    const [picked, setPicked] = useState<string[]>([pages[0] ?? ""]);
    const all = picked.length === pages.length;
    return (
      <div className="flex flex-col gap-1">
        <Checkbox
          checked={all}
          indeterminate={picked.length > 0 && !all}
          onCheckedChange={(on) => {
            setPicked(on ? pages : []);
          }}
        >
          All pages
        </Checkbox>
        <div className="flex flex-col gap-1 pl-6">
          {pages.map((p) => (
            <Checkbox
              key={p}
              checked={picked.includes(p)}
              onCheckedChange={(on) => {
                setPicked((now) =>
                  on ? [...now, p] : now.filter((x) => x !== p),
                );
              }}
            >
              {p}
            </Checkbox>
          ))}
        </div>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const all = canvas.getByRole<HTMLInputElement>("checkbox", {
      name: "All pages",
    });
    await expect(all.indeterminate).toBe(true);
    await userEvent.click(canvas.getByText("All pages"));
    await expect(all).toBeChecked();
    await expect(all.indeterminate).toBe(false);
    for (const c of canvas.getAllByRole("checkbox"))
      await expect(c).toBeChecked();
  },
});

export const Invalid = meta.story({
  args: { "aria-invalid": true, children: "I accept the terms" },
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(box(canvas.getByRole("checkbox"))).borderTopColor,
    ).toBe(rgb("color-error"));
  },
});

export const Disabled = meta.story({
  args: { disabled: true, defaultChecked: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox")).toBeDisabled();
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const input = canvas.getByRole("checkbox");
    await expect(input).toHaveFocus();
    const ring = getComputedStyle(box(input));
    await expect(ring.outlineStyle).toBe("solid");
    await expect(ring.outlineColor).toBe(rgb("color-accent"));
    await userEvent.keyboard(" ");
    await expect(input).toBeChecked();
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
