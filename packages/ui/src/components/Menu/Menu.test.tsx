import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "./Menu.tsx";

describe("Menu", () => {
  it("opens from its trigger, moves with arrows and runs an item", async () => {
    const user = userEvent.setup();
    const onExport = vi.fn();
    render(
      <Menu>
        <MenuTrigger>More actions</MenuTrigger>
        <MenuContent aria-label="Invoices">
          <MenuItem onSelect={onExport}>Export CSV</MenuItem>
          <MenuItem disabled>Print</MenuItem>
          <MenuSeparator />
          <MenuItem danger>Delete drafts</MenuItem>
        </MenuContent>
      </Menu>,
    );
    await user.click(screen.getByRole("button", { name: "More actions" }));
    const menu = screen.getByRole("menu");
    expect(menu).toHaveClass(
      "bg-surface-overlay",
      "shadow-lg",
      "min-w-menu-min-width",
    );
    expect(screen.getByRole("separator")).toHaveClass("border-default");
    expect(screen.getByRole("menuitem", { name: "Delete drafts" })).toHaveClass(
      "text-danger",
    );
    expect(screen.getByRole("menuitem", { name: "Print" })).toHaveAttribute(
      "data-disabled",
    );
    await user.keyboard("{ArrowDown}");
    const first = screen.getByRole("menuitem", { name: "Export CSV" });
    expect(first).toHaveAttribute("data-highlighted");
    await user.keyboard("{Enter}");
    expect(onExport).toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
