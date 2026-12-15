import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card, CardTitle } from "./Card.tsx";

describe("Card", () => {
  it("can be a link, with a title at another level", () => {
    render(
      <Card interactive asChild>
        <a href="/solar">
          <CardTitle level={2}>SolarLayout</CardTitle>
        </a>
      </Card>,
    );
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
  });
});
