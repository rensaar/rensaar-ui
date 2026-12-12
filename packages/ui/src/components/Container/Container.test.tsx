import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Container } from "./Container.tsx";

describe("Container", () => {
  it("centres the page with the viewport's margins", () => {
    render(<Container data-testid="c" />);
    expect(screen.getByTestId("c")).toHaveClass(
      "mx-auto",
      "max-w-page",
      "px-margin-mobile",
      "tablet:px-margin-tablet",
      "desktop:px-margin-desktop",
    );
  });

  it("can be the page's main element", () => {
    render(
      <Container asChild>
        <main>Body</main>
      </Container>,
    );
    expect(screen.getByRole("main")).toHaveClass("max-w-page");
  });
});
