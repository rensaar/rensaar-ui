import { createRef, useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Combobox, MultiCombobox } from "../Combobox/Combobox.tsx";
import { DatePicker, DateRangePicker } from "../DatePicker/DatePicker.tsx";
import { Dialog, DialogContent, DialogTitle } from "../Dialog/Dialog.tsx";
import { DropZone } from "../FileUpload/FileUpload.tsx";
import { Input } from "../Input/Input.tsx";
import { Textarea } from "../Input/Textarea.tsx";
import { NumberInput } from "../NumberInput/NumberInput.tsx";
import { PageLink } from "../Pagination/Pagination.tsx";
import { Select } from "../Select/Select.tsx";
import { Field } from "./Field.tsx";

/** What the form around the controls would send. */
const sent = (container: HTMLElement) => {
  const form = container.querySelector("form");
  if (!form) throw new Error("no form");
  return Object.fromEntries(new FormData(form));
};

const formOf = (container: HTMLElement) => {
  const form = container.querySelector("form");
  if (!form) throw new Error("no form");
  return form;
};

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];
const tenth = new Date(2026, 11, 10);

describe("NumberInput in a form", () => {
  it("replaces the figure when someone tabs in and types", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="Value"
        defaultValue={482500}
        onValueChange={onValueChange}
      />,
    );
    await user.tab();
    await user.keyboard("900000");
    await user.tab();
    expect(screen.getByRole("textbox")).toHaveValue("9,00,000");
    expect(onValueChange).toHaveBeenLastCalledWith(900000);
  });

  it("sends the plain number, and nothing for text that is not one", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <NumberInput aria-label="Value" name="value" defaultValue={482500} />
      </form>,
    );
    expect(sent(container)).toEqual({ value: "482500" });
    const input = screen.getByRole("textbox");
    await user.type(input, "x");
    await user.tab();
    expect(input).toBeInvalid();
    expect(sent(container)).toEqual({ value: "" });
    expect(formOf(container).checkValidity()).toBe(false);
  });

  it("marks a figure outside min and max, and still reports it", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <NumberInput
          aria-label="Tilt"
          min={0}
          max={60}
          onValueChange={onValueChange}
        />
      </form>,
    );
    const input = screen.getByRole("textbox");
    await user.type(input, "900");
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(900);
    expect(input).toBeInvalid();
    expect(formOf(container).checkValidity()).toBe(false);
    await user.clear(input);
    await user.type(input, "45");
    await user.tab();
    expect(input).toBeValid();
    expect(formOf(container).checkValidity()).toBe(true);
  });

  it("keeps the decimals when stepping, and starts an empty field at min", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <NumberInput key="a" aria-label="Capacity" defaultValue={50.04} />,
    );
    await user.click(screen.getByRole("textbox"));
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("textbox")).toHaveValue("51.04");
    rerender(<NumberInput key="b" aria-label="Count" min={1} steppers />);
    await user.click(screen.getByRole("button", { name: "Increase" }));
    expect(screen.getByRole("textbox")).toHaveValue("1");
  });
});

describe("DatePicker in a form", () => {
  it("takes the typed date on Enter", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <DatePicker aria-label="Date" name="date" defaultValue={tenth} />
      </form>,
    );
    const input = screen.getByRole("textbox");
    await user.clear(input);
    await user.type(input, "20 Dec 2026{Enter}");
    expect(sent(container)).toEqual({ date: "2026-12-20" });
  });

  it("marks text that is not a date and does not send the old one", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <DatePicker aria-label="Date" name="date" defaultValue={tenth} />
      </form>,
    );
    const input = screen.getByRole("textbox");
    await user.clear(input);
    await user.type(input, "banana{Enter}");
    expect(input).toBeInvalid();
    expect(sent(container)).toEqual({ date: "" });
    expect(formOf(container).checkValidity()).toBe(false);
    await user.clear(input);
    await user.type(input, "11 Dec 2026{Enter}");
    expect(input).toBeValid();
    expect(formOf(container).checkValidity()).toBe(true);
  });

  it("keeps the date when its day is chosen again", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DatePicker
        aria-label="Date"
        defaultValue={tenth}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Choose date" }));
    await user.keyboard("{Enter}");
    expect(screen.getByRole("textbox")).toHaveValue("10 Dec 2026");
    expect(onValueChange).not.toHaveBeenCalledWith(null);
    expect(screen.queryByRole("grid")).toBeNull();
  });

  it("refuses a typed date that can't be chosen, alone or in a range", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <>
        <DatePicker
          aria-label="Date"
          disabledDays={{ before: tenth }}
          onValueChange={onValueChange}
        />
        <DateRangePicker
          aria-label="Period"
          disabledDays={{ before: tenth }}
          onValueChange={onValueChange}
        />
      </>,
    );
    await user.type(
      screen.getByRole("textbox", { name: "Date" }),
      "1 Dec 2026",
    );
    await user.tab();
    await user.type(
      screen.getByRole("textbox", { name: "Period" }),
      "1 Dec 2026 - 15 Dec 2026",
    );
    await user.tab();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Date" })).toBeInvalid();
    expect(screen.getByRole("textbox", { name: "Period" })).toBeInvalid();
  });
});

