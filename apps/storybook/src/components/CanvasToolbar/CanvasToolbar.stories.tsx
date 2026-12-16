import { CanvasSlot, CanvasToolbar } from "@rensaar/ui";
import { expect, fireEvent, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { DemoToolbar } from "../canvas-demo";
import { hasCoarseRule, rgb, token } from "../checks";
import { PlanCanvas } from "../plan-drawing";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const OnCanvas = () => (
  <PlanCanvas dots={24}>
    <CanvasSlot position="tools">
      <DemoToolbar />
    </CanvasSlot>
  </PlanCanvas>
);

const meta = preview.meta({
  title: "Components/CanvasToolbar",
  component: CanvasToolbar,
  args: { groups: [], value: "select", onValueChange: () => undefined },
  render: OnCanvas,
});

/** The approved CanvasToolbar card, rebuilt from the components. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <OnCanvas />
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-field-label text-strong">
          Phones: a row at the bottom, drawing tools behind one flyout
        </span>
        <DemoToolbar compact aria-label="Tools, on a phone" />
      </div>
    </div>
  ),
});

export const Default = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("toolbar", { name: "Tools" });
    await expect(bar).toHaveAttribute("aria-orientation", "vertical");
    const select = canvas.getByRole("button", { name: "Select (V)" });
    await expect(select).toHaveAttribute("aria-pressed", "true");
    await expect(getComputedStyle(select).backgroundColor).toBe(
      rgb("color-brand-subtle"),
    );
    await expect(px(getComputedStyle(select).width)).toBe(token("control-md"));
    await expect(hasCoarseRule("pointer-coarse:size-touch", "width")).toBe(
      true,
    );
    // One tab stop; the arrows move and Enter picks.
    await userEvent.tab();
    await expect(select).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    const pan = canvas.getByRole("button", { name: "Pan (H)" });
    await expect(pan).toHaveFocus();
    await expect(pan).toHaveAttribute("aria-pressed", "true");
    await expect(select).toHaveAttribute("aria-pressed", "false");
    await userEvent.keyboard("{End}");
    const redo = canvas.getByRole("button", { name: /^Redo/ });
    await expect(redo).toHaveFocus();
    await expect(redo).toHaveAttribute("aria-disabled", "true");
  },
});

export const TooltipWithShortcut = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await waitFor(async () => {
      await expect(screen.getByRole("tooltip")).toHaveTextContent(
        "Draw boundary",
      );
    });
    await expect(
      canvas.getByRole("button", { name: "Draw boundary (B)" }),
    ).toHaveFocus();
  },
});

/** A right-click, a press and hold, or → on the keyboard opens the kinds. */
export const Flyout = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const measure = canvas.getByRole("button", { name: "Measure (M)" });
    await fireEvent.contextMenu(measure);
    const menu = await screen.findByRole("menu", { name: "Measure" });
    await waitFor(async () => {
      await expect(menu).toBeVisible();
    });
    await userEvent.click(
      screen.getByRole("menuitemradio", { name: "Measure area" }),
    );
    await expect(measure).toHaveAttribute("aria-pressed", "true");
    await waitFor(async () => {
      await expect(measure).toHaveFocus();
    });
    await userEvent.keyboard("{ArrowRight}");
    await expect(
      await screen.findByRole("menuitemradio", { name: "Measure area" }),
    ).toHaveAttribute("aria-checked", "true");
  },
});

/** Narrower than a tablet, whatever the window: a row, with groups folded. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    const bar = await canvas.findByRole("toolbar", { name: "Tools" });
    await waitFor(async () => {
      await expect(bar).toHaveAttribute("aria-orientation", "horizontal");
    });
    await expect(canvas.getAllByRole("button")).toHaveLength(6);
    const draw = canvas.getByRole("button", { name: "Draw boundary (B)" });
    await fireEvent.contextMenu(draw);
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: /Route cable/ }),
    );
    // The folded button now stands for the tool in use.
    await expect(
      canvas.getByRole("button", { name: "Route cable (C)" }),
    ).toHaveAttribute("aria-pressed", "true");
  },
});

export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
