import {
  Badge,
  BulkBar,
  BulkBarAction,
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  NumCell,
  PageNext,
  PagePrevious,
  PageSummary,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableSelectCell,
  TableSortHeader,
  TableWrap,
  type BadgeTone,
  type SortDirection,
  SearchInput,
} from "@rensaar/ui";
import { textStyle } from "@rensaar/tokens";
import { Copy, Download, Ellipsis, ListFilter } from "lucide-react";
import { useState } from "react";
import { expect, screen, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, styleWhen, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Table",
  component: Table,
  parameters: { ground: "subtle" },
});

interface Project {
  name: string;
  place: string;
  status: string;
  tone: BadgeTone;
  capacity: number;
  figure: string;
  modules: string;
  updated: string;
}

const projects: readonly Project[] = [
  {
    name: "Pavagada Phase 2",
    place: "Tumakuru, Karnataka",
    status: "Exported",
    tone: "success",
    capacity: 50.04,
    figure: "50.04 MWp",
    modules: "91,816",
    updated: "2 min ago",
  },
  {
    name: "Bhadla Block C",
    place: "Jodhpur, Rajasthan",
    status: "In review",
    tone: "warning",
    capacity: 120,
    figure: "120.00 MWp",
    modules: "2,20,184",
    updated: "1 hr ago",
  },
  {
    name: "Kurnool Ultra Mega",
    place: "Kurnool, Andhra Pradesh",
    status: "Draft",
    tone: "neutral",
    capacity: 25.2,
    figure: "25.20 MWp",
    modules: "46,240",
    updated: "Yesterday",
  },
  {
    name: "Charanka BESS",
    place: "Patan, Gujarat",
    status: "Failed",
    tone: "danger",
    capacity: 40,
    figure: "40 MWh",
    modules: "—",
    updated: "3 Dec 2026",
  },
];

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
      <MenuItem>Open project</MenuItem>
      <MenuItem>Duplicate</MenuItem>
      <MenuItem>Export layout</MenuItem>
    </MenuContent>
  </Menu>
);

const Pages = () => (
  <Pagination>
    <PageSummary>1–4 of 128 projects</PageSummary>
    <PagePrevious disabled />
    <PageNext href="#page-2" />
  </Pagination>
);

/** Everything at once: search, filter, sort, select, act on rows and page. */
function ProjectTable({
  start = ["Pavagada Phase 2", "Bhadla Block C"],
}: {
  start?: string[];
}) {
  const [chosen, setChosen] = useState(start);
  const [sort, setSort] = useState<SortDirection>("none");
  const all = chosen.length === projects.length;
  const rows =
    sort === "none"
      ? projects
      : [...projects].sort(
          (a, b) =>
            a.name.localeCompare(b.name) * (sort === "ascending" ? 1 : -1),
        );
  return (
    <div className="flex flex-col gap-4">
      <TableWrap
        label="Projects"
        toolbar={
          <>
            <SearchInput
              size="sm"
              aria-label="Search projects"
              placeholder="Search projects"
              className="flex-1 tablet:max-w-popover-width"
            />
            <Button size="sm">
              <Icon icon={ListFilter} />
              Status
            </Button>
            <Button size="sm" className="ml-auto">
              <Icon icon={Download} />
              Export all
            </Button>
          </>
        }
        footer={<Pages />}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableSelectCell
                header
                label="Select all projects"
                checked={all}
                indeterminate={chosen.length > 0 && !all}
                onCheckedChange={(on) => {
                  setChosen(on ? projects.map((p) => p.name) : []);
                }}
              />
              <TableSortHeader
                sort={sort}
                onSort={() => {
                  setSort((s) =>
                    s === "ascending" ? "descending" : "ascending",
                  );
                }}
              >
                Project
              </TableSortHeader>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell numeric>Capacity</TableHeaderCell>
              <TableHeaderCell numeric>Modules</TableHeaderCell>
              <TableHeaderCell>Updated</TableHeaderCell>
              <TableHeaderCell>
                <span className="sr-only">Actions</span>
              </TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.name} selected={chosen.includes(p.name)}>
                <TableSelectCell
                  label={`Select ${p.name}`}
                  checked={chosen.includes(p.name)}
                  onCheckedChange={(on) => {
                    setChosen((now) =>
                      on ? [...now, p.name] : now.filter((n) => n !== p.name),
                    );
                  }}
                />
                <TableCell main sub={p.place}>
                  {p.name}
                </TableCell>
                <TableCell>
                  <Badge tone={p.tone}>{p.status}</Badge>
                </TableCell>
                <NumCell>{p.figure}</NumCell>
                <NumCell>{p.modules}</NumCell>
                <TableCell className="text-muted">{p.updated}</TableCell>
                <TableCell actions>
                  <RowMenu name={p.name} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrap>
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
          <BulkBarAction>
            <Icon icon={Copy} />
            Duplicate
          </BulkBarAction>
          <Button variant="primary" size="sm">
            Mark as reviewed
          </Button>
        </BulkBar>
      ) : null}
    </div>
  );
}

