import { type ReactNode, useState } from "react";
import {
  Badge,
  Button,
  CanvasLegend,
  CanvasSlot,
  KeyboardShortcuts,
  Viewer,
  ViewerContent,
  VIEWER_SHORTCUTS,
  ViewerTrigger,
} from "@rensaar/ui";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { DemoZoom } from "../canvas-demo";
import { hasMediaRule, rgb, settled } from "../checks";
import { LEGEND, PlanCanvas } from "../plan-drawing";
import { atDesktop, atMobile, atTablet } from "../viewports";

/** A diagram in review, shown large: the third of nine. */
function Presenting({
  open = true,
  title = "Inverter block wiring",
}: {
  open?: boolean;
  title?: ReactNode;
}) {
  const [at, setAt] = useState(3);
  const [keys, setKeys] = useState(false);
  return (
    <>
      <Viewer defaultOpen={open}>
        <ViewerTrigger asChild>
          <Button>Present</Button>
        </ViewerTrigger>
        <ViewerContent
          title={title}
          badge={<Badge tone="warning">In review</Badge>}
          meta={`Version 4 · a41c9e2 · ${String(at)} of 9`}
          onPrevious={() => {
            setAt((n) => n - 1);
          }}
          onNext={() => {
            setAt((n) => n + 1);
          }}
          previousDisabled={at === 1}
          nextDisabled={at === 9}
          onShortcuts={() => {
            setKeys(true);
          }}
        >
          <PlanCanvas className="absolute inset-0">
            <CanvasSlot position="legend">
              <CanvasLegend items={LEGEND} />
            </CanvasSlot>
            <CanvasSlot position="zoom">
              <DemoZoom />
            </CanvasSlot>
          </PlanCanvas>
        </ViewerContent>
      </Viewer>
      <KeyboardShortcuts
        open={keys}
        onOpenChange={setKeys}
        groups={[VIEWER_SHORTCUTS]}
      />
    </>
  );
}

const meta = preview.meta({
  title: "Components/Viewer",
  component: ViewerContent,
  subcomponents: { Viewer, ViewerTrigger },
  args: { title: "Inverter block wiring" },
  render: ({ title }) => <Presenting title={title} />,
  parameters: { bleed: true, docs: { story: { inline: false } } },
});

const viewer = () =>
  screen.findByRole("dialog", { name: "Inverter block wiring" });

/** The head's parts: the title, the quiet text, the toolbar and Close. */
async function head() {
  const box = within(await viewer());
  return {
    title: box.getByRole("heading", { name: "Inverter block wiring" }),
    meta: box.getByText(/of 9$/),
    toolbar: box.getByRole("toolbar", { name: "Viewer" }),
    close: box.getByRole("button", { name: "Close" }),
    /** Not offered at all where it doesn't fit, not even to a screen reader. */
    more: box.queryByRole("button", { name: "More" }),
  };
}

/** More, where the head has two lines. */
const moreButton = async () =>
  within(await viewer()).getByRole("button", { name: "More" });

const middle = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.top + r.height / 2;
};

/** From 600 px of the Viewer's own width: one line, and Close says so. */
async function oneLine() {
  await settled();
  const { title, meta, toolbar, close, more } = await head();
  for (const part of [meta, toolbar, close])
    await expect(middle(part)).toBeCloseTo(middle(title), 0);
  await expect(within(close).getByText("Close")).toBeVisible();
  await expect(more).toBeNull();
  await expect(
    within(toolbar).getByRole("button", { name: /^Hide header/ }),
  ).toBeVisible();
}

