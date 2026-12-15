import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tree, type TreeNode } from "./Tree.tsx";

const nodes: TreeNode[] = [
  {
    id: "p2",
    label: "Pavagada",
    children: [
      { id: "in", label: "Inputs", meta: 3, lazy: true },
      {
        id: "ex",
        label: "Exports",
        children: [
          { id: "pdf", label: "Layout PDF", meta: "14.2 MB" },
          { id: "dxf", label: "Layout DXF" },
        ],
      },
    ],
  },
  { id: "rw", label: "Rewa" },
];
const item = (name: string) => screen.getByRole("treeitem", { name });

describe("Tree", () => {
  it("keeps a folder chosen before its children load", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const folder = (children?: TreeNode[]): TreeNode[] => [
      { id: "f", label: "Inputs", lazy: true, children },
    ];
    const shared = {
      "aria-label": "Files",
      defaultExpandedIds: ["f"],
      checkedIds: ["f"],
      onCheckedChange,
    };
    const { rerender } = render(<Tree {...shared} nodes={folder()} />);
    expect(item("Inputs")).toBeChecked();
    rerender(
      <Tree
        {...shared}
        nodes={folder([
          { id: "a", label: "Survey" },
          { id: "b", label: "Soil" },
        ])}
      />,
    );
    expect(item("Survey")).toBeChecked();
    await user.click(item("Survey"));
    expect(onCheckedChange).toHaveBeenLastCalledWith(["b"]);
  });

  it("moves, opens and closes with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Tree aria-label="Files" nodes={nodes} />);
    await user.tab();
    expect(item("Pavagada")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(item("Pavagada")).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowRight}");
    expect(item("Inputs 3")).toHaveFocus();
    expect(item("Inputs 3")).toHaveAttribute("aria-level", "2");
    await user.keyboard("{ArrowLeft}");
    expect(item("Pavagada")).toHaveFocus();
    await user.keyboard("{ArrowLeft}{End}");
    expect(item("Rewa")).toHaveFocus();
  });

  it("jumps to what is typed", async () => {
    const user = userEvent.setup();
    render(
      <Tree
        aria-label="Files"
        nodes={nodes}
        defaultExpandedIds={["p2", "ex"]}
      />,
    );
    await user.tab();
    await user.keyboard("layout d");
    expect(item("Layout DXF")).toHaveFocus();
  });

  it("opens an item with Enter, and marks it", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Tree
        aria-label="Files"
        nodes={nodes}
        defaultExpandedIds={["p2", "ex"]}
        selectedId="pdf"
        onSelect={onSelect}
      />,
    );
    expect(item("Layout PDF 14.2 MB")).toHaveAttribute("aria-selected", "true");
    await user.tab();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onSelect).toHaveBeenCalledWith("dxf");
  });

  it("is busy while an opened item's children load", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <Tree
        aria-label="Files"
        nodes={nodes}
        defaultExpandedIds={["p2"]}
        onExpandedChange={onExpandedChange}
      />,
    );
    await user.click(item("Inputs 3"));
    expect(onExpandedChange).toHaveBeenCalledWith(["p2", "in"]);
    expect(item("Inputs 3")).toHaveAttribute("aria-busy", "true");
  });

  it("ticks a parent for all, some or none of its children", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    function Demo() {
      const [ids, setIds] = useState(["pdf"]);
      return (
        <Tree
          aria-label="Export"
          nodes={nodes}
          defaultExpandedIds={["p2", "ex"]}
          checkedIds={ids}
          onCheckedChange={(next) => {
            onCheckedChange(next);
            setIds(next);
          }}
        />
      );
    }
    render(<Demo />);
    expect(item("Exports")).toHaveAttribute("aria-checked", "mixed");
    await user.click(item("Exports"));
    expect(onCheckedChange).toHaveBeenLastCalledWith(["pdf", "dxf"]);
    expect(item("Exports")).toHaveAttribute("aria-checked", "true");
    expect(item("Pavagada")).toHaveAttribute("aria-checked", "mixed");
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith([]);
  });
});
