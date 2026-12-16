import { Field, NumberInput } from "@rensaar/ui";
import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Number input",
  component: NumberInput,
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Plant capacity">
        <NumberInput {...args} />
      </Field>
    </div>
  ),
  args: { defaultValue: 50, unit: "MWp", fractionDigits: 1 },
});

const boxOf = (input: HTMLElement) => {
  const box = input.parentElement;
  if (!box) throw new Error("no box");
  return box;
};

const Table = () => (
  <div className="flex max-w-popover-width flex-col gap-5">
    <Field label="Row pitch">
      <NumberInput defaultValue={5.8} unit="m" step={0.1} />
    </Field>
    <Field label="Tilt angle">
      <NumberInput defaultValue={18} unit="°" min={0} max={60} />
    </Field>
    <Field label="Inverters per block">
      <NumberInput defaultValue={4} min={1} max={12} steppers />
    </Field>
  </div>
);

export const Default = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Plant capacity" });
    await expect(input).toHaveValue("50.0");
    await expect(input).toHaveAccessibleDescription("MWp");
    await expect(getComputedStyle(input).fontVariantNumeric).toContain(
      "tabular-nums",
    );
    const box = getComputedStyle(boxOf(input));
    await expect(box.backgroundColor).toBe(rgb("color-surface"));
    await expect(box.borderTopColor).toBe(rgb("color-border-field"));
    await expect(px(box.height)).toBe(token("control-md"));
    const unit = getComputedStyle(canvas.getByText("MWp"));
    await expect(unit.color).toBe(rgb("color-text-muted"));
    await expect(unit.backgroundColor).toBe(rgb("color-bg-muted"));
    // Arrow keys step it; leaving the field formats it.
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowUp}");
    await expect(input).toHaveValue("51");
    await userEvent.tab();
    await expect(input).toHaveValue("51.0");
  },
});

export const Focused = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    const box = boxOf(input);
    await userEvent.click(input);
    await Promise.all(box.getAnimations().map((a) => a.finished));
    // The whole box shows the focus, unit and all.
    await expect(getComputedStyle(box).borderTopColor).toBe(
      rgb("color-focus-ring"),
    );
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
    <div className="max-w-popover-width">
      <Field label="Contract value">
        <NumberInput {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toHaveValue("4,82,500");
  },
});

export const NoUnit = meta.story({
  args: { unit: undefined, fractionDigits: undefined, defaultValue: null },
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Strings per inverter" optional>
        <NumberInput {...args} />
      </Field>
    </div>
  ),
});

/** The approved NumberInput card. */
export const Card = meta.story({
  render: () => (
    <div className="flex max-w-popover-width flex-col gap-4">
      <Field
        label="Modules per string"
        help="1 to 40. Arrow keys step by 1, Shift + arrow by 10."
      >
        <NumberInput steppers defaultValue={28} min={1} max={40} />
      </Field>
      <Field label="Row pitch">
        <NumberInput steppers defaultValue={6.5} step={0.5} unit="m" />
      </Field>
    </div>
  ),
});

/** A number past the limit comes back to it, with a line that says so. */
export const OutOfRange = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <Field label="Modules per string">
        <NumberInput steppers defaultValue={28} min={1} max={40} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await userEvent.clear(input);
    await userEvent.type(input, "72");
    await userEvent.tab();
    await expect(input).toHaveValue("40");
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Enter a number from 1 to 40.",
    );
    await expect(input).toHaveAccessibleDescription(/from 1 to 40/);
    await userEvent.click(canvas.getByRole("button", { name: "Decrease" }));
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
});

export const WithSteppers = meta.story({
  args: {
    defaultValue: 11,
    unit: undefined,
    fractionDigits: undefined,
    min: 1,
    max: 12,
    steppers: true,
    decrementLabel: "Fewer inverters",
    incrementLabel: "More inverters",
  },
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Inverters per block">
        <NumberInput {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const more = canvas.getByRole("button", { name: "More inverters" });
    await expect(more.getBoundingClientRect().width).toBe(token("control-md"));
    await expect(getComputedStyle(more).backgroundColor).toBe(
      rgb("color-bg-muted"),
    );
    await expect(hasCoarseRule("pointer-coarse:w-control-lg", "width")).toBe(
      true,
    );
    await userEvent.click(more);
    await expect(canvas.getByRole("textbox")).toHaveValue("12");
    // It stops at the limit.
    await expect(more).toBeDisabled();
    await userEvent.click(
      canvas.getByRole("button", { name: "Fewer inverters" }),
    );
    await expect(canvas.getByRole("textbox")).toHaveValue("11");
  },
});

export const WithError = meta.story({
  args: { defaultValue: 72, unit: "°", fractionDigits: undefined, max: 60 },
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Tilt angle" error="Enter an angle from 0° to 60°.">
        <NumberInput {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Tilt angle" });
    await expect(input).toBeInvalid();
    await expect(getComputedStyle(boxOf(input)).borderTopColor).toBe(
      rgb("color-danger"),
    );
  },
});

export const Disabled = meta.story({
  args: { disabled: true, steppers: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await expect(input).toBeDisabled();
    await expect(getComputedStyle(boxOf(input)).backgroundColor).toBe(
      rgb("color-bg-subtle"),
    );
    for (const button of canvas.getAllByRole("button"))
      await expect(button).toBeDisabled();
  },
});

export const Mobile = meta.story({ render: Table, globals: atMobile });
export const Tablet = meta.story({
  tags: ["!test"],
  render: Table,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Table,
  globals: atDesktop,
});
