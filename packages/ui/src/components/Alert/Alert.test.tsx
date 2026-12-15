import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./Alert.tsx";

describe("Alert", () => {
  it.each([
    ["info", "bg-brand-subtle", "border-brand-border", "text-brand-text"],
    ["success", "bg-success-subtle", "border-success-border", "text-success"],
    ["warning", "bg-warning-subtle", "border-warning-border", "text-warning"],
    ["danger", "bg-danger-subtle", "border-danger-border", "text-danger"],
  ] as const)("%s: tint, edge, icon and title", (tone, bg, border, ink) => {
    render(
      <Alert tone={tone} title="Saved" role="status">
        Body
      </Alert>,
    );
    const alert = screen.getByRole("status");
    expect(alert).toHaveClass(bg, border, "text-default");
    expect(alert.querySelector("svg")).toHaveClass(ink);

    expect(screen.getByText("Saved")).toHaveClass(
      "font-semibold",
      "text-strong",
    );
  });

  it("holds links under the text and can be dismissed", async () => {
    const onDismiss = vi.fn();
    render(
      <Alert
        actions={<a href="/strings">Review strings</a>}
        onDismiss={onDismiss}
      >
        Two strings exceed the limit.
      </Alert>,
    );
    expect(screen.getByRole("link", { name: "Review strings" })).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("works without a title", () => {
    render(<Alert role="alert">Fix the amount.</Alert>);
    expect(screen.getByRole("alert")).toHaveTextContent("Fix the amount.");
  });
});
