import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTitle,
} from "./Card.tsx";

describe("Card", () => {
  it("is a raised surface with a header, body and footer", () => {
    render(
      <Card data-testid="card">
        <CardHeader>
          <CardHeading>
            <CardTitle>Plant summary</CardTitle>
            <CardDescription>Pavagada Phase 2</CardDescription>
          </CardHeading>
        </CardHeader>
        <CardBody>50.04 MWp</CardBody>
        <CardFooter>Open layout</CardFooter>
      </Card>,
    );
    expect(screen.getByTestId("card")).toHaveClass(
      "bg-surface",
      "border-default",
      "rounded-md",
      "shadow-xs",
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Plant summary" }),
    ).toHaveClass("text-heading-4", "text-strong");
    expect(screen.getByText("Pavagada Phase 2")).toHaveClass("text-muted");
    expect(screen.getByText("Open layout")).toHaveClass("bg-subtle");
  });

  it("drops its shadow when flat", () => {
    render(<Card data-testid="c" variant="flat" />);
    expect(screen.getByTestId("c")).not.toHaveClass("shadow-xs");
  });

  it("can be a link, with a title at another level", () => {
    render(
      <Card interactive asChild>
        <a href="/solar">
          <CardTitle level={2}>SolarLayout</CardTitle>
        </a>
      </Card>,
    );
    expect(screen.getByRole("link")).toHaveClass("hover:shadow-md");
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
  });
});