/** The approved Data table card, rebuilt from the components. */
export const Card = meta.story({ render: () => <ProjectTable /> });

const Simple = ({ compact = false }: { compact?: boolean }) => (
  <TableWrap label="Projects">
    <Table compact={compact}>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Project</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell numeric>Capacity</TableHeaderCell>
          <TableHeaderCell>Updated</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {projects.map((p) => (
          <TableRow key={p.name}>
            <TableCell main>{p.name}</TableCell>
            <TableCell>
              <Badge tone={p.tone}>{p.status}</Badge>
            </TableCell>
            <NumCell>{p.figure}</NumCell>
            <TableCell className="text-muted">{p.updated}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableWrap>
);

export const Default = meta.story({
  render: () => <Simple />,
  play: async ({ canvas }) => {
    const head = canvas.getByRole("columnheader", { name: "Project" });
    const h = getComputedStyle(head);
    await expect(h.color).toBe(rgb("color-text-muted"));
    await expect(h.backgroundColor).toBe(rgb("color-bg-subtle"));
    await expect(h.textTransform).toBe("none");
    await expect(h.fontSize).toBe(textStyle["table-head"].fontSize);
    // Over its figures, at the right.
    await expect(
      getComputedStyle(canvas.getByRole("columnheader", { name: "Capacity" }))
        .textAlign,
    ).toBe("right");
    await expect(h.borderBottomColor).toBe(rgb("color-border"));
    const table = canvas.getByRole("table");
    await expect(table.getBoundingClientRect().width).toBeCloseTo(
      table.parentElement?.clientWidth ?? 0,
      0,
    );
    // Collapsed borders would scroll away from a head that stays in view.
    await expect(getComputedStyle(table).borderCollapse).toBe("separate");
    const figure = canvas.getByRole("cell", { name: "50.04 MWp" });
    const f = getComputedStyle(figure);
    await expect(f.textAlign).toBe("right");
    await expect(f.fontVariantNumeric).toBe("tabular-nums");
    await expect(figure.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      token("table-row-height"),
    );
    const name = canvas.getByRole("cell", { name: "Pavagada Phase 2" });
    await expect(getComputedStyle(name).color).toBe(rgb("color-text-strong"));
  },
});

export const Compact = meta.story({
  render: () => <Simple compact />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("cell", { name: "50.04 MWp" }).getBoundingClientRect()
        .height,
    ).toBeLessThan(token("table-row-height"));
  },
});

type Key = "name" | "capacity";

function Sortable() {
  const [sort, setSort] = useState<{ key: Key; dir: SortDirection }>({
    key: "capacity",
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
  const sorted = [...projects].sort((a, b) => {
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
            <TableSortHeader sort={dirOf("name")} onSort={by("name")}>
              Project
            </TableSortHeader>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableSortHeader
              sort={dirOf("capacity")}
              onSort={by("capacity")}
              numeric
            >
              Capacity
            </TableSortHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.map((p) => (
            <TableRow key={p.name}>
              <TableCell main>{p.name}</TableCell>
              <TableCell>
                <Badge tone={p.tone}>{p.status}</Badge>
              </TableCell>
              <NumCell>{p.figure}</NumCell>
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
    const capacity = canvas.getByRole("columnheader", { name: "Capacity" });
    await expect(capacity).toHaveAttribute("aria-sort", "descending");
    const sortedButton = canvas.getByRole("button", { name: "Capacity" });
    await expect(getComputedStyle(sortedButton).color).toBe(
      rgb("color-text-strong"),
    );
    const arrow = sortedButton.querySelector("svg");
    if (!arrow) throw new Error("no arrow");
    await expect(arrow.getBoundingClientRect().width).toBe(token("icon-xs"));
    // Over its figures, at the right.
    await expect(
      capacity.getBoundingClientRect().right -
        arrow.getBoundingClientRect().right,
    ).toBeCloseTo(px(getComputedStyle(sortedButton).paddingRight), 0);
    const name = canvas.getByRole("button", { name: "Project" });
    await expect(getComputedStyle(name).color).toBe(rgb("color-text-muted"));
    await expect(styleWhen(name, ":hover", "color")).toBe(
      rgb("color-text-strong"),
    );
    await expect(
      px(styleWhen(name, "pointer: coarse", "min-height") ?? ""),
    ).toBe(token("target-touch"));
    await userEvent.click(name);
    await expect(
      canvas.getByRole("columnheader", { name: "Project" }),
    ).toHaveAttribute("aria-sort", "ascending");
    await expect(capacity).toHaveAttribute("aria-sort", "none");
    await expect(canvas.getAllByRole("row")[1]).toHaveTextContent(
      "Bhadla Block C",
    );
    // The button keeps focus, so Enter sorts the other way.
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getAllByRole("row")[1]).toHaveTextContent(
      "Pavagada Phase 2",
    );
  },
});

export const Selection = meta.story({
  render: () => <ProjectTable start={["Bhadla Block C"]} />,
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const row = canvas.getByRole("row", { name: /Bhadla Block C/ });
    await expect(row).toHaveAttribute("aria-selected", "true");
    await expect(getComputedStyle(row).backgroundColor).toBe(
      rgb("color-brand-subtle"),
    );
    await expect(styleWhen(row, ":hover", "background-color")).toBe(
      rgb("color-brand-subtle"),
    );
    // The place sits on its own line under the name, muted.
    const place = canvas.getByText("Jodhpur, Rajasthan");
    const cell = place.parentElement;
    if (!cell) throw new Error("no cell");
    await expect(place.getBoundingClientRect().width).toBeCloseTo(
      cell.clientWidth -
        px(getComputedStyle(cell).paddingLeft) -
        px(getComputedStyle(cell).paddingRight),
      0,
    );
    await expect(getComputedStyle(place).color).toBe(rgb("color-text-muted"));
    const bar = canvas.getByRole("region", { name: "Bulk actions" });
    const b = getComputedStyle(bar);
    // In reach at the foot of a long table.
    await expect(b.position).toBe("sticky");
    await expect(b.backgroundColor).toBe(rgb("color-surface-inverse"));
    await expect(b.color).toBe(rgb("color-text-on-inverse"));
    await expect(px(b.borderTopLeftRadius)).toBe(8);
    const exportButton = canvas.getByRole("button", { name: "Export" });
    await expect(getComputedStyle(exportButton).color).toBe(
      rgb("color-text-on-inverse"),
    );
    await expect(styleWhen(exportButton, ":hover", "background-color")).toBe(
      rgb("color-inverse-hover"),
    );
    const count = within(bar).getByText("selected");
    await expect(count).toHaveTextContent("1 selected");
    await expect(count).toHaveAttribute("aria-live", "polite");
    await expect(getComputedStyle(count).fontVariantNumeric).toBe(
      "tabular-nums",
    );
    const all = canvas.getByRole("checkbox", { name: "Select all projects" });
    await expect(all).toBePartiallyChecked();
    await expect(all.closest("th")).toHaveAttribute("scope", "col");
    await userEvent.click(all);
    await expect(count).toHaveTextContent("4 selected");
    // The focus ring is the one that shows on the inverse surface.
    exportButton.focus();
    await expect(getComputedStyle(exportButton).outlineColor).toBe(
      rgb("color-focus-ring-on-inverse"),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear selection" }),
    );
    await expect(
      canvas.queryByRole("region", { name: "Bulk actions" }),
    ).toBeNull();
  },
});

/**
 * On a phone the count and the clear button keep the first row, and the
 * actions share the second. An action that doesn't fit takes a row of its own.
 */
export const SelectionMobile = meta.story({
  render: () => <ProjectTable />,
  globals: atMobile,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("region", { name: "Bulk actions" });
    const r = bar.getBoundingClientRect();
    await expect(r.left).toBeGreaterThanOrEqual(0);
    await expect(r.right).toBeLessThanOrEqual(window.innerWidth);
    const box = (el: HTMLElement) => el.getBoundingClientRect();
    const button = (name: string) =>
      box(within(bar).getByRole("button", { name }));
    const count = box(within(bar).getByText("selected"));
    const clear = button("Clear selection");
    const [first, second, primary] = [
      button("Export"),
      button("Duplicate"),
      button("Mark as reviewed"),
    ];
    await expect(clear.top).toBeLessThan(count.bottom);
    await expect(clear.right).toBeCloseTo(primary.right);
    await expect(first.top).toBeGreaterThanOrEqual(clear.bottom);
    await expect(second.top).toBeCloseTo(first.top);
    await expect(primary.top).toBeGreaterThanOrEqual(first.bottom);
    await expect(primary.left).toBeCloseTo(first.left);
    await expect(primary.right).toBeCloseTo(second.right);
  },
});

export const RowActions = meta.story({
  render: () => <ProjectTable start={[]} />,
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const more = canvas.getByRole("button", {
      name: "Actions for Kurnool Ultra Mega",
    });
    await userEvent.click(more);
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(menu).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(more).toHaveFocus());
  },
});

