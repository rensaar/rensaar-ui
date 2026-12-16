import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { describe, expect, it } from "vitest";
import { Checkbox } from "./Checkbox.tsx";
import { CheckboxGroup } from "./CheckboxGroup.tsx";

describe("Checkbox", () => {
  it("sets the native mixed state and follows the prop", () => {
    const { rerender } = render(<Checkbox indeterminate>All pages</Checkbox>);
    const box = screen.getByRole<HTMLInputElement>("checkbox");
    expect(box.indeterminate).toBe(true);
    rerender(<Checkbox indeterminate={false}>All pages</Checkbox>);
    expect(box.indeterminate).toBe(false);
  });

  it("can be controlled and passes its ref to the input", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    function Controlled() {
      const [on, setOn] = useState(true);
      return (
        <Checkbox ref={ref} checked={on} onCheckedChange={setOn}>
          Notify
        </Checkbox>
      );
    }
    render(<Controlled />);
    expect(ref.current).toBe(screen.getByRole("checkbox"));
    expect(ref.current).toBeChecked();
    await user.click(screen.getByText("Notify"));
    expect(ref.current).not.toBeChecked();
  });

  it("draws the box from the tokens", () => {
    render(<Checkbox aria-invalid>Terms</Checkbox>);
    const box = screen.getByRole("checkbox");
    expect(box.nextElementSibling).toHaveAttribute("aria-hidden", "true");
  });
});

describe("CheckboxGroup", () => {
  it("names its boxes together and carries their error", () => {
    render(
      <CheckboxGroup
        label="Export formats"
        help="One file each."
        error="Choose at least one format."
      >
        <Checkbox>DXF</Checkbox>
        <Checkbox>PDF</Checkbox>
      </CheckboxGroup>,
    );
    const group = screen.getByRole("group", { name: "Export formats" });
    expect(group).toHaveAccessibleDescription(
      "One file each. Choose at least one format.",
    );
  });
});
