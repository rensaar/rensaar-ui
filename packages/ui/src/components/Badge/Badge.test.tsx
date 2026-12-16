import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusDot } from "./Badge.tsx";

describe("StatusDot", () => {
  it("says the status in a word and hides the dot", () => {
    render(<StatusDot tone="warning">Needs review</StatusDot>);
    const dot = screen.getByText("Needs review").firstElementChild;
    expect(dot).toHaveAttribute("aria-hidden", "true");
  });
});
