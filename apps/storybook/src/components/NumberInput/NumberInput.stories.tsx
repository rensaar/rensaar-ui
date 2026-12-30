import { useState } from "react";
import { Field, NumberInput } from "@rensaar/ui";
import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { holdTheMark } from "../accepted";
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
    // A click keeps the caret where it was put, so typing adds to the figure.
    await userEvent.click(input);
    await userEvent.keyboard("2");
    await expect(input).toHaveValue("512");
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

/** The first click selects the figure, so typing replaces it. */
export const SelectOnClick = meta.story({
  args: {
    selectOnClick: true,
    defaultValue: 10,
    unit: "m",
    fractionDigits: undefined,
  },
  render: (args) => (
    <div className="max-w-popover-width">
      <Field label="Distance to the edge">
        <NumberInput {...args} />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await userEvent.click(input);
    await userEvent.keyboard("20");
    await expect(input).toHaveValue("20");
    // A second click puts the caret where it is clicked.
    await userEvent.pointer({ keys: "[MouseLeft]", target: input, offset: 0 });
    await userEvent.keyboard("1");
    await expect(input).toHaveValue("120");
    // Dragging into the field selects a part.
    await userEvent.tab();
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: input, offset: 0 },
      { target: input, offset: 1 },
      { keys: "[/MouseLeft]", target: input },
    ]);
    await userEvent.keyboard("3");
    await expect(input).toHaveValue("320");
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

const Used = () => {
  const [accepted, setAccepted] = useState(0);
  const accept = () => {
    setAccepted((n) => n + 1);
  };
  return (
    <div className="flex max-w-popover-width flex-col gap-4">
      <Field label="Height">
        <NumberInput
          defaultValue={10}
          unit="m"
          accepted={accepted}
          onValueCommit={accept}
        />
      </Field>
      <Field label="Rows">
        <NumberInput
          steppers
          defaultValue={4}
          accepted={accepted}
          onValueCommit={accept}
        />
      </Field>
    </div>
  );
};

/** A value used as it is typed: a check mark for 2 seconds once the app accepts it. */
export const Accepted = meta.story({
  render: () => <Used />,
  play: async ({ canvas }) => {
    holdTheMark();
    const input = canvas.getByRole("textbox", { name: "Height" });
    const rows = canvas.getByRole("textbox", { name: "Rows" });
    const figure = () => {
      const s = getComputedStyle(rows);
      return px(s.paddingLeft) - px(s.paddingRight);
    };
    await expect(figure()).toBe(0);
    await userEvent.clear(input);
    await userEvent.type(input, "12");
    await userEvent.tab();
    await expect(canvas.getAllByRole("status")[0]).toHaveTextContent(
      "Accepted",
    );
    // Inside the box, at the figure's right end, before the unit.
    const mark = input.parentElement?.querySelector("svg");
    if (!mark) throw new Error("no mark");
    const at = mark.getBoundingClientRect();
    const box = input.getBoundingClientRect();
    await expect(box.right - at.right).toBeCloseTo(token("space-2-5"));
    await expect(at.right).toBeLessThan(
      canvas.getByText("m").getBoundingClientRect().left,
    );
    await expect(getComputedStyle(mark).color).toBe(rgb("color-success"));
    // The centred figure between steppers doesn't move.
    await expect(figure()).toBe(0);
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
