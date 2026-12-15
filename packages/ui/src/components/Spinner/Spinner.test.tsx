import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "./Spinner.tsx";

describe("Spinner", () => {
  it("is a labelled, turning ring that slows under reduced motion", () => {
    render(<Spinner label="Loading layouts" />);
    expect(screen.getByRole("status", { name: "Loading layouts" })).toHaveClass(
      "size-icon-md",
      "animate-spinner",
      "motion-reduce:animation-reduced",
    );
  });

  it("has a larger size, and a default label", () => {
    render(<Spinner size="lg" />);
    expect(screen.getByRole("status", { name: "Loading" })).toHaveClass(
      "size-icon-xl",
    );
  });
});
