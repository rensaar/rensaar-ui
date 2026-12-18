import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { LOADING, voices } from "../components/Map/map-play";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { IMPORT } from "./site-data";
import { SiteReview } from "./site-review";

const meta = preview.meta({
  title: "Pages/Site import",
  tags: ["map"],
  component: SiteReview,
  parameters: { bleed: true, controls: { disable: true } },
  args: { shapes: IMPORT, selectedIds: ["plot-2"] },
});

async function ready(canvasElement: HTMLElement) {
  const c = within(canvasElement);
  await c.findByRole("button", { name: /^Zoom in/ }, LOADING);
  const says = (text: string | RegExp) =>
    waitFor(() =>
      expect(voices(canvasElement)).toContainEqual(expect.stringMatching(text)),
    );
  return {
    c,
    says,
    button: (name: string | RegExp) => c.getByRole("button", { name }),
    row: (name: string | RegExp) => c.getByRole("treeitem", { name }),
    /** The details of the selection. */
    details: (name: string) => within(c.getByRole("region", { name })),
  };
}

/** The approved SiteImportPage card, rebuilt from the components. */
export const Card = meta.story({
  globals: atDesktop,
  play: async ({ canvasElement }) => {
    const { c } = await ready(canvasElement);
    const list = c.getByRole("region", { name: "Shapes" });
    const map = c.getByRole("application");
    const details = c.getByRole("region", { name: "Plot 2" });
    // Three columns, and the keyboard meets them in that order.
    const [a, b, d] = [list, map, details].map((el) =>
      el.getBoundingClientRect(),
    );
    await expect(a?.right).toBeLessThanOrEqual(b?.left ?? 0);
    await expect(b?.right).toBeLessThanOrEqual(d?.left ?? 0);
    await expect(
      map.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  },
});

/** The side panel shows the shapes, or the one selected. */
export const Tablet = meta.story({
  globals: atTablet,
  play: async ({ canvasElement }) => {
    const { c, button, row } = await ready(canvasElement);
    await expect(c.getByRole("region", { name: "Plot 2" })).toBeVisible();
    await expect(
      c.queryByRole("region", { name: "Shapes" }),
    ).not.toBeInTheDocument();
    await userEvent.click(button("All shapes"));
    // Back in the list, on the row that was open.
    await waitFor(() => expect(row(/^Plot 2,/)).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(button("All shapes")).toHaveFocus());
    await expect(c.getByRole("region", { name: "Plot 4" })).toBeVisible();
  },
});

/** The map over a sheet, which has three heights. */
export const Phone = meta.story({
  globals: atMobile,
  play: async ({ canvasElement }) => {
    const { c, button, row } = await ready(canvasElement);
    // The list opens on the selected shape, clear of the search above it.
    await waitFor(() => {
      const plot = row(/^Plot 2,/);
      const { x, y, width, height: tall } = plot.getBoundingClientRect();
      return expect(plot).toContainElement(
        document.elementFromPoint(x + width / 2, y + tall / 2) as HTMLElement,
      );
    });
    const map = c.getByRole("application");
    const height = () => map.getBoundingClientRect().height;
    const half = height();
    await userEvent.click(button("Make the panel taller"));
    const least = height();
    await expect(least).toBeLessThan(half);
    await expect(least).toBeGreaterThan(0);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(height()).toBe(half));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(height()).toBeGreaterThan(half));
    // A tab opens what it names.
    await userEvent.click(c.getByRole("tab", { name: "Details" }));
    await expect(height()).toBe(half);
    await expect(c.getByRole("region", { name: "Plot 2" })).toBeVisible();

    // Discard is in More, and asks first.
    await userEvent.click(button("More"));
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Discard import…" }),
    );
    const ask = await screen.findByRole("dialog", {
      name: "Discard this import?",
    });
    await waitFor(() => expect(ask).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await userEvent.click(c.getByRole("tab", { name: /^Shapes/ }));

    // Ticked rows are marked from one bar, at the top of the map.
    row(/^Plot 1,/).focus();
    await userEvent.keyboard(" ");
    const bar = await c.findByRole("button", { name: "Mark as" });
    await expect(bar.getBoundingClientRect().bottom).toBeLessThan(
      map.getBoundingClientRect().bottom,
    );
    await userEvent.click(button("Done"));
    await expect(c.queryByRole("button", { name: "Mark as" })).toBeNull();
  },
});

/** Confirm says what is left, and each line leads to its shapes. */
export const ConfirmTooSoon = meta.story({
  globals: atDesktop,
  args: { selectedIds: [] },
  play: async ({ canvasElement }) => {
    const { c, button } = await ready(canvasElement);
    await userEvent.click(button("Confirm import"));
    await waitFor(() =>
      expect(c.getByRole("region", { name: "Import summary" })).toHaveFocus(),
    );
    await expect(c.getByRole("alert")).toHaveTextContent(
      "2 open defects, 1 match to answer and 1 obstacle without a height.",
    );
    await userEvent.click(button("2 open defects"));
    await expect(
      c
        .getAllByRole("treeitem")
        .map((el) => el.getAttribute("aria-label"))
        .filter((name) => name?.includes("Open defect")),
    ).toHaveLength(2);
  },
});

