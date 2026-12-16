import { Button, Icon, Shortcut, Tooltip, TooltipProvider } from "@rensaar/ui";
import { CircleQuestionMark, Copy } from "lucide-react";
import type { ReactNode } from "react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token, transparent } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const Example = ({ content }: { content: ReactNode }) => (
  <TooltipProvider>
    <div className="pt-12">
      <Tooltip content={content}>
        <Button iconOnly aria-label="Copy project ID">
          <Icon icon={Copy} />
        </Button>
      </Tooltip>
    </div>
  </TooltipProvider>
);

/** The visible sheet Radix positions (its text is repeated, hidden, for screen readers). */
const sheetOf = async () => {
  await screen.findByRole("tooltip");
  const sheet = document.querySelector(
    "[data-radix-popper-content-wrapper] > *",
  );
  if (!(sheet instanceof HTMLElement)) throw new Error("no tooltip sheet");
  return sheet;
};

const meta = preview.meta({
  title: "Components/Tooltip",
  component: Example,
  args: { content: "Copy project ID" },
});

const Both = () => (
  <TooltipProvider>
    <div className="flex items-center gap-24 pt-12 pl-8">
      <Tooltip content="Copy project ID">
        <Button iconOnly aria-label="Copy project ID">
          <Icon icon={Copy} />
        </Button>
      </Tooltip>
      <Tooltip content="Ground coverage ratio: module area divided by land area.">
        <Button variant="ghost" size="sm">
          GCR
          <Icon icon={CircleQuestionMark} />
        </Button>
      </Tooltip>
    </div>
  </TooltipProvider>
);

/** The approved Tooltip card, rebuilt from the component: a tooltip that names an icon button. */
export const Card = meta.story({
  render: Both,
  play: async ({ userEvent }) => {
    await userEvent.tab();
    await sheetOf();
  },
});

/** The card's second tooltip: it explains a term. One shows at a time. */
export const ExplainsATerm = meta.story({
  render: Both,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "GCR" }),
      ).toHaveAccessibleDescription(/Ground coverage ratio/),
    );
  },
});

export const Default = meta.story({
  play: async ({ userEvent }) => {
    await userEvent.tab();
    const s = getComputedStyle(await sheetOf());
    await expect(s.backgroundColor).toBe(rgb("color-surface-inverse"));
    await expect(s.color).toBe(rgb("color-text-on-inverse"));
    await expect(px(s.fontSize)).toBe(12);
    await expect(px(s.borderTopLeftRadius)).toBe(token("space-1"));
    await expect(px(s.maxWidth)).toBe(token("tooltip-max-width"));
  },
});

/** A key cap in the hint takes the inverse surface's colours, with no shadow. */
export const WithShortcut = meta.story({
  args: {
    content: (
      <>
        Copy project ID <Shortcut keys="⌘C" />
      </>
    ),
  },
  play: async ({ userEvent }) => {
    await userEvent.tab();
    const sheet = await sheetOf();
    for (const cap of sheet.querySelectorAll("kbd")) {
      const s = getComputedStyle(cap);
      await expect(s.backgroundColor).toBe(rgb("color-inverse-hover"));
      await expect(s.color).toBe(rgb("color-text-on-inverse-muted"));
      // No shadow drawn: none, or only transparent layers.
      for (const layer of s.boxShadow.match(/rgba?\([^)]*\)/g) ?? [])
        await expect(layer).toBe(transparent());
    }
    await expect(sheet.querySelectorAll("kbd").length).toBeGreaterThan(0);
  },
});

export const KeyboardFocus = meta.story({
  args: { content: "Copies PVG-2026-0142" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole("button", { name: "Copy project ID" });
    // At once on focus, tied to the button, gone on Escape.
    await expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await expect(button).toHaveAccessibleDescription("Copies PVG-2026-0142");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  },
});

export const Hover = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(
      canvas.getByRole("button", { name: "Copy project ID" }),
    );
    // After 400ms on hover: not yet, then shown.
    await expect(screen.queryByRole("tooltip")).toBeNull();
    await expect(
      await screen.findByRole("tooltip", {}, { timeout: 2000 }),
    ).toBeInTheDocument();
  },
});

export const LongHint = meta.story({
  args: {
    content:
      "DC/AC ratio: the modules’ peak power divided by the inverters’ rated power.",
  },
  play: async ({ userEvent }) => {
    await userEvent.tab();
    const sheet = await sheetOf();
    await expect(sheet.offsetWidth).toBeLessThanOrEqual(
      token("tooltip-max-width"),
    );
  },
});

const focusFirst = async ({
  userEvent,
}: {
  userEvent: { tab: () => Promise<void> };
}) => {
  await userEvent.tab();
  await sheetOf();
};
export const Mobile = meta.story({ globals: atMobile, play: focusFirst });
export const Tablet = meta.story({
  tags: ["!test"],
  globals: atTablet,
  play: focusFirst,
});
export const Desktop = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  play: focusFirst,
});
