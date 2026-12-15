import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge, Count, StatusDot } from "./Badge.tsx";

describe("Badge", () => {
  it("is neutral and nearly square by default", () => {
    render(<Badge>Draft</Badge>);
    const t = screen.getByText("Draft");
    expect(t.tagName).toBe("SPAN");
    expect(t).toHaveClass("bg-muted", "text-default", "rounded-xs");
  });

  it.each([
    ["brand", ["bg-brand-subtle", "text-brand-text"]],
    ["outline", ["bg-transparent", "shadow-hairline-strong"]],
    ["success", ["bg-success-subtle", "text-success-text"]],
    ["warning", ["bg-warning-subtle", "text-warning-text"]],
    ["danger", ["bg-danger-subtle", "text-danger-text"]],
  ] as const)("%s uses its tint", (tone, classes) => {
    render(<Badge tone={tone}>Label</Badge>);
    expect(screen.getByText("Label")).toHaveClass(...classes);
  });

  it("can be a pill", () => {
    render(<Badge pill>Beta</Badge>);
    expect(screen.getByText("Beta")).toHaveClass("rounded-full");
  });
});

describe("Count", () => {
  it("is a quiet number, or a brand one", () => {
    render(
      <>
        <Count>12</Count>
        <Count tone="brand">3</Count>
      </>,
    );
    expect(screen.getByText("12")).toHaveClass("bg-muted", "tabular-nums");
    expect(screen.getByText("3")).toHaveClass("bg-brand", "text-on-brand");
  });
});

describe("StatusDot", () => {
  it("says the status in a word and hides the dot", () => {
    render(<StatusDot tone="warning">Needs review</StatusDot>);
    const dot = screen.getByText("Needs review").firstElementChild;
    expect(dot).toHaveAttribute("aria-hidden", "true");
    expect(dot).toHaveClass("bg-warning-solid");
  });
});
