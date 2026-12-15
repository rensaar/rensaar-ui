import {
  AccountMenu,
  Icon,
  MenuItem,
  MenuSeparator,
  type AccountMenuProps,
} from "@rensaar/ui";
import { LogOut, Settings, ShieldCheck } from "lucide-react";
import { expect, screen, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

// Stands in for the sign-in provider's picture.
const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><path fill="teal" d="M0 0h8v8H0z"/><circle cx="4" cy="3" r="1.5" fill="white"/><path fill="white" d="M1 8a3 3 0 0 1 6 0z"/></svg>',
)}`;

const items = (
  <>
    <MenuItem>
      <Icon icon={Settings} />
      Manage account
    </MenuItem>
    <MenuItem asChild>
      <a href="#admin">
        <Icon icon={ShieldCheck} />
        Admin console
      </a>
    </MenuItem>
    <MenuSeparator />
    <MenuItem>
      <Icon icon={LogOut} />
      Sign out
    </MenuItem>
  </>
);

const meta = preview.meta({
  title: "Components/AccountMenu",
  component: AccountMenu,
  args: {
    label: "Account: Asha Rao",
    name: "Asha Rao",
    detail: "asha.rao@example.com",
    children: items,
  } satisfies AccountMenuProps,
  decorators: [
    (Story) => (
      <div className="flex justify-end">
        <Story />
      </div>
    ),
  ],
});

/** Opens the menu, which lists the person, then the app's items in order. */
async function opens(
  canvasElement: HTMLElement,
  click: (el: Element) => Promise<void>,
) {
  // While it shows initials, the button's name starts with them (WCAG 2.5.3).
  const button = within(canvasElement).getByRole("button", {
    name: /^(AR, )?Account: Asha Rao$/,
  });
  await click(button);
  const menu = await screen.findByRole("menu", { name: "Account: Asha Rao" });
  await expect(menu).toHaveTextContent("asha.rao@example.com");
  await expect(
    within(menu)
      .getAllByRole("menuitem")
      .map((i) => i.textContent),
  ).toEqual(["Manage account", "Admin console", "Sign out"]);
  // Aligned to the button's end.
  await waitFor(() =>
    expect(menu.getBoundingClientRect().right).toBeCloseTo(
      button.getBoundingClientRect().right,
      0,
    ),
  );
  return { button, menu };
}

export const Initials = meta.story({
  play: async ({ canvasElement, userEvent }) => {
    const { button } = await opens(canvasElement, (el) => userEvent.click(el));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(button).toHaveFocus());
    const s = getComputedStyle(button);
    await expect(px(s.height)).toBe(token("control-sm"));
    await expect(px(s.width)).toBe(token("control-sm"));
    await expect(hasCoarseRule("pointer-coarse:h-control-md", "height")).toBe(
      true,
    );
  },
});

export const Picture = meta.story({
  args: { src: picture },
  play: async ({ canvas }) => {
    // No initials on screen, so the name is the label alone.
    await expect(
      canvas.getByRole("button", { name: "Account: Asha Rao" }),
    ).toBeVisible();
  },
});

/** Without a name or a detail, the menu starts with the app's items. */
export const NoPerson = meta.story({
  args: { label: "Account", name: undefined, detail: undefined },
});

export const Open = meta.story({
  globals: atDesktop,
  play: async ({ canvasElement, userEvent }) => {
    const { menu } = await opens(canvasElement, (el) => userEvent.click(el));
    await expect(getComputedStyle(menu).backgroundColor).toBe(
      rgb("color-surface-overlay"),
    );
  },
});

/** While the app does not know the person: a skeleton the button's size. */
export const Loading = meta.story({
  args: { loading: true, loadingLabel: "Loading account" },
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status", { name: "Loading account" });
    const s = getComputedStyle(status);
    await expect(px(s.width)).toBe(token("control-sm"));
    await expect(px(s.height)).toBe(token("control-sm"));
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvasElement, userEvent }) => {
    await opens(canvasElement, (el) => userEvent.click(el));
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
  },
});
export const Tablet = meta.story({
  globals: atTablet,
  play: async ({ canvasElement, userEvent }) => {
    await opens(canvasElement, (el) => userEvent.click(el));
  },
});
export const Desktop = meta.story({ globals: atDesktop });
