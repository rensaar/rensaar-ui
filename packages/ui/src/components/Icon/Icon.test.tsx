import { render, screen } from "@testing-library/react";
import { Download } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Icon } from "./Icon.tsx";

describe("Icon", () => {
  it("draws at stroke 1.5 in currentColor and hides itself by default", () => {
    const { container } = render(<Icon icon={Download} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("stroke-width", "1.5");
    expect(svg).toHaveAttribute("stroke", "currentColor");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("width", "1em");
  });

  it("uses the design system's sizes", () => {
    const { container } = render(
      <>
        <Icon icon={Download} size="meta" />
        <Icon icon={Download} size="button" />
        <Icon icon={Download} size="iconButton" />
        <Icon icon={Download} size="standalone" />
      </>,
    );
    const widths = [...container.querySelectorAll("svg")].map((s) =>
      s.getAttribute("width"),
    );
    expect(widths).toEqual(["13", "14", "16", "20"]);
  });

  it("is an image with a name when labelled", () => {
    render(<Icon icon={Download} label="Download" />);
    expect(screen.getByRole("img", { name: "Download" })).toBeInTheDocument();
  });
});
