import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RangeSlider, Slider } from "./Slider.tsx";

describe("Slider", () => {
  it("moves by steps, tens and to the ends, without floating-point noise", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Slider
        label="Ground coverage ratio"
        min={0.2}
        max={0.7}
        step={0.01}
        defaultValue={0.42}
        onValueChange={onValueChange}
      />,
    );
    const thumb = screen.getByRole("slider", { name: "Ground coverage ratio" });
    await user.tab();
    expect(thumb).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(0.43);
    await user.keyboard("{PageDown}");
    expect(onValueChange).toHaveBeenLastCalledWith(0.33);
    await user.keyboard("{End}");
    expect(thumb).toHaveAttribute("aria-valuenow", "0.7");
    onValueChange.mockClear();
    await user.keyboard("{ArrowUp}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("says its value with the unit", () => {
    render(
      <Slider
        label="Tilt"
        value={25}
        max={60}
        format={(v) => `${String(v)}°`}
        valueText={(v) => `${String(v)} degrees`}
      />,
    );
    expect(screen.getByText("25°")).toBeInTheDocument();
    expect(screen.getByRole("slider")).toHaveAttribute(
      "aria-valuetext",
      "25 degrees",
    );
  });

  it("can't be moved or focused when disabled", async () => {
    const user = userEvent.setup();
    render(<Slider label="Tilt" defaultValue={5} disabled />);
    await user.tab();
    const thumb = screen.getByRole("slider");
    expect(thumb).not.toHaveFocus();
    expect(thumb).toHaveAttribute("aria-disabled", "true");
  });
});

describe("RangeSlider", () => {
  it("moves whichever thumb the drag needs when both are in one place", () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <RangeSlider
        label="Tilt"
        defaultValue={[50, 50]}
        {...{ onValueChange, onValueCommit }}
      />,
    );
    const track = screen.getByRole("group");
    track.getBoundingClientRect = () => new DOMRect(0, 0, 100, 20);
    track.setPointerCapture = vi.fn();
    const at = (clientX: number) => ({ clientX, button: 0, pointerId: 1 });
    const thumb = screen.getByRole("slider", { name: "Tilt to" });
    fireEvent.pointerDown(thumb, at(53));
    fireEvent.pointerMove(track, at(33));
    fireEvent.pointerUp(track, at(33));
    // From where it was taken, not to the pointer.
    expect(onValueChange).toHaveBeenLastCalledWith([30, 50]);
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith([30, 50]);
    fireEvent.pointerDown(thumb, at(53));
    fireEvent.pointerUp(track, at(53));
    expect(onValueCommit).toHaveBeenCalledOnce();
  });

  it("has two thumbs that can't cross, and sends both in a form", async () => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();
    render(
      <form aria-label="Test">
        <RangeSlider
          label="Row pitch"
          name="pitch"
          min={3}
          max={10}
          defaultValue={[5, 6]}
          onValueCommit={onValueCommit}
        />
      </form>,
    );
    const from = screen.getByRole("slider", { name: "Row pitch from" });
    expect(from).toHaveAttribute("aria-valuemax", "6");
    await user.tab();
    await user.keyboard("{PageUp}");
    expect(onValueCommit).toHaveBeenLastCalledWith([6, 6]);
    await user.tab();
    await user.keyboard("{Home}");
    expect(
      screen.getByRole("slider", { name: "Row pitch to" }),
    ).toHaveAttribute("aria-valuenow", "6");
    const form = screen.getByRole<HTMLFormElement>("form");
    expect(new FormData(form).getAll("pitch")).toEqual(["6", "6"]);
  });
});
