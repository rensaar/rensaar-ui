import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SkipLink } from "./SkipLink.tsx";

describe("SkipLink", () => {
  it("takes other words and another target", () => {
    render(<SkipLink href="#page">Zum Inhalt</SkipLink>);
    expect(screen.getByRole("link", { name: "Zum Inhalt" })).toHaveAttribute(
      "href",
      "#page",
    );
  });
});
