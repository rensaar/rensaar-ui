import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MenuItem } from "../Menu/Menu.tsx";
import { ThemeProvider } from "../ThemeProvider/ThemeProvider.tsx";
import { setMedia } from "../../../test/media.ts";
import { phoneQuery } from "../../lib/media.ts";
import { AccountMenu } from "./AccountMenu.tsx";
import { AccountMenuTheme } from "./AccountMenuTheme.tsx";

describe("AccountMenu", () => {
  it("opens the person's name and detail above the app's items", async () => {
    const onSelect = vi.fn();
    render(
      <AccountMenu
        label="Account: Asha Rao"
        name="Asha Rao"
        detail="asha@example.com"
      >
        <MenuItem onSelect={onSelect}>Manage account</MenuItem>
        <MenuItem asChild>
          <a href="/admin">Admin console</a>
        </MenuItem>
      </AccountMenu>,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "AR, Account: Asha Rao" }),
    );
    const menu = screen.getByRole("menu", { name: "Account: Asha Rao" });
    expect(menu).toHaveTextContent("Asha Rao");
    expect(menu).toHaveTextContent("asha@example.com");
    const items = screen.getAllByRole("menuitem");
    expect(items.map((i) => i.textContent)).toEqual([
      "Manage account",
      "Admin console",
    ]);
    expect(items[1]).toHaveAttribute("href", "/admin");
    const [manage] = items;
    if (!manage) throw new Error("No items");
    await userEvent.click(manage);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("starts the button's name with the initials it shows", () => {
    const { rerender } = render(
      <AccountMenu label="Account" name="Asha Rao">
        <MenuItem>Sign out</MenuItem>
      </AccountMenu>,
    );
    expect(screen.getByRole("button")).toHaveAccessibleName("AR, Account");
    // With a picture (loading, then shown), the name is the label alone.
    rerender(
      <AccountMenu label="Account" name="Asha Rao" src="/asha.png">
        <MenuItem>Sign out</MenuItem>
      </AccountMenu>,
    );
    expect(screen.getByRole("button")).toHaveAccessibleName("Account");
  });

  it("leaves out the header when the person has no name or detail", async () => {
    render(
      <AccountMenu label="Account">
        <MenuItem>Sign out</MenuItem>
      </AccountMenu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Account" }));
    expect(screen.queryByRole("separator")).toBeNull();
  });

  it("stands a labelled skeleton in the button's place while loading", () => {
    render(
      <AccountMenu label="Account" loading loadingLabel="Loading account">
        <MenuItem>Sign out</MenuItem>
      </AccountMenu>,
    );
    expect(screen.queryByRole("button")).toBeNull();
    // The button's box, so the header holds still, with the round skeleton.
    const status = screen.getByRole("status", { name: "Loading account" });
    expect(status).toHaveClass("size-control-md", "pointer-coarse:size-touch");
    expect(status.firstElementChild).toHaveClass(
      "size-avatar-sm",
      "rounded-full",
    );
  });

  it("sets the theme without closing, with the arrow keys too", async () => {
    render(
      <ThemeProvider defaultTheme="light">
        <AccountMenu label="Account">
          <MenuItem>Settings</MenuItem>
          <AccountMenuTheme />
          <MenuItem>Sign out</MenuItem>
        </AccountMenu>
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Account" }));
    expect(
      screen.getByRole("menuitemradio", { name: "Light" }),
    ).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("menuitemradio", { name: "System" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    const dark = screen.getByRole("menuitemradio", { name: "Dark" });
    expect(dark).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(dark).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.dataset.theme).toBe("dark");
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Sign out" })).toHaveFocus();
    localStorage.clear();
  });

  it("is a sheet of buttons on a phone", async () => {
    setMedia(phoneQuery);
    const onSelect = vi.fn();
    render(
      <AccountMenu label="Account: Asha Rao" name="Asha Rao">
        <MenuItem onSelect={onSelect}>Settings</MenuItem>
        <MenuItem asChild>
          <a href="/help">Help centre</a>
        </MenuItem>
      </AccountMenu>,
    );
    const trigger = screen.getByRole("button", { name: /Asha Rao/ });
    await userEvent.click(trigger);
    const sheet = screen.getByRole("dialog", { name: "Account: Asha Rao" });
    expect(sheet).toHaveTextContent("Asha Rao");
    expect(screen.getByRole("link", { name: "Help centre" })).toHaveAttribute(
      "href",
      "/help",
    );
    await userEvent.click(screen.getByRole("button", { name: "Settings" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });
});
