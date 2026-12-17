import { useState } from "react";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import {
  MapSwatch,
  type MapView,
  SiteMap,
  type SiteMapProps,
} from "@rensaar/ui";
import preview from "../../../.storybook/preview";
import { atMobile } from "../viewports";
import { drag, LOADING, readMap, voices } from "./map-play";
import { manyShapes, STATES } from "./map-states";
import { area, SITE } from "./site-demo";

const TILES = (import.meta.env as Record<string, string | undefined>)
  .STORYBOOK_MAP_TILES;

const Example = ({
  selectedIds: start,
  view: shown,
  ...props
}: SiteMapProps) => {
  const [selectedIds, setSelectedIds] = useState<readonly string[]>(start);
  const [view, setView] = useState<MapView>(shown ?? "use");
  return (
    <SiteMap
      onViewChange={setView}
      {...props}
      view={view}
      selectedIds={selectedIds}
      onSelectedIdsChange={setSelectedIds}
    />
  );
};

const meta = preview.meta({
  title: "Components/Map",
  tags: ["map"],
  component: SiteMap,
  subcomponents: { MapSwatch },
  parameters: { bleed: true },
  args: {
    shapes: SITE,
    selectedIds: [],
    onSelectedIdsChange: () => undefined,
    className: "h-dvh",
  },
  render: (args) => <Example {...args} />,
  // Nothing is worth checking before the map has drawn.
  play: async ({ canvasElement }) => {
    await readMap(canvasElement);
  },
});

/** The approved Map card, on the plain ground. */
export const Card = meta.story({ args: { selectedIds: ["plot-2"] } });

// One story for each row of the MapStates card.

export const Plot = meta.story({ args: STATES.plot });
/** Each plot keeps its own edge, and an overlap shows as a darker tint. */
export const PlotsOverlapping = meta.story({ args: STATES.plotsOverlapping });
export const ObstacleArea = meta.story({ args: STATES.obstacleArea });
export const ObstacleLine = meta.story({ args: STATES.obstacleLine });
export const ObstaclePoint = meta.story({ args: STATES.obstaclePoint });
export const NotMarked = meta.story({ args: STATES.notMarked });
export const LeftOut = meta.story({ args: STATES.leftOut });
export const Selected = meta.story({ args: STATES.selected });
export const OpenDefect = meta.story({ args: STATES.openDefect });
export const Repair = meta.story({ args: STATES.repair });
export const VoltageNotKnown = meta.story({ args: STATES.voltageNotKnown });
export const JoinedPlot = meta.story({ args: STATES.joinedPlot });
export const Added = meta.story({ args: STATES.added });
export const Removed = meta.story({ args: STATES.removed });
export const Corrected = meta.story({ args: STATES.corrected });
export const ProposedMatch = meta.story({ args: STATES.proposedMatch });
export const ObstacleWithAProblem = meta.story({
  args: STATES.obstacleWithAProblem,
});
export const BuildableArea = meta.story({ args: STATES.buildableArea });

const MANY = manyShapes();
/** 15,672 shapes: far out, the ones not marked yet are a quiet texture. */
export const Overview = meta.story({
  globals: atMobile,
  args: { shapes: MANY },
  play: async ({ canvasElement }) => {
    const { c, isNamed } = await readMap(canvasElement);
    await isNamed("Site map, 15,672 shapes");
    const count = await c.findByText(
      "15,672 of 15,672 shapes in view · zoom in to see labels",
    );
    // It leaves the zoom its room, where there is least of it.
    const zoom = c.getByRole("group", { name: "Zoom" });
    await expect(count.getBoundingClientRect().right).toBeLessThan(
      zoom.getBoundingClientRect().left,
    );
  },
});

