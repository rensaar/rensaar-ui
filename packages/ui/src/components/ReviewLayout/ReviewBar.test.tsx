import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ReviewBar } from "./ReviewBar.tsx";

it("says what is left to resolve, and names More, in the app's words", () => {
  render(
    <ReviewBar
      title="Review import"
      onBack={vi.fn()}
      toResolve={3}
      onToResolve={vi.fn()}
      secondary={{
        label: "Discard",
        menuLabel: "Discard import…",
        onClick: vi.fn(),
      }}
      primary={{ label: "Confirm import", onClick: vi.fn() }}
      labels={{
        "review.toResolve": ({ count }) => `${String(count)} à régler`,
        "review.more": "Plus",
      }}
    />,
  );
  expect(
    screen.getByRole("button", { name: "3 à régler" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Plus" })).toBeInTheDocument();
});
