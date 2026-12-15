import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  type CanvasLayer,
  LayerPanel,
  type LayerPanelProps,
} from "./LayerPanel.tsx";

const layers: CanvasLayer[] = [
  {
    id: "blocks",
    name: "Blocks",
    swatch: { color: "chart-1" },
    children: [
      { id: "a", name: "Block A", swatch: { color: "chart-1" } },
      { id: "b", name: "Block B", swatch: { color: "chart-1" } },
    ],
  },
  { id: "roads", name: "Roads", swatch: { shape: "line", color: "chart-3" } },
];
const panel = (props: Partial<LayerPanelProps> = {}) => (
  <LayerPanel
    layers={layers}
    selectedIds={[]}
    onSelectedChange={vi.fn()}
    onHiddenChange={vi.fn()}
    onLockedChange={vi.fn()}
    {...props}
  />
);
const row = (name: string) => screen.getByRole("treeitem", { name });

describe("LayerPanel", () => {
  it("opens groups that load later", () => {
    const { rerender } = render(panel({ layers: [] }));
    rerender(panel());
    expect(row("Block A")).toBeInTheDocument();
  });

  it("opens the group of what is selected on the canvas", async () => {
    const user = userEvent.setup();
    const { rerender } = render(panel());
    await user.click(screen.getByRole("button", { name: "Collapse Blocks" }));
    expect(screen.queryByRole("treeitem", { name: "Block B" })).toBeNull();
    rerender(panel({ selectedIds: ["a", "b"] }));
    expect(row("Block B")).toBeInTheDocument();
    // Closing it again is up to the person.
    await user.click(screen.getByRole("button", { name: "Collapse Blocks" }));
    expect(screen.queryByRole("treeitem", { name: "Block B" })).toBeNull();
  });

  it("keeps the keys working after a click on Lock", async () => {
    const user = userEvent.setup();
    render(panel());
    await user.click(screen.getByRole("button", { name: "Lock Block A" }));
    expect(row("Block A")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(row("Block B")).toHaveFocus();
  });

  it("leaves the groups as they were after a search", async () => {
    const user = userEvent.setup();
    render(panel());
    const search = screen.getByRole("searchbox");
    await user.type(search, "block");
    await user.click(screen.getByRole("button", { name: "Collapse Blocks" }));
    await user.clear(search);
    expect(row("Block A")).toBeInTheDocument();
  });

  it("cancels a rename with Escape, and nothing around it", async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    const outside = vi.fn();
    document.addEventListener("keydown", outside);
    render(panel({ onRename }));
    row("Roads").focus();
    await user.keyboard("{F2}");
    outside.mockClear();
    await user.keyboard("{Escape}");
    expect(row("Roads")).toHaveFocus();
    expect(outside).not.toHaveBeenCalled();
    expect(onRename).not.toHaveBeenCalled();
    document.removeEventListener("keydown", outside);
  });
});
