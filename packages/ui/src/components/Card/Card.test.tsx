import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card, CardBody, CardKicker, CardMeta, CardTitle } from "./Card.tsx";

describe("Card", () => {
  it("is a transparent hairline frame with four marks", () => {
    render(
      <Card data-testid="card">
        <CardKicker>Getting started</CardKicker>
        <CardTitle>Plant layout</CardTitle>
        <CardBody>Lay out a 50 MW plant in minutes.</CardBody>
        <CardMeta>Updated 12 Dec</CardMeta>
      </Card>,
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveClass(
      "border-divider",
      "bg-transparent",
      "p-3",
      "gap-2",
    );
    expect(
      card.querySelectorAll(":scope > [data-blueprint-corner]"),
    ).toHaveLength(4);
    expect(
      screen.getByRole("heading", { level: 3, name: "Plant layout" }),
    ).toHaveClass("text-title-card");
    expect(screen.getByText("Getting started")).toHaveClass(
      "text-kicker",
      "uppercase",
      "text-accent",
    );
    expect(screen.getByText(/Lay out/)).toHaveClass("text-body-sm", "flex-1");
    expect(screen.getByText("Updated 12 Dec")).toHaveClass(
      "text-caption",
      "text-muted",
    );
  });

  it("floats only when asked", () => {
    render(<Card data-testid="c" elevation="md" />);
    expect(screen.getByTestId("c")).toHaveClass("shadow-md");
  });

  it("can be a list item and its title another level", () => {
    render(
      <ul>
        <Card asChild>
          <li>
            <CardTitle level={2}>Two</CardTitle>
          </li>
        </Card>
      </ul>,
    );
    const li = screen.getByRole("listitem");
    expect(
      li.querySelectorAll(":scope > [data-blueprint-corner]"),
    ).toHaveLength(4);
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
  });
});
