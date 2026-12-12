import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Text } from "./Text.tsx";

describe("Text", () => {
  it("is a body paragraph in ink by default", () => {
    render(<Text>Hello</Text>);
    const p = screen.getByText("Hello");
    expect(p.tagName).toBe("P");
    expect(p).toHaveClass("font-body", "text-body", "text-ink");
  });

  it("renders the requested element, style and tone", () => {
    render(
      <Text as="span" variant="caption" tone="muted">
        12 Dec 2026
      </Text>,
    );
    const s = screen.getByText("12 Dec 2026");
    expect(s.tagName).toBe("SPAN");
    expect(s).toHaveClass("text-caption", "text-muted");
    expect(s).not.toHaveClass("text-ink");
  });

  it("sets figures in the dense face with tabular numerals", () => {
    render(<Text variant="data">4,82,500</Text>);
    expect(screen.getByText("4,82,500")).toHaveClass(
      "font-dense",
      "tabular-nums",
    );
  });
});
