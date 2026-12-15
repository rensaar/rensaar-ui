import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { JobProgress } from "./JobProgress.tsx";

describe("JobProgress", () => {
  it("keeps the focus on its corner button when the job finishes", () => {
    const shared = { onMinimise: vi.fn(), onDismiss: vi.fn() };
    const { rerender } = render(
      <JobProgress status="running" title="Exporting PDF" {...shared} />,
    );
    screen.getByRole("button", { name: "Minimise" }).focus();
    rerender(<JobProgress status="done" title="PDF is ready" {...shared} />);
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus();
  });
});
