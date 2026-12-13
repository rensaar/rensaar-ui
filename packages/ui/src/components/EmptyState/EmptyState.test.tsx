import { render, screen } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Button } from "../Button/Button.tsx";
import { EmptyState } from "./EmptyState.tsx";

describe("EmptyState", () => {
  it("centres a muted icon, a heading-5 title, one muted line and one action", () => {
    const { container } = render(
      <EmptyState
        icon={Inbox}
        title="No layouts yet"
        description="Upload a site boundary to generate the first layout."
        action={<Button variant="primary">Upload boundary</Button>}
      />,
    );
    const region = container.firstElementChild;
    expect(region).toHaveClass("text-center", "justify-items-center", "py-8");
    const title = screen.getByRole("heading", {
      level: 3,
      name: "No layouts yet",
    });
    expect(title).toHaveClass("font-heading", "text-heading-5");
    const icon = container.querySelector("svg");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon).toHaveClass("text-muted");
    expect(icon).toHaveAttribute("width", "20");
    expect(screen.getByText(/Upload a site boundary/)).toHaveClass(
      "text-body-sm",
      "text-muted",
      "max-w-empty-max-width",
    );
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

  it("can be the page's h1, when it is the whole page", () => {
    render(<EmptyState icon={Inbox} title="Page not found" titleLevel={1} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toHaveClass("text-heading-5");
  });
});
