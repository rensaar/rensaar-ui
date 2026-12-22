import {
  Badge,
  BulkBar,
  BulkBarAction,
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  RecordLink,
  RecordList,
  RecordListItem,
  RecordSelect,
} from "@rensaar/ui";
import { Archive, Download, Ellipsis, Eye, Pencil } from "lucide-react";
import { useState } from "react";
import { expect, screen, waitFor, within } from "storybook/test";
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

/** The same button and menu as in the table's row. */
const RowMenu = ({ name }: { name: string }) => (
  <Menu>
    <MenuTrigger asChild>
      <Button
        variant="ghost"
        size="sm"
        iconOnly
        aria-label={`Actions for ${name}`}
      >
        <Icon icon={Ellipsis} />
      </Button>
    </MenuTrigger>
    <MenuContent>
      <MenuItem>
        <Icon icon={Eye} />
        View
      </MenuItem>
      <MenuItem>
        <Icon icon={Pencil} />
        Edit
      </MenuItem>
      <MenuSeparator />
      <MenuItem>
        <Icon icon={Archive} />
        Archive
      </MenuItem>
    </MenuContent>
  </Menu>
);

const Projects = ({ actions = false }: { actions?: boolean }) => (
  <RecordList aria-label="Projects">
    {projects.map((p) => (
      <RecordListItem
        key={p.name}
        title={<RecordLink href="#project">{p.name}</RecordLink>}
        status={p.status}
        meta={p.meta}
        actions={actions ? <RowMenu name={p.name} /> : undefined}
      />
    ))}
  </RecordList>
);

function Selectable({ actions = false }: { actions?: boolean }) {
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
              actions={actions ? <RowMenu name={p.name} /> : undefined}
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

/** The approved Record list card, rebuilt from the component: with actions, selecting, and with neither. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <div className="w-full max-w-toast-width">
        <Projects actions />
      </div>
      <div className="w-full max-w-toast-width">
        <Selectable actions />
      </div>
      <div className="w-full max-w-toast-width">
        <Projects />
      </div>
    </div>
  ),
});

/**
 * A record with a checkbox, a badge and actions. The button opens the same
 * menu as the table's row, and a tap on the rest still opens the record.
 */
export const Actions = meta.story({
  render: () => <Selectable actions />,
  globals: atMobile,
  play: async ({ canvas, userEvent }) => {
    const [row] = canvas.getAllByRole("listitem");
    if (!row) throw new Error("no record");
    const button = within(row).getByRole("button", {
      name: "Actions for Pavagada Phase 2",
    });
    const link = within(row).getByRole("link");
    const time = within(row).getByText("2 min ago");
    const box = (el: Element) => el.getBoundingClientRect();
    const middle = (el: Element) => box(el).top + box(el).height / 2;
    // In order, and nothing runs under the button: not even the second line.
    const parts = [
      within(row).getByRole("checkbox"),
      link,
      within(row).getByText("Exported"),
      button,
    ];
    const lefts = parts.map((el) => box(el).left);
    await expect(lefts).toEqual([...lefts].sort((a, b) => a - b));
    await expect(box(time).right).toBeLessThanOrEqual(box(button).left);
    // Centred on both lines.
    const lines = (box(link).top + box(time).bottom) / 2;
    await expect(Math.abs(middle(button) - lines)).toBeLessThanOrEqual(1);
    // What a tap reaches: the button on the button, the link beside it.
    const at = (x: number, y: number) => document.elementFromPoint(x, y);
    await expect(
      button.contains(at(box(button).left + 2, middle(button))),
    ).toBe(true);
    await expect(at(box(time).right + 2, middle(time))).toBe(link);
    await userEvent.click(button);
    const menu = await screen.findByRole("menu", {
      name: "Actions for Pavagada Phase 2",
    });
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(3);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(button).toHaveFocus());
  },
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
