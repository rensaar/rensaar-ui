import {
  Badge,
  BulkBar,
  BulkBarAction,
  Icon,
  RecordLink,
  RecordList,
  RecordListItem,
  RecordSelect,
} from "@rensaar/ui";
import { Download } from "lucide-react";
import { useState } from "react";
import { expect, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token, transparent } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const projects = [
  {
    name: "Pavagada Phase 2",
    status: <Badge tone="success">Exported</Badge>,
    meta: ["Tumakuru", "50.04 MWp", "2 min ago"],
  },
  {
    name: "Bhadla Block C",
    status: <Badge tone="warning">In review</Badge>,
    meta: ["Jodhpur", "120.00 MWp", "1 hr ago"],
  },
  {
    name: "Kurnool Ultra Mega",
    status: <Badge>Draft</Badge>,
    meta: ["Kurnool", "25.20 MWp", "Yesterday"],
  },
  {
    name: "Charanka BESS",
    status: <Badge tone="danger">Failed</Badge>,
    meta: ["Patan", "40 MWh", "3 Dec"],
  },
] as const;

const Projects = () => (
  <RecordList aria-label="Projects">
    {projects.map((p) => (
      <RecordListItem
        key={p.name}
        title={<RecordLink href="#project">{p.name}</RecordLink>}
        status={p.status}
        meta={p.meta}
      />
    ))}
  </RecordList>
);

function Selectable() {
  const [chosen, setChosen] = useState<string[]>([
    "Pavagada Phase 2",
    "Bhadla Block C",
  ]);
  return (
    <div className="flex flex-col gap-4">
      <RecordList aria-label="Projects">
        {projects.map((p) => {
          const on = chosen.includes(p.name);
          return (
            <RecordListItem
              key={p.name}
              selected={on}
              select={
                <RecordSelect
                  label={`Select ${p.name}`}
                  checked={on}
                  onCheckedChange={(next) => {
                    setChosen((c) =>
                      next ? [...c, p.name] : c.filter((n) => n !== p.name),
                    );
                  }}
                />
              }
              title={<RecordLink href="#project">{p.name}</RecordLink>}
              status={p.status}
              meta={p.meta}
            />
          );
        })}
      </RecordList>
      {chosen.length > 0 ? (
        <BulkBar
          count={chosen.length}
          onClear={() => {
            setChosen([]);
          }}
        >
          <BulkBarAction>
            <Icon icon={Download} />
            Export
          </BulkBarAction>
        </BulkBar>
      ) : null}
    </div>
  );
}

const meta = preview.meta({
  title: "Components/Record list",
  component: RecordList,
  parameters: { ground: "subtle" },
  args: { "aria-label": "Projects" },
  render: () => <Projects />,
});

/** The approved Record list card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <div className="max-w-toast-width">
      <Projects />
    </div>
  ),
});

export const Selection = meta.story({
  render: () => <Selectable />,
  globals: atMobile,
  play: async ({ canvas, userEvent }) => {
    // The bar rises in.
    const count = canvas.getByText("selected");
    await expect(count).toHaveTextContent("2 selected");
    await waitFor(() => expect(count).toBeVisible());
    const [first, , third] = canvas.getAllByRole("listitem");
    if (!first || !third) throw new Error("no records");
    await expect(getComputedStyle(first).backgroundColor).toBe(
      rgb("color-brand-subtle"),
    );
    // The checkbox sits above the row's link and takes its own clicks.
    const box = within(third).getByRole("checkbox", {
      name: "Select Kurnool Ultra Mega",
    });
    await userEvent.click(box);
    await expect(box).toBeChecked();
    await expect(count).toHaveTextContent("3 selected");
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear selection" }),
    );
    await expect(
      canvas.queryByRole("region", { name: "Bulk actions" }),
    ).toBeNull();
  },
});

export const KeyboardFocus = meta.story({
  globals: atMobile,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const link = canvas.getByRole("link", { name: "Pavagada Phase 2" });
    await expect(link).toHaveFocus();
    // The ring goes round the whole record, not the name.
    const ring = getComputedStyle(link, "::after");
    await expect(ring.outlineStyle).toBe("solid");
    await expect(ring.outlineColor).toBe(rgb("color-focus-ring"));
  },
});

/** A long name is cut with an ellipsis, so the status keeps its place. */
export const LongName = meta.story({
  globals: atMobile,
  render: () => (
    <RecordList aria-label="Projects">
      <RecordListItem
        title={
          <RecordLink href="#project">
            Rewa Ultra Mega Solar Park, unit 3 extension
          </RecordLink>
        }
        status={<Badge tone="warning">In review</Badge>}
        meta={["Rewa, Madhya Pradesh", "250.00 MWp", "3 Dec 2026"]}
      />
    </RecordList>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Projects" });
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Projects" });
    const l = getComputedStyle(list);
    await expect(px(l.borderTopWidth)).toBe(1);
    // Inside the table wrap's edge: the border in light, its shadow's ring in dark.
    await expect(l.borderTopColor).toBe(rgb("color-border-elevated"));
    await expect(px(l.borderTopLeftRadius)).toBe(8);
    const rows = within(list).getAllByRole("listitem");
    const [row] = rows;
    if (!row) throw new Error("no record");
    // A hairline between records, none under the last, and no fill.
    await expect(
      rows.map((r) => px(getComputedStyle(r).borderBottomWidth)),
    ).toEqual([1, 1, 1, 0]);
    await expect(getComputedStyle(row).backgroundColor).toBe(transparent());
    await expect(px(getComputedStyle(row).paddingTop)).toBe(token("space-3"));
    // Taller than a touch target, so the whole row is easy to tap.
    await expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      token("target-touch"),
    );
    // No sideways scroll at 360px.
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    const meta = within(row).getByText("Tumakuru");
    await expect(getComputedStyle(meta).color).toBe(rgb("color-text-muted"));
    await expect(getComputedStyle(meta).fontVariantNumeric).toBe(
      "tabular-nums",
    );
    // The link covers the row: a tap on the second line opens the record.
    const link = within(row).getByRole("link", { name: "Pavagada Phase 2" });
    const r = meta.getBoundingClientRect();
    const hit = document.elementFromPoint(
      r.x + r.width / 2,
      r.y + r.height / 2,
    );
    await expect(hit === link || link.contains(hit)).toBe(true);
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