/** The approved Viewer card, rebuilt from the components. */
export const Card = meta.story({
  play: async () => {
    await settled();
    const dialog = await viewer();
    const header = dialog.querySelector("header");
    if (!header) throw new Error("no head");
    const { close } = await head();
    // The head is the editor bar's: surface, with a border below.
    const s = getComputedStyle(header);
    await expect(s.backgroundColor).toBe(rgb("color-surface"));
    await expect(s.borderBottomColor).toBe(rgb("color-border"));
    await expect(getComputedStyle(dialog).backgroundColor).toBe(
      rgb("color-bg"),
    );
    // Close is set apart by a rule.
    const rule = close.parentElement?.parentElement;
    if (!rule) throw new Error("no rule");
    await expect(getComputedStyle(rule).borderLeftColor).toBe(
      rgb("color-border"),
    );
    // No scrim, and it fills the window.
    const box = dialog.getBoundingClientRect();
    await expect(box.width).toBe(window.innerWidth);
    await expect(box.height).toBe(window.innerHeight);
  },
});

export const Desktop = meta.story({ globals: atDesktop, play: oneLine });

/** As at 1280 px: one line. Desktop checks it. */
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });

/** Under 600 px: two lines, and More holds what doesn't fit. */
export const Phone = meta.story({
  globals: atMobile,
  play: async () => {
    await settled();
    const { title, meta, toolbar, close } = await head();
    await expect(middle(close)).toBeCloseTo(middle(title), 0);
    await expect(middle(toolbar)).toBeCloseTo(middle(meta), 0);
    await expect(meta.getBoundingClientRect().top).toBeGreaterThan(
      title.getBoundingClientRect().bottom,
    );
    // Close shows its icon only, and keeps its name.
    await expect(within(close).getByText("Close")).not.toBeVisible();
    await expect(await moreButton()).toBeVisible();
    for (const name of [/^Hide header/, /^Full screen/, /^Keyboard shortcuts/])
      await expect(within(toolbar).queryByRole("button", { name })).toBeNull();
    // Nothing runs off the screen.
    for (const part of [title, meta, toolbar, close])
      await expect(part.getBoundingClientRect().right).toBeLessThanOrEqual(
        window.innerWidth,
      );
  },
});

