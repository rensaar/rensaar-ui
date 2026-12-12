import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Nav, NavBrand, NavLink, NavLinks } from "./Nav.tsx";

function Header() {
  return (
    <Nav>
      <NavBrand asChild>
        <a href="/" />
      </NavBrand>
      <NavLinks>
        <NavLink href="/projects" current>
          Projects
        </NavLink>
        <NavLink href="/reports">Reports</NavLink>
      </NavLinks>
    </Nav>
  );
}

describe("Nav", () => {
  it("is a named navigation landmark", () => {
    render(<Header />);
    expect(screen.getByRole("navigation", { name: "Main" })).toHaveClass(
      "px-4",
      "py-3",
    );
  });

  it("marks the current page and sets it in accent", () => {
    render(<Header />);
    const current = screen.getByRole("link", { name: "Projects" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveClass("text-accent");
    const other = screen.getByRole("link", { name: "Reports" });
    expect(other).not.toHaveAttribute("aria-current");
    expect(other).toHaveClass(
      "text-ink",
      "hover:text-accent",
      "pointer-coarse:min-h-touch",
    );
  });

  it("wraps the links to a scrolling row on mobile", () => {
    render(<Header />);
    const links = screen.getByRole("link", { name: "Projects" }).parentElement;
    expect(links).toHaveClass(
      "basis-full",
      "overflow-x-auto",
      "tablet:basis-auto",
    );
  });

  it("lets the brand be a link, pushing the links right", () => {
    render(<Header />);
    const brand = screen.getByRole("link", { name: "Rensaar" });
    expect(brand).toHaveClass("mr-auto", "text-brand-nav");
  });

  it("takes a router link through asChild", () => {
    render(
      <NavLink asChild current>
        <button type="button">Router</button>
      </NavLink>,
    );
    expect(screen.getByRole("button", { name: "Router" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
