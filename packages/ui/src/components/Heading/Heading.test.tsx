import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Heading } from "./Heading.tsx";

describe("Heading", () => {
  it("renders the level's element with stepped sizes", () => {
    render(<Heading level={2}>Plant layout</Heading>);
    const h = screen.getByRole("heading", { level: 2, name: "Plant layout" });
    expect(h.tagName).toBe("H2");
    expect(h).toHaveClass(
      "font-heading",
      "text-heading-2-mobile",
      "tablet:text-heading-2-tablet",
      "desktop:text-heading-2",
    );
  });

  it("separates the visual size from the level", () => {
    render(
      <Heading level={1} size={3}>
        Settings
      </Heading>,
    );
    const h = screen.getByRole("heading", { level: 1 });
    expect(h).toHaveClass("desktop:text-heading-3");
    expect(h).not.toHaveClass("desktop:text-heading-1");
  });

  it("sets heading-6 in capitals", () => {
    render(<Heading level={6}>Section</Heading>);
    expect(screen.getByRole("heading", { level: 6 })).toHaveClass(
      "text-heading-6",
      "uppercase",
    );
  });
});
