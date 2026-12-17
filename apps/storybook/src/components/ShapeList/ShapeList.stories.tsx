import { type ComponentProps, useState } from "react";
import { ImportSummary, ShapeList, type SiteShape } from "@rensaar/ui";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { manyShapes } from "../Map/map-states";
import { HIDDEN, REVIEW, WHOLE_FILE } from "../Map/review-demo";
import { point } from "../Map/site-demo";

const none = () => undefined;

type ExampleProps = Partial<ComponentProps<typeof ShapeList>>;

/** A list that keeps its own selection, as a page would. */
function Example({ selectedIds = [], ...props }: ExampleProps) {
  const [selected, setSelected] = useState<string[]>([...selectedIds]);
  const [filter, setFilter] =
    useState<ComponentProps<typeof ShapeList>["filter"]>("all");
  const shapes = props.shapes ?? REVIEW;
  return (
    <div className="flex h-dialog-width-lg w-canvas-panel-width max-w-full overflow-hidden rounded-lg border border-strong">
      <ShapeList
        onMark={none}
        filter={filter}
        onFilterChange={setFilter}
        {...props}
        shapes={shapes}
        selectedIds={selected}
        onSelectedIdsChange={(ids, many) => {
          setSelected(ids);
          props.onSelectedIdsChange?.(ids, many);
        }}
        className="flex-1"
      />
    </div>
  );
}

const meta = preview.meta({
  title: "Components/ShapeList",
  component: ShapeList,
  args: {
    shapes: REVIEW,
    selectedIds: [],
    onSelectedIdsChange: fn(),
    onMark: fn(),
    onShow: fn(),
  },
  render: (args) => <Example {...args} />,
});

const summary = (
  <ImportSummary shapes={WHOLE_FILE} hiddenItems={HIDDEN} onFilter={none} />
);
const bulk = WHOLE_FILE.filter(
  (shape) => shape.use === "unmarked" || shape.id === "plot-1",
)
  .slice(0, 312)
  .map((shape) => shape.id);

/** The approved ShapeList card, rebuilt from the components. */
export const Card = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap items-start gap-5">
      <Example shapes={WHOLE_FILE} selectedIds={["plot-2"]} summary={summary} />
      <Example
        shapes={WHOLE_FILE}
        selectedIds={bulk}
        summary={
          <ImportSummary
            aria-label="Import summary, 312 selected"
            shapes={WHOLE_FILE}
            hiddenItems={HIDDEN}
            onFilter={none}
          />
        }
        aria-labelledby={undefined}
        aria-label="Shapes, 312 selected"
      />
    </div>
  ),
});

/** The file's folders, what each shape is for, and what needs attention. */
export const Default = meta.story({
  args: { selectedIds: ["plot-2"] },
  play: async ({ args, canvasElement }) => {
    const c = within(canvasElement);
    const row = (name: string) => c.getByRole("treeitem", { name });
    const plot2 = () => row("Plot 2, Plot, Match to answer");
    await expect(getComputedStyle(plot2()).backgroundColor).toBe(
      rgb("color-brand-subtle"),
    );
    // A point's picture has the colour the map gives it.
    const dots = row("BP-01, Not marked").querySelectorAll("circle");
    await expect([...dots].map((dot) => getComputedStyle(dot).fill)).toContain(
      rgb("color-map-unmarked"),
    );

    // Keys move, fold, tick, select and mark.
    plot2().focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(row("Plot 1, Plot, Repaired, can be undone")).toHaveFocus(),
    );
    await userEvent.keyboard("{Enter}");
    await expect(args.onShow).toHaveBeenLastCalledWith("plot-1");
    await expect(plot2()).toHaveAttribute("aria-selected", "false");
    await userEvent.keyboard("o");
    await expect(args.onMark).toHaveBeenLastCalledWith(["plot-1"], "obstacle");
    await userEvent.keyboard("{ArrowDown} ");
    await waitFor(() =>
      expect(row("Plot 3, Plot")).toHaveAttribute("aria-selected", "true"),
    );
    await userEvent.keyboard("p");
    await expect(args.onMark).toHaveBeenLastCalledWith(
      ["plot-1", "plot-3"],
      "plot",
    );

    // Left goes to the folder, then folds it.
    await userEvent.keyboard("{ArrowLeft}");
    const folder = c.getByRole("treeitem", { name: /^Boundaries/ });
    await waitFor(() => expect(folder).toHaveFocus());
    await expect(folder).toHaveAttribute("aria-checked", "mixed");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(folder).toHaveAttribute("aria-expanded", "false");
    await expect(
      c.queryByRole("treeitem", { name: "Plot 3, Plot" }),
    ).not.toBeInTheDocument();
  },
});