/** The phone's More menu, open: it hides the head as the button does. */
export const PhoneMore = meta.story({
  globals: atMobile,
  play: async () => {
    await settled();
    const more = await moreButton();
    await userEvent.click(more);
    const menu = await screen.findByRole("menu");
    // Its fade stands still, so it is there until More is clicked again.
    menu.style.animationPlayState = "paused";
    await userEvent.click(
      within(menu).getByRole("menuitem", { name: "Hide header" }),
    );
    const show = await screen.findByRole("button", { name: /^Show header/ });
    await waitFor(() => expect(show).toHaveFocus());
    await userEvent.click(show);
    await waitFor(() => expect(more).toHaveFocus());
    // A new menu, not the first one fading out, and Escape goes back to More.
    await userEvent.click(more);
    await waitFor(() => expect(menu).not.toBeInTheDocument());
    await expect(screen.getByRole("menu")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await expect(more).toHaveFocus();
    // Open, as on the card.
    await userEvent.click(more);
    const open = within(await screen.findByRole("menu"));
    await settled();
    for (const name of ["Keyboard shortcuts", "Hide header", "Full screen"])
      await expect(open.getByRole("menuitem", { name })).toBeVisible();
    const box = (await screen.findByRole("menu")).getBoundingClientRect();
    await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
  },
});

/** Hidden while presenting: one button stays, and ⇧H brings the head back. */
export const HiddenHeader = meta.story({
  play: async () => {
    await settled();
    const { toolbar } = await head();
    await userEvent.click(
      within(toolbar).getByRole("button", { name: /^Hide header/ }),
    );
    await expect(toolbar).not.toBeVisible();
    const show = await screen.findByRole("button", { name: /^Show header/ });
    await expect(show).toHaveFocus();
    // At the top right, on the chrome glass.
    const dialog = (await viewer()).getBoundingClientRect();
    const spot = show.getBoundingClientRect();
    await expect(spot.top - dialog.top).toBeLessThan(spot.height);
    await expect(dialog.right - spot.right).toBeLessThan(spot.width);
    const glass = show.closest("div");
    if (!glass) throw new Error("no glass");
    await expect(getComputedStyle(glass).backdropFilter).not.toBe("none");
    await userEvent.keyboard("{Shift>}H{/Shift}");
    await expect(toolbar).toBeVisible();
    await expect(
      within(toolbar).getByRole("button", { name: /^Hide header/ }),
    ).toHaveFocus();
    // Hidden again, as on the card.
    await userEvent.keyboard("{Shift>}H{/Shift}");
    await expect(toolbar).not.toBeVisible();
  },
});

/** Modal: focus moves in and stays, the page waits, Escape gives it back. */
export const OpenAndClose = meta.story({
  render: () => <Presenting open={false} />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Present" });
    await userEvent.click(trigger);
    const dialog = await viewer();
    // To the first action, which is Previous.
    const first = within(dialog).getByRole("button", { name: /^Previous/ });
    await waitFor(() => expect(first).toHaveFocus());
    await expect(trigger.closest("[inert]")).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(trigger.closest("[inert]")).toBeNull();
    // It appears and goes at once where motion is reduced.
    await expect(
      hasMediaRule(
        "motion-reduce:animate-none",
        "prefers-reduced-motion",
        "animation",
      ),
    ).toBe(true);
    // Trapped: back from the first action is the canvas's last tool, and on.
    await userEvent.click(trigger);
    const again = await viewer();
    const start = within(again).getByRole("button", { name: /^Previous/ });
    await waitFor(() => expect(start).toHaveFocus());
    await userEvent.tab({ shift: true });
    await expect(
      within(again).getByRole("button", { name: /^Fit to site/ }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(start).toHaveFocus();
  },
});

/** KeyboardShortcuts opens over it, and Escape closes only the shortcuts. */
export const Shortcuts = meta.story({
  play: async () => {
    await settled();
    const dialog = await viewer();
    await userEvent.click(
      within(dialog).getByRole("button", { name: /^Keyboard shortcuts/ }),
    );
    const keys = await screen.findByRole("dialog", {
      name: "Keyboard shortcuts",
    });
    await settled();
    await expect(
      within(keys).getByRole("heading", { name: "Viewer" }),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Keyboard shortcuts" }),
      ).toBeNull(),
    );
    await expect(dialog).toBeVisible();
  },
});

/**
 * Full screen on the document: tooltips and the More menu, which open on the
 * page body, still show. Only a real click may ask for full screen, so the
 * check runs in the test browser, which can make one.
 */
export const FullScreen = meta.story({
  globals: atMobile,
  play: async () => {
    if (!("__vitest_browser__" in globalThis)) return;
    const { userEvent: real } = await import("vitest/browser");
    await settled();
    const { title, meta, close } = await head();
    const more = await moreButton();
    await real.click(more);
    await real.click(
      await screen.findByRole("menuitem", { name: "Full screen" }),
    );
    await waitFor(() =>
      expect(document.fullscreenElement).toBe(document.documentElement),
    );
    try {
      const onTop = (el: Element) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(
          r.left + r.width / 2,
          r.top + r.height / 2,
        );
        return hit !== null && el.contains(hit);
      };
      await real.hover(close);
      const tip = await screen.findByRole("tooltip");
      await waitFor(() => expect(onTop(tip)).toBe(true));
      // Away, so that the tip no longer lies over More. The tip waits for a
      // second move, to see the pointer isn't heading for it.
      await real.hover(title);
      await real.hover(meta);
      await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
      await real.click(more);
      const menu = await screen.findByRole("menu");
      await settled();
      await expect(onTop(menu)).toBe(true);
      // The item follows the browser.
      await real.click(
        within(menu).getByRole("menuitem", { name: "Exit full screen" }),
      );
      await waitFor(() => expect(document.fullscreenElement).toBeNull());
    } finally {
      if (document.fullscreenElement) await document.exitFullscreen();
    }
  },
});
