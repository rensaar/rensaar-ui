import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Segment,
  SegmentedControl,
} from "../SegmentedControl/SegmentedControl.tsx";
import { Radio, RadioGroup } from "./RadioGroup.tsx";

describe("RadioGroup", () => {
  it("is a labelled radiogroup of native radios", () => {
    render(
      <RadioGroup label="Apply to" defaultValue="all">
        <Radio value="all">Every page</Radio>
        <Radio value="new">Only new pages</Radio>
      </RadioGroup>,
    );
    const group = screen.getByRole("radiogroup", { name: "Apply to" });
    const radios = screen.getAllByRole("radio");
    expect(group).toContainElement(radios[0] ?? null);
    expect(radios).toHaveLength(2);
    expect(screen.getByRole("radio", { name: "Every page" })).toBeChecked();
    expect(radios[0]).toHaveAttribute(
      "name",
      radios[1]?.getAttribute("name") ?? "x",
    );
  });

  it("changes on click and reports the value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        label="Apply to"
        defaultValue="all"
        onValueChange={onValueChange}
      >
        <Radio value="all">Every page</Radio>
        <Radio value="new">Only new pages</Radio>
      </RadioGroup>,
    );
    await user.click(screen.getByText("Only new pages"));
    expect(screen.getByRole("radio", { name: "Only new pages" })).toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith("new");
  });

  it("can be controlled", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [v, setV] = useState("a");
      return (
        <>
          <RadioGroup label="Pick" value={v} onValueChange={setV}>
            <Radio value="a">A</Radio>
            <Radio value="b">B</Radio>
          </RadioGroup>
          <output>{v}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole("radio", { name: "B" }));
    expect(screen.getByRole("status")).toHaveTextContent("b");
    expect(screen.getByRole("radio", { name: "B" })).toBeChecked();
  });

  it("describes and marks the group in error", () => {
    render(
      <RadioGroup
        label="Plan"
        help="You can change it later."
        error="Choose a plan."
      >
        <Radio value="a">A</Radio>
      </RadioGroup>,
    );
    const group = screen.getByRole("radiogroup", { name: "Plan" });
    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(group).toHaveAccessibleDescription(
      "You can change it later. Choose a plan.",
    );
    expect(screen.getByRole("radio")).toHaveClass("not-checked:border-danger");
  });

  it("doesn't look chosen while nothing is", () => {
    render(
      <RadioGroup label="Plan">
        <Radio value="a">A</Radio>
      </RadioGroup>,
    );
    // Browsers call the radios of an empty group indeterminate.
    expect(screen.getByRole("radio").className).not.toContain("indeterminate:");
  });

  it("disables every option, or one", () => {
    render(
      <>
        <RadioGroup label="All off" disabled>
          <Radio value="a">A1</Radio>
        </RadioGroup>
        <RadioGroup label="One off">
          <Radio value="a">A2</Radio>
          <Radio value="b" disabled>
            B2
          </Radio>
        </RadioGroup>
      </>,
    );
    expect(screen.getByRole("radio", { name: "A1" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "A2" })).toBeEnabled();
    expect(screen.getByRole("radio", { name: "B2" })).toBeDisabled();
  });

  it("refuses a Radio outside a group", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<Radio value="x">X</Radio>)).toThrow(
      /inside its group/,
    );
  });
});

describe("SegmentedControl", () => {
  it("is a radiogroup whose checked segment fills with accent", async () => {
    const user = userEvent.setup();
    render(
      <SegmentedControl label="View" defaultValue="grid">
        <Segment value="grid">Grid</Segment>
        <Segment value="list">List</Segment>
      </SegmentedControl>,
    );
    expect(
      screen.getByRole("radiogroup", { name: "View" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Grid" })).toBeChecked();
    await user.click(screen.getByText("List"));
    expect(screen.getByRole("radio", { name: "List" })).toBeChecked();
    const label = screen.getByText("List").closest("label");
    expect(label).toHaveClass(
      "has-checked:bg-surface-thumb",
      "has-checked:text-strong",
    );
  });
});
