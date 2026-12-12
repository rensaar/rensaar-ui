import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Tag } from "./Tag.tsx";

describe("Tag", () => {
  it("is a neutral caption label by default", () => {
    render(<Tag>Draft</Tag>);
    const t = screen.getByText("Draft");
    expect(t.tagName).toBe("SPAN");
    expect(t).toHaveClass("text-caption", "bg-neutral-100", "text-neutral-800");
  });

  it.each([
    ["accent", ["bg-accent-100", "text-accent-800"]],
    ["outline", ["border", "border-accent", "text-accent"]],
    ["success", ["bg-success-100", "text-success-800"]],
    ["warning", ["bg-warning-100", "text-warning-800"]],
    ["error", ["bg-error-100", "text-error-800"]],
  ] as const)("%s uses its tint", (tone, classes) => {
    render(<Tag tone={tone}>Label</Tag>);
    expect(screen.getByText("Label")).toHaveClass(...classes);
  });
});
