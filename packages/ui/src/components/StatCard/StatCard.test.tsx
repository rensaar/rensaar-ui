import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Delta, StatCard, StatGrid } from "./StatCard.tsx";

describe("StatCard", () => {
  it("pairs the label with its number and its change", () => {
    render(
      <StatCard
        label="Layouts exported"
        value="318"
        delta={<Delta direction="down">3.1%</Delta>}
        period="vs November"
      />,
    );
    expect(screen.getByRole("term")).toHaveTextContent("Layouts exported");
    const [value, change] = screen.getAllByRole("definition");
    expect(value).toHaveTextContent("318");
    expect(value).toHaveClass("tabular-nums");
    expect(change).toHaveTextContent("Down 3.1%vs November");
  });

  it("shows a suffix and what goes under the number", () => {
    render(
      <StatCard label="Seats used" value="42" suffix="/ 50">
        <div>Bar</div>
      </StatCard>,
    );
    expect(screen.getAllByRole("definition")).toHaveLength(1);
    expect(screen.getByRole("definition")).toHaveTextContent("42 / 50");
    expect(screen.getByText("Bar")).toBeInTheDocument();
  });
});

describe("Delta", () => {
  it.each([
    ["up", undefined, "text-success"],
    ["down", undefined, "text-danger"],
    ["up", false, "text-danger"],
    ["down", true, "text-success"],
  ] as const)("%s with good=%s is %s", (direction, good, colour) => {
    render(
      <Delta direction={direction} good={good} data-testid="delta">
        2%
      </Delta>,
    );
    expect(screen.getByTestId("delta")).toHaveClass(colour);
  });

  it("takes its own word for the arrow", () => {
    render(
      <Delta direction="up" directionLabel="Increased by" data-testid="delta">
        2%
      </Delta>,
    );
    expect(screen.getByTestId("delta")).toHaveTextContent("Increased by 2%");
  });
});

describe("StatGrid", () => {
  it("is four across on wide screens, or three from tablet", () => {
    const { rerender } = render(<StatGrid data-testid="grid" />);
    expect(screen.getByTestId("grid")).toHaveClass(
      "grid-cols-2",
      "wide:grid-cols-4",
    );
    rerender(<StatGrid columns={3} data-testid="grid" />);
    expect(screen.getByTestId("grid")).toHaveClass(
      "grid-cols-1",
      "tablet:grid-cols-3",
    );
  });
});