/** The arrow keys move the map. */
export const MovingWithKeys = meta.story({
  play: async ({ canvasElement }) => {
    const { c, map, isDrawn } = await readMap(canvasElement);
    await isDrawn();
    map.focus();

    // The legend counts what is in view.
    const inView = () => c.queryByText("Legend")?.parentElement?.textContent;
    const whole = inView();
    // A press moves the map a quarter of its size. Sent at once, as a held key
    // is, they don't each wait for the map to draw.
    const user = userEvent.setup({ delay: null });
    const far = 4;
    for (const [there, back] of [
      ["{ArrowLeft}", "{ArrowRight}"],
      ["{ArrowDown}", "{ArrowUp}"],
    ] as const) {
      await user.keyboard(there.repeat(far));
      await waitFor(() => expect(inView()).toBeUndefined());
      await user.keyboard(back.repeat(far));
      await waitFor(() => expect(inView()).toBe(whole));
    }
  },
});

/** + and − zoom the map, and F fits the whole site again. */
export const ZoomingWithKeys = meta.story({
  play: async ({ canvasElement }) => {
    const { map, scale, isDrawn } = await readMap(canvasElement);
    await isDrawn();
    const start = scale();
    map.focus();
    await userEvent.keyboard("{+}{+}{+}");
    await waitFor(() => expect(scale()).toBe("1 : 500"), LOADING);
    await userEvent.keyboard("{-}");
    await waitFor(() => expect(scale()).toBe("1 : 1,000"));
    await userEvent.keyboard("f");
    await waitFor(() => expect(scale()).toBe(start));
  },
});

/** The keys that choose shapes, and what the map says after each. */
export const SelectingWithKeys = meta.story({
  play: async ({ canvasElement }) => {
    const { c, map, says, isNamed, isDrawn } = await readMap(canvasElement);
    await isDrawn();
    const tool = (name: string) =>
      c.getByRole("button", { name: new RegExp(`^${name}`) });
    map.focus();

    // From the middle outwards.
    await userEvent.keyboard("]");
    await says("BP-03, not marked");
    await userEvent.keyboard("]");
    await says("Plot 3, plot, 1.3 ha");
    await userEvent.keyboard("{Enter}");
    await isNamed("Site map, 18 shapes, Plot 3 selected");
    await userEvent.keyboard("[[");
    await says("BP-03, not marked");

    // Escape undoes one thing at a time: the tool, the step, the selection.
    await userEvent.keyboard("s");
    await waitFor(() =>
      expect(tool("Select area")).toHaveAttribute("aria-pressed", "true"),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(tool("Pan")).toHaveAttribute("aria-pressed", "true"),
    );
    await userEvent.keyboard("{Escape}");
    await isNamed("Site map, 18 shapes, Plot 3 selected");
    await userEvent.keyboard("{Escape}");
    await isNamed("Site map, 18 shapes");
    await says("Nothing selected");
  },
});

/** P, O and L mark the selected shapes. */
export const MarkingWithKeys = meta.story({
  args: { selectedIds: ["plot-3"], onMark: fn() },
  play: async ({ canvasElement, args }) => {
    const { map, isDrawn } = await readMap(canvasElement);
    await isDrawn();
    map.focus();
    await userEvent.keyboard("p");
    await userEvent.keyboard("o");
    await userEvent.keyboard("l");
    await expect(args.onMark).toHaveBeenNthCalledWith(1, "plot");
    await expect(args.onMark).toHaveBeenNthCalledWith(2, "obstacle");
    await expect(args.onMark).toHaveBeenNthCalledWith(3, "left-out");
  },
});

