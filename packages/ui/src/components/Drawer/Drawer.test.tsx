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
  it("opens as a named floating sheet over the scrim, with no corner marks", async () => {
    const user = userEvent.setup();
    render(<Details />);
    await user.click(screen.getByRole("button", { name: "Open block E-04" }));
    const drawer = screen.getByRole("dialog", { name: "Block E-04" });
    expect(drawer).toHaveAccessibleDescription("3.3 MW, approved.");
    expect(drawer).toHaveClass(
      "bg-bg",
      "shadow-lg",
      "border-t",
      "max-h-drawer-max-height",
      "tablet:w-drawer-width",
      "tablet:border-l",
      "tablet:border-t-0",
    );
    expect(
      drawer.querySelectorAll(":scope > [data-blueprint-corner]"),
    ).toHaveLength(0);
    expect(drawer.parentElement).toHaveClass(
      "bg-scrim",
      "items-end",
      "tablet:justify-end",
    );
  });

  it("closes from its header button and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Details />);
    const trigger = screen.getByRole("button", { name: "Open block E-04" });
    await user.click(trigger);
    const close = screen.getByRole("button", { name: "Close" });
    expect(close).toHaveClass("text-accent");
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

  it("stacks its actions on mobile and lines them up from tablet", async () => {
    const user = userEvent.setup();
    render(<Details />);
    await user.click(screen.getByRole("button", { name: "Open block E-04" }));
    const actions = screen.getByRole("button", {
      name: "Edit block",
    }).parentElement;
    expect(actions).toHaveClass(
      "flex-col-reverse",
      "*:w-full",
      "tablet:flex-row",
      "tablet:justify-end",
      "border-t",
    );
  });
});
