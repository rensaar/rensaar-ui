import {
  Amount,
  BulkBar,
  BulkBarAction,
  Icon,
  NumCell,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableSelectCell,
  TableSortHeader,
  TableWrap,
  Tag,
  Text,
  type SortDirection,
} from "@rensaar/ui";
import { layout, space } from "@rensaar/tokens";
import { Download, Trash2 } from "lucide-react";
import { useState } from "react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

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

type Key = "client" | "mw" | "amount";

function Sortable() {
  const [sort, setSort] = useState<{ key: Key; dir: SortDirection }>({
    key: "amount",
    dir: "descending",
  });
  const by = (key: Key) => () => {
    setSort((now) => ({
      key,
      dir:
        now.key === key && now.dir === "ascending" ? "descending" : "ascending",
    }));
  };
  const dirOf = (key: Key): SortDirection =>
    sort.key === key ? sort.dir : "none";
  const sorted = [...rows].sort((a, b) => {
    const order = sort.dir === "ascending" ? 1 : -1;
    const x = a[sort.key];
    const y = b[sort.key];
    return (x < y ? -1 : x > y ? 1 : 0) * order;
  });
  return (
    <TableWrap label="Projects">
      <Table>
        <TableHead>
          <TableRow>
            <TableSortHeader sort={dirOf("client")} onSort={by("client")}>
              Client
            </TableSortHeader>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableSortHeader sort={dirOf("mw")} onSort={by("mw")} numeric>
              Capacity (MWp)
            </TableSortHeader>
            <TableSortHeader
              sort={dirOf("amount")}
              onSort={by("amount")}
              numeric
            >
              Amount
            </TableSortHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.map((r) => (
            <TableRow key={r.client}>
              <TableCell>{r.client}</TableCell>
              <TableCell>{status[r.status]}</TableCell>
              <NumCell>{r.mw.toFixed(1)}</NumCell>
              <NumCell>
                <Amount value={r.amount} />
              </NumCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableWrap>
  );
}

export const Sorting = meta.story({
  render: () => <Sortable />,
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const amount = canvas.getByRole("columnheader", { name: "Amount" });
    await expect(amount).toHaveAttribute("aria-sort", "descending");
    const sortedButton = canvas.getByRole("button", { name: "Amount" });
    await expect(getComputedStyle(sortedButton).color).toBe(rgb("color-text"));
    const arrow = sortedButton.querySelector("svg");
    if (!arrow) throw new Error("no arrow");
    await expect(getComputedStyle(arrow).color).toBe(rgb("color-accent"));
    await expect(arrow.getBoundingClientRect().width).toBe(13);
    const client = canvas.getByRole("button", { name: "Client" });
    await expect(getComputedStyle(client).color).toBe(rgb("color-text-muted"));
    await expect(getComputedStyle(client).textTransform).toBe("uppercase");
    await userEvent.click(client);
    await expect(
      canvas.getByRole("columnheader", { name: "Client" }),
    ).toHaveAttribute("aria-sort", "ascending");
    await expect(amount).toHaveAttribute("aria-sort", "none");
    const first = canvas.getAllByRole("row")[1];
    await expect(first).toHaveTextContent("Acme Solar");
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getAllByRole("row")[1]).toHaveTextContent("Surya Grid");
  },
});

