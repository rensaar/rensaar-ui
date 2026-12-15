import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SkipLink } from "./SkipLink.tsx";

describe("SkipLink", () => {
  it("links to the main landmark, hidden until focused", async () => {
    render(
      <>
        <SkipLink />
        <header>
          <a href="/">Home</a>
        </header>
        <main id="main" tabIndex={-1} />
      </>,
    );
    const skip = screen.getByRole("link", { name: "Skip to content" });
    expect(skip).toHaveAttribute("href", "#main");
    expect(skip).toHaveClass(
      "not-focus:sr-only",
      "shadow-md",
      "bg-surface-raised",
    );
    await userEvent.tab();
    expect(skip).toHaveFocus();
  });

  it("takes other words and another target", () => {
    render(<SkipLink href="#page">Zum Inhalt</SkipLink>);
    expect(screen.getByRole("link", { name: "Zum Inhalt" })).toHaveAttribute(
      "href",
      "#page",
    );
  });

  it("passes other attributes to the link", () => {
    render(<SkipLink className="top-4" data-testid="skip" />);
    const skip = screen.getByTestId("skip");
    expect(skip).toHaveClass("top-4");
    expect(skip).not.toHaveClass("top-3");
  });
});
