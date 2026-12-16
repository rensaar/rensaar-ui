import { render, screen } from "@testing-library/react";
import type { ComponentPropsWithRef } from "react";
import { describe, expect, it } from "vitest";
import { PageNext, PagePrevious, Pagination } from "./Pagination.tsx";

describe("Pagination", () => {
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
    expect(prev).toHaveTextContent("Previous");
    // A disabled step stays an inert link, whatever it wraps.
    const next = screen.getByRole("link", { name: "Next" });
    expect(next).not.toHaveAttribute("data-router");
    expect(next).not.toHaveAttribute("href");
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(next).toHaveTextContent("Next");
  });
});
