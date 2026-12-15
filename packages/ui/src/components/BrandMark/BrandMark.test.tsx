import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandMark, Logo } from "./BrandMark.tsx";

describe("BrandMark", () => {
  it("is the steel disc, hidden from screen readers", () => {
    const { container } = render(<BrandMark />);
    const disc = container.firstElementChild;
    expect(disc).toHaveAttribute("aria-hidden", "true");
    expect(disc).toHaveClass("size-icon-xl", "fill-brand-mark");
  });
});

describe("Logo", () => {
  it("locks the mark up left of the name", () => {
    const { container } = render(<Logo />);
    const lockup = container.firstElementChild as HTMLElement;
    expect(lockup).toHaveTextContent("Rensaar");
    expect(lockup).toHaveClass("gap-2", "font-semibold", "text-strong");
    expect(lockup.firstElementChild).toHaveClass("fill-brand-mark");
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
    expect(link.querySelector("[aria-hidden]")).toHaveClass("fill-brand-mark");
  });
});
