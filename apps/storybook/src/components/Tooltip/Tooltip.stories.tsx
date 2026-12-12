import { textStyle } from "@rensaar/tokens";
import { Button, Icon, Tooltip, TooltipProvider } from "@rensaar/ui";
import { Download } from "lucide-react";
import { expect, screen } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const Example = ({ content }: { content: string }) => (
  <TooltipProvider>
    <Tooltip content={content}>
      <Button size="icon" aria-label="Download">
        <Icon icon={Download} size="iconButton" />
      </Button>
    </Tooltip>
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
  args: { content: "Download the cable schedule as CSV" },
  parameters: { layout: "centered" },
});

export const Default = meta.story({
  play: async ({ userEvent }) => {
    await userEvent.tab();
    const s = getComputedStyle(await sheetOf());
    await expect(s.backgroundColor).toBe(rgb("color-text"));
    await expect(s.color).toBe(rgb("color-bg"));
    await expect(s.fontSize).toBe(textStyle.hint.fontSize);
    await expect(px(s.lineHeight) / px(s.fontSize)).toBeCloseTo(
      textStyle.hint.lineHeight,
    );
    await expect(s.boxShadow).toBe("none");
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await expect(px(s.maxWidth)).toBe(token("tooltip-max-width"));
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole("button", { name: "Download" });
    // At once on focus, tied to the button, gone on Escape.
    await expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await expect(button).toHaveAccessibleDescription(
      "Download the cable schedule as CSV",
    );
    await userEvent.keyboard("{Escape}");
    await expect(screen.queryByRole("tooltip")).toBeNull();
  },
});

export const Hover = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button", { name: "Download" }));
    // About 500ms on hover: not yet, then shown.
    await expect(screen.queryByRole("tooltip")).toBeNull();
    await expect(
      await screen.findByRole("tooltip", {}, { timeout: 2000 }),
    ).toBeInTheDocument();
  },
});

export const LongHint = meta.story({
  args: {
    content:
      "Download the cable schedule for every inverter block as a CSV file, with lengths rounded up to the metre",
  },
  play: async ({ userEvent }) => {
    await userEvent.tab();
    const sheet = await sheetOf();
    await expect(sheet.getBoundingClientRect().width).toBeLessThanOrEqual(
      token("tooltip-max-width"),
    );
  },
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
