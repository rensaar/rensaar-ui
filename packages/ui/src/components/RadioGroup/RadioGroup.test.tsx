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
  it("is a radiogroup that takes one segment", async () => {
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
  });
});
