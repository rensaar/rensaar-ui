import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BulkBar, TableSortHeader } from "./Table.tsx";

describe("TableSortHeader", () => {
  it("is a header with aria-sort holding a button with the arrow", async () => {
    const onSort = vi.fn();
    render(
      <table>
        <thead>
          <tr>
            <TableSortHeader sort="none" onSort={onSort}>
              Client
            </TableSortHeader>
            <TableSortHeader sort="descending" onSort={() => undefined} numeric>
              Amount
            </TableSortHeader>
          </tr>
        </thead>
      </table>,
    );
    const client = screen.getByRole("columnheader", { name: "Client" });
    expect(client).toHaveAttribute("aria-sort", "none");
    const button = within(client).getByRole("button", { name: "Client" });
    expect(button.querySelector("svg")).not.toBeNull();
    await userEvent.click(button);
    expect(onSort).toHaveBeenCalledOnce();

    const amount = screen.getByRole("columnheader", { name: "Amount" });
    expect(amount).toHaveAttribute("aria-sort", "descending");
  });
});

describe("BulkBar", () => {
  it("takes its own count wording", () => {
    render(
      <BulkBar
        count={1}
        countLabel="1 block chosen"
        onClear={() => undefined}
      />,
    );
    expect(screen.getByText("1 block chosen")).toBeInTheDocument();
  });
});
