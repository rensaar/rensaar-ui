import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Breadcrumb, BreadcrumbLink, BreadcrumbPage } from "./Breadcrumb.tsx";

describe("Breadcrumb", () => {
  it("is a named landmark with a list of levels and hidden separators", () => {
    render(
      <Breadcrumb>
        <BreadcrumbLink href="/projects">Projects</BreadcrumbLink>
        <BreadcrumbLink href="/projects/bhadla">Bhadla 50 MW</BreadcrumbLink>
        <BreadcrumbPage>Layout</BreadcrumbPage>
      </Breadcrumb>,
    );
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav).toHaveClass("text-sm", "text-muted");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(nav.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Projects" })).toHaveClass(
      "text-muted",
      "hover:text-strong",
    );
    expect(screen.getByText("Layout")).toHaveAttribute("aria-current", "page");
  });

  it("renders a router link with asChild", () => {
    render(
      <Breadcrumb>
        <BreadcrumbLink asChild>
          <a href="/x" data-router="">
            Home
          </a>
        </BreadcrumbLink>
      </Breadcrumb>,
    );
    expect(screen.getByRole("link")).toHaveAttribute("data-router");
  });
});