describe("Combobox keys", () => {
  it.each([
    ["Combobox", <Combobox key="c" aria-label="Pick" options={options} />],
    [
      "MultiCombobox",
      <MultiCombobox key="m" aria-label="Pick" options={options} />,
    ],
  ])("%s: Escape closes the list, then the dialog", async (_name, control) => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Edit</DialogTitle>
          {control}
        </DialogContent>
      </Dialog>,
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("Escape never clears the choice", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Combobox
        aria-label="Pick"
        options={options}
        defaultValue="a"
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Escape}{Escape}{Escape}");
    expect(input).toHaveValue("Alpha");
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("MultiCombobox", () => {
  it("is valid once something is chosen, and still says it is required", () => {
    const { container } = render(
      <form>
        <MultiCombobox
          key="none"
          aria-label="None"
          options={options}
          required
        />
      </form>,
    );
    expect(formOf(container).checkValidity()).toBe(false);
    const { container: filled } = render(
      <form>
        <MultiCombobox
          aria-label="One"
          options={options}
          defaultValues={["a"]}
          required
        />
      </form>,
    );
    expect(formOf(filled).checkValidity()).toBe(true);
    expect(screen.getByRole("combobox", { name: "One" })).toBeRequired();
  });

  it("focuses the input from anywhere in the box, with a ref too", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    render(<MultiCombobox ref={ref} aria-label="Pick" options={options} />);
    const input = screen.getByRole("combobox");
    expect(ref.current).toBe(input);
    if (!input.parentElement) throw new Error("no box");
    await user.click(input.parentElement);
    expect(input).toHaveFocus();
  });
});

describe("a Field's state", () => {
  it.each([
    [
      "Input",
      <Input
        key="c"
        disabled={undefined}
        required={undefined}
        aria-invalid={undefined}
      />,
    ],
    [
      "Textarea",
      <Textarea
        key="c"
        disabled={undefined}
        required={undefined}
        aria-invalid={undefined}
      />,
    ],
    [
      "Select",
      <Select
        key="c"
        disabled={undefined}
        required={undefined}
        aria-invalid={undefined}
      />,
    ],
    [
      "NumberInput",
      <NumberInput
        key="c"
        disabled={undefined}
        required={undefined}
        aria-invalid={undefined}
      />,
    ],
    [
      "DatePicker",
      <DatePicker
        key="c"
        disabled={undefined}
        required={undefined}
        aria-invalid={undefined}
      />,
    ],
    [
      "Combobox",
      <Combobox
        key="c"
        options={options}
        disabled={undefined}
        required={undefined}
        aria-invalid={undefined}
      />,
    ],
    [
      "MultiCombobox",
      <MultiCombobox
        key="c"
        options={options}
        disabled={undefined}
        required={undefined}
        aria-invalid={undefined}
      />,
    ],
  ])("%s: an undefined prop doesn't undo it", (_name, control) => {
    render(
      <Field label="Name" error="Wrong." disabled required>
        {control}
      </Field>,
    );
    const el = screen.getByLabelText(/Name/, {
      selector: "input,select,textarea",
    });
    expect(el).toBeDisabled();
    expect(el).toBeRequired();
    expect(el).toHaveAttribute("aria-invalid", "true");
  });
});

describe("a disabled page link", () => {
  it("can't be followed when it wraps a router link", () => {
    render(
      <PageLink asChild disabled>
        <a href="/page/2">2</a>
      </PageLink>,
    );
    const link = screen.getByRole("link", { name: "2" });
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "true");
  });
});

describe("DropZone", () => {
  it("keeps the browser from opening a file dropped while disabled, and calls the caller's handlers", () => {
    const onFiles = vi.fn();
    const onDragEnter = vi.fn();
    const { container } = render(
      <DropZone
        onFiles={onFiles}
        hint="Any"
        disabled
        onDragEnter={onDragEnter}
      />,
    );
    const zone = container.firstElementChild;
    if (!zone) throw new Error("no zone");
    const dataTransfer = { types: ["Files"], files: [], dropEffect: "" };
    fireEvent.dragEnter(zone, { dataTransfer });
    // fireEvent returns false when the default was prevented.
    expect(fireEvent.dragOver(zone, { dataTransfer })).toBe(false);
    expect(fireEvent.drop(zone, { dataTransfer })).toBe(false);
    expect(onDragEnter).toHaveBeenCalledOnce();
    expect(onFiles).not.toHaveBeenCalled();
  });
});

describe("a controlled NumberInput", () => {
  it("follows its parent while someone types", async () => {
    const user = userEvent.setup();
    function Form() {
      const [value, setValue] = useState<number | null>(5);
      return (
        <div>
          <NumberInput aria-label="N" value={value} onValueChange={setValue} />
          <output>{String(value)}</output>
        </div>
      );
    }
    const { container } = render(<Form />);
    await user.tab();
    await user.keyboard("12.5");
    expect(within(container).getByText("12.5")).toBeInTheDocument();
  });
});
