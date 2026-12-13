import { render, screen } from "@testing-library/react";
import type { ComponentPropsWithRef } from "react";
import { describe, expect, it } from "vitest";
import {
  PageGap,
  PageLink,
  PageNext,
  PagePrevious,
  Pagination,
  pageRange,
} from "./Pagination.tsx";

describe("pageRange", () => {
  it("shows the first, the last and two either side of the current page", () => {
    expect(pageRange(7, 20)).toEqual([1, "gap", 5, 6, 7, 8, 9, "gap", 20]);
    expect(pageRange(1, 20)).toEqual([1, 2, 3, "gap", 20]);
    expect(pageRange(20, 20)).toEqual([1, "gap", 18, 19, 20]);
  });

  it("shows a single skipped page instead of a gap", () => {
    expect(pageRange(4, 8)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("handles one page", () => {
    expect(pageRange(1, 1)).toEqual([1]);
  });
});

describe("Pagination", () => {
  it("marks the current page and disables a step with no page", () => {
    render(
      <Pagination>
        <PagePrevious disabled href="/p/0" />
        <PageLink href="/p/1" current>
          1
        </PageLink>
        <PageLink href="/p/2">2</PageLink>
        <PageGap />
        <PageNext href="/p/2" />
      </Pagination>,
    );
    expect(screen.getByRole("navigation", { name: "Pages" })).toBeVisible();
    const current = screen.getByRole("link", { name: "1" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveClass("bg-accent", "text-bg", "min-w-min", "h-min");
    const prev = screen.getByRole("link", { name: "Previous page" });
    expect(prev).toHaveAttribute("aria-disabled", "true");
    expect(prev).not.toHaveAttribute("href");
    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "href",
      "/p/2",
    );
    expect(screen.getByText("…")).toHaveClass("min-w-page-gap-width");
    expect(screen.getByRole("link", { name: "2" })).toHaveClass(
      "bg-transparent",
      "hover:bg-accent-100",
      "hover:text-accent-700",
    );
  });

  it("lets the steps wrap a router link, keeping the chevron and label", () => {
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
    const prev = screen.getByRole("link", { name: "Previous page" });
    expect(prev).toHaveAttribute("data-router");
    expect(prev).toHaveAttribute("href", "/p/1");
    expect(prev).toHaveClass("inline-flex", "min-w-min");
    expect(prev.querySelector("svg")).not.toBeNull();
    // A disabled step stays an inert link, whatever it wraps.
    const next = screen.getByRole("link", { name: "Next page" });
    expect(next).not.toHaveAttribute("data-router");
    expect(next).not.toHaveAttribute("href");
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(next.querySelector("svg")).not.toBeNull();
  });
});