/** Fit keeps every shape clear of what lies above and below it. */
export const FitClearOfTheControls = meta.story({
  args: {
    tool: "select",
    // Taller than wide, so that it fills the map from top to bottom.
    shapes: SITE.filter((shape) => /^(Polygon|BP-0[45])/.test(shape.name)),
  },
  play: async ({ canvasElement }) => {
    const { c, map, isNamed, isDrawn } = await readMap(canvasElement);
    await isDrawn();
    const box = map.getBoundingClientRect();
    const part = (y: number) => (y - box.top) / box.height;
    const top = part(
      c.getByRole("button", { name: "Map layers" }).getBoundingClientRect()
        .bottom,
    );
    const bottom = part(c.getByText("Legend").getBoundingClientRect().top);
    map.focus();
    await userEvent.keyboard("f");
    await drag(map, [0, 0], [1, top]);
    await isNamed("Site map, 5 shapes");
    await drag(map, [0, bottom], [1, 1]);
    await isNamed("Site map, 5 shapes");
    await drag(map, [0, top], [1, bottom]);
    await isNamed("Site map, 5 shapes, 5 selected");
  },
});

/** Dragging with Select area chooses what it touches; Shift adds, Alt removes. */
export const SelectArea = meta.story({
  args: { tool: "select" },
  play: async ({ canvasElement }) => {
    const { map, says, isDrawn } = await readMap(canvasElement);
    await isDrawn();
    await drag(map, [0.64, 0.02], [0.98, 0.98]);
    await waitFor(() => expect(map.ariaLabel).toContain("selected"));
    const some = Number(/(\d+) selected/.exec(map.ariaLabel ?? "")?.[1]);
    await expect(some).toBeLessThan(18);
    await drag(map, [0.02, 0.02], [0.98, 0.98], { shiftKey: true });
    await says("18 shapes selected");
    await drag(map, [0.64, 0.02], [0.98, 0.98], { altKey: true });
    await says(`${String(18 - some)} shapes selected`);
  },
});