const blocks = Array.from({ length: 40 }, (_, i) => ({
  block: `E-${String(i + 1).padStart(2, "0")}`,
  capacity: "3.30 MW",
  strings: 200 + i,
}));

export const StickyHeader = meta.story({
  render: () => (
    <TableWrap label="Blocks" className="max-h-popover-width">
      <Table compact>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Block</TableHeaderCell>
            <TableHeaderCell numeric>Capacity</TableHeaderCell>
            <TableHeaderCell numeric>Strings</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {blocks.map((r) => (
            <TableRow key={r.block}>
              <TableCell main>{r.block}</TableCell>
              <NumCell>{r.capacity}</NumCell>
              <NumCell>{r.strings}</NumCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableWrap>
  ),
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
    await expect(getComputedStyle(head).backgroundColor).toBe(
      rgb("color-bg-subtle"),
    );
    await expect(getComputedStyle(head).borderBottomColor).toBe(
      rgb("color-border"),
    );
  },
});

const columns = [
  { id: "name", label: "Project" },
  { id: "status", label: "Status" },
  { id: "capacity", label: "Capacity" },
  { id: "modules", label: "Modules" },
  { id: "cable", label: "AC cable" },
  { id: "owner", label: "Owner" },
  { id: "updated", label: "Updated" },
  { id: "inverters", label: "Inverters", defaultHidden: true },
  { id: "ratio", label: "DC/AC ratio", defaultHidden: true },
];

/** A wide table with every column feature, in a frame as wide as the card's. */
const Wide = ({ start = [] }: { start?: string[] }) => (
  <TableWrap
    label="Projects"
    columns={columns}
    resizable
    columnChooser
    pinFirstColumn
    className="max-w-prose"
    toolbar={
      <SearchInput
        size="sm"
        aria-label="Search projects"
        placeholder="Search projects"
      />
    }
  >
    <Table>
      <TableHead>
        <TableRow>
          <TableSelectCell
            header
            label="Select all projects"
            checked={false}
            onCheckedChange={() => undefined}
          />
          <TableSortHeader
            column="name"
            sort="ascending"
            onSort={() => undefined}
          >
            Project
          </TableSortHeader>
          <TableHeaderCell column="status">Status</TableHeaderCell>
          <TableHeaderCell column="capacity" numeric>
            Capacity
          </TableHeaderCell>
          <TableHeaderCell column="modules" numeric>
            Modules
          </TableHeaderCell>
          <TableHeaderCell column="cable" numeric>
            AC cable
          </TableHeaderCell>
          <TableHeaderCell column="owner">Owner</TableHeaderCell>
          <TableHeaderCell column="updated">Updated</TableHeaderCell>
          <TableHeaderCell column="inverters" numeric>
            Inverters
          </TableHeaderCell>
          <TableHeaderCell column="ratio" numeric>
            DC/AC ratio
          </TableHeaderCell>
          <TableHeaderCell>
            <span className="sr-only">Actions</span>
          </TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {projects.map((p) => (
          <TableRow key={p.name} selected={start.includes(p.name)}>
            <TableSelectCell
              label={`Select ${p.name}`}
              checked={start.includes(p.name)}
              onCheckedChange={() => undefined}
            />
            <TableCell column="name" main sub={p.place}>
              {p.name}
            </TableCell>
            <TableCell column="status">
              <Badge tone={p.tone}>{p.status}</Badge>
            </TableCell>
            <NumCell column="capacity">{p.figure}</NumCell>
            <NumCell column="modules">{p.modules}</NumCell>
            <NumCell column="cable">12.4 km</NumCell>
            <TableCell column="owner">Arun Patra</TableCell>
            <TableCell column="updated">{p.updated}</TableCell>
            <NumCell column="inverters">16</NumCell>
            <NumCell column="ratio">1.25</NumCell>
            <TableCell actions>
              <RowMenu name={p.name} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableWrap>
);

const widthOf = (el: HTMLElement) =>
  Math.round(el.getBoundingClientRect().width);

/** Drag a header's right edge, or use its arrow keys. */
export const Resizing = meta.story({
  render: () => <Wide />,
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    // Widths are kept from the first resize on: not those of a stand-in font.
    await document.fonts.ready;
    const head = canvas.getByRole("columnheader", { name: "Modules" });
    const next = canvas.getByRole("columnheader", { name: "AC cable" });
    const name = canvas.getByRole("columnheader", { name: "Project" });
    const handle = canvas.getByRole("separator", {
      name: "Resize Modules column",
    });
    const before = widthOf(head);
    // To the fraction: a hair less would cut a column's longest text.
    const exact = () =>
      [next, name].map((th) => th.getBoundingClientRect().width.toFixed(1));
    const others = exact();
    const step = token("space-4");
    handle.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(widthOf(head)).toBe(before + step);
    await expect(exact()).toEqual(others);
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
    await expect(widthOf(head)).toBe(before + step * 5);
    await waitFor(() =>
      expect(handle).toHaveAttribute(
        "aria-valuenow",
        String(before + step * 5),
      ),
    );
    await expect(
      canvas.getByText(`${String(before + step * 5)} px`),
    ).toBeVisible();
    await userEvent.keyboard("{Home}");
    await expect(widthOf(head)).toBe(token("table-col-min-width"));
    const cell = canvas.getByRole("cell", { name: "2,20,184" });
    await userEvent.keyboard("{Enter}");
    await expect(cell.scrollWidth).toBeLessThanOrEqual(cell.clientWidth);
    const fitted = widthOf(head);

    // The whole hit area takes the mouse, not only the half on this side.
    const box = handle.getBoundingClientRect();
    await expect(box.width).toBe(token("splitter-size"));
    for (const x of [box.left + 1, box.right - 1])
      await expect(
        handle.contains(document.elementFromPoint(x, box.top + 4)),
      ).toBe(true);
    // The browser captures only a pointer it has seen, and this one is made up.
    handle.setPointerCapture = () => undefined;
    const at = (x: number) => ({ clientX: x, clientY: box.top + 4 });
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: handle, coords: at(box.right - 2) },
      { target: handle, coords: at(box.right + 38) },
      { keys: "[/MouseLeft]", target: handle, coords: at(box.right + 38) },
    ]);
    await expect(widthOf(head)).toBe(fitted + 40);

    // Keys repeat faster than the screen draws: no press is lost.
    for (let i = 0; i < 2; i++) {
      handle.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
      );
      await Promise.resolve();
    }
    await waitFor(() => expect(widthOf(head)).toBe(fitted + 40 + step * 2));

    const first = canvas.getByRole("separator", {
      name: "Resize Project column",
    });
    first.focus();
    await userEvent.keyboard("{Home}");
    await expect(widthOf(name)).toBe(token("table-col-min-width") * 2);
  },
});

