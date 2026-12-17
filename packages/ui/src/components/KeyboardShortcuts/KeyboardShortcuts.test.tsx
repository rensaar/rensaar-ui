import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  KeyboardShortcuts,
  type KeyboardShortcutGroup,
} from "./KeyboardShortcuts.tsx";

const groups: KeyboardShortcutGroup[] = [
  {
    label: "Editing",
    shortcuts: [
      { label: "Undo", keys: "⌘Z" },
      { label: "Duplicate", keys: "⌘D" },
    ],
  },
  {
    label: "Layout editor",
    elsewhere: true,
    shortcuts: [
      { label: "Measure", keys: "M" },
      { label: "Move the map", keys: ["←", "→"] },
    ],
  },
];

function App() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <input aria-label="Name" />
      <KeyboardShortcuts open={open} onOpenChange={setOpen} groups={groups} />
    </>
  );
}

describe("KeyboardShortcuts", () => {
  it("opens with ?, but not while typing", async () => {
    render(<App />);
    await userEvent.type(screen.getByLabelText("Name"), "Why?");
    expect(screen.queryByRole("dialog")).toBeNull();
    (document.activeElement as HTMLElement).blur();
    await userEvent.keyboard("?");
    expect(
      screen.getByRole("dialog", { name: "Keyboard shortcuts" }),
    ).toBeVisible();
  });

  it("finds an action by its name or its keys, also from elsewhere", async () => {
    render(<App />);
    await userEvent.keyboard("?");
    const terms = () =>
      screen.queryAllByRole("term").map((term) => term.textContent);
    expect(terms()).toEqual(["Undo", "Duplicate"]);
    const search = screen.getByRole("searchbox", { name: "Search shortcuts" });
    await userEvent.type(search, "dupl");
    expect(terms()).toEqual(["Duplicate"]);
    await userEvent.clear(search);
    await userEvent.type(search, "measure");
    expect(terms()).toEqual(["Measure"]);
    await userEvent.clear(search);
    await userEvent.type(search, "→");
    expect(terms()).toEqual(["Move the map"]);
    await userEvent.clear(search);
    await userEvent.type(search, "nope");
    expect(screen.getByRole("status")).toHaveTextContent(
      "No shortcut for “nope”",
    );
  });

  it("opens with every shortcut again, however it is opened", async () => {
    const shortcuts = (open: boolean) => (
      <KeyboardShortcuts
        open={open}
        onOpenChange={() => undefined}
        groups={groups}
      />
    );
    const { rerender } = render(shortcuts(true));
    await userEvent.type(screen.getByRole("searchbox"), "nope");
    rerender(shortcuts(false));
    rerender(shortcuts(true));
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getAllByRole("term")).toHaveLength(2);
  });

  it("shows one platform's keys, and the other's on request", async () => {
    render(<App />);
    await userEvent.keyboard("?");
    const button = screen.getByRole("button", { name: /^Show .* keys$/ });
    const before = button.textContent;
    const keys = () => screen.getAllByRole("definition")[0]?.textContent;
    const first = keys();
    await userEvent.click(button);
    expect(button).not.toHaveTextContent(before);
    expect(keys()).not.toBe(first);
  });
});
