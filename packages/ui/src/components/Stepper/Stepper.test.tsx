import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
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
    // The marker is a step-marker-size square: filled accent when current.
    const marker = items[2]?.querySelector(".size-step-size");
    expect(marker).toHaveClass("text-brand-text", "shadow-step-current");
    expect(items[3]?.querySelector(".size-step-size")).toHaveClass(
      "bg-surface-raised",
      "text-muted",
    );
    // A hairline joins each step to the next; the last has none.
    expect(container.querySelectorAll(".h-px")).toHaveLength(3);
    expect(items[0]?.querySelector(".h-px")).toHaveClass("bg-brand");
    expect(items[2]?.querySelector(".h-px")).toHaveClass("bg-rule-strong");
  });

  it("keeps only the current label on screen below 600px", () => {
    render(<Stepper aria-label="New project" steps={steps} current={1} />);
    expect(screen.getByText("Boundary")).toHaveClass(
      "sr-only",
      "tablet:not-sr-only",
    );
    expect(screen.getByText("Parameters")).not.toHaveClass("sr-only");
    expect(screen.getByText("Table and inverter")).toHaveClass("text-xs");
    // Step names are the label-step type style: 14px / 1.3.
    expect(screen.getByText("Parameters")).toHaveClass(
      "font-medium",
      "text-strong",
    );
  });

  it("lets people go back to a done step, and only to a done step", async () => {
    const onStepSelect = vi.fn();
    render(
      <Stepper
        aria-label="New project"
        steps={steps}
        current={2}
        onStepSelect={onStepSelect}
      />,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    await userEvent.click(
      screen.getByRole("button", { name: /Parameters, done/ }),
    );
    expect(onStepSelect).toHaveBeenCalledWith(1);
  });

  it("renders done steps with an href as links", () => {
    render(
      <Stepper
        aria-label="New project"
        steps={[
          { label: "Boundary", href: "/new/boundary" },
          { label: "Layout" },
        ]}
        current={1}
      />,
    );
    expect(
      screen.getByRole("link", { name: /Boundary, done/ }),
    ).toHaveAttribute("href", "/new/boundary");
  });
});
