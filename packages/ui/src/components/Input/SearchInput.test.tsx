import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SearchInput } from "./SearchInput.tsx";

describe("SearchInput", () => {
  it("is a search box named by its aria-label, not by the key hint", () => {
    render(<SearchInput aria-label="Search projects" shortcut="⌘K" />);
    expect(
      screen.getByRole("searchbox", { name: "Search projects" }),
    ).toHaveClass("pl-input-icon-inset");
    expect(screen.getByText("K").closest("[aria-hidden]")).not.toBeNull();
  });

  it("puts className on the whole field and the rest on the input", () => {
    render(
      <SearchInput aria-label="Search" className="max-w-prose" name="q" />,
    );
    const input = screen.getByRole("searchbox");
    expect(input).toHaveAttribute("name", "q");
    expect(input.parentElement).toHaveClass("max-w-prose");
  });
});
