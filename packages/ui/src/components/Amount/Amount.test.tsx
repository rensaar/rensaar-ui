import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Amount } from "./Amount.tsx";

describe("Amount", () => {
  it("writes ₹ with Indian grouping in the dense face, with the raw value", () => {
    render(<Amount value={482500} />);
    const el = screen.getByText("₹ 4,82,500");
    expect(el.tagName).toBe("DATA");
    expect(el).toHaveAttribute("value", "482500");
    expect(el).toHaveClass("whitespace-nowrap", "tabular-nums");
  });

  it("sets totals strong and keeps decimals when asked", () => {
    render(<Amount value={1250.5} fractionDigits={2} strong />);
    expect(screen.getByText("₹ 1,250.50")).toHaveClass(
      "font-semibold",
      "text-strong",
    );
  });

  it("writes negatives with a true minus", () => {
    render(<Amount value={-1250} />);
    expect(screen.getByText("−₹ 1,250")).toBeInTheDocument();
  });
});
