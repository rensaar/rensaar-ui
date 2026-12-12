import { Field, NumberInput } from "@rensaar/ui";
import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Number input",
  component: NumberInput,
  render: (args) => (
    <div className="max-w-xs">
      <Field
        label="Plant capacity"
        help="AC capacity at the point of connection."
      >
        <NumberInput {...args} />
      </Field>
    </div>
  ),
  args: { defaultValue: 50, unit: "MW", fractionDigits: 1 },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Plant capacity" });
    await expect(input).toHaveValue("50.0");
    const s = getComputedStyle(input);
    await expect(s.textAlign).toBe("right");
    await expect(s.fontVariantNumeric).toContain("tabular-nums");
    await expect(s.color).toBe(rgb("color-text"));
    const box = input.parentElement;
    if (!box) throw new Error("no box");
    const b = getComputedStyle(box);
    await expect(b.backgroundColor).toBe(rgb("color-surface"));
    await expect(b.borderTopColor).toBe(rgb("color-border-control"));
    await expect(px(b.borderTopLeftRadius)).toBe(0);
    const unit = canvas.getByText("MW");
    await expect(getComputedStyle(unit).color).toBe(rgb("color-text-muted"));
    // Focus rings the whole box in the accent.
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowUp}");
    await expect(input).toHaveValue("51");
    await userEvent.tab();
    await expect(input).toHaveValue("51.0");
  },
});

export const Amount = meta.story({
  args: {
    defaultValue: 482500,
    unit: "₹",
    unitPosition: "start",
    fractionDigits: undefined,
  },
  render: (args) => (
    <div className="max-w-xs">
      <Field label="Contract value">
        <NumberInput {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toHaveValue("4,82,500");
  },
});

export const WithSteppers = meta.story({
  args: {
    defaultValue: 4,
    unit: undefined,
    fractionDigits: undefined,
    min: 1,
    max: 12,
    steppers: true,
    decrementLabel: "Fewer inverters",
    incrementLabel: "More inverters",
  },
  render: (args) => (
    <div className="max-w-xs">
      <Field label="Inverters per block">
        <NumberInput {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const more = canvas.getByRole("button", { name: "More inverters" });
    const s = getComputedStyle(more);
    await expect(s.borderLeftColor).toBe(rgb("color-border-control"));
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await expect(hasCoarseRule("pointer-coarse:w-touch", "width")).toBe(true);
    await userEvent.click(more);
    await expect(canvas.getByRole("textbox")).toHaveValue("5");
  },
});

export const Invalid = meta.story({
  args: { defaultValue: 72, unit: "°", fractionDigits: undefined, max: 60 },
  render: (args) => (
    <div className="max-w-xs">
      <Field label="Tilt angle" error="Enter an angle from 0° to 60°.">
        <NumberInput {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Tilt angle" });
    await expect(input).toBeInvalid();
    const box = input.parentElement;
    if (!box) throw new Error("no box");
    await expect(getComputedStyle(box).borderTopColor).toBe(rgb("color-error"));
  },
});

export const Disabled = meta.story({
  args: { disabled: true, steppers: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toBeDisabled();
    for (const button of canvas.getAllByRole("button")) {
      await expect(button).toBeDisabled();
    }
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  args: { steppers: true },
});
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
