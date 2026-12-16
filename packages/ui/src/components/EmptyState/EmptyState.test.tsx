import { render, screen } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Button } from "../Button/Button.tsx";
import { EmptyState } from "./EmptyState.tsx";

describe("EmptyState", () => {
  it("has a hidden icon, a title and one action", () => {
    const { container } = render(
      <EmptyState
        icon={Inbox}
        title="No layouts yet"
        description="Upload a site boundary to generate the first layout."
        action={<Button variant="primary">Upload boundary</Button>}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "No layouts yet" }),
    ).toBeInTheDocument();
    const icon = container.querySelector("svg");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(
      screen.getByRole("button", { name: "Upload boundary" }),
    ).toBeInTheDocument();
  });

  it("takes the heading level the page outline needs, and needs no description", () => {
    render(<EmptyState icon={Inbox} title="Nothing here" titleLevel={2} />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Nothing here" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("paragraph")).toBeNull();
  });
});
