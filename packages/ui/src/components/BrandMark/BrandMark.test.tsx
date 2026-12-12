import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandMark, Logo } from "./BrandMark.tsx";

describe("BrandMark", () => {
  it("is a hidden accent disc sized to the text", () => {
    const { container } = render(<BrandMark />);
    const disc = container.firstElementChild;
    expect(disc).toHaveAttribute("aria-hidden", "true");
    expect(disc).toHaveClass("size-sun", "rounded-full", "bg-accent");
  });
});

describe("Logo", () => {
  it("locks the mark up left of the name", () => {
    const { container } = render(<Logo />);
    const lockup = container.firstElementChild as HTMLElement;
    expect(lockup).toHaveTextContent("Rensaar");
    expect(lockup).toHaveClass("gap-sun-gap", "font-heading", "text-brand-nav");
    expect(lockup.firstElementChild).toHaveClass("bg-accent");
  });

  it("takes a product name", () => {
    render(<Logo name="SolarLayout" />);
    expect(screen.getByText("SolarLayout")).toBeInTheDocument();
  });

  it("can be the home link", () => {
    render(
      <Logo asChild>
        <a href="/" />
      </Logo>,
    );
    const link = screen.getByRole("link", { name: "Rensaar" });
    expect(link).toHaveAttribute("href", "/");
    expect(link.querySelector("[aria-hidden]")).toHaveClass("bg-accent");
  });
});
