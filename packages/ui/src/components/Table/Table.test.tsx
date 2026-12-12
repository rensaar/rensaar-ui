import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  NumCell,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrap,
} from "./Table.tsx";

function Invoices() {
  return (
    <TableWrap label="Invoices">
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Client</TableHeaderCell>
            <TableHeaderCell numeric>Amount</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>Acme Solar</TableCell>
            <NumCell>₹ 4,82,500</NumCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableWrap>
  );
}

describe("Table", () => {
  it("is a native table in a named, focusable scroll region", () => {
    render(<Invoices />);
    const region = screen.getByRole("region", { name: "Invoices" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveClass("overflow-x-auto");
    const table = within(region).getByRole("table");
    expect(table).toHaveClass("w-full", "border-collapse", "text-input-text");
  });

  it("heads columns with muted uppercase labels", () => {
    render(<Invoices />);
    const head = screen.getByRole("columnheader", { name: "Client" });
    expect(head).toHaveAttribute("scope", "col");
    expect(head).toHaveClass(
      "text-table-head",
      "uppercase",
      "text-muted",
      "border-divider",
    );
    expect(screen.getByRole("columnheader", { name: "Amount" })).toHaveClass(
      "text-right",
    );
  });

  it("sets figures dense, tabular and right-aligned", () => {
    render(<Invoices />);
    expect(screen.getByRole("cell", { name: "₹ 4,82,500" })).toHaveClass(
      "font-dense",
      "tabular-nums",
      "text-right",
    );
    expect(screen.getByRole("cell", { name: "Acme Solar" })).toHaveClass(
      "border-ink/8",
    );
  });
});