/** The name, and the checkboxes before it, stay as the rest slides under them. */
export const PinnedColumn = meta.story({
  render: () => <Wide start={["Bhadla Block C"]} />,
  globals: atDesktop,
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "Projects" });
    const names = ["Pavagada Phase 2", "Bhadla Block C"].map((n) =>
      canvas.getByRole("cell", { name: new RegExp(`^${n}`) }),
    );
    const [plain, selected] = names as [HTMLElement, HTMLElement];
    const start = plain.getBoundingClientRect().left;
    await expect(getComputedStyle(plain).boxShadow).toBe("none");
    region.scrollLeft = 120;
    await waitFor(() =>
      expect(getComputedStyle(plain).boxShadow).not.toBe("none"),
    );
    const box = plain.getBoundingClientRect();
    await expect(box.left).toBe(start);
    // Nothing shows between the checkboxes and the name.
    const check = canvas
      .getByRole("checkbox", { name: "Select Pavagada Phase 2" })
      .closest("td");
    await expect(check?.getBoundingClientRect().right).toBe(box.left);
    await expect(getComputedStyle(plain).backgroundColor).toBe(
      rgb("color-surface"),
    );
    // The tint lets light through in the dark theme, so it lies on the surface.
    const tinted = getComputedStyle(selected);
    await expect(tinted.backgroundColor).toBe(rgb("color-surface"));
    await expect(tinted.backgroundImage).toContain(rgb("color-brand-subtle"));
    // A handle that takes the focus comes out from under it.
    region.scrollLeft = 200;
    const status = canvas.getByRole("columnheader", { name: "Status" });
    within(status).getByRole("separator").focus();
    await expect(status.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      box.right - 1,
    );
  },
});

