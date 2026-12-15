import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Trash2 } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Button } from "../Button/Button.tsx";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./Dialog.tsx";

function Confirm() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Delete project</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader dangerIcon={Trash2}>
          <DialogTitle>Delete this project?</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription>
            Its layouts and reports go with it.
          </DialogDescription>
        </DialogBody>
        <DialogActions>
          <DialogClose asChild>
            <Button>Cancel</Button>
          </DialogClose>
          <Button variant="danger">Delete</Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
}

describe("Dialog", () => {
  it("opens as a named, described modal over the scrim", async () => {
    const user = userEvent.setup();
    render(<Confirm />);
    await user.click(screen.getByRole("button", { name: "Delete project" }));
    const dialog = screen.getByRole("dialog", { name: "Delete this project?" });
    expect(dialog).toHaveAccessibleDescription(
      "Its layouts and reports go with it.",
    );
    expect(dialog).toHaveClass(
      "border-default",
      "bg-surface-overlay",
      "shadow-xl",
    );
    expect(dialog.parentElement).toHaveClass(
      "bg-scrim",
      "items-end",
      "tablet:place-items-center",
    );
  });

  it("closes from its header button", async () => {
    const user = userEvent.setup();
    render(<Confirm />);
    await user.click(screen.getByRole("button", { name: "Delete project" }));
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Confirm />);
    const trigger = screen.getByRole("button", { name: "Delete project" });
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("stacks its actions on mobile, main action on top", async () => {
    const user = userEvent.setup();
    render(<Confirm />);
    await user.click(screen.getByRole("button", { name: "Delete project" }));
    const actions = screen.getByRole("button", {
      name: "Delete",
    }).parentElement;
    expect(actions).toHaveClass(
      "flex-col-reverse",
      "*:w-full",
      "tablet:flex-row",
    );
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
