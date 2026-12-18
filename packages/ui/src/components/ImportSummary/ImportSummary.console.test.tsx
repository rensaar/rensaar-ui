import { render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ImportSummary } from "./ImportSummary.tsx";

// React logs an invalid DOM prop only once in a process, so this test has its
// own file: a test that rendered the rows before it would hide the error.
it("passes no prop of its own to the rows' buttons, so React logs no error", () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
  render(
    <ImportSummary
      shapes={[]}
      readiness={{
        blockers: [{ kind: "open-defect", count: 1 }],
        notices: [{ kind: "unmarked", count: 2 }],
      }}
      onFilter={vi.fn()}
      onImportAgain={vi.fn()}
    />,
  );
  expect(error).not.toHaveBeenCalled();
  error.mockRestore();
});
