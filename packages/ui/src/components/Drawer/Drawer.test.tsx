import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "../Button/Button.tsx";
import {
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./Drawer.tsx";

function Details() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button>Open block E-04</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Block E-04</DrawerTitle>
          <DrawerDescription>3.3 MW, approved.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>Strings: 214</DrawerBody>
        <DrawerActions>
          <DrawerClose asChild>
            <Button>Done</Button>
          </DrawerClose>
          <Button variant="primary">Edit block</Button>
        </DrawerActions>
      </DrawerContent>
    </Drawer>
  );
}

describe("Drawer", () => {
  it("opens as a named floating sheet over the scrim", async () => {
    const user = userEvent.setup();
    render(<Details />);
    await user.click(screen.getByRole("button", { name: "Open block E-04" }));
    const drawer = screen.getByRole("dialog", { name: "Block E-04" });
    expect(drawer).toHaveAccessibleDescription("3.3 MW, approved.");
    expect(drawer).toHaveClass(
      "bg-surface-overlay",
      "shadow-xl",
      "w-full",
      "h-full",
      "tablet:w-drawer-width",
      "tablet:border-l",
    );
    expect(drawer.parentElement).toHaveClass("bg-scrim", "justify-end");
  });

  it("closes from its header button and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Details />);
    const trigger = screen.getByRole("button", { name: "Open block E-04" });
    await user.click(trigger);
    const close = screen.getByRole("button", { name: "Close" });

    await user.click(close);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(<Details />);
    await user.click(screen.getByRole("button", { name: "Open block E-04" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps its actions in view at the end", async () => {
    const user = userEvent.setup();
    render(<Details />);
    await user.click(screen.getByRole("button", { name: "Open block E-04" }));
    const actions = screen.getByRole("button", {
      name: "Edit block",
    }).parentElement;
    expect(actions).toHaveClass("justify-end", "border-t");
  });
});