function Selectable() {
  const [chosen, setChosen] = useState<string[]>(["Surya Grid"]);
  const all = chosen.length === rows.length;
  const toggle = (name: string) => (on: boolean) => {
    setChosen((now) => (on ? [...now, name] : now.filter((n) => n !== name)));
  };
  return (
    <div className="grid gap-2">
      {chosen.length > 0 ? (
        <BulkBar
          count={chosen.length}
          onClear={() => {
            setChosen([]);
          }}
        >
          <BulkBarAction>
            <Icon icon={Download} size="button" />
            Export
          </BulkBarAction>
          <BulkBarAction>
            <Icon icon={Trash2} size="button" />
            Delete
          </BulkBarAction>
        </BulkBar>
      ) : (
        <Text variant="caption" tone="muted">
          Choose projects to export or delete them.
        </Text>
      )}
      <TableWrap label="Projects to choose from">
        <Table>
          <TableHead>
            <TableRow>
              <TableSelectCell
                header
                label="Select all projects"
                checked={all}
                indeterminate={chosen.length > 0 && !all}
                onCheckedChange={(on) => {
                  setChosen(on ? rows.map((r) => r.client) : []);
                }}
              />
              <TableHeaderCell>Client</TableHeaderCell>
              <TableHeaderCell>Site</TableHeaderCell>
              <TableHeaderCell numeric>Amount</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.client} selected={chosen.includes(r.client)}>
                <TableSelectCell
                  label={`Select ${r.client}`}
                  checked={chosen.includes(r.client)}
                  onCheckedChange={toggle(r.client)}
                />
                <TableCell>{r.client}</TableCell>
                <TableCell className="whitespace-nowrap">{r.site}</TableCell>
                <NumCell>
                  <Amount value={r.amount} />
                </NumCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrap>
    </div>
  );
}

export const Selection = meta.story({
  render: () => <Selectable />,
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const row = canvas.getByRole("row", { name: /Surya Grid/ });
    await expect(row).toHaveAttribute("aria-selected", "true");
    await expect(getComputedStyle(row).backgroundColor).toBe(
      rgb("color-accent-100"),
    );
    const bar = canvas.getByRole("region", { name: "Bulk actions" });
    const b = getComputedStyle(bar);
    await expect(b.backgroundColor).toBe(rgb("color-accent-900"));
    await expect(b.color).toBe(rgb("color-bg"));
    // target-min plus space-1 above and below (to layout's 1/64px).
    await expect(bar.getBoundingClientRect().height).toBeCloseTo(
      px(layout["target-min"]) + 2 * px(space["space-1"]),
      1,
    );
    const exportButton = canvas.getByRole("button", { name: "Export" });
    await expect(getComputedStyle(exportButton).color).toBe(rgb("color-bg"));
    await expect(canvas.getByText("1 selected")).toHaveAttribute(
      "aria-live",
      "polite",
    );
    const all = canvas.getByRole("checkbox", { name: "Select all projects" });
    await expect(all).toBePartiallyChecked();
    await userEvent.click(all);
    await expect(canvas.getByText("3 selected")).toBeInTheDocument();
    // The bar's focus ring is bg, inside the bar.
    exportButton.focus();
    await expect(getComputedStyle(exportButton).outlineColor).toBe(
      rgb("color-bg"),
    );
    await expect(px(getComputedStyle(exportButton).outlineOffset)).toBe(-4);
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear selection" }),
    );
    await expect(
      canvas.queryByRole("region", { name: "Bulk actions" }),
    ).toBeNull();
  },
});

export const SelectionMobile = meta.story({
  render: () => <Selectable />,
  globals: atMobile,
});

const many = Array.from({ length: 40 }, (_, i) => ({
  block: `E-${String(i + 1).padStart(2, "0")}`,
  mw: 3.3,
  strings: 200 + i,
}));

const Sticky = () => (
  <TableWrap label="Blocks" sticky className="max-h-screen">
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Block</TableHeaderCell>
          <TableHeaderCell numeric>Capacity (MW)</TableHeaderCell>
          <TableHeaderCell numeric>Strings</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {many.map((r) => (
          <TableRow key={r.block}>
            <TableCell>{r.block}</TableCell>
            <NumCell>{r.mw.toFixed(1)}</NumCell>
            <NumCell>{r.strings}</NumCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableWrap>
);

export const StickyHeader = meta.story({
  render: Sticky,
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "Blocks" });
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
    region.scrollTop = 150;
    await new Promise((r) => requestAnimationFrame(r));
    const head = canvas.getByRole("columnheader", { name: "Block" });
    await expect(
      Math.abs(
        head.getBoundingClientRect().top - region.getBoundingClientRect().top,
      ),
    ).toBeLessThan(1);
    await expect(getComputedStyle(head).backgroundColor).toBe(rgb("color-bg"));
    await expect(getComputedStyle(head).borderBottomColor).toBe(
      rgb("color-divider"),
    );
  },
});
