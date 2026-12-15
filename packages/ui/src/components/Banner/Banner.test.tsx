import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Banner } from "./Banner.tsx";

describe("Banner", () => {
  it("is a brand bar holding a message and a link", () => {
    render(
      <Banner role="status">
        Your trial ends in 5 days. <a href="/plans">Choose a plan</a>
      </Banner>,
    );
    expect(screen.getByRole("status")).toHaveClass("bg-brand", "text-on-brand");
    expect(screen.getByRole("link", { name: "Choose a plan" })).toBeVisible();
  });
});
