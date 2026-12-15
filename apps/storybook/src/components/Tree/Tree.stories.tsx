import { useState } from "react";
import { Tree, type TreeNode, type TreeProps } from "@rensaar/ui";
import {
  Cable,
  File,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  Layers,
  Ruler,
  Table2,
  Zap,
} from "lucide-react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const folder = { icon: Folder, openIcon: FolderOpen };
const files: TreeNode[] = [
  {
    ...folder,
    id: "p2",
    label: "Pavagada Phase 2",
    children: [
      { ...folder, id: "inputs", label: "Inputs", meta: 3, lazy: true },
      {
        ...folder,
        id: "exports",
        label: "Exports",
        children: [
          {
            id: "pdf",
            label: "Layout PDF · 8 sheets",
            icon: FileText,
            meta: "14.2 MB",
          },
          {
            id: "boq",
            label: "Bill of quantities",
            icon: FileSpreadsheet,
            meta: "48 KB",
          },
          { id: "dxf", label: "Layout DXF", icon: File, meta: "3.1 MB" },
        ],
      },
    ],
  },
  { ...folder, id: "p3", label: "Pavagada Phase 3", lazy: true },
];
const contents: TreeNode[] = [
  {
    id: "layout",
    label: "Layout",
    icon: Layers,
    children: [
      { id: "tables", label: "Tables and rows", icon: Table2 },
      { id: "inverters", label: "Inverters", icon: Zap },
      { id: "cables", label: "Cables", icon: Cable },
    ],
  },
  {
    id: "dimensions",
    label: "Dimensions",
    icon: Ruler,
    children: [{ id: "pitch", label: "Row pitch", icon: Ruler }],
  },
  { id: "boq", label: "Bill of quantities", icon: FileSpreadsheet },
];

function Browse(props: Partial<TreeProps>) {
  const [selected, setSelected] = useState("pdf");
  return (
    <Tree
      aria-label="Project files"
      nodes={files}
      defaultExpandedIds={["p2", "exports"]}
      {...props}
      selectedId={selected}
      onSelect={setSelected}
    />
  );
}
function Choose() {
  const [ids, setIds] = useState(["tables", "inverters", "boq"]);
  return (
    <Tree
      aria-label="Export contents"
      nodes={contents}
      defaultExpandedIds={["layout"]}
      checkedIds={ids}
      onCheckedChange={setIds}
    />
  );
}

const meta = preview.meta({
  title: "Components/Tree",
  component: Tree,
  args: { nodes: files },
  render: () => (
    <div className="max-w-popover-width">
      <Browse />
    </div>
  ),
});

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-wrap items-start gap-8">
      <div className="grid w-workspace-menu-width max-w-full gap-2">
        <span className="text-field-label text-muted">Navigation</span>
        <Browse />
      </div>
      <div className="grid w-workspace-menu-width max-w-full gap-2">
        <span className="text-field-label text-muted">
          Choosing, with tri-state checkboxes
        </span>
        <Choose />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const pdf = canvas.getByRole("treeitem", { selected: true });
    const s = getComputedStyle(pdf);
    await expect(s.backgroundColor).toBe(rgb("color-brand-subtle"));
    await expect(px(s.height)).toBe(token("menu-item-height"));
    await expect(hasCoarseRule("pointer-coarse:h-touch", "height")).toBe(true);
  },
});

export const Keyboard = meta.story({
  play: async ({ canvas }) => {
    await userEvent.tab();
    const item = (name: RegExp) => canvas.getByRole("treeitem", { name });
    await expect(item(/^Layout PDF/)).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(item(/^Exports/)).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(item(/^Exports/)).toHaveAttribute("aria-expanded", "false");
    // Typing goes to the next name that starts with it.
    await userEvent.keyboard("pavagada phase 3");
    await expect(item(/^Pavagada Phase 3/)).toHaveFocus();
  },
});

export const Choosing = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <Choose />
    </div>
  ),
  play: async ({ canvas }) => {
    const layout = canvas.getByRole("treeitem", { name: "Layout" });
    await expect(layout).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(layout);
    await expect(
      canvas.getByRole("treeitem", { name: "Cables" }),
    ).toHaveAttribute("aria-checked", "true");
  },
});

/** A spinner takes the caret's place while an opened item's contents load. */
export const Loading = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <Browse defaultExpandedIds={["p2", "inputs"]} onExpandedChange={fn()} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("treeitem", { name: "Inputs 3" }),
    ).toHaveAttribute("aria-busy", "true");
  },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
