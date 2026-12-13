import {
  Amount,
  BulkBar,
  BulkBarAction,
  Checkbox,
  Field,
  Icon,
  RecordLink,
  RecordList,
  RecordListItem,
  RecordSelect,
  Select,
  Tag,
} from "@rensaar/ui";
import { layout } from "@rensaar/tokens";
import { Download } from "lucide-react";
import { useState } from "react";
import { expect, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atMobile, px } from "../viewports";

const invoices = [
  {
    id: "INV-2026-0142",
    client: "Acme Solar",
    due: "12 Dec",
    amount: 482500,
    status: <Tag tone="warning">Overdue</Tag>,
  },
  {
    id: "INV-2026-0141",
    client: "Surya Grid",
    due: "20 Dec",
    amount: 1240000,
    status: <Tag tone="outline">Sent</Tag>,
  },
  {
    id: "INV-2026-0139",
    client: "Deccan Renewables",
    due: "28 Nov",
    amount: 96000,
    status: <Tag tone="success">Paid</Tag>,
  },
] as const;

function Invoices({ selectable = false }: { selectable?: boolean }) {
  const [chosen, setChosen] = useState<string[]>(
    selectable ? ["INV-2026-0142", "INV-2026-0141"] : [],
  );
  const toggle = (id: string, on: boolean) => {
    setChosen((c) => (on ? [...c, id] : c.filter((x) => x !== id)));
  };
  return (
    <div className="grid max-w-full gap-3">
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
        </BulkBar>
      ) : (
        <div className="flex items-end justify-between gap-3">
          {selectable && (
            <Checkbox
              checked={false}
              onCheckedChange={(on) => {
                if (on) setChosen(invoices.map((i) => i.id));
              }}
            >
              Select all
            </Checkbox>
          )}
          <Field label="Sort by" className="flex-1">
            <Select defaultValue="due">
              <option value="due">Due date, soonest first</option>
              <option value="amount">Amount, largest first</option>
            </Select>
          </Field>
        </div>
      )}
      <RecordList aria-label="Invoices">
        {invoices.map((invoice) => {
          const on = chosen.includes(invoice.id);
          return (
            <RecordListItem
              key={invoice.id}
              selected={on}
              select={
                selectable ? (
                  <RecordSelect
                    label={`Select ${invoice.id}`}
                    checked={on}
                    onCheckedChange={(next) => {
                      toggle(invoice.id, next);
                    }}
                  />
                ) : undefined
              }
              title={
                <RecordLink href={`#${invoice.id}`}>
                  <code>{invoice.id}</code>
                </RecordLink>
              }
              figure={<Amount value={invoice.amount} strong />}
              meta={`${invoice.client} · due ${invoice.due}`}
              status={invoice.status}
            />
          );
        })}
      </RecordList>
    </div>
  );
}

const meta = preview.meta({
  title: "Components/Record list",
  component: RecordList,
  globals: atMobile,
  args: { "aria-label": "Invoices" },
  render: () => <Invoices />,
});

export const Mobile = meta.story({
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Invoices" });
    const l = getComputedStyle(list);
    await expect(l.borderTopColor).toBe(rgb("color-divider"));
    await expect(px(l.borderTopWidth)).toBe(1);
    const [row] = within(list).getAllByRole("listitem");
    if (!row) throw new Error("no record");
    // Taller than a touch target, so the whole row is easy to tap.
    await expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      px(layout["target-touch"]),
    );
    // No sideways scroll at 360px.
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    const figure = within(row).getByText("₹ 4,82,500", { exact: false });
    const f = getComputedStyle(figure);
    await expect(px(f.fontSize)).toBe(14);
    await expect(f.fontWeight).toBe("600");
    const meta = within(row).getByText(/Acme Solar/);
    const m = getComputedStyle(meta);
    await expect(m.color).toBe(rgb("color-text-muted"));
    await expect(px(m.fontSize)).toBe(11);
    await expect(m.textOverflow).toBe("ellipsis");
    // The link covers the row: a tap on the caption opens the record.
    const link = within(row).getByRole("link", { name: "INV-2026-0142" });
    const r = meta.getBoundingClientRect();
    const hit = document.elementFromPoint(
      r.x + r.width / 2,
      r.y + r.height / 2,
    );
    await expect(hit === link || link.contains(hit)).toBe(true);
  },
});

export const MobileDark = meta.story({
  globals: { ...atMobile, theme: "dark" },
});

export const Selection = meta.story({
  render: () => <Invoices selectable />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("2 selected")).toBeVisible();
    const rows = canvas.getAllByRole("listitem");
    const [first, , third] = rows;
    if (!first || !third) throw new Error("no records");
    await expect(getComputedStyle(first).backgroundColor).toBe(
      rgb("color-accent-100"),
    );
    // The checkbox sits above the row's link and takes its own clicks.
    const box = within(third).getByRole("checkbox", {
      name: "Select INV-2026-0139",
    });
    await userEvent.click(box);
    await expect(box).toBeChecked();
    await expect(canvas.getByText("3 selected")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear selection" }),
    );
    await expect(canvas.getByLabelText("Sort by")).toBeVisible();
  },
});

export const SelectionDark = meta.story({
  render: () => <Invoices selectable />,
  globals: { ...atMobile, theme: "dark" },
});
