import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button.tsx";
import { Banner } from "./Banner.tsx";

describe("Banner", () => {
  it("is a brand bar for news, which can be dismissed", async () => {
    const onDismiss = vi.fn();
    render(
      <Banner onDismiss={onDismiss}>
        Cable routing is here. <a href="/new">See what’s new</a>
      </Banner>,
    );
    const bar = screen.getByRole("region", { name: "Announcement" });
    expect(bar).toHaveClass("bg-brand", "text-on-brand");
    expect(screen.getByRole("link", { name: "See what’s new" })).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("is an alert only when something already blocks people", () => {
    const { rerender } = render(
      <Banner
        tone="warning"
        aria-label="Plan"
        action={<Button size="sm">Choose a plan</Button>}
      >
        Your trial ends in 3 days.
      </Banner>,
    );
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("region", { name: "Plan" })).toHaveClass(
      "bg-warning-subtle",
    );
    expect(screen.queryByRole("button", { name: "Dismiss" })).toBeNull();
    rerender(<Banner tone="danger">The last payment failed.</Banner>);
    expect(screen.getByRole("alert")).toHaveClass("bg-danger-subtle");
  });
});
