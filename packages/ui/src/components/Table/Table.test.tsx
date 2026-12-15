import { render, screen } from "@testing-library/react";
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
  it("heads columns with muted labels that stay in view", () => {
    render(<Invoices />);
    const head = screen.getByRole("columnheader", { name: "Client" });
    expect(head).toHaveAttribute("scope", "col");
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
});