/** The Map layers menu, open. With no imagery set up, it says so. */
export const LayersMenu = meta.story({
  args: {
    buildable: {
      areas: [
        area([
          [500, 84],
          [694, 100],
          [686, 236],
          [506, 244],
        ]),
      ],
      total: "0.40 ha",
    },
  },
  play: async ({ canvasElement }) => {
    const { c } = await readMap(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Map layers" }));
    const menu = within(await within(document.body).findByRole("menu"));
    await expect(
      menu.getByRole("menuitemradio", { name: /^Imagery/ }),
    ).toHaveAttribute("aria-disabled", "true");
    // The menu stays open, so several can be changed in one go.
    await userEvent.click(
      menu.getByRole("menuitemcheckbox", { name: "Shapes left out" }),
    );
    await waitFor(() => expect(c.queryByText("Left out")).toBeNull());
    await userEvent.click(
      menu.getByRole("menuitemcheckbox", { name: /^Buildable-area preview/ }),
    );
    await waitFor(() => expect(c.getByText("0.40 ha")).toBeVisible());
  },
});

/** On a narrow map the legend folds, and a finger on a shape starts selecting. */
export const Phone = meta.story({
  globals: atMobile,
  args: { bar: <span>Bulk bar</span> },
  play: async ({ canvasElement }) => {
    const { c, map, isDrawn } = await readMap(canvasElement);
    await expect(c.getByRole("button", { name: "Legend" })).toBeVisible();
    // With north up, a narrow map has no compass.
    await expect(c.getByLabelText("North is up")).not.toBeVisible();
    // No room for the scale's button: the zoom stands up, and people pinch.
    await expect(
      c.queryByRole("button", { name: /choose a scale$/ }),
    ).toBeNull();
    await isDrawn();
    const box = map.getBoundingClientRect();
    const at = {
      clientX: box.x + box.width / 2,
      clientY: box.y + box.height / 2,
      pointerId: 1,
      pointerType: "touch",
      button: 0,
    };
    map.dispatchEvent(
      new PointerEvent("pointerdown", { ...at, bubbles: true }),
    );
    await waitFor(() => expect(c.getByText("Bulk bar")).toBeVisible());
    await expect(map.ariaLabel).toContain("selected");
    map.dispatchEvent(new PointerEvent("pointerup", { ...at, bubbles: true }));
  },
});

/** Choosing the shape that replaces another. */
export const Picking = meta.story({
  args: {
    pick: {
      prompt: "Choose the shape that replaces Plot 2",
      current: {
        geometry: area([
          [490, 76],
          [720, 92],
          [712, 262],
          [496, 268],
        ]),
        label: "Plot 2 now",
      },
      tagOf: (shape) => `${shape.name} · 91%`,
      canPick: (shape) => shape.id !== "plot-2",
      onPick: fn(),
      onCancel: fn(),
    },
  },
  play: async ({ canvasElement, args }) => {
    const { c, map } = await readMap(canvasElement);
    // The keys go from the middle of the map outwards, so the order follows
    // the fit: step until the shape is reached.
    const said = (tag: string) =>
      voices(canvasElement).some((voice) => voice.includes(tag));
    const stepTo = async (tag: string) => {
      for (let i = 0; i < 5 && !said(tag); i += 1)
        await userEvent.keyboard("]");
      await expect(said(tag)).toBe(true);
    };
    map.focus();
    await stepTo("Plot 3 · 91%");
    await userEvent.keyboard("{Enter}");
    await expect(args.pick?.onPick).toHaveBeenLastCalledWith("plot-3");
    // The shape being replaced can't replace itself.
    await stepTo("Plot 2 · 91%");
    await userEvent.keyboard("{Enter}");
    await expect(args.pick?.onPick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Escape}");
    await userEvent.click(c.getByRole("button", { name: "Cancel" }));
    await expect(args.pick?.onCancel).toHaveBeenCalledTimes(2);
  },
});

/** Imagery that can't be read: the plain ground, a word about it, and a way to try again. */
export const ImageryNotLoaded = meta.story({
  // An empty file in place of a tile: it fails by itself, without a network.
  args: { imagery: { tiles: "data:,{z}{y}{x}" } },
  play: async ({ canvasElement }) => {
    const { c } = await readMap(canvasElement);
    const again = await c.findByRole("button", { name: "Try again" }, LOADING);
    await expect(
      c.getByText(
        "Powered by Esri · Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community",
      ),
    ).toBeVisible();
    await userEvent.click(again);
    await waitFor(() => expect(again).not.toBeInTheDocument());
    // It fails again, and is put away. The focus stays on the map.
    await userEvent.click(
      await c.findByRole("button", { name: "Dismiss" }, LOADING),
    );
    await expect(c.queryByRole("button", { name: "Try again" })).toBeNull();
    await expect(c.getByRole("application")).toHaveFocus();
  },
});

/** A browser that can't draw it: no controls that do nothing, and a way on. */
export const NoMap = meta.story({
  args: { imagery: { tiles: "data:,{z}{y}{x}" } },
  beforeEach: () => {
    const context = spyOn(HTMLCanvasElement.prototype, "getContext");
    context.mockReturnValue(null);
    return () => {
      context.mockRestore();
    };
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(
      await c.findByText("This browser can’t show the map", {}, LOADING),
    ).toBeVisible();
    await expect(c.queryByRole("application")).toBeNull();
    await expect(c.queryByRole("button")).toBeNull();
    await expect(c.queryByText(/^Powered by Esri/)).toBeNull();
  },
});

/**
 * Over imagery, on your own machine only: start Storybook with the address of
 * a tile, key included, in `STORYBOOK_MAP_TILES`. Never write it in a file,
 * and never build a Storybook that others can open with it set. Without it
 * the map is the plain ground and there is no attribution.
 */
export const OverImagery = meta.story({
  args: {
    selectedIds: ["plot-2"],
    imagery: TILES ? { tiles: TILES } : undefined,
  },
  play: async ({ canvasElement }) => {
    const { c } = await readMap(canvasElement);
    await expect(c.queryAllByText(/^Powered by Esri/)).toHaveLength(
      TILES ? 1 : 0,
    );
  },
});
