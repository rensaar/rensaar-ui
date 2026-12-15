import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MapPin } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "../Field/Field.tsx";
import {
  Combobox,
  type ComboboxOption,
  matchesLabel,
  MultiCombobox,
} from "./Combobox.tsx";

const inverters: ComboboxOption[] = [
  { value: "sg3125", label: "SG3125HV-MV" },
  { value: "sg3300", label: "SG3300UD-MV" },
  { value: "sg3400", label: "SG3400HV-MV" },
  { value: "sg3600", label: "SG3600UD-MV (discontinued)", disabled: true },
  { value: "pvs800", label: "PVS800-57" },
];

describe("matchesLabel", () => {
  it("matches part of the label, ignoring case and outer spaces", () => {
    expect(matchesLabel({ value: "a", label: "SG3125HV-MV" }, " hv-mv ")).toBe(
      true,
    );
    expect(matchesLabel({ value: "b", label: "PVS800-57" }, "sg")).toBe(false);
  });
});

describe("Combobox", () => {
  it("is a combobox named by its Field's label, with a list named the same", async () => {
    const user = userEvent.setup();
    render(
      <Field label="Inverter model" help="Type to filter.">
        <Combobox options={inverters} />
      </Field>,
    );
    const input = screen.getByRole("combobox", { name: "Inverter model" });
    expect(input).toHaveAccessibleDescription("Type to filter.");
    expect(input).toHaveAttribute("aria-expanded", "false");
    await user.click(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    const list = screen.getByRole("listbox", { name: "Inverter model" });
    expect(within(list).getAllByRole("option")).toHaveLength(5);
    // The list scrolls itself, inside its floating sheet.
    expect(list).toHaveClass("max-h-listbox-max-height", "overflow-y-auto");
    expect(list.parentElement).toHaveClass(
      "shadow-lg",
      "border-default",
      "bg-surface-raised",
    );
  });

  it("filters as you type and chooses with the arrows and Enter", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Combobox
        aria-label="Inverter model"
        options={inverters}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "sg3");
    const options = screen.getAllByRole("option");
    // The part that matches is picked out.
    expect(options[0]?.querySelector("mark")).toHaveTextContent("SG3");
    expect(options.map((o) => o.textContent)).toEqual([
      "SG3125HV-MV",
      "SG3300UD-MV",
      "SG3400HV-MV",
      "SG3600UD-MV (discontinued)",
    ]);
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getAllByRole("option")[1]).toHaveClass("bg-state-hover");
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("sg3300");
    expect(input).toHaveValue("SG3300UD-MV");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("marks the chosen option with a check and skips disabled ones", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Combobox
        aria-label="Inverter model"
        options={inverters}
        defaultValue="sg3400"
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("combobox");
    expect(input).toHaveValue("SG3400HV-MV");
    await user.click(input);
    const chosen = screen.getByRole("option", { name: "SG3400HV-MV" });
    expect(chosen).toHaveAttribute("aria-selected", "true");
    expect(chosen.querySelector("svg")).toHaveClass("text-brand-text");
    const retired = screen.getByRole("option", {
      name: "SG3600UD-MV (discontinued)",
    });
    expect(retired).toHaveAttribute("aria-disabled", "true");
    await user.click(retired);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("marks only the chosen option as selected, not the highlighted one", async () => {
    const user = userEvent.setup();
    render(
      <Combobox
        aria-label="Inverter model"
        options={inverters}
        defaultValue="sg3300"
      />,
    );
    const input = screen.getByRole("combobox");
    await user.clear(input);
    await user.type(input, "sg3");
    await user.keyboard("{ArrowDown}");
    const [first, second] = screen.getAllByRole("option");
    expect(input).toHaveAttribute("aria-activedescendant", first?.id);
    expect(first).toHaveAttribute("aria-selected", "false");
    expect(second).toHaveAttribute("aria-selected", "true");
  });

  it("clears the choice when it is emptied, and puts its name back over other text", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <form aria-label="Site">
        <Combobox
          aria-label="Inverter model"
          name="inverter"
          options={inverters}
          defaultValue="pvs800"
          onValueChange={onValueChange}
        />
      </form>,
    );
    const input = screen.getByRole("combobox");
    const sent = () =>
      new FormData(screen.getByRole<HTMLFormElement>("form")).get("inverter");
    await user.clear(input);
    await user.type(input, "zzz");
    await user.tab();
    expect(input).toHaveValue("PVS800-57");
    expect(sent()).toBe("pvs800");
    expect(onValueChange).not.toHaveBeenCalled();
    await user.clear(input);
    await user.tab();
    expect(input).toHaveValue("");
    expect(sent()).toBe("");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
  });

  it("shows an option's icon, and the keys only while there are options", async () => {
    const user = userEvent.setup();
    render(
      <Combobox
        aria-label="Region"
        options={[{ value: "ka", label: "Karnataka", icon: MapPin }]}
      />,
    );
    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("option").querySelector("svg")).not.toBeNull();
    const hints = screen.getByText("esc").closest("[aria-hidden]");
    expect(hints).toHaveClass("pointer-coarse:hidden");
    await user.keyboard("x");
    expect(screen.queryByText("esc")).toBeNull();
  });

  it("says when nothing matches", async () => {
    const user = userEvent.setup();
    render(
      <Combobox
        aria-label="Inverter model"
        options={inverters}
        emptyText="No inverter matches."
      />,
    );
    await user.type(screen.getByRole("combobox"), "topcon");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("No inverter matches.")).toHaveClass("text-muted");
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(<Combobox aria-label="Inverter model" options={inverters} />);
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{Escape}");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });
});

