import { component } from "@rensaar/tokens";
import { useState } from "react";
import {
  Button,
  KeyboardShortcuts,
  type KeyboardShortcutGroup,
  VIEWER_SHORTCUTS,
} from "@rensaar/ui";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { settled, token } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const groups: KeyboardShortcutGroup[] = [
  {
    label: "General",
    shortcuts: [
      { label: "Command palette", keys: "⌘K" },
      { label: "Keyboard shortcuts", keys: "?" },
      { label: "Go to projects", keys: "G P" },
      { label: "Go to settings", keys: "G S" },
      { label: "Close or cancel", keys: "Esc" },
    ],
  },
  {
    label: "Editing",
    shortcuts: [
      { label: "Undo", keys: "⌘Z" },
      { label: "Redo", keys: "⇧⌘Z" },
      { label: "Duplicate", keys: "⌘D" },
      { label: "Delete selection", keys: "⌫" },
      { label: "Select all", keys: "⌘A" },
    ],
  },
  {
    label: "Layout editor tools",
    shortcuts: [
      { label: "Select", keys: "V" },
      { label: "Pan", keys: "H" },
      { label: "Draw boundary", keys: "B" },
      { label: "Place block", keys: "K" },
      { label: "Exclusion zone", keys: "E" },
      { label: "Route cable", keys: "C" },
      { label: "Measure", keys: "M" },
      { label: "Note", keys: "T" },
    ],
  },
  {
    label: "View",
    shortcuts: [
      { label: "Zoom in", keys: "+" },
      { label: "Zoom out", keys: "−" },
      { label: "Actual size", keys: "⇧0" },
      { label: "Fit to site", keys: "⇧1" },
      { label: "Fit to selection", keys: "⇧2" },
      { label: "Pan", keys: "Space", note: "+ drag" },
    ],
  },
  VIEWER_SHORTCUTS,
  {
    label: "Site map",
    shortcuts: [
      { label: "Move the map", keys: ["←", "→", "↑", "↓"] },
      { label: "Zoom in, zoom out", keys: ["+", "−"] },
      { label: "Fit the site", keys: "F" },
      { label: "Zoom to selection", keys: "Z" },
      { label: "Pan tool", keys: "H" },
      { label: "Select area", keys: "S" },
      { label: "Next or previous shape in view", keys: ["]", "["] },
      { label: "Select the shape in focus", keys: "Enter" },
      { label: "Mark as plot", keys: "P" },
      { label: "Mark as obstacle", keys: "O" },
      { label: "Leave out", keys: "L" },
      { label: "Clear the selection", keys: "Esc" },
    ],
  },
];

const meta = preview.meta({
  title: "Components/Feedback/Keyboard shortcuts",
  component: KeyboardShortcuts,
  args: { open: true, onOpenChange: () => undefined, groups },
  render: function Demo(args) {
    const [open, setOpen] = useState(args.open);
    return (
      <>
        <Button
          onClick={() => {
            setOpen(true);
          }}
        >
          Keyboard shortcuts
        </Button>
        <KeyboardShortcuts {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
  parameters: {
    bleed: true,
    docs: { story: { inline: false, height: component["dialog-width-lg"] } },
  },
});

const dialog = () =>
  screen.findByRole("dialog", { name: "Keyboard shortcuts" });

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  play: async () => {
    await settled();
    const box = await dialog();
    await expect(box.getBoundingClientRect().width).toBeLessThanOrEqual(
      token("dialog-width-lg"),
    );
    await expect(
      within(box).getAllByRole("heading", { level: 3 }),
    ).toHaveLength(6);
  },
});

/** By its name or its keys. */
export const Searching = meta.story({
  play: async () => {
    await settled();
    const box = within(await dialog());
    const search = box.getByRole("searchbox");
    await userEvent.type(search, "fit");
    await expect(box.getAllByRole("term")).toHaveLength(3);
    await userEvent.clear(search);
    await userEvent.type(search, "redoo");
    await expect(box.getByText("No shortcut for “redoo”")).toBeVisible();
  },
});

/** "?" opens it anywhere but in a field. */
export const ByKey = meta.story({
  args: { open: false },
  play: async () => {
    await userEvent.keyboard("?");
    await settled();
    await expect(await dialog()).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
/** One column. The list scrolls; the search and the foot stay. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async () => {
    await settled();
    const box = await dialog();
    await expect(box.getBoundingClientRect().height).toBeLessThanOrEqual(
      window.innerHeight,
    );
    const [first, second] = within(box).getAllByRole("heading", { level: 3 });
    await expect(first?.getBoundingClientRect().left).toBe(
      second?.getBoundingClientRect().left,
    );
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
