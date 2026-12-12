import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert } from "./Alert.tsx";

describe("Alert", () => {
  it.each([
    ["info", "bg-accent-100", "border-accent", "text-accent"],
    ["success", "bg-success-100", "border-success", "text-success"],
    ["warning", "bg-warning-100", "border-warning", "text-warning"],
    ["error", "bg-error-100", "border-error", "text-error"],
  ] as const)("%s: tint, edge, icon and title", (tone, bg, border, ink) => {
    render(
      <Alert tone={tone} title="Saved" role="status">
        Body
      </Alert>,
    );
    const alert = screen.getByRole("status");
    expect(alert).toHaveClass(bg, border, "text-ink");
    expect(alert.querySelector("svg")).toHaveClass(ink);
    expect(alert.querySelector("svg")).toHaveAttribute("width", "18");
    expect(screen.getByText("Saved")).toHaveClass(ink, "font-heading");
  });

  it("works without a title", () => {
    render(<Alert role="alert">Fix the amount.</Alert>);
    expect(screen.getByRole("alert")).toHaveTextContent("Fix the amount.");
  });
});
