import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Progress } from "./Progress.tsx";

describe("Progress", () => {
  it("reports a known amount and draws the bar to it", () => {
    render(<Progress value={30} max={60} aria-label="Uploading" />);
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar).toHaveAttribute("aria-valuenow", "30");
    expect(bar).toHaveClass("h-1.5", "bg-muted");
    expect(bar.firstElementChild).toHaveStyle({ width: "50%" });
  });

  it("clamps the bar and the value it reports", () => {
    render(<Progress value={140} aria-label="Uploading" />);
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "100");
    expect(bar.firstElementChild).toHaveStyle({ width: "100%" });
  });

  it("turns amber or red for a usage meter that runs high", () => {
    render(<Progress value={96} tone="danger" aria-label="Storage used" />);
    expect(screen.getByRole("progressbar").firstElementChild).toHaveClass(
      "bg-danger",
    );
  });
});
