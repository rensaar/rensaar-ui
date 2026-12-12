import { textStyle } from "@rensaar/tokens";
import {
  Button,
  Field,
  Icon,
  Input,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@rensaar/ui";
import { Ellipsis, FileDown, Printer, Trash2 } from "lucide-react";
import { expect, fn, screen } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token, transparent } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const Actions = ({ onExport }: { onExport?: () => void }) => (
  <Menu>
    <MenuTrigger asChild>
      <Button size="icon" aria-label="More actions">
        <Icon icon={Ellipsis} size="iconButton" />
      </Button>
    </MenuTrigger>
    <MenuContent aria-label="Invoices">
      <MenuItem onSelect={onExport}>
        <Icon icon={FileDown} size="iconButton" />
        Export CSV
      </MenuItem>
      <MenuItem disabled>
        <Icon icon={Printer} size="iconButton" />
        Print
      </MenuItem>
      <MenuSeparator />
      <MenuItem danger>
        <Icon icon={Trash2} size="iconButton" />
        Delete drafts
      </MenuItem>
    </MenuContent>
  </Menu>
);

const meta = preview.meta({
  title: "Components/Menu and popover",
  component: Actions,
  args: { onExport: fn() },
  parameters: { layout: "centered" },
});

const open = async (
  userEvent: { click: (el: Element) => Promise<void> },
  canvas: { getByRole: (r: string, o: object) => HTMLElement },
) => {
  await userEvent.click(canvas.getByRole("button", { name: "More actions" }));
  return screen.getByRole("menu");
};

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const menu = await open(userEvent, canvas);
    const m = getComputedStyle(menu);
    await expect(m.backgroundColor).toBe(rgb("color-bg"));
    await expect(m.borderTopColor).toBe(rgb("color-divider"));
    await expect(m.boxShadow).not.toBe("none");
    await expect(px(m.borderTopLeftRadius)).toBe(0);
    await expect(px(m.minWidth)).toBe(token("menu-min-width"));
    const item = screen.getByRole("menuitem", { name: "Export CSV" });
    const i = getComputedStyle(item);
    await expect(i.fontSize).toBe(textStyle["input-text"].fontSize);
    await expect(px(i.minHeight)).toBe(token("menu-item-min-height"));
    await expect(i.backgroundColor).toBe(transparent());
    await userEvent.hover(item);
    await expect(getComputedStyle(item).backgroundColor).toBe(
      rgb("color-accent-100"),
    );
    await expect(getComputedStyle(item).color).toBe(rgb("color-accent-700"));
    const sep = screen.getByRole("separator");
    await expect(getComputedStyle(sep).borderTopColor).toBe(
      rgb("color-divider"),
    );
    await userEvent.click(item);
    await expect(args.onExport).toHaveBeenCalled();
    await expect(screen.queryByRole("menu")).toBeNull();
  },
});

export const Disabled = meta.story({
  play: async ({ canvas, userEvent }) => {
    await open(userEvent, canvas);
    const print = screen.getByRole("menuitem", { name: "Print" });
    await expect(getComputedStyle(print).opacity).toBe("0.45");
  },
});

export const Danger = meta.story({
  play: async ({ canvas, userEvent }) => {
    await open(userEvent, canvas);
    const del = screen.getByRole("menuitem", { name: "Delete drafts" });
    await expect(getComputedStyle(del).color).toBe(rgb("color-error"));
    await userEvent.hover(del);
    await expect(getComputedStyle(del).backgroundColor).toBe(
      rgb("color-error-100"),
    );
    await expect(getComputedStyle(del).color).toBe(rgb("color-error-800"));
  },
});

export const Keyboard = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    const trigger = canvas.getByRole("button", { name: "More actions" });
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    const first = screen.getByRole("menuitem", { name: "Export CSV" });
    await expect(first).toHaveFocus();
    // Arrow keys skip the disabled item.
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      screen.getByRole("menuitem", { name: "Delete drafts" }),
    ).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}{Enter}");
    await expect(args.onExport).toHaveBeenCalled();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{Escape}");
    await expect(screen.queryByRole("menu")).toBeNull();
  },
});

export const Touch = meta.story({
  play: async () => {
    await expect(
      hasCoarseRule("pointer-coarse:min-h-touch", "min-height"),
    ).toBe(true);
  },
});

const Filters = () => (
  <Popover>
    <PopoverTrigger asChild>
      <Button>Filters</Button>
    </PopoverTrigger>
    <PopoverContent aria-label="Filters">
      <Field label="Minimum capacity (MW)">
        <Input inputMode="decimal" defaultValue="10" />
      </Field>
      <PopoverClose asChild>
        <Button variant="ghost">Done</Button>
      </PopoverClose>
    </PopoverContent>
  </Popover>
);

export const PopoverSheet = meta.story({
  name: "Popover",
  render: () => <Filters />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
    const sheet = screen.getByRole("dialog", { name: "Filters" });
    const s = getComputedStyle(sheet);
    await expect(s.backgroundColor).toBe(rgb("color-bg"));
    await expect(s.borderTopColor).toBe(rgb("color-divider"));
    await expect(s.boxShadow).not.toBe("none");
    await expect(s.fontSize).toBe(textStyle["input-text"].fontSize);
    await expect(screen.getByRole("textbox")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(screen.queryByRole("dialog")).toBeNull();
    await expect(canvas.getByRole("button", { name: "Filters" })).toHaveFocus();
  },
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
