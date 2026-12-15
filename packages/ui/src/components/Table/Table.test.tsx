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
    expect(region).toHaveClass("overflow-auto");
    const table = within(region).getByRole("table");
    expect(table).toHaveClass("w-full", "border-separate", "text-md");
  });

  it("heads columns with muted labels that stay in view", () => {
    render(<Invoices />);
    const head = screen.getByRole("columnheader", { name: "Client" });
    expect(head).toHaveAttribute("scope", "col");
    expect(head).toHaveClass(
      "text-table-head",
      "text-muted",
      "border-default",
      "sticky",
      "top-0",
    );
    expect(screen.getByRole("columnheader", { name: "Amount" })).toHaveClass(
      "text-right",
    );
  });

  it("sets figures tabular and right-aligned", () => {
    render(<Invoices />);
    expect(screen.getByRole("cell", { name: "₹ 4,82,500" })).toHaveClass(
      "tabular-nums",
      "text-right",
    );
    expect(screen.getByRole("cell", { name: "Acme Solar" })).toHaveClass(
      "border-default",
    );
  });

  it("frames the table with a toolbar and a footer", () => {
    render(
      <TableWrap label="Blocks" toolbar="Filters" footer="1–20 of 128">
        <Table compact />
      </TableWrap>,
    );
    const region = screen.getByRole("region", { name: "Blocks" });
    expect(region.previousElementSibling).toHaveTextContent("Filters");
    expect(region.nextElementSibling).toHaveTextContent("1–20 of 128");
    expect(screen.getByRole("table")).toHaveAttribute("data-compact");
  });

  it("puts a second line under a row's name", () => {
    render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell main sub="Tumkur, Karnataka">
              Pavagada Phase 2
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByText("Tumkur, Karnataka")).toHaveClass(
      "block",
      "text-muted",
    );
  });
});
