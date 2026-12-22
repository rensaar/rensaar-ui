import {
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from "@rensaar/ui";
import { Copy, Ellipsis, FileDown, Pencil, Trash2 } from "lucide-react";
import { flushSync } from "react-dom";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import {
  expectElevatedEdge,
  hasCoarseRule,
  rgb,
  token,
  transparent,
} from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const Actions = ({ onRename }: { onRename?: () => void }) => (
  <Menu>
    <MenuTrigger asChild>
      <Button size="sm" iconOnly aria-label="More actions">
        <Icon icon={Ellipsis} />
      </Button>
    </MenuTrigger>
    <MenuContent align="start">
      <MenuItem shortcut="R" onSelect={onRename}>
        <Icon icon={Pencil} />
        Rename
      </MenuItem>
      <MenuItem shortcut="⌘D">
        <Icon icon={Copy} />
        Duplicate
      </MenuItem>
      <MenuItem disabled>
        <Icon icon={FileDown} />
        Export as DXF
      </MenuItem>
      <MenuSeparator />
      <MenuGroup>
        <MenuLabel>Danger zone</MenuLabel>
        <MenuItem danger>
          <Icon icon={Trash2} />
          Delete project
        </MenuItem>
      </MenuGroup>
    </MenuContent>
  </Menu>
);

const meta = preview.meta({
  title: "Components/Menu",
  component: Actions,
  args: { onRename: fn() },
});

const open = async ({
  canvas,
  userEvent,
}: {
  canvas: { getByRole: (r: string, o: object) => HTMLElement };
  userEvent: { click: (el: Element) => Promise<void> };
}) => {
  await userEvent.click(canvas.getByRole("button", { name: "More actions" }));
  return screen.getByRole("menu");
};

/** The approved Menu card, rebuilt from the components. */
export const Card = meta.story({
  render: () => (
    <Menu>
      <MenuTrigger asChild>
        <Button size="sm" iconOnly aria-label="More actions">
          <Icon icon={Ellipsis} />
        </Button>
      </MenuTrigger>
      <MenuContent side="right" align="start">
        <MenuItem shortcut="R">
          <Icon icon={Pencil} />
          Rename
        </MenuItem>
        <MenuItem shortcut="⌘D">
          <Icon icon={Copy} />
          Duplicate
        </MenuItem>
        <MenuItem>
          <Icon icon={FileDown} />
          Export as DXF
        </MenuItem>
        <MenuSeparator />
        <MenuGroup>
          <MenuLabel>Danger zone</MenuLabel>
          <MenuItem danger>
            <Icon icon={Trash2} />
            Delete project
          </MenuItem>
        </MenuGroup>
      </MenuContent>
    </Menu>
  ),
  play: async ({ canvas, userEvent }) => {
    await open({ canvas, userEvent });
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const menu = await open({ canvas, userEvent });
    const m = getComputedStyle(menu);
    await expect(m.backgroundColor).toBe(rgb("color-surface-overlay"));
    await expectElevatedEdge(
      menu,
      ["Top", "Right", "Bottom", "Left"],
      "shadow-lg",
    );
    await expect(px(m.borderTopLeftRadius)).toBe(token("space-2"));
    await expect(px(m.minWidth)).toBe(token("menu-min-width"));
    const item = screen.getByRole("menuitem", { name: /Rename/ });
    const i = getComputedStyle(item);
    await expect(px(i.height)).toBe(token("menu-item-height"));
    await expect(i.backgroundColor).toBe(transparent());
    await userEvent.hover(item);
    await expect(i.backgroundColor).toBe(rgb("color-state-hover"));
    await userEvent.click(item);
    await expect(args.onRename).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});

export const Disabled = meta.story({
  play: async ({ canvas, userEvent }) => {
    await open({ canvas, userEvent });
    const item = screen.getByRole("menuitem", { name: "Export as DXF" });
    await expect(item).toHaveAttribute("aria-disabled", "true");
    await expect(getComputedStyle(item).color).toBe(rgb("color-text-disabled"));
  },
});

export const Danger = meta.story({
  play: async ({ canvas, userEvent }) => {
    await open({ canvas, userEvent });
    const del = screen.getByRole("menuitem", { name: "Delete project" });
    await expect(getComputedStyle(del).color).toBe(rgb("color-danger"));
    await userEvent.hover(del);
    await expect(getComputedStyle(del).backgroundColor).toBe(
      rgb("color-danger-subtle"),
    );
  },
});

export const Keyboard = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    const trigger = canvas.getByRole("button", { name: "More actions" });
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(
      screen.getByRole("menuitem", { name: /Rename/ }),
    ).toHaveFocus();
    // Arrow keys skip the disabled item.
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(
      screen.getByRole("menuitem", { name: "Delete project" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Home}{Enter}");
    await expect(args.onRename).toHaveBeenCalled();
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

/** A click on the button while the menu fades out opens it again. */
export const OpenAgain = meta.story({
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "More actions" });
    const fading = await open({ canvas, userEvent });
    // The fade stands still, so it can't end before the click.
    fading.style.animationPlayState = "paused";
    await userEvent.keyboard("{Escape}");
    await expect(fading).toBeInTheDocument();
    // As with a real mouse: React opens the menu before the page hears the click.
    document.body.addEventListener(
      "pointerdown",
      () => {
        flushSync(() => undefined);
      },
      { once: true },
    );
    await userEvent.click(trigger);
    await waitFor(() => expect(fading).not.toBeInTheDocument());
    await expect(screen.getByRole("menu")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      screen.getByRole("menuitem", { name: /Rename/ }),
    ).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

/** An item that goes somewhere is a link. */
export const WithLink = meta.story({
  render: () => (
    <Menu>
      <MenuTrigger asChild>
        <Button>Help</Button>
      </MenuTrigger>
      <MenuContent align="start">
        <MenuItem asChild>
          <a href="#guide">Read the guide</a>
        </MenuItem>
        <MenuItem>Contact support</MenuItem>
      </MenuContent>
    </Menu>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Help" }));
    const link = screen.getByRole("menuitem", { name: "Read the guide" });
    await expect(link).toHaveAttribute("href", "#guide");
    await expect(getComputedStyle(link).textDecorationLine).toBe("none");
  },
});

export const Touch = meta.story({
  play: async ({ canvas, userEvent }) => {
    await open({ canvas, userEvent });
    await expect(
      hasCoarseRule("pointer-coarse:min-h-touch", "min-height"),
    ).toBe(true);
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async (context) => {
    const menu = (await open(context)).getBoundingClientRect();
    await expect(menu.left).toBeGreaterThanOrEqual(0);
    await expect(menu.right).toBeLessThanOrEqual(window.innerWidth);
  },
});
export const Tablet = meta.story({
  globals: atTablet,
  play: async (context) => {
    await open(context);
  },
});
export const Desktop = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  play: async (context) => {
    await open(context);
  },
});
