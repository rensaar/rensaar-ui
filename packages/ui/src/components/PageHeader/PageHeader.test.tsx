import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageHeader } from "./PageHeader.tsx";

describe("PageHeader", () => {
  it("makes the title the page's h1, with the rest around it", () => {
    render(
      <PageHeader
        title="Pavagada Phase 2"
        description="50.04 MWp ground-mount"
        breadcrumb={<a href="/projects">Projects</a>}
        badge={<span>Draft</span>}
        actions={<button type="button">Export layout</button>}
      >
        <div>Tabs</div>
      </PageHeader>,
    );
    // The badge is beside the heading, not part of the page's name.
    expect(
      screen.getByRole("heading", { level: 1, name: "Pavagada Phase 2" }),
    ).toBeInTheDocument();
    for (const text of ["50.04 MWp ground-mount", "Projects", "Draft", "Tabs"])
      expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export layout" })).toBeEnabled();
  });

  it("leaves out what it isn't given", () => {
    const { container } = render(<PageHeader title="Projects" />);
    expect(container.querySelector("p")).toBeNull();
    expect(container.querySelector("header")?.children).toHaveLength(1);
  });
});
