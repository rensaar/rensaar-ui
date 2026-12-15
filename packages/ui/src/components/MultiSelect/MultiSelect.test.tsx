import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { touchQuery } from "../../lib/media.ts";
import { setMedia } from "../../../test/media.ts";
import { Field } from "../Field/Field.tsx";
import { MultiSelect, type MultiSelectOption } from "./MultiSelect.tsx";

const regions: MultiSelectOption[] = [
  { value: "ka", label: "Karnataka", meta: 42 },
  { value: "rj", label: "Rajasthan", meta: 31 },
  { value: "tn", label: "Tamil Nadu", meta: 18 },
];

describe("MultiSelect with a mouse", () => {
  it("stays on the option it chose once the search is cleared", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        allLabel="All regions"
        onValuesChange={onValuesChange}
      />,
    );
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("raj{ArrowDown}{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith(["rj"]);
    await user.keyboard("{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith([]);
  });

  it("leaves no text behind, and keeps values it has no option for", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        defaultValues={["ka", "archived"]}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.click(screen.getByRole("option", { name: "Rajasthan 31" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["ka", "archived", "rj"]);
    await user.keyboard("{ArrowDown}");
    await user.tab();
    expect(input).toHaveValue("");
    await user.click(input);
    await user.keyboard("raj{Escape}");
    await user.tab();
    expect(input).toHaveValue("");
  });

  it("adds choices as removable tags and keeps the list open", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Regions" });
    await user.click(input);
    expect(screen.getByRole("listbox")).toHaveAttribute(
      "aria-multiselectable",
      "true",
    );
    await user.click(screen.getByRole("option", { name: "Rajasthan 31" }));
    await user.click(screen.getByRole("option", { name: "Karnataka 42" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["rj", "ka"]);
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(input).toHaveAccessibleDescription("2 selected");
    expect(
      screen.getByRole("option", { name: "Rajasthan 31" }),
    ).toHaveAttribute("aria-selected", "true");
    await user.click(screen.getByRole("button", { name: "Remove Rajasthan" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["ka"]);
  });

  it("drops a choice when chosen again, and the last one with Backspace", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        defaultValues={["ka", "rj", "tn"]}
        onValuesChange={onValuesChange}
      />,
    );
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Karnataka 42" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["rj", "tn"]);
    await user.keyboard("{Backspace}");
    expect(onValuesChange).toHaveBeenLastCalledWith(["rj"]);
  });

  it("toggles with Space on an option, and types a space otherwise", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "tamil n");
    expect(input).toHaveValue("tamil n");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{ArrowDown} ");
    expect(onValuesChange).toHaveBeenLastCalledWith(["tn"]);
    await user.keyboard("{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith([]);
    expect(input).toHaveValue("");
  });

  it("chooses everything from its first row, but nothing disabled", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        allLabel="All regions"
        options={[
          ...regions,
          { value: "mh", label: "Maharashtra", disabled: true },
        ]}
        defaultValues={["rj"]}
        onValuesChange={onValuesChange}
      />,
    );
    await user.click(screen.getByRole("combobox"));
    const all = screen.getByRole("option", { name: "All regions 1 of 4" });
    expect(all).toHaveAttribute("aria-selected", "false");
    await user.click(all);
    expect(onValuesChange).toHaveBeenLastCalledWith(["rj", "ka", "tn"]);
    await user.click(
      screen.getByRole("option", { name: "All regions 3 of 4" }),
    );
    expect(onValuesChange).toHaveBeenLastCalledWith([]);
  });

  it("says when nothing matches", async () => {
    const user = userEvent.setup();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        emptyText="No region matches."
      />,
    );
    await user.type(screen.getByRole("combobox"), "xyz");
    expect(screen.getByText("No region matches.")).toBeInTheDocument();
  });
});

describe("MultiSelect on touch", () => {
  it("says how many and opens a sheet of checkboxes", async () => {
    setMedia(touchQuery);
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <Field label="Regions" help="Where the projects are.">
        <MultiSelect
          options={regions}
          defaultValues={["ka", "tn"]}
          onValuesChange={onValuesChange}
        />
      </Field>,
    );
    const button = screen.getByRole("combobox", { name: "Regions" });
    expect(button).toHaveTextContent("2 selected Karnataka, Tamil Nadu");
    expect(button).toHaveAccessibleDescription("Where the projects are.");
    await user.click(button);
    const sheet = screen.getByRole("dialog", { name: "Regions" });
    await user.click(
      within(sheet).getByRole("checkbox", { name: /Rajasthan/ }),
    );
    expect(onValuesChange).toHaveBeenLastCalledWith(["ka", "tn", "rj"]);
    await user.type(within(sheet).getByRole("searchbox"), "raj");
    expect(within(sheet).getAllByRole("checkbox")).toHaveLength(1);
    await user.click(within(sheet).getByRole("button", { name: "Clear" }));
    expect(onValuesChange).toHaveBeenLastCalledWith([]);
    await user.click(within(sheet).getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button).toHaveFocus();
  });
});

describe("MultiSelect as a summary", () => {
  it("opens a short list of checkboxes, without a search", async () => {
    const user = userEvent.setup();
    render(
      <MultiSelect
        display="summary"
        size="sm"
        aria-label="Value"
        options={regions}
        defaultValues={["ka", "tn"]}
        countLabel={(n) => `${String(n)} regions`}
      />,
    );
    const button = screen.getByRole("combobox", { name: "Value" });
    expect(button).toHaveTextContent(/^2 regions$/);
    await user.click(button);
    expect(screen.queryByRole("searchbox")).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: /Rajasthan/ }));
    expect(button).toHaveTextContent(/^3 regions$/);
  });

  it("can be required in a form", () => {
    const { container } = render(
      <form>
        <MultiSelect
          display="summary"
          aria-label="V"
          options={regions}
          required
        />
      </form>,
    );
    expect(container.querySelector("form")?.checkValidity()).toBe(false);
  });
});

it("sends one entry per chosen value, in a form", () => {
  render(
    <form aria-label="Test">
      <MultiSelect
        aria-label="Regions"
        name="region"
        options={regions}
        defaultValues={["tn", "ka"]}
      />
    </form>,
  );
  const form = screen.getByRole<HTMLFormElement>("form");
  expect(new FormData(form).getAll("region")).toEqual(["tn", "ka"]);
});
