import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  it("keeps the first and last two levels and lists the rest in a menu", async () => {
    render(
      <Breadcrumb>
        <BreadcrumbLink href="/projects">Projects</BreadcrumbLink>
        <BreadcrumbLink href="/pavagada">Pavagada Phase 2</BreadcrumbLink>
        <BreadcrumbLink asChild>
          <a href="/v3" data-router="">
            Layout v3
          </a>
        </BreadcrumbLink>
        <BreadcrumbLink href="/b4">Block B4</BreadcrumbLink>
        <BreadcrumbPage>Strings</BreadcrumbPage>
      </Breadcrumb>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.queryByText("Layout v3")).toBeNull();
    await userEvent.click(
      screen.getByRole("button", { name: "Show 2 more levels" }),
    );
    const items = screen.getAllByRole("menuitem");
    expect(items.map((i) => i.getAttribute("href"))).toEqual([
      "/pavagada",
      "/v3",
    ]);
    expect(items[1]).toHaveAttribute("data-router");
  });
});
