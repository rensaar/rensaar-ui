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
  TableWrap,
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
      "text-muted",
      "hover:text-accent",
      "pointer-coarse:min-h-touch",
    );
    expect(button.querySelector("svg")).toHaveAttribute("width", "13");
    await userEvent.click(button);
    expect(onSort).toHaveBeenCalledOnce();

    const amount = screen.getByRole("columnheader", { name: "Amount" });
    expect(amount).toHaveAttribute("aria-sort", "descending");
    const sorted = within(amount).getByRole("button");
    expect(sorted).toHaveClass("text-ink", "justify-end");
    expect(sorted.querySelector("svg")).toHaveClass("text-accent");
  });
});

describe("row selection", () => {
  it("names each checkbox and fills selected rows with accent-100", async () => {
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
      "aria-selected:bg-accent-100",
      "aria-selected:hover:bg-accent-100",
    );
    const one = screen.getByRole("checkbox", { name: "Select block E-04" });
    expect(one.closest("td")).toHaveClass("w-px", "pr-0");
    await userEvent.click(one);
    expect(onChange).toHaveBeenCalledWith(false);
  });
});

describe("BulkBar", () => {
  it("is a named deep steel region with a live count, actions and a clear button", async () => {
    const onClear = vi.fn();
    render(
      <BulkBar count={3} onClear={onClear}>
        <BulkBarAction>
          <Icon icon={Download} size="button" />
          Export
        </BulkBarAction>
      </BulkBar>,
    );
    const bar = screen.getByRole("region", { name: "Bulk actions" });
    expect(bar).toHaveClass("bg-accent-900", "text-bg", "flex-wrap");
    const count = screen.getByText("3 selected");
    expect(count).toHaveAttribute("aria-live", "polite");
    expect(count).toHaveClass("mr-auto", "font-dense", "tabular-nums");
    const action = screen.getByRole("button", { name: "Export" });
    expect(action).toHaveClass(
      "text-bg",
      "hover:bg-bg/12",
      "active:bg-bg/20",
      "focus-visible:outline-bg",
    );
    // A ghost button: no corner marks.
    expect(action.querySelector("[data-blueprint-corner]")).toBeNull();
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

describe("TableWrap sticky", () => {
  it("scrolls both ways and pins the header cells on the ground", () => {
    render(
      <TableWrap label="Blocks" sticky>
        <Table />
      </TableWrap>,
    );
    const region = screen.getByRole("region", { name: "Blocks" });
    expect(region).toHaveClass(
      "overflow-x-auto",
      "overflow-y-auto",
      "[&_thead_th]:sticky",
      "[&_thead_th]:top-0",
      "[&_thead_th]:bg-bg",
    );
  });
});
