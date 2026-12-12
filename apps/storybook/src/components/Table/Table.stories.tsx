import {
  Amount,
  NumCell,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrap,
  Tag,
  Text,
} from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Table",
  component: Table,
});

const rows = [
  {
    client: "Acme Solar",
    site: "Bhadla, Rajasthan",
    status: "live",
    mw: 50,
    amount: 482500,
    date: "02 Dec 2026",
  },
  {
    client: "Surya Grid",
    site: "Pavagada, Karnataka",
    status: "review",
    mw: 120,
    amount: 1240000,
    date: "28 Nov 2026",
  },
  {
    client: "Deccan Renewables",
    site: "Anantapur, Andhra Pradesh",
    status: "draft",
    mw: 18.5,
    amount: 96000,
    date: "19 Nov 2026",
  },
] as const;

const status = {
  live: <Tag tone="accent">Live</Tag>,
  review: <Tag tone="outline">In review</Tag>,
  draft: <Tag tone="neutral">Draft</Tag>,
};

const Invoices = () => (
  <TableWrap label="Projects and invoices">
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Client</TableHeaderCell>
          <TableHeaderCell>Site</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell numeric>Capacity (MWp)</TableHeaderCell>
          <TableHeaderCell numeric>Amount</TableHeaderCell>
          <TableHeaderCell>Issued</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.client}>
            <TableCell>{r.client}</TableCell>
            <TableCell className="whitespace-nowrap">{r.site}</TableCell>
            <TableCell>{status[r.status]}</TableCell>
            <NumCell>{r.mw.toFixed(1)}</NumCell>
            <NumCell>
              <Amount value={r.amount} />
            </NumCell>
            <TableCell className="whitespace-nowrap">
              <Text as="span" variant="caption" tone="muted">
                {r.date}
              </Text>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableWrap>
);

export const Default = meta.story({
  render: Invoices,
  play: async ({ canvas }) => {
    const head = canvas.getByRole("columnheader", { name: "Client" });
    await expect(getComputedStyle(head).color).toBe(rgb("color-text-muted"));
    await expect(getComputedStyle(head).textTransform).toBe("uppercase");
    await expect(getComputedStyle(head).borderBottomColor).toBe(
      rgb("color-divider"),
    );
    const figure = canvas.getByRole("cell", { name: "₹ 4,82,500" });
    await expect(getComputedStyle(figure).textAlign).toBe("right");
    await expect(getComputedStyle(figure).fontVariantNumeric).toBe(
      "tabular-nums",
    );
  },
});

export const Mobile = meta.story({
  render: Invoices,
  globals: atMobile,
  play: async ({ canvas, userEvent }) => {
    // Too wide for the screen: the wrap scrolls sideways, and takes focus.
    const region = canvas.getByRole("region", {
      name: "Projects and invoices",
    });
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
    await expect(
      canvas.getByRole("table").getBoundingClientRect().width,
    ).toBeGreaterThanOrEqual(token("table-min-width"));
    await userEvent.tab();
    await expect(region).toHaveFocus();
  },
});

export const Tablet = meta.story({ render: Invoices, globals: atTablet });
export const Desktop = meta.story({ render: Invoices, globals: atDesktop });