/** Which columns show is up to the person; the name always does. */
export const ChoosingColumns = meta.story({
  render: () => <Wide />,
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const region = canvas.getByRole("region", { name: "Projects" });
    const handle = canvas.getByRole("separator", {
      name: "Resize Status column",
    });
    handle.focus();
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.click(
      canvas.getByRole("button", { name: "Columns 7 of 9" }),
    );
    const panel = within(
      await screen.findByRole("dialog", { name: "Columns" }),
    );
    await userEvent.click(panel.getByRole("checkbox", { name: "DC/AC ratio" }));
    // Turned on after a resize, it is as wide as its content needs.
    const head = canvas.getByRole("columnheader", { name: "DC/AC ratio" });
    const label = within(head).getByText("DC/AC ratio");
    await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
  },
});

export const Mobile = meta.story({
  render: () => <Simple />,
  globals: atMobile,
  play: async ({ canvas, userEvent }) => {
    // Too wide for the screen: the wrap scrolls sideways, and takes focus.
    const region = canvas.getByRole("region", { name: "Projects" });
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
    await expect(
      canvas.getByRole("table").getBoundingClientRect().width,
    ).toBeGreaterThanOrEqual(token("table-min-width"));
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
    await userEvent.tab();
    await expect(region).toHaveFocus();
  },
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: () => <ProjectTable start={[]} />,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: () => <ProjectTable start={[]} />,
  globals: atDesktop,
});
