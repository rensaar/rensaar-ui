import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Progress } from "./Progress.tsx";

describe("Progress", () => {
  it("reports a known amount and draws the bar to it", () => {
    render(<Progress value={30} max={60} aria-label="Uploading" />);
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar).toHaveAttribute("aria-valuenow", "30");
    expect(bar).toHaveClass("h-progress-height", "bg-neutral-200");
    expect(bar.firstElementChild).toHaveStyle({ width: "50%" });
  });

  it("clamps the bar", () => {
    render(<Progress value={140} aria-label="Uploading" />);
    expect(screen.getByRole("progressbar").firstElementChild).toHaveStyle({
      width: "100%",
    });
  });

  it("is indeterminate without a value", () => {
    render(<Progress aria-label="Calculating yield" />);
    const bar = screen.getByRole("progressbar");
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar.firstElementChild).toHaveClass(
      "animate-progress",
      "motion-reduce:animation-reduced",
    );
  });
});