/** Twelve survey points, found by name, joined, checked and accepted. */
export const JoiningPoints = meta.story({
  globals: atDesktop,
  args: { selectedIds: [] },
  play: async ({ canvasElement }) => {
    const { c, button, says, details } = await ready(canvasElement);
    await userEvent.type(
      c.getByRole("searchbox", { name: "Find a shape" }),
      "BP-",
    );
    await userEvent.click(button("Select all 12"));
    await userEvent.click(button("Join into a plot"));
    await says(/^12 points joined into a plot/);
    const plot = details("Joined plot");
    await expect(plot.getByText("Check this plot.")).toBeVisible();

    // Back to the same points, and again.
    await userEvent.click(plot.getByRole("button", { name: "Change points" }));
    await expect(c.getByText("12 shapes selected")).toBeVisible();
    await userEvent.click(button("Join into a plot"));
    await userEvent.click(
      details("Joined plot").getByRole("button", { name: "Accept as plot" }),
    );
    await says("Joined plot accepted.");
    await expect(c.queryByText("Check this plot.")).not.toBeInTheDocument();
  },
});

/** An open boundary, closed with a straight line, and the repair undone. */
export const ClosingAGap = meta.story({
  globals: atDesktop,
  args: { selectedIds: ["polygon-0412"] },
  play: async ({ canvasElement }) => {
    const { button, says, details, c } = await ready(canvasElement);
    const shape = () => details("Polygon 0412");
    await expect(shape().getByText("The boundary is open.")).toBeVisible();
    await userEvent.click(button("Close with a straight line"));
    await says("Polygon 0412 closed with a straight line of 140 m.");
    await expect(button("1 open defect")).toBeVisible();
    await userEvent.click(shape().getByRole("button", { name: "Undo repair" }));
    await expect(shape().getByText("The boundary is open.")).toBeVisible();
    await expect(button("2 open defects")).toBeVisible();
    await expect(c.getByRole("application")).toBeVisible();
  },
});

/** A boundary that crosses itself: keep one part, and the keys undo it. */
export const KeepingPartOfALoop = meta.story({
  globals: atDesktop,
  args: { selectedIds: ["plot-4"] },
  play: async ({ canvasElement }) => {
    const { c, button, says } = await ready(canvasElement);
    await expect(c.getByRole("radio", { name: /^Keep part A/ })).toBeChecked();
    await userEvent.click(c.getByRole("radio", { name: /^Keep part B/ }));
    await userEvent.click(button("Keep part B"));
    await says("Part B of Plot 4 kept.");
    await expect(c.getByText(/^Repaired: /)).toBeVisible();
    await userEvent.keyboard("{Meta>}z{/Meta}");
    await says("Undone.");
    await expect(c.getByText("The boundary crosses itself.")).toBeVisible();
  },
});

/** Another shape is the one that replaces Plot 2. Picked in the list, as on the map. */
export const ChoosingAnotherMatch = meta.story({
  globals: atDesktop,
  play: async ({ canvasElement }) => {
    const { c, button, says, row } = await ready(canvasElement);
    await userEvent.click(button("Choose another"));
    await expect(
      c.getByText("Choose the shape that replaces Plot 2"),
    ).toBeVisible();
    // One shape can't be two plots.
    await userEvent.click(row(/^Plot 3 Matched to Plot 3/));
    await expect(
      c.getByText("Choose the shape that replaces Plot 2"),
    ).toBeVisible();
    await userEvent.type(
      c.getByRole("searchbox", { name: "Find a shape" }),
      "0533",
    );
    await userEvent.click(row(/^Polygon 0533 91%/));
    await says("Polygon 0533 replaces Plot 2.");
    await expect(c.getByRole("region", { name: "Polygon 0533" })).toBeVisible();
    await expect(c.queryByText(/match to answer/)).not.toBeInTheDocument();
  },
});

/** A folder marked in one go: its type is asked once, and one step undoes it. */
export const MarkingMany = meta.story({
  globals: atDesktop,
  args: { selectedIds: ["polygon-0413", "polygon-0414", "polygon-0533"] },
  play: async ({ canvasElement }) => {
    const { c, button, says } = await ready(canvasElement);
    await userEvent.click(button("Mark as"));
    await userEvent.click(
      await screen.findByRole("menuitem", { name: /^Obstacle/ }),
    );
    const ask = within(
      await screen.findByRole("dialog", { name: "Mark 3 shapes as obstacles" }),
    );
    await userEvent.selectOptions(
      ask.getByRole("combobox", { name: "Type" }),
      "Building",
    );
    await userEvent.click(
      ask.getByRole("button", { name: "Mark as obstacles" }),
    );
    await says(/^3 shapes marked as obstacle\. 17 not marked\.$/);
    // The page is back once the dialog has closed.
    await c.findByRole("button", { name: "4 obstacles without a height" });
    // What just happened is said on the map, clear of the panels.
    const undo = await c.findByRole("button", { name: "Undo" });
    const toast = undo.closest("li")?.getBoundingClientRect();
    const map = c.getByRole("application").getBoundingClientRect();
    await expect(toast?.left).toBeGreaterThanOrEqual(map.left);
    await expect(toast?.right).toBeLessThanOrEqual(map.right);
    await userEvent.click(undo);
    await expect(button("1 obstacle without a height")).toBeVisible();
  },
});
