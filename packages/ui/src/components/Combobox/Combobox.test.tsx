import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MapPin } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { hydrate, typeEarly } from "../../../test/hydrate.ts";
import { Field } from "../Field/Field.tsx";
import { Combobox, type ComboboxOption, matchesLabel } from "./Combobox.tsx";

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
    await user.keyboard("{ArrowDown}");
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
    // Seen, not read out: a screen reader says which keys to use itself.
    expect(
      screen.getByText("Esc").closest("[aria-hidden=true]"),
    ).not.toBeNull();
    await user.keyboard("x");
    expect(screen.queryByText("Esc")).toBeNull();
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

describe("Combobox, before React runs the page", () => {
  const input = () => screen.getByRole<HTMLInputElement>("combobox");

  it("searches for what was typed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await hydrate(
      <Combobox
        aria-label="Inverter"
        options={inverters}
        onValueChange={onValueChange}
      />,
      () => {
        typeEarly(input(), "pvs");
      },
    );
    expect(input()).toHaveValue("pvs");
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("pvs800");
  });

  it.each([
    ["clears the choice when it was emptied", "", [[null]], ""],
    ["keeps the choice when only a search was left", "pvs", [], "SG3125HV-MV"],
  ])("after leaving, %s", async (_, text, told, shown) => {
    const onValueChange = vi.fn();
    await hydrate(
      <Combobox
        aria-label="Inverter"
        options={inverters}
        defaultValue="sg3125"
        onValueChange={onValueChange}
      />,
      () => {
        typeEarly(input(), text);
        input().blur();
      },
    );
    expect(onValueChange.mock.calls).toEqual(told);
    expect(input()).toHaveValue(shown);
    expect(input()).toHaveAttribute("aria-expanded", "false");
  });
});
