import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ZoomControls } from "./ZoomControls.tsx";

const setup = (compact?: boolean) => {
  const on = {
    onValueChange: vi.fn(),
    onZoomIn: vi.fn(),
    onZoomOut: vi.fn(),
    onFit: vi.fn(),
  };
  render(<ZoomControls value={125} compact={compact} {...on} />);
  return on;
};
const names = () =>
  screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"));

describe("ZoomControls", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("goes back to the actual size from its menu", async () => {
    const user = userEvent.setup();
    const { onValueChange } = setup();
    await user.click(screen.getByRole("button", { name: /^Zoom 125%/ }));
    await user.click(screen.getByRole("menuitem", { name: /Actual size/ }));
    expect(onValueChange).toHaveBeenCalledWith(100);
  });

  it("is zoom in, zoom out and fit on a phone, without the level", async () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("Win32");
    const user = userEvent.setup();
    const { onZoomIn } = setup(true);
    expect(names()).toEqual([
      "Zoom in (+)",
      "Zoom out (−)",
      "Fit to site (Shift 1)",
    ]);
    await user.click(screen.getByRole("button", { name: /^Zoom in/ }));
    expect(onZoomIn).toHaveBeenCalledOnce();
  });
});
