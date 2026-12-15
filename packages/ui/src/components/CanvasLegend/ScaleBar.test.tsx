import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScaleBar, scaleLength } from "./ScaleBar.tsx";

describe("scaleLength", () => {
  it("picks the round length nearest the bar's drawn size", () => {
    // The bar is 96px: 1.04 m to a pixel is about 100 m.
    expect(scaleLength(1.04)).toBe(100);
    expect(scaleLength(0.1)).toBe(10);
    expect(scaleLength(0.22)).toBe(20);
    expect(scaleLength(5)).toBe(500);
    expect(scaleLength(11)).toBe(1000);
  });

  it("gives nothing for a scale that makes no sense", () => {
    expect(scaleLength(0)).toBe(0);
    expect(scaleLength(Number.NaN)).toBe(0);
  });
});

describe("ScaleBar", () => {
  it("says the length in words", () => {
    const { rerender } = render(<ScaleBar metresPerPixel={1} />);
    expect(
      screen.getByRole("img", { name: "Scale: 100 metres" }),
    ).toHaveTextContent("050100 m");
    rerender(<ScaleBar metresPerPixel={11} />);
    expect(
      screen.getByRole("img", { name: "Scale: 1 kilometre" }),
    ).toHaveTextContent("00.51 km");
  });
});
