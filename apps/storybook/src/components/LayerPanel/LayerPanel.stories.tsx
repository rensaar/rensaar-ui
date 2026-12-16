import { useState } from "react";
import { type CanvasLayer, LayerPanel } from "@rensaar/ui";
import { expect, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { DemoLayers } from "../canvas-demo";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const none = () => undefined;
const meta = preview.meta({
  title: "Components/LayerPanel",
  component: LayerPanel,
  args: {
    layers: [],
    selectedIds: [],
    onSelectedChange: none,
    onHiddenChange: none,
    onLockedChange: none,
  },
  render: () => (
    <div className="flex h-drawer-width w-canvas-panel-width max-w-full overflow-hidden rounded-md border border-default">
      <DemoLayers className="flex-1" />
    </div>
  ),
});

const STATES: CanvasLayer[] = [
  { id: "s", name: "Selected layer", swatch: { color: "chart-4" } },
  {
    id: "h",
    name: "Hidden layer",
    swatch: { color: "chart-2" },
    count: "3,744",
    hidden: true,
  },
  {
    id: "l",
    name: "Locked layer",
    swatch: { shape: "dashed", color: "text-muted" },
    locked: true,
  },
  {
    id: "g",
    name: "Collapsed group",
    swatch: { color: "chart-1" },
    count: "2",
    children: [{ id: "g1", name: "Block A", swatch: { color: "chart-1" } }],
  },
];

const StatesPanel = () => {
  const [selected, setSelected] = useState(["s"]);
  return (
    <LayerPanel
      title="States"
      layers={STATES}
      selectedIds={selected}
      onSelectedChange={setSelected}
      onHiddenChange={none}
      onLockedChange={none}
      defaultExpandedIds={[]}
      className="overflow-hidden rounded-md border border-default"
    />
  );
};

/** The approved LayerPanel card, rebuilt from the components. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-6 tablet:flex-row">
      <div className="flex w-canvas-panel-width max-w-full shrink-0 overflow-hidden rounded-md border border-default">
        <DemoLayers className="flex-1" />
      </div>
      <div className="flex w-full max-w-canvas-inspector-width min-w-0 flex-1 flex-col gap-3">
        <StatesPanel />
        <p className="text-sm text-muted">
          Hide and lock appear on hover, focus and selection. A layer that is
          hidden or locked keeps its icon showing, so the state is never
          invisible.
        </p>
      </div>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const tree = canvas.getByRole("tree", { name: "Layers" });
    const inverter = within(tree).getByRole("treeitem", {
      name: "Inverter B-07",
    });
    await expect(inverter).toHaveAttribute("aria-selected", "true");
    await expect(inverter).toHaveAttribute("aria-level", "3");
    await expect(getComputedStyle(inverter).backgroundColor).toBe(
      rgb("color-brand-subtle"),
    );
    await expect(px(getComputedStyle(inverter).height)).toBe(
      token("menu-item-height"),
    );
    await expect(hasCoarseRule("pointer-coarse:h-touch", "height")).toBe(true);
    await expect(hasCoarseRule("pointer-coarse:size-touch", "width")).toBe(
      true,
    );

    // H hides the focused layer, L locks it.
    inverter.focus();
    await userEvent.keyboard("hl");
    await expect(
      within(tree).getByRole("treeitem", {
        name: "Inverter B-07, hidden, locked",
      }),
    ).toHaveFocus();
    // ← goes to the group, and again shuts it.
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    const block = within(tree).getByRole("treeitem", { name: "Block B, 624" });
    await expect(block).toHaveFocus();
    await expect(block).toHaveAttribute("aria-expanded", "false");
    await expect(
      within(tree).queryByRole("treeitem", { name: /B-08/ }),
    ).toBeNull();
  },
});

export const Rename = meta.story({
  play: async ({ canvas }) => {
    canvas.getByRole("treeitem", { name: "Notes, 3" }).focus();
    await userEvent.keyboard("{F2}");
    const field = canvas.getByRole("textbox", { name: "Rename Notes" });
    await expect(field).toHaveFocus();
    await userEvent.clear(field);
    await userEvent.type(field, "Site notes{Enter}");
    await expect(
      canvas.getByRole("treeitem", { name: "Site notes, 3" }),
    ).toHaveFocus();
  },
});

export const Reorder = meta.story({
  play: async ({ canvas }) => {
    canvas.getByRole("treeitem", { name: "Notes, 3" }).focus();
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
    const names = canvas
      .getAllByRole("treeitem")
      .map((r) => r.getAttribute("aria-label"));
    await expect(names.slice(-2)).toEqual([
      "Notes, 3",
      "DC strings, 3,744, hidden",
    ]);
  },
});

export const Search = meta.story({
  play: async ({ canvas }) => {
    const field = canvas.getByRole("searchbox", { name: "Find a layer" });
    // The search looks inside closed groups too.
    await userEvent.type(field, "a-01");
    await expect(
      canvas.getByRole("treeitem", { name: "Inverter A-01" }),
    ).toBeVisible();
    await expect(canvas.queryByRole("treeitem", { name: /Roads/ })).toBeNull();
    await userEvent.type(field, "zz");
    await expect(canvas.getByText("No layers match")).toBeVisible();
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
