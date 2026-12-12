import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "./Spinner.tsx";

describe("Spinner", () => {
  it("is a labelled status drawn as a turning registration mark", () => {
    render(<Spinner label="Loading layouts" />);
    const s = screen.getByRole("status", { name: "Loading layouts" });
    expect(s).toHaveClass(
      "size-spinner-size",
      "text-accent",
      "animate-spinner",
      "motion-reduce:animation-reduced",
      "before:w-choice-stroke",
      "after:h-choice-stroke",
    );
  });
});
