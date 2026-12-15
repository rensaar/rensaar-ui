import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Stepper } from "./Stepper.tsx";

const steps = [
  { label: "Boundary" },
  { label: "Parameters", hint: "Table and inverter" },
  { label: "Layout" },
  { label: "Report" },
];

describe("Stepper", () => {
  it("is a named ordered list that marks the current step", () => {
    render(<Stepper aria-label="New project" steps={steps} current={1} />);
    const list = screen.getByRole("list", { name: "New project" });
    expect(list.tagName).toBe("OL");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]).not.toHaveAttribute("aria-current");
  });

  it("ticks done steps, says so to screen readers and numbers the rest", () => {
    const { container } = render(
      <Stepper aria-label="New project" steps={steps} current={2} />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Boundary, done");
    expect(items[0]?.querySelector("svg")).not.toBeNull();
    expect(items[2]).toHaveTextContent("3");
    expect(items[3]).toHaveTextContent("4");
    // A hairline joins each step to the next; the last has none.
    expect(container.querySelectorAll(".h-px")).toHaveLength(3);
  });
});