const modules: ComboboxOption[] = [
  { value: "bif580", label: "Bifacial 580 W" },
  { value: "mono545", label: "Mono 545 W" },
  { value: "topcon600", label: "TOPCon 600 W" },
];

describe("MultiCombobox", () => {
  it("adds choices as removable neutral badges and keeps the list open", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiCombobox
        aria-label="Module types"
        options={modules}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    expect(screen.getByRole("listbox")).toHaveAttribute(
      "aria-multiselectable",
      "true",
    );
    await user.click(screen.getByRole("option", { name: "Mono 545 W" }));
    await user.click(screen.getByRole("option", { name: "Bifacial 580 W" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["mono545", "bif580"]);
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("option", { name: "Mono 545 W" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const remove = screen.getByRole("button", { name: "Remove Mono 545 W" });
    expect(remove.parentElement).toHaveClass("bg-muted");
    await user.click(remove);
    expect(onValuesChange).toHaveBeenLastCalledWith(["bif580"]);
  });

  it("swaps the chips for a count that opens the list on touch screens", async () => {
    const user = userEvent.setup();
    render(
      <MultiCombobox
        aria-label="Module types"
        options={modules}
        defaultValues={["bif580", "mono545"]}
      />,
    );
    const input = screen.getByRole("combobox");
    const count = screen.getByText("2 selected");
    expect(count).toHaveClass("hidden", "pointer-coarse:inline");
    expect(input).toHaveAccessibleDescription("2 selected");
    const chip = screen.getByRole("button", {
      name: "Remove Mono 545 W",
    }).parentElement;
    expect(chip).toHaveClass("pointer-coarse:hidden");
    await user.click(count);
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("option", { name: "Mono 545 W" }));
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(input).toHaveAccessibleDescription("1 selected");
  });

  it("takes its own count wording, and shows none with nothing chosen", () => {
    const { rerender } = render(
      <MultiCombobox
        aria-label="Module types"
        options={modules}
        values={["bif580"]}
        countLabel={(n) => `${String(n)} chosen`}
      />,
    );
    expect(screen.getByText("1 chosen")).toBeInTheDocument();
    rerender(
      <MultiCombobox aria-label="Module types" options={modules} values={[]} />,
    );
    expect(screen.queryByText(/chosen|selected/)).toBeNull();
    expect(screen.getByRole("combobox")).not.toHaveAccessibleDescription();
  });

  it("removes a choice when chosen again, and the last chip with Backspace", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiCombobox
        aria-label="Module types"
        options={modules}
        defaultValues={["bif580", "mono545"]}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.click(screen.getByRole("option", { name: "Bifacial 580 W" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["mono545"]);
    await user.keyboard("{Escape}");
    await user.keyboard("{Backspace}{Backspace}");
    expect(onValuesChange).toHaveBeenLastCalledWith([]);
  });

  it("filters on what was typed and clears the query once you choose", async () => {
    const user = userEvent.setup();
    render(<MultiCombobox aria-label="Module types" options={modules} />);
    const input = screen.getByRole("combobox");
    await user.type(input, "top");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(input).toHaveValue("");
    expect(
      screen.getByRole("button", { name: "Remove TOPCon 600 W" }),
    ).toBeInTheDocument();
  });
});

describe("in a form", () => {
  const submitted = (form: HTMLFormElement) => new FormData(form);

  it("Combobox sends the chosen value, not its label", async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="Test">
        <Combobox aria-label="Inverter" name="inverter" options={inverters} />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>("form", { name: "Test" });
    expect(submitted(form).get("inverter")).toBe("");
    await user.type(screen.getByRole("combobox"), "3300");
    await user.click(screen.getByRole("option", { name: "SG3300UD-MV" }));
    expect(submitted(form).getAll("inverter")).toEqual(["sg3300"]);
  });

  it("MultiCombobox sends one entry per chosen value", () => {
    render(
      <form aria-label="Test">
        <MultiCombobox
          aria-label="Inverters"
          name="inverters"
          options={inverters}
          defaultValues={["sg3125", "pvs800"]}
        />
      </form>,
    );
    expect(
      submitted(
        screen.getByRole<HTMLFormElement>("form", { name: "Test" }),
      ).getAll("inverters"),
    ).toEqual(["sg3125", "pvs800"]);
  });

  it("without a name, sends nothing", () => {
    render(
      <form aria-label="Test">
        <Combobox
          aria-label="Inverter"
          options={inverters}
          defaultValue="sg3125"
        />
      </form>,
    );
    expect([
      ...submitted(
        screen.getByRole<HTMLFormElement>("form", { name: "Test" }),
      ).keys(),
    ]).toEqual([]);
  });
});
