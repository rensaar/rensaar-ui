import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "../Input/Input.tsx";
import { InputAddon, InputGroup } from "../Input/InputGroup.tsx";
import { Textarea } from "../Input/Textarea.tsx";
import { Field } from "./Field.tsx";

describe("Field", () => {
  it("marks the control invalid and describes it with help then error", () => {
    render(
      <Field
        label="Email"
        help="For invoices."
        error="Enter an email like name@company.in."
      >
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText("Email");
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription(
      "For invoices. Enter an email like name@company.in.",
    );
  });

  it("says an optional field is optional in the app's own words", () => {
    render(
      <Field label="Notizen" optional optionalLabel="Freiwillig">
        <Input />
      </Field>,
    );
    expect(
      screen.getByRole("textbox", { name: /Notizen/ }),
    ).toHaveAccessibleName(/Freiwillig/);
  });

  it("passes disabled and required down", () => {
    render(
      <Field label="Name" disabled required>
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText("Name");
    expect(input).toBeDisabled();
    expect(input).toBeRequired();
  });

  it("takes the control's id on the Field and keeps the caller's description", () => {
    render(
      <>
        <p id="extra">Extra</p>
        <Field id="notes" label="Notes" help="Optional.">
          <Textarea aria-describedby="extra" />
        </Field>
      </>,
    );
    const ta = screen.getByLabelText("Notes");
    expect(ta).toHaveAttribute("id", "notes");
    expect(ta).toHaveAccessibleDescription("Extra Optional.");
  });

  it("marks an optional field, and leaves a required one unmarked", () => {
    const { rerender } = render(
      <Field label="Notes" optional>
        <Input />
      </Field>,
    );
    rerender(
      <Field label="Notes" required>
        <Input />
      </Field>,
    );
    expect(screen.queryByText("Optional")).not.toBeInTheDocument();
  });

  it("labels an input inside a group", () => {
    render(
      <Field label="Plant capacity">
        <InputGroup>
          <Input />
          <InputAddon>MWp</InputAddon>
        </InputGroup>
      </Field>,
    );
    expect(screen.getByLabelText("Plant capacity").tagName).toBe("INPUT");
  });
});
