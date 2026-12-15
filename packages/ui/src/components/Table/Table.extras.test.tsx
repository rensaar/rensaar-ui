import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Download } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Icon } from "../Icon/Icon.tsx";
import {
  BulkBar,
  BulkBarAction,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSelectCell,
  TableSortHeader,
} from "./Table.tsx";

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
    expect(client).toHaveClass("p-0", "text-table-head");
    const button = within(client).getByRole("button", { name: "Client" });
    expect(button).toHaveClass(
      "hover:text-strong",
      "pointer-coarse:min-h-touch",
    );
    expect(button.querySelector("svg")).not.toBeNull();
    await userEvent.click(button);
    expect(onSort).toHaveBeenCalledOnce();

    const amount = screen.getByRole("columnheader", { name: "Amount" });
    expect(amount).toHaveAttribute("aria-sort", "descending");
    const sorted = within(amount).getByRole("button");
    expect(sorted).toHaveClass("text-strong", "justify-end");
    expect(sorted.querySelector("svg")).toHaveClass("lucide-arrow-down");
  });
});

describe("row selection", () => {
  it("names each checkbox and tints selected rows", async () => {
    const onChange = vi.fn();
    render(
      <Table>
        <TableHead>
          <TableRow>
            <TableSelectCell
              header
              label="Select all blocks"
              checked={false}
              indeterminate
              onCheckedChange={() => undefined}
            />
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow selected>
            <TableSelectCell
              label="Select block E-04"
              checked
              onCheckedChange={onChange}
            />
            <TableCell>E-04</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const all = screen.getByRole("checkbox", { name: "Select all blocks" });
    expect(all).toBePartiallyChecked();
    expect(all.closest("th")).toHaveAttribute("scope", "col");
    const row = screen.getByRole("row", { name: /E-04/ });
    expect(row).toHaveAttribute("aria-selected", "true");
    expect(row).toHaveClass(
      "aria-selected:bg-brand-subtle",
      "aria-selected:hover:bg-brand-subtle",
    );
    const one = screen.getByRole("checkbox", { name: "Select block E-04" });
    expect(one.closest("td")).toHaveClass("w-table-cell-check", "pr-0");
    await userEvent.click(one);
    expect(onChange).toHaveBeenCalledWith(false);
  });
});

describe("BulkBar", () => {
  it("is a named, inverted region with a live count, actions and a clear button", async () => {
    const onClear = vi.fn();
    render(
      <BulkBar count={3} onClear={onClear}>
        <BulkBarAction>
          <Icon icon={Download} size="sm" />
          Export
        </BulkBarAction>
      </BulkBar>,
    );
    const bar = screen.getByRole("region", { name: "Bulk actions" });
    expect(bar).toHaveClass("bg-surface-inverse", "text-on-inverse", "sticky");
    const count = screen.getByText("selected");
    expect(count).toHaveTextContent("3 selected");
    expect(count).toHaveAttribute("aria-live", "polite");
    expect(count).toHaveClass("tabular-nums");
    const action = screen.getByRole("button", { name: "Export" });
    expect(action).toHaveClass(
      "text-on-inverse",
      "hover:bg-inverse-hover",
      "focus-visible:outline-focus-ring-on-inverse",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Clear selection" }),
    );
    expect(onClear).toHaveBeenCalledOnce();
  });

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
