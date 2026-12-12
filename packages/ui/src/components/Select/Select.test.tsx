import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Field } from "../Field/Field.tsx";
import { Select } from "./Select.tsx";

const options = (
  <>
    <option value="">Choose a state</option>
    <option value="ka">Karnataka</option>
    <option value="rj">Rajasthan</option>
  </>
);

describe("Select", () => {
  it("is a native select styled as an input", async () => {
    const user = userEvent.setup();
    render(<Select aria-label="State">{options}</Select>);
    const select = screen.getByRole("combobox", { name: "State" });
    expect(select.tagName).toBe("SELECT");
    expect(select).toHaveClass(
      "appearance-none",
      "bg-surface",
      "border-control",
      "pr-select-padding-end",
    );
    expect(select).not.toHaveClass("pr-input-padding-inline");
    await user.selectOptions(select, "rj");
    expect(select).toHaveValue("rj");
  });

  it("draws the chevron on its wrapper", () => {
    render(<Select aria-label="State">{options}</Select>);
    expect(screen.getByRole("combobox").parentElement).toHaveClass(
      "after:border-tick",
      "after:border-muted",
      "after:size-select-chevron-size",
      "after:right-select-chevron-inset",
    );
  });

  it("takes its label, help and error from a Field", () => {
    render(
      <Field label="State" help="Where the plant is." error="Choose a state.">
        <Select required>{options}</Select>
      </Field>,
    );
    const select = screen.getByRole("combobox", { name: "State" });
    expect(select).toBeInvalid();
    expect(select).toBeRequired();
    expect(select).toHaveAccessibleDescription(
      "Where the plant is. Choose a state.",
    );
  });
});
