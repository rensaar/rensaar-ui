import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { InlineEdit, type InlineEditProps } from "./InlineEdit.tsx";

const setup = (props: Partial<InlineEditProps> = {}) => {
  const onSave = vi.fn<InlineEditProps["onSave"]>();
  render(
    <>
      <InlineEdit
        editLabel="Rename Pavagada"
        label="Project name"
        value="Pavagada"
        onSave={onSave}
        {...props}
      />
      <button type="button">Next</button>
    </>,
  );
  return { user: userEvent.setup(), onSave };
};
const rest = () => screen.getByRole("button", { name: "Rename Pavagada" });
const field = () => screen.getByRole("textbox", { name: "Project name" });

describe("InlineEdit", () => {
  it("leaves Escape alone once the focus is elsewhere", async () => {
    const { user } = setup({ validate: (v) => (v ? undefined : "Name it.") });
    await user.click(rest());
    await user.keyboard("{Backspace}");
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.keyboard("{Escape}");
    expect(field()).toBeInTheDocument();
  });

  it("keeps the focus when saved from the Save button", async () => {
    const { user } = setup({ buttons: true });
    await user.click(rest());
    await user.keyboard("Rewa");
    await user.tab();
    await user.keyboard("{Enter}");
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(rest()).toHaveFocus();
  });

  it("edits with F2, with the text selected, and saves on Enter", async () => {
    const { user, onSave } = setup();
    await user.tab();
    expect(rest()).toHaveFocus();
    await user.keyboard("{F2}");
    expect(field()).toHaveFocus();
    await user.keyboard("Rewa{Enter}");
    expect(onSave).toHaveBeenCalledExactlyOnceWith("Rewa");
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(rest()).toHaveFocus();
  });

  it("cancels with Escape, and with ×, without saving", async () => {
    const { user, onSave } = setup({ size: "title", headingLevel: 2 });
    expect(screen.getByRole("heading", { level: 2 })).toContainElement(rest());
    await user.click(rest());
    await user.keyboard("Rewa{Escape}");
    expect(rest()).toHaveFocus();
    await user.click(rest());
    await user.keyboard("Rewa");
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(rest()).toHaveTextContent("Pavagada");
  });

  it("saves on leaving, and lets the focus go where it was going", async () => {
    const { user, onSave } = setup();
    await user.click(rest());
    await user.keyboard("Rewa");
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onSave).toHaveBeenCalledWith("Rewa");
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();
  });

  it("saves nothing when nothing changed", async () => {
    const { user, onSave } = setup();
    await user.click(rest());
    await user.keyboard("{Enter}");
    expect(onSave).not.toHaveBeenCalled();
    expect(rest()).toHaveFocus();
  });

  it("says Saving, then keeps the field open with what went wrong", async () => {
    let finish: (message: string) => void = () => undefined;
    const { user } = setup({
      onSave: () =>
        new Promise<string>((resolve) => {
          finish = resolve;
        }),
    });
    await user.click(rest());
    await user.keyboard("Rewa{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("Saving");
    await act(async () => {
      finish("That name is taken.");
      await Promise.resolve();
    });
    expect(field()).toHaveAccessibleDescription("That name is taken.");
    expect(field()).toBeInvalid();
  });

  it("checks the value first, and survives a failed save", async () => {
    const onSave = vi.fn(() => Promise.reject(new Error("network")));
    const { user } = setup({
      validate: (v) => (v ? undefined : "Enter a name."),
      onSave,
    });
    await user.click(rest());
    await user.keyboard("{Backspace}{Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a name.");
    expect(onSave).not.toHaveBeenCalled();
    await user.keyboard("Rewa{Enter}");
    expect(await screen.findByText(/wasn’t saved/)).toBeInTheDocument();
  });
});
