import { render, screen } from "@testing-library/react";
import { Download } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Icon } from "./Icon.tsx";

describe("Icon", () => {
  it("draws at stroke 1.75 in currentColor and hides itself by default", () => {
    const { container } = render(<Icon icon={Download} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("stroke-width", "1.75");
    expect(svg).toHaveAttribute("stroke", "currentColor");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveClass("size-icon-md");
  });

  it("uses the design system's sizes", () => {
    const { container } = render(
      <>
        <Icon icon={Download} size="2xs" />
        <Icon icon={Download} size="sm" />
        <Icon icon={Download} size="md" />
        <Icon icon={Download} size="lg" />
      </>,
    );
    const classes = [...container.querySelectorAll("svg")].map((svg) =>
      [...svg.classList].find((c) => c.startsWith("size-")),
    );
    expect(classes).toEqual([
      "size-icon-2xs",
      "size-icon-sm",
      "size-icon-md",
      "size-icon-lg",
    ]);
  });

  it("is an image with a name when labelled", () => {
    render(<Icon icon={Download} label="Download" />);
    expect(screen.getByRole("img", { name: "Download" })).toBeInTheDocument();
  });
});
