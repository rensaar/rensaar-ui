import {
  CanvasSlot,
  SplitPane,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@rensaar/ui";
import { expect, fireEvent, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { DemoLayers, DemoZoom } from "../canvas-demo";
import { rgb, token } from "../checks";
import { PlanCanvas } from "../plan-drawing";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const BILL = [
  ["Bifacial 545 Wp modules", "91,816", "nos"],
  ["Mounting tables 2P×28", "1,248", "nos"],
  ["AC cable 3C×300", "2.4", "km"],
];

const Editor = () => (
  <div
    className="flex overflow-hidden rounded-md border border-default"
    style={{ height: "calc(var(--rw-space-5) * 20)" }}
  >
    <SplitPane
      className="flex-1"
      label="Resize layers"
      defaultSize={220}
      min={200}
      max={400}
      panel={<DemoLayers />}
    >
      <SplitPane
        orientation="rows"
        side="end"
        label="Resize bill of quantities"
        defaultSize={150}
        min={96}
        max={260}
        panel={
          <div className="overflow-auto bg-surface">
            <Table compact aria-label="Bill of quantities">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Item</TableHeaderCell>
                  <TableHeaderCell numeric>Quantity</TableHeaderCell>
                  <TableHeaderCell numeric>Unit</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {BILL.map(([item, quantity, unit]) => (
                  <TableRow key={item}>
                    <TableCell>{item}</TableCell>
                    <TableCell numeric>{quantity}</TableCell>
                    <TableCell numeric>{unit}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        }
      >
        <PlanCanvas className="min-h-0">
          <CanvasSlot position="zoom">
            <DemoZoom />
          </CanvasSlot>
        </PlanCanvas>
      </SplitPane>
    </SplitPane>
  </div>
);

const meta = preview.meta({
  title: "Components/SplitPane",
  component: SplitPane,
  args: {
    panel: null,
    children: null,
    label: "Resize layers",
    defaultSize: 220,
    min: 200,
    max: 400,
  },
  render: Editor,
});

/** The approved SplitPane card: the lower divider is in use. */
export const Card = meta.story({
  globals: atDesktop,
  play: ({ canvas }) => {
    canvas
      .getByRole("separator", { name: "Resize bill of quantities" })
      .focus();
  },
});

export const Default = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const divider = canvas.getByRole("separator", { name: "Resize layers" });
    await expect(divider).toHaveAttribute("aria-orientation", "vertical");
    await expect(divider).toHaveAttribute("aria-valuenow", "220");
    await expect(px(getComputedStyle(divider).width)).toBe(
      token("splitter-size"),
    );
    divider.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(divider).toHaveAttribute("aria-valuenow", "236");
    await userEvent.keyboard("{End}");
    await expect(divider).toHaveAttribute("aria-valuenow", "400");
    await userEvent.keyboard("{Home}");
    await expect(divider).toHaveAttribute("aria-valuenow", "200");
    // Enter shuts the panel, and brings it back at its last size.
    await userEvent.keyboard("{Enter}");
    await expect(divider).toHaveAttribute("aria-valuenow", "0");
    await expect(canvas.getByRole("tree").closest("[inert]")).not.toBeNull();
    await userEvent.keyboard("{Enter}");
    await expect(divider).toHaveAttribute("aria-valuenow", "200");
    await expect(canvas.getByRole("tree")).toBeVisible();
  },
});

/** Pulled well past its smallest size the panel snaps shut; a double click brings back the size it had before. */
export const SnapsShut = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const divider = canvas.getByRole("separator", { name: "Resize layers" });
    const { x } = divider.getBoundingClientRect();
    const at = (clientX: number) => ({ clientX, button: 0, pointerId: 1 });
    // A made-up pointer can't be captured.
    divider.setPointerCapture = () => undefined;
    await fireEvent.pointerDown(divider, at(x));
    await fireEvent.pointerMove(divider, at(x + 40));
    await expect(divider).toHaveAttribute("aria-valuenow", "260");
    const line = divider.firstElementChild;
    if (!line) throw new Error("no line");
    // Read once: rgb() touches the page, which would restart waitFor.
    const dragged = rgb("color-focus-ring");
    await waitFor(() =>
      expect(getComputedStyle(line).backgroundColor).toBe(dragged),
    );
    await expect(rgb("color-focus-ring")).not.toBe(rgb("color-border"));
    await fireEvent.pointerMove(divider, at(x - 200));
    await fireEvent.pointerUp(divider, at(x - 200));
    await expect(divider).toHaveAttribute("aria-valuenow", "0");
    await fireEvent.doubleClick(divider);
    await expect(divider).toHaveAttribute("aria-valuenow", "220");
  },
});

/** No split panes on phones: only the main pane stays. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("separator", { name: /Resize/ }),
    ).toBeNull();
    await expect(canvas.queryByRole("tree")).toBeNull();
  },
});

export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
