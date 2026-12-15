import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Text } from "./Text.tsx";

describe("Text", () => {
  it("is a body paragraph by default", () => {
    render(<Text>Hello</Text>);
    const p = screen.getByText("Hello");
    expect(p.tagName).toBe("P");
  });

  it("renders the requested element, style and tone", () => {
    render(
      <Text as="span" variant="xs" tone="muted">
        12 Dec 2026
      </Text>,
    );
    const s = screen.getByText("12 Dec 2026");
    expect(s.tagName).toBe("SPAN");
  });
});