const POINTS: SiteShape[] = Array.from({ length: 140 }, (_, i) => ({
  id: `p${String(i)}`,
  name: `${i < 12 ? "BP" : "TP"}-${String(i < 12 ? i + 1 : i - 11).padStart(2, "0")}`,
  folder: ["Survey points"],
  use: "unmarked",
  geometry: point(i, i),
}));

/** The corner points of a plot, found by the start of their names and joined. */
export const JoinPoints = meta.story({
  args: { shapes: POINTS, onJoin: fn() },
  play: async ({ args, canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(
      c.getByRole("searchbox", { name: "Find a shape" }),
      "bp-",
    );
    await expect(c.getByText("12 points start with “bp-”")).toBeVisible();
    await expect(
      c.getByRole("treeitem", { name: "Survey points, 12 of 140" }),
    ).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Select all 12" }));
    await userEvent.click(c.getByRole("button", { name: "Join into a plot" }));
    await expect(args.onJoin).toHaveBeenCalledWith(
      POINTS.slice(0, 12).map((shape) => shape.id),
    );
  },
});

/** Answering a match: every row says how much it overlaps, and one can't be picked. */
export const Picking = meta.story({
  args: {
    shapes: REVIEW.filter((shape) => shape.geometry.type === "Polygon"),
    pick: {
      prompt: "Choose the shape that replaces Plot 2",
      tagOf: (shape) =>
        shape.id === "plot-3"
          ? "Matched to Plot 3"
          : shape.id === "plot-2"
            ? "91%"
            : "0%",
      canPick: (shape) => shape.id !== "plot-3",
      onPick: fn(),
      onCancel: fn(),
    },
  },
  play: async ({ args, canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(
      c.getByRole("treeitem", { name: "Plot 3 Matched to Plot 3, Plot" }),
    );
    await expect(args.pick?.onPick).not.toHaveBeenCalled();
    await userEvent.click(
      c.getByRole("treeitem", { name: "Plot 2 91%, Plot" }),
    );
    await expect(args.pick?.onPick).toHaveBeenCalledWith("plot-2");
  },
});

/** 15,672 shapes: only the rows in view exist, and End still gets there. */
export const Thousands = meta.story({
  args: { shapes: manyShapes() },
  play: async ({ args, canvasElement }) => {
    const c = within(canvasElement);
    const rows = () => c.getAllByRole("treeitem");
    await expect(rows().length).toBeLessThan(60);
    const last = args.shapes.at(-1)?.name ?? "";
    rows()[0]?.focus();
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(document.activeElement).toHaveTextContent(last));
    const box = document.activeElement?.getBoundingClientRect();
    const list = c.getByRole("region", { name: "Shapes" });
    await expect(box?.bottom).toBeLessThanOrEqual(
      list.getBoundingClientRect().bottom,
    );
    await expect(rows().length).toBeLessThan(60);
  },
});

/** A filter that finds nothing says what that means, and a search offers a way back. */
export const NothingFound = meta.story({
  args: { shapes: REVIEW.filter((shape) => shape.use !== "left-out") },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("radio", { name: "Left out 0" }));
    await expect(c.getByText("Nothing left out")).toBeVisible();
    const search = c.getByRole("searchbox", { name: "Find a shape" });
    await userEvent.type(search, "Plot");
    await expect(c.getByText("No shapes left out match “Plot”")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Show all" }));
    await expect(c.getByRole("treeitem", { name: /^Plot 2,/ })).toBeVisible();
    await expect(search).toHaveValue("");
    await expect(search).toHaveFocus();
  },
});
