import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { hydrate, typeEarly } from "../../../test/hydrate.ts";
import { Field } from "../Field/Field.tsx";
import { NumberInput, parseNumber } from "./NumberInput.tsx";

describe("parseNumber", () => {
  it("reads figures with or without commas, spaces and a true minus", () => {
    expect(parseNumber("4,82,500")).toBe(482500);
    expect(parseNumber(" 50.5 ")).toBe(50.5);
    expect(parseNumber("−12")).toBe(-12);
    expect(parseNumber(".5")).toBe(0.5);
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("12a")).toBeNaN();
    expect(parseNumber("1.2.3")).toBeNaN();
  });
});

describe("NumberInput", () => {
  it("finishes a change with each press of + and −", async () => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();
    render(
      <NumberInput
        aria-label="Rows"
        steppers
        value={5}
        onValueCommit={onValueCommit}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Increase" }));
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith(6);
  });

  it("follows the value while focused, until something is typed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const field = (value: number) => (
      <NumberInput aria-label="X" value={value} onValueChange={onValueChange} />
    );
    const { rerender } = render(field(10));
    await user.tab();
    rerender(field(20));
    expect(screen.getByRole("textbox")).toHaveValue("20");
    await user.tab();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("doesn't step when read-only", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="X"
        readOnly
        steppers
        defaultValue={5}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("textbox"));
    await user.keyboard("{ArrowUp}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  });

  it("is a decimal text field with dense, right-aligned, tabular figures", () => {
    render(<NumberInput aria-label="Capacity" defaultValue={50} unit="MW" />);
    const input = screen.getByRole("textbox", { name: "Capacity" });
    expect(input).toHaveAttribute("inputmode", "decimal");
    // The unit sits outside the figure, muted, and describes the field.
    expect(input).toHaveValue("50");
    expect(input).toHaveAccessibleDescription("MW");
  });

  it("groups the Indian way when the field loses focus", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NumberInput aria-label="Contract value" onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox");
    await user.type(input, "482500");
    expect(onValueChange).toHaveBeenLastCalledWith(482500);
    await user.tab();
    expect(input).toHaveValue("4,82,500");
    // Focusing again shows the plain figure for editing.
    await user.click(input);
    expect(input).toHaveValue("482500");
  });

  it("does not report text that is not a number, and reports an emptied field as null", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="Tilt"
        defaultValue={20}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("textbox");
    await user.clear(input);
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    await user.type(input, "2x");
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(input).toHaveValue("2x");
  });

  it("steps with Arrow Up and Down within min and max", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="Tilt"
        defaultValue={59.5}
        step={0.5}
        min={0}
        max={60}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(60);
    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("60");
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith(59);
  });

  it("has square steppers named for the field, disabled at the limits", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="Inverters"
        defaultValue={1}
        min={1}
        steppers
        decrementLabel="Fewer inverters"
        incrementLabel="More inverters"
        onValueChange={onValueChange}
      />,
    );
    const fewer = screen.getByRole("button", { name: "Fewer inverters" });
    const more = screen.getByRole("button", { name: "More inverters" });
    expect(fewer).toBeDisabled();
    // A stepper at its limit fades on its own; the field does not.
    expect(fewer.parentElement).not.toHaveAttribute("aria-disabled");
    // − before the number, + after it.
    expect(fewer.nextElementSibling).toBe(screen.getByRole("textbox"));
    expect(screen.getByRole("textbox").nextElementSibling).toBe(more);
    expect(more).toHaveAttribute("tabindex", "-1");
    await user.click(more);
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("textbox")).toHaveValue("2");
    expect(fewer).toBeEnabled();
  });

  it("fades as one control when disabled, steppers included", () => {
    render(
      <NumberInput
        aria-label="Tilt"
        defaultValue={20}
        unit="°"
        steppers
        disabled
      />,
    );
    const input = screen.getByRole("textbox");
    expect(input).toBeDisabled();
    expect(input.parentElement).toHaveAttribute("aria-disabled", "true");
    for (const button of screen.getAllByRole("button")) {
      expect(button).toBeDisabled();
    }
  });

  it("follows a controlled value", () => {
    const { rerender } = render(
      <NumberInput aria-label="Yield" value={1200} fractionDigits={1} />,
    );
    expect(screen.getByRole("textbox")).toHaveValue("1,200.0");
    rerender(
      <NumberInput aria-label="Yield" value={null} fractionDigits={1} />,
    );
    expect(screen.getByRole("textbox")).toHaveValue("");
  });

  it("takes its id, label, description and error from a Field", () => {
    render(
      <Field
        label="Tilt angle"
        help="0° to 60°."
        error="Enter an angle up to 60°."
      >
        <NumberInput unit="°" defaultValue={72} />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Tilt angle" });
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription(
      "° 0° to 60°. Enter an angle up to 60°.",
    );
  });

  it("commits one edit once, on Enter or on leaving the field", async () => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();
    render(
      <NumberInput
        aria-label="Pitch"
        defaultValue={5.8}
        onValueCommit={onValueCommit}
      />,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();
    expect(onValueCommit).not.toHaveBeenCalled();
    await user.clear(input);
    await user.type(input, "6.2{Enter}");
    await user.tab();
    expect(onValueCommit).toHaveBeenCalledOnce();
    expect(onValueCommit).toHaveBeenCalledWith(6.2);
  });

  it("says Mixed for differing values, and has nothing to step from", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="Tilt"
        value={null}
        mixed
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("placeholder", "Mixed");
    await user.click(input);
    await user.keyboard("{ArrowUp}");
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("NumberInput, before React runs the page", () => {
  const figure = () => screen.getByRole<HTMLInputElement>("textbox");
  const sent = () => {
    const form = document.querySelector("form");
    return form && new FormData(form).get("rows");
  };

  it.each([
    ["defaultValue", false],
    ["value", true],
  ])("keeps a figure still being typed, with %s", async (_, controlled) => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const Rows = () => {
      const [value, setValue] = useState<number | null>(12);
      return (
        <NumberInput
          aria-label="Rows"
          name="rows"
          {...(controlled ? { value } : { defaultValue: 12 })}
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next);
          }}
          onValueCommit={onValueCommit}
        />
      );
    };
    await hydrate(
      <form>
        <Rows />
      </form>,
      () => {
        typeEarly(figure(), "1234");
      },
    );
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(1234);
    expect(sent()).toBe("1234");
    // Not grouped yet, and the next key adds to it.
    await user.keyboard("5");
    expect(figure()).toHaveValue("12345");
    expect(onValueCommit).not.toHaveBeenCalled();
  });

  it("finishes the change when the person has already left the field", async () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    await hydrate(
      <NumberInput
        aria-label="Rows"
        defaultValue={12}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
      () => {
        typeEarly(figure(), "1234");
        figure().blur();
      },
    );
    expect(figure()).toHaveValue("1,234");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(1234);
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith(1234);
  });

  it("marks text that isn't a number, and keeps it to be corrected", async () => {
    await hydrate(<NumberInput aria-label="Rows" defaultValue={12} />, () => {
      typeEarly(figure(), "12a");
      figure().blur();
    });
    expect(figure()).toHaveValue("12a");
    expect(figure()).toBeInvalid();
  });
});
