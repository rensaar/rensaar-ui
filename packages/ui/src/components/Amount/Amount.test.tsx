import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Amount } from "./Amount.tsx";

describe("Amount", () => {
  it("writes ₹ with Indian grouping in the dense face, with the raw value", () => {
    render(<Amount value={482500} />);
    const el = screen.getByText("₹ 4,82,500");
    expect(el.tagName).toBe("DATA");
    expect(el).toHaveAttribute("value", "482500");
  });

  it("writes negatives with a true minus", () => {
    render(<Amount value={-1250} />);
    expect(screen.getByText("−₹ 1,250")).toBeInTheDocument();
  });
});
