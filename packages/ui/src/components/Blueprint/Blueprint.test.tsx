import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Blueprint } from "./Blueprint.tsx";

const corners = (el: HTMLElement) =>
  el.querySelectorAll(":scope > [data-blueprint-corner]");

describe("Blueprint", () => {
  it("frames a div with a hairline and four hidden corner marks", () => {
    render(<Blueprint data-testid="frame">Content</Blueprint>);
    const frame = screen.getByTestId("frame");
    expect(frame.tagName).toBe("DIV");
    expect(frame).toHaveClass("relative", "border", "border-divider");
    expect(corners(frame)).toHaveLength(4);
    for (const c of corners(frame)) {
      expect(c).toHaveAttribute("aria-hidden", "true");
      expect(c).toHaveClass("size-mark");
    }
    expect(frame).toHaveTextContent("Content");
  });

  it("frames the child element with asChild and keeps its content", () => {
    render(
      <Blueprint asChild className="p-4">
        <section aria-label="Plan">Plan text</section>
      </Blueprint>,
    );
    const section = screen.getByRole("region", { name: "Plan" });
    expect(section).toHaveClass("relative", "border-divider", "p-4");
    expect(section).toHaveTextContent("Plan text");
    expect(corners(section)).toHaveLength(4);
  });

  it("lets a caller's class win over the defaults", () => {
    render(<Blueprint data-testid="f" className="border-control" />);
    expect(screen.getByTestId("f")).toHaveClass("border-control");
    expect(screen.getByTestId("f")).not.toHaveClass("border-divider");
  });
});
