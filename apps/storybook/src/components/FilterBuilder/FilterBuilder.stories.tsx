import { useState } from "react";
import {
  type Filter,
  FilterBuilder,
  type FilterBuilderProps,
  type FilterField,
  SavedViews,
  serializeFilters,
} from "@rensaar/ui";
import { Star } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, settled, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const fields: FilterField[] = [
  {
    key: "status",
    label: "Status",
    type: "choice",
    options: ["Draft", "In review", "Exported"].map((label) => ({
      value: label.toLowerCase(),
      label,
    })),
  },
  { key: "capacity", label: "Capacity", type: "number", unit: "MWp" },
  {
    key: "region",
    label: "Region",
    type: "choice",
    plural: "regions",
    options: ["Karnataka", "Rajasthan", "Gujarat", "Tamil Nadu"].map(
      (label) => ({ value: label.toLowerCase(), label }),
    ),
  },
  { key: "name", label: "Name", type: "text" },
];

const large: Filter[] = [
  { field: "status", operator: "is", values: ["exported"] },
  { field: "capacity", operator: "at-least", values: ["50"] },
];
const filters: Filter[] = [
  ...large,
  {
    field: "region",
    operator: "any-of",
    values: ["karnataka", "rajasthan", "gujarat"],
  },
];

const views = [
  { id: "all", label: "All projects", count: 128 },
  { id: "large", label: "Large sites", icon: Star },
  { id: "drafts", label: "My drafts" },
  { id: "month", label: "Exported this month" },
];

function Demo(props: Partial<FilterBuilderProps>) {
  const [now, setNow] = useState(props.filters ?? filters);
  const [draft, setDraft] = useState(now);
  const [view, setView] = useState("large");
  return (
    <div className="grid gap-3">
      <SavedViews
        views={views}
        currentId={view}
        onSelect={setView}
        changed={
          serializeFilters(now).join() !== serializeFilters(large).join()
        }
        onNew={fn()}
      />
      <FilterBuilder
        fields={fields}
        savedFilters={large}
        total={128}
        onSave={fn()}
        onSaveAs={fn()}
        showLabel={(n) => `Show ${String(n)} projects`}
        {...props}
        // A stand-in for asking the server.
        count={[128, 61, 37, 24][draft.length] ?? 12}
        filters={now}
        onFiltersChange={setNow}
        onDraftChange={setDraft}
      />
    </div>
  );
}

const meta = preview.meta({
  title: "Components/Filter builder",
  component: FilterBuilder,
  subcomponents: { SavedViews },
  args: { fields, filters, onFiltersChange: fn() },
  render: () => <Demo />,
});

const page = (canvasElement: HTMLElement) =>
  within(canvasElement.ownerDocument.body);
const edit = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  await userEvent.click(
    within(canvasElement).getByRole("button", {
      name: /^(Edit filter: Status|Filters)/,
    }),
  );
  await settled();
};

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  play: async (context) => {
    await edit(context);
    const box = page(context.canvasElement).getByRole("dialog", {
      name: "Filters",
    });
    await expect(within(box).getByText("24 of 128")).toBeVisible();
    await expect(
      within(box).getByRole("combobox", { name: "Value", expanded: false }),
    ).toHaveTextContent("3 regions");
    const current = context.canvas.getByRole("button", {
      name: /^Large sites/,
      hidden: true,
    });
    await expect(px(getComputedStyle(current).height)).toBe(
      token("control-sm"),
    );
    await expect(getComputedStyle(current).backgroundColor).toBe(
      rgb("color-surface-raised"),
    );
  },
});

/** Closed: the chips say what applies. */
export const Chips = meta.story({
  play: async ({ canvas }) => {
    const remove = canvas.getByRole("button", { name: "Remove filter Region" });
    // The chip clips its edges, so the focus ring is drawn inside.
    canvas.getByRole("button", { name: /^Edit filter: Region/ }).focus();
    await userEvent.tab();
    await expect(remove).toHaveFocus();
    await expect(px(getComputedStyle(remove).outlineOffset)).toBeLessThan(0);
    await userEvent.click(remove);
    // The same as the saved view again, so there is nothing to reset or save.
    await expect(canvas.queryByRole("button", { name: "Reset" })).toBeNull();
    await expect(
      canvas.getByRole("button", { name: "Add filter" }),
    ).toHaveFocus();
  },
});

/** The table changes only on Show. */
export const Adding = meta.story({
  render: () => <Demo filters={large} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add filter" }));
    const box = page(canvasElement);
    const row = box.getByRole("group", { name: "and Region" });
    await userEvent.selectOptions(
      within(row).getByRole("combobox", { name: "Value" }),
      "Rajasthan",
    );
    await userEvent.click(
      box.getByRole("button", { name: "Show 24 projects" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Edit filter: Region is Rajasthan" }),
    ).toBeVisible();
  },
});

export const None = meta.story({
  render: () => <Demo filters={[]} savedFilters={[]} />,
});

export const Editing = meta.story({ play: edit });
export const Mobile = meta.story({
  globals: atMobile,
  play: async (context) => {
    await edit(context);
    const sheet = page(context.canvasElement).getByRole("dialog", {
      name: "Filters",
    });
    await expect(sheet.getBoundingClientRect().width).toBe(window.innerWidth);
  },
});
export const Tablet = meta.story({
  tags: ["!test"],
  globals: atTablet,
  play: edit,
});
export const Desktop = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  play: edit,
});
