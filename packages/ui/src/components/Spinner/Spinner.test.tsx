import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "./Spinner.tsx";

describe("Spinner", () => {
  it("is a labelled status holding Lucide's loader-circle, turning", () => {
    render(<Spinner label="Loading layouts" />);
    const s = screen.getByRole("status", { name: "Loading layouts" });
    expect(s).toHaveClass("size-spinner-size", "text-accent");
    expect(s).toHaveAttribute("data-variant", "ring");
    const svg = s.querySelector("svg");
    expect(svg).toHaveClass(
      "lucide-loader-circle",
      "size-full",
      "animate-spinner",
      "motion-reduce:animation-reduced",
    );
    expect(svg).toHaveAttribute("stroke-width", "1.5");
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("draws the spokes still, with the wave on its eight spokes", () => {
    render(<Spinner variant="spokes" />);
    const s = screen.getByRole("status", { name: "Loading" });
    expect(s).toHaveAttribute("data-variant", "spokes");
    const svg = s.querySelector("svg");
    expect(svg).toHaveClass("lucide-loader", "spinner-wave");
    expect(svg).not.toHaveClass("animate-spinner");
    expect(svg?.querySelectorAll("path")).toHaveLength(8);
  });
});
