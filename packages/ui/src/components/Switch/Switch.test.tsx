import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./Switch.tsx";

describe("Switch", () => {
  it("is a native checkbox with the switch role", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch onCheckedChange={onCheckedChange}>Dark theme</Switch>);
    const sw = screen.getByRole("switch", { name: "Dark theme" });
    expect(sw).toHaveAttribute("type", "checkbox");
    expect(sw).not.toBeChecked();
    await user.click(screen.getByText("Dark theme"));
    expect(sw).toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    await user.keyboard(" ");
    expect(sw).not.toBeChecked();
  });

  it("starts on with defaultChecked", () => {
    render(<Switch defaultChecked>Autosave</Switch>);
    expect(screen.getByRole("switch")).toBeChecked();
  });

  it("draws the track and thumb from the tokens", () => {
    render(<Switch>Autosave</Switch>);
    expect(screen.getByRole("switch").nextElementSibling).toHaveClass(
      "w-switch-width",
      "h-switch-height",
      "after:size-switch-thumb-size",
      "peer-checked:after:translate-x-switch-travel",
      "peer-checked:bg-accent",
    );
  });
});
