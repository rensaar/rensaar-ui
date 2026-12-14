import { layout } from "@rensaar/tokens";
import referencePhoto from "@rensaar/tokens/photography/reference-photo.jpg";
import {
  AccountMenu,
  Icon,
  MenuItem,
  MenuSeparator,
  type AccountMenuProps,
} from "@rensaar/ui";
import { LogOut, Settings, ShieldCheck } from "lucide-react";
import { expect, screen, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../viewports";

const items = (
  <>
    <MenuItem>
      <Icon icon={Settings} size="iconButton" />
      Manage account
    </MenuItem>
    <MenuItem asChild>
      <a href="#admin">
        <Icon icon={ShieldCheck} size="iconButton" />
        Admin console
      </a>
    </MenuItem>
    <MenuSeparator />
    <MenuItem>
      <Icon icon={LogOut} size="iconButton" />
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
  tags: ["extension"],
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
  await expect(menu.getBoundingClientRect().right).toBeCloseTo(
    button.getBoundingClientRect().right,
    0,
  );
  return { button, menu };
}

export const Initials = meta.story({
  play: async ({ canvasElement, userEvent }) => {
    const { button } = await opens(canvasElement, (el) => userEvent.click(el));
    await userEvent.keyboard("{Escape}");
    await expect(button).toHaveFocus();
  },
});

export const Picture = meta.story({ args: { src: referencePhoto } });

export const Open = meta.story({
  globals: atDesktop,
  play: async ({ canvasElement, userEvent }) => {
    await opens(canvasElement, (el) => userEvent.click(el));
  },
});

export const OpenDark = meta.story({
  globals: { ...atDesktop, theme: "dark" },
  play: async ({ canvasElement, userEvent }) => {
    await opens(canvasElement, (el) => userEvent.click(el));
  },
});

export const OpenMobile = meta.story({
  globals: atMobile,
  play: async ({ canvasElement, userEvent }) => {
    await opens(canvasElement, (el) => userEvent.click(el));
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
  },
});

export const OpenTablet = meta.story({
  globals: atTablet,
  play: async ({ canvasElement, userEvent }) => {
    await opens(canvasElement, (el) => userEvent.click(el));
  },
});

/** While the app does not know the person: a skeleton the button's size. */
export const Loading = meta.story({
  args: { loading: true, loadingLabel: "Loading account" },
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status", { name: "Loading account" });
    const s = getComputedStyle(status);
    await expect(s.width).toBe(layout["target-min"]);
    await expect(s.height).toBe(layout["target-min"]);
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

export const LoadingDark = meta.story({
  args: { loading: true, loadingLabel: "Loading account" },
  globals: { theme: "dark" },
});
