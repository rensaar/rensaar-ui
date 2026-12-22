import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Stepper, type StepperStep } from "./Stepper.tsx";

const steps = [
  { label: "Boundary" },
  { label: "Parameters", hint: "Table and inverter" },
  { label: "Layout" },
  { label: "Report" },
];

describe("Stepper", () => {
  it("is an ordered list in a named landmark, and marks the current step", () => {
    render(<Stepper aria-label="New project" steps={steps} current={1} />);
    const nav = screen.getByRole("navigation", { name: "New project" });
    const list = within(nav).getByRole("list");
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

  describe("with the app's states", () => {
    // Boundary to Layout are finished, Report can be reached, Share can't yet.
    const wizard: StepperStep[] = [
      { label: "Boundary", state: "current" },
      { label: "Parameters", state: "done" },
      { label: "Layout", state: "done" },
      { label: "Report", state: "open" },
      { label: "Share", state: "locked" },
    ];

    it("lets someone who went back choose any done or open step, not a locked one", async () => {
      const onStepSelect = vi.fn<(index: number) => void>();
      render(
        <Stepper
          aria-label="New project"
          steps={wizard}
          onStepSelect={onStepSelect}
        />,
      );
      expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual([
        "Parameters, done",
        "Layout, done",
        "4Report",
      ]);
      expect(
        screen
          .getAllByRole("listitem")
          .map((item) => item.getAttribute("aria-current")),
      ).toEqual(["step", null, null, null, null]);
      await userEvent.click(screen.getByRole("button", { name: /Layout/ }));
      await userEvent.click(screen.getByRole("button", { name: /Report/ }));
      expect(onStepSelect.mock.calls).toEqual([[2], [3]]);
    });

    it("links done and open steps that have an href, not a locked one", () => {
      render(
        <Stepper
          aria-label="New project"
          steps={wizard.map((step) => ({ ...step, href: "#step" }))}
        />,
      );
      expect(screen.getAllByRole("link").map((a) => a.textContent)).toEqual([
        "Parameters, done",
        "Layout, done",
        "4Report",
      ]);
    });

    it("shows the step at `current` as current, even when the app says it is done", () => {
      render(
        <Stepper
          aria-label="New project"
          steps={[
            { label: "Boundary", state: "done" },
            { label: "Parameters", state: "done" },
          ]}
          current={0}
          onStepSelect={vi.fn<(index: number) => void>()}
        />,
      );
      const [boundary] = screen.getAllByRole("listitem");
      expect(boundary).toHaveAttribute("aria-current", "step");
      expect(boundary?.textContent).toBe("1Boundary");
      expect(screen.getAllByRole("button")).toHaveLength(1);
    });

    it("says in the app's words why a step is locked, and which are open", () => {
      render(
        <Stepper
          aria-label="New project"
          steps={wizard}
          onStepSelect={vi.fn<(index: number) => void>()}
          openLabel=", not started"
          lockedLabel=", locked until the steps before it are done"
        />,
      );
      expect(
        screen.getByRole("button", { name: "Report, not started" }),
      ).toBeEnabled();
      const locked = screen.getAllByRole("listitem")[4];
      expect(locked?.textContent).toBe(
        "5Share, locked until the steps before it are done",
      );
      expect(locked).toHaveAttribute("aria-disabled", "true");
    });
  });
});
