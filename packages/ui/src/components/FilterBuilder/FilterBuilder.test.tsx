import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { phoneQuery } from "../../lib/media.ts";
import { setMedia } from "../../../test/media.ts";
import { FilterBuilder } from "./FilterBuilder.tsx";
import {
  type Filter,
  type FilterField,
  parseFilters,
  serializeFilters,
} from "./filters.ts";
import { SavedViews } from "./SavedViews.tsx";

const fields: FilterField[] = [
  {
    key: "status",
    label: "Status",
    type: "choice",
    options: [
      { value: "draft", label: "Draft" },
      { value: "exported", label: "Exported" },
    ],
  },
  { key: "mwp", label: "Capacity", type: "number", unit: "MWp" },
  { key: "name", label: "Name", type: "text" },
];
const saved: Filter[] = [
  { field: "status", operator: "is", values: ["exported"] },
];

const onFiltersChange = vi.fn();
const onDraftChange = vi.fn();
function Demo({ start = saved }: { start?: Filter[] }) {
  const [filters, setFilters] = useState(start);
  return (
    <FilterBuilder
      fields={fields}
      filters={filters}
      savedFilters={saved}
      onDraftChange={onDraftChange}
      onFiltersChange={(next) => {
        onFiltersChange(next);
        setFilters(next);
      }}
      count={24}
      total={128}
      onSave={vi.fn()}
      onSaveAs={vi.fn()}
      showLabel={(n) => `Show ${String(n)} projects`}
    />
  );
}

describe("FilterBuilder", () => {
  it("adds a condition, and changes the table only on Show", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Add filter" }));
    const box = screen.getByRole("dialog", { name: "Filters" });
    const row = within(box).getByRole("group", { name: "and Capacity" });
    const [field] = within(row).getAllByRole("combobox");
    expect(field).toHaveFocus();
    await user.type(within(row).getByRole("textbox", { name: "Value" }), "50");
    const next = [
      ...saved,
      { field: "mwp", operator: "at-least", values: ["50"] },
    ];
    expect(onDraftChange).toHaveBeenLastCalledWith(next);
    expect(onFiltersChange).not.toHaveBeenCalled();
    expect(within(box).getByRole("status")).toHaveTextContent("24 of 128");
    await user.click(screen.getByRole("button", { name: "Show 24 projects" }));
    expect(onFiltersChange).toHaveBeenLastCalledWith(next);
    expect(
      screen.getByRole("button", { name: "Edit filter: Capacity ≥ 50 MWp" }),
    ).toBeInTheDocument();
  });

  it("leaves out a condition without a value", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Add filter" }));
    await user.click(screen.getByRole("button", { name: "Show 24 projects" }));
    expect(onFiltersChange).toHaveBeenLastCalledWith(saved);
  });

  it("removes a chip, then Reset brings the view's filters back", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    expect(screen.queryByRole("button", { name: "Reset" })).toBeNull();
    await user.click(
      screen.getByRole("button", { name: "Remove filter Status" }),
    );
    expect(onFiltersChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByRole("button", { name: "Add filter" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Save view" }));
    expect(
      screen.getByRole("menuitem", { name: "Save as new view" }),
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(onFiltersChange).toHaveBeenLastCalledWith(saved);
  });

  it("clears every condition", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: /^Edit filter/ }));
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onDraftChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByRole("button", { name: "Add condition" })).toHaveFocus();
  });

  it("is one button that opens a sheet on a phone", async () => {
    setMedia(phoneQuery);
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Filters · 1" }));
    expect(
      within(screen.getByRole("dialog", { name: "Filters" })).getByRole(
        "group",
        { name: "Where Status" },
      ),
    ).toBeInTheDocument();
  });
});

describe("filters in the address", () => {
  it("come back as they went", () => {
    const filters: Filter[] = [
      { field: "name", operator: "contains", values: ["Phase 2: A,B"] },
      { field: "mwp", operator: "between", values: ["10", "50.5"] },
      { field: "status", operator: "empty", values: [] },
    ];
    expect(parseFilters(serializeFilters(filters), fields)).toEqual(filters);
  });

  it("keep only real numbers and known options", () => {
    expect(
      parseFilters(["mwp:at-least:abc", "mwp:between:90,10"], fields),
    ).toEqual([{ field: "mwp", operator: "between", values: ["10", "90"] }]);
  });

  it("drop what isn't known, or is broken", () => {
    expect(
      parseFilters(
        [
          "nope:is:1",
          "mwp:contains:1",
          "mwp:between:1",
          "%:is:1",
          "",
          "name:is:%",
        ],
        fields,
      ),
    ).toEqual([]);
  });
});

describe("SavedViews", () => {
  it("marks the current view, and that it has changed", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <SavedViews
        views={[
          { id: "all", label: "All projects", count: 128 },
          { id: "large", label: "Large sites" },
        ]}
        currentId="large"
        changed
        onSelect={onSelect}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Large sites Unsaved changes" }),
    ).toHaveAttribute("aria-current", "true");
    await user.click(screen.getByRole("button", { name: "All projects 128" }));
    expect(onSelect).toHaveBeenCalledWith("all");
  });
});
