import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./Skeleton.tsx";

describe("Skeleton", () => {
  it("is a neutral block that pulses, and holds still under reduced motion", () => {
    const { container } = render(<Skeleton className="h-8" />);
    const block = container.firstElementChild;
    expect(block).toHaveAttribute("aria-hidden", "true");
    expect(block).toHaveClass(
      "bg-neutral-200",
      "animate-skeleton",
      "motion-reduce:animate-none",
      "h-8",
    );
    expect(block?.className).not.toMatch(/rounded/);
  });

  it("draws a line of text", () => {
    const { container } = render(<Skeleton variant="text" className="w-1/2" />);
    expect(container.firstElementChild).toHaveClass("h-3", "my-1", "w-1/2");
  });
});
