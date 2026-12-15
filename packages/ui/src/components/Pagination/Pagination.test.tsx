import { render, screen } from "@testing-library/react";
import type { ComponentPropsWithRef } from "react";
import { describe, expect, it } from "vitest";
import {
  PageFirst,
  PageNext,
  PagePrevious,
  Pagination,
} from "./Pagination.tsx";

describe("Pagination", () => {
  it("disables a step with no page", () => {
    render(
      <Pagination>
        <PagePrevious disabled href="/p/0" />
        <PageNext href="/p/2" />
      </Pagination>,
    );
    expect(screen.getByRole("navigation", { name: "Pages" })).toBeVisible();
    const prev = screen.getByRole("link", { name: "Previous" });
    expect(prev).toHaveAttribute("aria-disabled", "true");
    expect(prev.querySelector(".lucide-chevron-left")).not.toBeNull();
    expect(prev).not.toHaveAttribute("href");
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/p/2",
    );
  });

  it("lets the steps wrap a router link, keeping the label", () => {
    const RouterLink = ({
      to,
      ...props
    }: { to: string } & ComponentPropsWithRef<"a">) => (
      <a data-router="" {...props} href={to} />
    );
    render(
      <Pagination>
        <PagePrevious asChild>
          <RouterLink to="/p/1" />
        </PagePrevious>
        <PageNext asChild disabled>
          <RouterLink to="/p/3" />
        </PageNext>
      </Pagination>,
    );
    const prev = screen.getByRole("link", { name: "Previous" });
    expect(prev).toHaveAttribute("data-router");
    expect(prev).toHaveAttribute("href", "/p/1");
    expect(prev).toHaveClass("shadow-button-secondary");
    expect(prev).toHaveTextContent("Previous");
    // A disabled step stays an inert link, whatever it wraps.
    const next = screen.getByRole("link", { name: "Next" });
    expect(next).not.toHaveAttribute("data-router");
    expect(next).not.toHaveAttribute("href");
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(next).toHaveTextContent("Next");
  });

  it("pages a cursor list with first and next alone", () => {
    const RouterLink = ({
      to,
      ...props
    }: { to: string } & ComponentPropsWithRef<"a">) => (
      <a data-router="" {...props} href={to} />
    );
    const { rerender } = render(
      <Pagination>
        <PageFirst href="/projects" disabled />
        <PageNext asChild>
          <RouterLink to="/projects?cursor=abc" />
        </PageNext>
      </Pagination>,
    );
    const first = screen.getByRole("link", { name: "First" });
    expect(first).toHaveAttribute("aria-disabled", "true");
    expect(first).not.toHaveAttribute("href");
    expect(first).toHaveClass("shadow-button-secondary");
    expect(first.querySelector(".lucide-chevrons-left")).not.toBeNull();

    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/projects?cursor=abc",
    );
    rerender(
      <Pagination>
        <PageFirst asChild label="Erste Seite">
          <RouterLink to="/projects" />
        </PageFirst>
        <PageNext disabled />
      </Pagination>,
    );
    const back = screen.getByRole("link", { name: "Erste Seite" });
    expect(back).toHaveAttribute("data-router");
    expect(back).toHaveAttribute("href", "/projects");
    expect(back).not.toHaveAttribute("aria-disabled");
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });
});
