import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox.tsx";

describe("Checkbox", () => {
  it("is a native checkbox named by its label", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Checkbox name="terms" onCheckedChange={onCheckedChange}>
        I accept the terms
      </Checkbox>,
    );
    const box = screen.getByRole("checkbox", { name: "I accept the terms" });
    expect(box).toHaveAttribute("type", "checkbox");
    expect(box).not.toBeChecked();
    await user.click(screen.getByText("I accept the terms"));
    expect(box).toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("toggles with the space bar", async () => {
    const user = userEvent.setup();
    render(<Checkbox>Email me</Checkbox>);
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("checkbox", { name: "Email me" })).toBeChecked();
  });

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
    const box = screen.getByRole("checkbox").nextElementSibling;
    expect(box).toHaveAttribute("aria-hidden", "true");
    expect(box).toHaveClass(
      "size-choice-size",
      "border-choice",
      "peer-checked:bg-accent",
      "peer-checked:after:border-tick",
      "peer-indeterminate:after:h-choice-stroke",
      "peer-aria-invalid:border-error",
    );
  });

  it("dims and refuses input when disabled", async () => {
    const user = userEvent.setup();
    render(<Checkbox disabled>Locked</Checkbox>);
    await user.click(screen.getByText("Locked"));
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(screen.getByText("Locked")).toHaveClass("has-disabled:opacity-45");
  });
});
